/**
 * 랭킹 집계 API — 검증·업서트·집계·응답 빌더 (SPEC §16.5).
 *
 * 순수 로직과 D1 호출을 분리해 가짜 D1으로 단위 테스트할 수 있게 한다.
 * functions/**에서는 `src/data/mbti.ts`의 MBTI_TYPES와 `src/engine/ranking.ts`의 타입만 import한다.
 * 브라우저 전용 API 사용 금지, 모든 SQL은 `?` 바인딩 파라미터, 스택·SQL·본문·IP 로그 금지.
 */

import { MBTI_TYPES } from '../../src/data/mbti';
import type { MbtiType } from '../../src/data/mbti';
import type { MbtiAggregate, RankingApiResponse } from '../../src/engine/ranking';

/** Cloudflare D1 최소 인터페이스(@cloudflare/workers-types 없이 tsc 통과용). */
export interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  first<T = Record<string, unknown>>(): Promise<T | null>;
  all<T = Record<string, unknown>>(): Promise<{ results?: T[] }>;
  run(): Promise<unknown>;
}

export interface D1Database {
  prepare(query: string): D1PreparedStatement;
  batch(statements: D1PreparedStatement[]): Promise<unknown>;
}

export interface PagesEnv {
  DB?: D1Database;
  [key: string]: unknown;
}

export interface PagesRequest {
  method: string;
  text(): Promise<string>;
}

export interface PagesContext {
  request: PagesRequest;
  env?: PagesEnv;
}

export interface ApiResult {
  status: number;
  headers: Record<string, string>;
  body: unknown;
}

export interface ScoreBucketRow {
  mbti: string;
  score: number;
  count: number;
}

export interface DailyCountRow {
  mbti: string;
  count: number;
  sum_score?: number;
}

export const MAX_RECORD_BODY_BYTES = 2048;
export const RANKING_CACHE_CONTROL = 'public, max-age=30, stale-while-revalidate=60';

export const SELECT_BUCKETS_SQL = 'SELECT mbti, score, count FROM score_buckets';
export const SELECT_TODAY_SQL = 'SELECT mbti, count, sum_score FROM daily_counts WHERE day = ?';
export const UPSERT_BUCKET_SQL =
  'INSERT INTO score_buckets (mbti, score, count) VALUES (?1, ?2, 1) ON CONFLICT(mbti, score) DO UPDATE SET count = count + 1';
export const UPSERT_DAILY_SQL =
  'INSERT INTO daily_counts (day, mbti, count, sum_score) VALUES (?1, ?2, 1, ?3) ON CONFLICT(day, mbti) DO UPDATE SET count = count + 1, sum_score = sum_score + ?3';

/** UTF-8 바이트 길이(TextEncoder 없이 계산). */
export function utf8ByteLength(value: string): number {
  let bytes = 0;
  for (let i = 0; i < value.length; i++) {
    const code = value.charCodeAt(i);
    if (code < 0x80) {
      bytes += 1;
    } else if (code < 0x800) {
      bytes += 2;
    } else if (code >= 0xd800 && code <= 0xdbff) {
      bytes += 4;
      i += 1;
    } else {
      bytes += 3;
    }
  }
  return bytes;
}

/** UTC 'YYYY-MM-DD' */
export function dayKeyUtc(date: Date = new Date()): string {
  return date.toISOString().slice(0, 10);
}

function isKnownMbti(value: unknown): value is MbtiType {
  return typeof value === 'string' && (MBTI_TYPES as readonly string[]).includes(value);
}

function bandForScore(score: number): 'escape' | 'mild' | 'fact' | 'fossil' {
  if (score <= 25) {
    return 'escape';
  }
  if (score <= 55) {
    return 'mild';
  }
  if (score <= 80) {
    return 'fact';
  }
  return 'fossil';
}

export type RecordValidation =
  | { ok: true; mbti: MbtiType; score: number }
  | { ok: false; error: 'invalid_body' | 'invalid_mbti' | 'invalid_score' };

/** POST /api/record 본문 검증: 2KB 초과 거절, 여분 필드 무시, mbti·score만 허용. */
export function validateRecordBody(raw: string): RecordValidation {
  if (typeof raw !== 'string') {
    return { ok: false, error: 'invalid_body' };
  }
  if (utf8ByteLength(raw) > MAX_RECORD_BODY_BYTES) {
    return { ok: false, error: 'invalid_body' };
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { ok: false, error: 'invalid_body' };
  }
  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
    return { ok: false, error: 'invalid_body' };
  }
  const body = parsed as Record<string, unknown>;
  if (!isKnownMbti(body.mbti)) {
    return { ok: false, error: 'invalid_mbti' };
  }
  const score = body.score;
  if (typeof score !== 'number' || !Number.isInteger(score) || score < 0 || score > 100) {
    return { ok: false, error: 'invalid_score' };
  }
  return { ok: true, mbti: body.mbti, score };
}

export function createEmptyTypes(): Record<MbtiType, MbtiAggregate> {
  const types = {} as Record<MbtiType, MbtiAggregate>;
  for (const mbti of MBTI_TYPES) {
    types[mbti] = { count: 0, sum: 0, bands: { escape: 0, mild: 0, fact: 0, fossil: 0 } };
  }
  return types;
}

