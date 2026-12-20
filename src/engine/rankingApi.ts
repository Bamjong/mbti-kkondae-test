/**
 * 랭킹 API fetch 래퍼 (SPEC §16.5 · §16.6).
 * - throw 없음: 실패·비200·JSON 오류·타임아웃·셰이프 불량이면 null.
 * - baseUrl 기본 '' (same origin).
 * - DOM·Node 타입 없이도 tsc --noEmit을 통과하도록 전역은 최소 인터페이스로 읽는다.
 */

import { MBTI_TYPES, isMbtiType } from '../data/mbti';
import type { MbtiType } from '../data/mbti';
import type { MbtiAggregate, RankingApiResponse } from './ranking';
import type { BandId } from '../data/bands';

export interface RankingApiOptions {
  timeoutMs?: number;
  /** 기본 '' (same origin) */
  baseUrl?: string;
}

const DEFAULT_TIMEOUT_MS = 2500;
const BAND_KEYS: readonly BandId[] = ['escape', 'mild', 'fact', 'fossil'];

interface AbortSignalLike {
  readonly aborted: boolean;
  addEventListener?: (type: string, listener: () => void) => void;
}

interface AbortControllerLike {
  readonly signal: AbortSignalLike;
  abort(): void;
}

interface FetchResponseLike {
  ok?: boolean;
  status?: number;
  json(): Promise<unknown>;
}

type FetchLike = (
  input: string,
  init?: {
    method?: string;
    headers?: Record<string, string>;
    body?: string;
    signal?: AbortSignalLike;
  },
) => Promise<FetchResponseLike>;

interface RuntimeGlobals {
  fetch?: FetchLike;
  AbortController?: new () => AbortControllerLike;
  setTimeout?: (handler: () => void, timeoutMs?: number) => unknown;
  clearTimeout?: (handle: unknown) => void;
}

function runtimeGlobals(): RuntimeGlobals {
  return globalThis as unknown as RuntimeGlobals;
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isNonNegativeNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0;
}

function isValidAggregate(value: unknown): value is MbtiAggregate {
  if (!isPlainObject(value)) {
    return false;
  }
  if (!isNonNegativeNumber(value.count) || !isNonNegativeNumber(value.sum)) {
    return false;
  }
  if (!isPlainObject(value.bands)) {
    return false;
  }
  for (const key of BAND_KEYS) {
    if (!isNonNegativeNumber(value.bands[key])) {
      return false;
    }
  }
  return true;
}

/** 응답 셰이프 엄격 검증. 불량이면 false. */
export function isValidRankingApiResponse(data: unknown): data is RankingApiResponse {
  if (!isPlainObject(data)) {
    return false;
  }
  if (data.ok !== true) {
    return false;
  }
  if (!isNonNegativeNumber(data.total)) {
    return false;
  }
  if (typeof data.updatedAt !== 'string') {
    return false;
  }
  if (!Array.isArray(data.histogram) || data.histogram.length !== 101) {
    return false;
  }
  for (const value of data.histogram) {
    if (!isNonNegativeNumber(value)) {
      return false;
    }
  }
  if (!isPlainObject(data.today)) {
    return false;
  }
  if (!isNonNegativeNumber(data.today.total)) {
    return false;
  }
  const topMbti = data.today.topMbti;
  if (topMbti !== null && !(typeof topMbti === 'string' && isMbtiType(topMbti))) {
    return false;
  }
  if (!isPlainObject(data.types)) {
    return false;
  }
  const types = data.types;
  for (const mbti of MBTI_TYPES) {
    if (!isValidAggregate(types[mbti])) {
      return false;
    }
  }
  return true;
}

function resolveUrl(baseUrl: string | undefined, path: string): string {
  const trimmed = typeof baseUrl === 'string' ? baseUrl.trim().replace(/\/+$/, '') : '';
  return `${trimmed}${path}`;
}

function resolveTimeoutMs(timeoutMs: number | undefined): number {
  return typeof timeoutMs === 'number' && Number.isFinite(timeoutMs) && timeoutMs > 0
    ? timeoutMs
    : DEFAULT_TIMEOUT_MS;
}

async function requestJson(
  url: string,
  init: { method: string; headers: Record<string, string>; body?: string },
  timeoutMs: number,
): Promise<unknown | null> {
  const g = runtimeGlobals();
  if (typeof g.fetch !== 'function') {
    return null;
  }

  let controller: AbortControllerLike | undefined;
  let timer: unknown;
  try {
    if (typeof g.AbortController === 'function') {
      controller = new g.AbortController();
      if (typeof g.setTimeout === 'function') {
        const handle = g.setTimeout(() => {
          try {
            controller?.abort();
          } catch {
            // abort 실패는 무시한다.
          }
        }, timeoutMs);
        timer = handle;
      }
    }

    const response = await g.fetch(url, {
      method: init.method,
      headers: init.headers,
      ...(init.body !== undefined ? { body: init.body } : {}),
      ...(controller ? { signal: controller.signal } : {}),
    });
    if (!response) {
      return null;
    }
    const status = typeof response.status === 'number' ? response.status : undefined;
    const ok = typeof response.ok === 'boolean' ? response.ok : status !== undefined && status >= 200 && status < 300;
    if (!ok || (status !== undefined && status !== 200)) {
      return null;
    }
    try {
      return await response.json();
    } catch {
      return null;
    }
  } catch {
    return null;
  } finally {
    if (timer !== undefined && typeof g.clearTimeout === 'function') {
      try {
        g.clearTimeout(timer);
      } catch {
        // 정리 실패는 무시한다.
      }
    }
  }
}

/** GET /api/ranking — 실패·비200·JSON 오류·타임아웃(기본 2500ms)·셰이프 불량 → null */
export async function fetchRanking(opts?: RankingApiOptions): Promise<RankingApiResponse | null> {
  const guard = opts ?? {};
  const url = resolveUrl(guard.baseUrl, '/api/ranking');
  const timeoutMs = resolveTimeoutMs(guard.timeoutMs);
  const data = await requestJson(url, { method: 'GET', headers: { Accept: 'application/json' } }, timeoutMs);
  if (data === null || !isValidRankingApiResponse(data)) {
    return null;
  }
  return data;
}

/** POST /api/record { mbti, score } → 성공 시 응답의 ranking, 실패 시 null */
export async function recordResult(
  mbti: MbtiType,
  score: number,
  opts?: RankingApiOptions,
): Promise<RankingApiResponse | null> {
  if (!isMbtiType(mbti) || !Number.isInteger(score) || score < 0 || score > 100) {
    return null;
  }
  const guard = opts ?? {};
  const url = resolveUrl(guard.baseUrl, '/api/record');
  const timeoutMs = resolveTimeoutMs(guard.timeoutMs);
  const data = await requestJson(
    url,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ mbti, score }),
    },
    timeoutMs,
  );
  if (!isPlainObject(data) || data.ok !== true) {
    return null;
  }
  const ranking = data.ranking;
  if (!isValidRankingApiResponse(ranking)) {
    return null;
  }
  return ranking;
}