/** DB 행 → RankingApiResponse (순수 응답 빌더). */
export function aggregateRankingRows(
  bucketRows: readonly ScoreBucketRow[] | null | undefined,
  todayRows: readonly DailyCountRow[] | null | undefined,
  updatedAt: string,
): RankingApiResponse {
  const histogram = new Array<number>(101).fill(0);
  const types = createEmptyTypes();

  for (const row of bucketRows ?? []) {
    if (!row || !isKnownMbti(row.mbti)) {
      continue;
    }
    const score = row.score;
    const count = row.count;
    if (typeof score !== 'number' || !Number.isInteger(score) || score < 0 || score > 100) {
      continue;
    }
    if (typeof count !== 'number' || !Number.isFinite(count) || count <= 0) {
      continue;
    }
    const agg = types[row.mbti];
    histogram[score] += count;
    agg.count += count;
    agg.sum += score * count;
    agg.bands[bandForScore(score)] += count;
  }

  let total = 0;
  for (let score = 0; score <= 100; score++) {
    total += histogram[score];
  }

  let todayTotal = 0;
  let topMbti: MbtiType | null = null;
  let topCount = 0;
  for (const row of todayRows ?? []) {
    if (!row || !isKnownMbti(row.mbti)) {
      continue;
    }
    const count = row.count;
    if (typeof count !== 'number' || !Number.isFinite(count) || count <= 0) {
      continue;
    }
    todayTotal += count;
    if (count > topCount || (count === topCount && topMbti !== null && row.mbti < topMbti)) {
      topCount = count;
      topMbti = row.mbti;
    }
  }

  return {
    ok: true,
    total,
    updatedAt,
    histogram,
    today: { total: todayTotal, topMbti },
    types,
  };
}

/** score_buckets 전체 + UTC 오늘 daily_counts 조회 → 최신 요약. */
export async function readRankingSummary(db: D1Database, now: Date = new Date()): Promise<RankingApiResponse> {
  const bucketResult = await db.prepare(SELECT_BUCKETS_SQL).all<ScoreBucketRow>();
  const bucketRows = bucketResult?.results ?? [];
  const day = dayKeyUtc(now);
  const todayResult = await db.prepare(SELECT_TODAY_SQL).bind(day).all<DailyCountRow>();
  const todayRows = todayResult?.results ?? [];
  return aggregateRankingRows(bucketRows, todayRows, now.toISOString());
}

/** 두 업서트를 D1 batch로 실행(+1) 후 최신 요약을 다시 읽는다. */
export async function recordAndSummarize(
  db: D1Database,
  mbti: MbtiType,
  score: number,
  now: Date = new Date(),
): Promise<RankingApiResponse> {
  const day = dayKeyUtc(now);
  const bucketStmt = db.prepare(UPSERT_BUCKET_SQL).bind(mbti, score);
  const dailyStmt = db.prepare(UPSERT_DAILY_SQL).bind(day, mbti, score);
  await db.batch([bucketStmt, dailyStmt]);
  return readRankingSummary(db, now);
}

function errorResult(status: number, error: string, extraHeaders: Record<string, string> = {}): ApiResult {
  return {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...extraHeaders,
    },
    body: { ok: false, error },
  };
}

function isMethod(method: unknown, expected: string): boolean {
  return typeof method === 'string' && method.toUpperCase() === expected;
}

/** GET /api/ranking 처리. */
export async function handleRanking(context: PagesContext, now: Date = new Date()): Promise<ApiResult> {
  try {
    if (!context || !context.request || !isMethod(context.request.method, 'GET')) {
      return errorResult(405, 'method_not_allowed', { Allow: 'GET' });
    }
    const db = context.env?.DB;
    if (!db) {
      return errorResult(503, 'db_unavailable');
    }
    let summary: RankingApiResponse;
    try {
      summary = await readRankingSummary(db, now);
    } catch {
      return errorResult(503, 'db_unavailable');
    }
    return {
      status: 200,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': RANKING_CACHE_CONTROL,
      },
      body: summary,
    };
  } catch {
    return errorResult(500, 'server_error');
  }
}

/** POST /api/record 처리. */
export async function handleRecord(context: PagesContext, now: Date = new Date()): Promise<ApiResult> {
  try {
    if (!context || !context.request || !isMethod(context.request.method, 'POST')) {
      return errorResult(405, 'method_not_allowed', { Allow: 'POST' });
    }
    let rawBody: string;
    try {
      rawBody = await context.request.text();
    } catch {
      return errorResult(400, 'invalid_body');
    }
    const validation = validateRecordBody(rawBody);
    if (!validation.ok) {
      return errorResult(400, validation.error);
    }
    const db = context.env?.DB;
    if (!db) {
      return errorResult(503, 'db_unavailable');
    }
    let summary: RankingApiResponse;
    try {
      summary = await recordAndSummarize(db, validation.mbti, validation.score, now);
    } catch {
      return errorResult(503, 'db_unavailable');
    }
    return {
      status: 200,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store',
      },
      body: { ok: true, ranking: summary },
    };
  } catch {
    return errorResult(500, 'server_error');
  }
}
