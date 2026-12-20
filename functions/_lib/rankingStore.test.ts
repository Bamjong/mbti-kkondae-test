import { describe, expect, it } from 'vitest';
import { MBTI_TYPES } from '../../src/data/mbti';
import type { RankingApiResponse } from '../../src/engine/ranking';
import {
  MAX_RECORD_BODY_BYTES,
  RANKING_CACHE_CONTROL,
  SELECT_BUCKETS_SQL,
  SELECT_TODAY_SQL,
  UPSERT_BUCKET_SQL,
  UPSERT_DAILY_SQL,
  aggregateRankingRows,
  dayKeyUtc,
  handleRanking,
  handleRecord,
  readRankingSummary,
  recordAndSummarize,
  utf8ByteLength,
  validateRecordBody,
} from './rankingStore';
import type {
  D1Database,
  D1PreparedStatement,
  PagesContext,
  ScoreBucketRow,
} from './rankingStore';
import { onRequest as rankingOnRequest } from '../api/ranking';
import { onRequest as recordOnRequest } from '../api/record';

interface ExecutedCall {
  sql: string;
  params: unknown[];
}

class FakeD1 implements D1Database {
  readonly buckets = new Map<string, { mbti: string; score: number; count: number }>();
  readonly daily = new Map<string, { day: string; mbti: string; count: number; sum_score: number }>();
  readonly calls: ExecutedCall[] = [];
  batchCalls = 0;
  throwOn: 'prepare' | 'all' | 'batch' | null = null;

  prepare(query: string): D1PreparedStatement {
    if (this.throwOn === 'prepare') {
      throw new Error('d1 prepare failed');
    }
    return new FakeStatement(this, query);
  }

  async batch(statements: D1PreparedStatement[]): Promise<unknown> {
    if (this.throwOn === 'batch') {
      throw new Error('d1 batch failed');
    }
    this.batchCalls += 1;
    for (const statement of statements) {
      if (!(statement instanceof FakeStatement)) {
        throw new Error('unexpected statement');
      }
      this.calls.push({ sql: statement.sql, params: statement.params });
      this.applyUpsert(statement.sql, statement.params);
    }
    return [];
  }

  applyUpsert(sql: string, params: unknown[]): void {
    if (sql.includes('INSERT INTO score_buckets')) {
      const [mbti, score] = params;
      if (typeof mbti !== 'string' || typeof score !== 'number') {
        throw new Error('bad bucket params');
      }
      const key = `${mbti}|${score}`;
      const existing = this.buckets.get(key);
      if (existing) {
        existing.count += 1;
      } else {
        this.buckets.set(key, { mbti, score, count: 1 });
      }
      return;
    }
    if (sql.includes('INSERT INTO daily_counts')) {
      const [day, mbti, score] = params;
      if (typeof day !== 'string' || typeof mbti !== 'string' || typeof score !== 'number') {
        throw new Error('bad daily params');
      }
      const key = `${day}|${mbti}`;
      const existing = this.daily.get(key);
      if (existing) {
        existing.count += 1;
        existing.sum_score += score;
      } else {
        this.daily.set(key, { day, mbti, count: 1, sum_score: score });
      }
      return;
    }
    throw new Error(`unsupported upsert: ${sql}`);
  }

  async all<T>(sql: string, params: unknown[]): Promise<{ results: T[] }> {
    if (this.throwOn === 'all') {
      throw new Error('d1 all failed');
    }
    this.calls.push({ sql, params });
    if (sql.includes('FROM score_buckets')) {
      const rows: ScoreBucketRow[] = [...this.buckets.values()].map((row) => ({ ...row }));
      return { results: rows as unknown as T[] };
    }
    if (sql.includes('FROM daily_counts')) {
      const day = params[0];
      const rows = [...this.daily.values()]
        .filter((row) => row.day === day)
        .map((row) => ({ mbti: row.mbti, count: row.count, sum_score: row.sum_score }));
      return { results: rows as unknown as T[] };
    }
    return { results: [] };
  }
}

class FakeStatement implements D1PreparedStatement {
  constructor(
    private readonly db: FakeD1,
    readonly sql: string,
    readonly params: unknown[] = [],
  ) {}

  bind(...values: unknown[]): D1PreparedStatement {
    return new FakeStatement(this.db, this.sql, values);
  }

  async first<T>(): Promise<T | null> {
    return null;
  }

  async all<T>(): Promise<{ results?: T[] }> {
    return this.db.all<T>(this.sql, this.params);
  }

  async run(): Promise<unknown> {
    return [];
  }
}

function contextOf(
  method: string,
  body = '',
  env: { DB?: D1Database } | undefined = undefined,
): PagesContext {
  return {
    request: {
      method,
      text: async () => body,
    },
    env,
  };
}

function bodyOf<T>(result: { body: unknown }): T {
  return result.body as T;
}

const FIXED_NOW = new Date('2026-12-20T07:30:00.000Z');

describe('validateRecordBody (SPEC §16.5)', () => {
  it('유효한 { mbti, score }를 받아들이고 여분 필드는 무시한다', () => {
    expect(validateRecordBody('{"mbti":"ISTJ","score":72}')).toEqual({ ok: true, mbti: 'ISTJ', score: 72 });
    expect(validateRecordBody('{"mbti":"ENTJ","score":0,"extra":"ignored","nickname":"범종"}')).toEqual({
      ok: true,
      mbti: 'ENTJ',
      score: 0,
    });
    expect(validateRecordBody('{"score":100,"mbti":"INFP"}')).toEqual({ ok: true, mbti: 'INFP', score: 100 });
  });

  it('잘못된 본문(JSON·배열·null·2KB 초과)은 invalid_body', () => {
    expect(validateRecordBody('')).toEqual({ ok: false, error: 'invalid_body' });
    expect(validateRecordBody('not json')).toEqual({ ok: false, error: 'invalid_body' });
    expect(validateRecordBody('[]')).toEqual({ ok: false, error: 'invalid_body' });
    expect(validateRecordBody('null')).toEqual({ ok: false, error: 'invalid_body' });
    expect(validateRecordBody('"ISTJ"')).toEqual({ ok: false, error: 'invalid_body' });

    const prefix = '{"mbti":"ISTJ","score":50,"pad":"';
    const suffix = '"}';
    const exact = `${prefix}${'a'.repeat(MAX_RECORD_BODY_BYTES - prefix.length - suffix.length)}${suffix}`;
    expect(utf8ByteLength(exact)).toBe(2048);
    expect(validateRecordBody(exact).ok).toBe(true);
    const tooBig = `${prefix}${'a'.repeat(MAX_RECORD_BODY_BYTES - prefix.length - suffix.length + 1)}${suffix}`;
    expect(utf8ByteLength(tooBig)).toBe(2049);
    expect(validateRecordBody(tooBig)).toEqual({ ok: false, error: 'invalid_body' });
  });

  it('UTF-8 바이트 기준으로 2KB를 센다(한글 3바이트)', () => {
    expect(utf8ByteLength('abc')).toBe(3);
    expect(utf8ByteLength('한')).toBe(3);
    expect(utf8ByteLength('😀')).toBe(4);
    expect(utf8ByteLength('범종')).toBe(6);
  });

  it('mbti가 16유형이 아니면 invalid_mbti', () => {
    expect(validateRecordBody('{"mbti":"XXXX","score":50}')).toEqual({ ok: false, error: 'invalid_mbti' });
    expect(validateRecordBody('{"mbti":"istj","score":50}')).toEqual({ ok: false, error: 'invalid_mbti' });
    expect(validateRecordBody('{"mbti":"ISTJ ","score":50}')).toEqual({ ok: false, error: 'invalid_mbti' });
    expect(validateRecordBody('{"score":50}')).toEqual({ ok: false, error: 'invalid_mbti' });
    expect(validateRecordBody('{"mbti":1,"score":50}')).toEqual({ ok: false, error: 'invalid_mbti' });
  });

  it('score가 0~100 정수가 아니면 invalid_score', () => {
    expect(validateRecordBody('{"mbti":"ISTJ","score":101}')).toEqual({ ok: false, error: 'invalid_score' });
    expect(validateRecordBody('{"mbti":"ISTJ","score":-1}')).toEqual({ ok: false, error: 'invalid_score' });
    expect(validateRecordBody('{"mbti":"ISTJ","score":50.5}')).toEqual({ ok: false, error: 'invalid_score' });
    expect(validateRecordBody('{"mbti":"ISTJ","score":"50"}')).toEqual({ ok: false, error: 'invalid_score' });
    expect(validateRecordBody('{"mbti":"ISTJ"}')).toEqual({ ok: false, error: 'invalid_score' });
    expect(validateRecordBody('{"mbti":"ISTJ","score":null}')).toEqual({ ok: false, error: 'invalid_score' });
  });
});

describe('aggregateRankingRows (응답 빌더, SPEC §16.5)', () => {
  it('빈 DB는 total 0·histogram 101·16유형 0·today 비어 있는 정상 응답', () => {
    const res = aggregateRankingRows([], [], '2026-12-20T07:30:00.000Z');
    expect(res.ok).toBe(true);
    expect(res.total).toBe(0);
    expect(res.updatedAt).toBe('2026-12-20T07:30:00.000Z');
    expect(res.histogram).toHaveLength(101);
    expect(res.histogram.every((n) => n === 0)).toBe(true);
    expect(Object.keys(res.types)).toHaveLength(16);
    for (const mbti of MBTI_TYPES) {
      expect(res.types[mbti]).toEqual({
        count: 0,
        sum: 0,
        bands: { escape: 0, mild: 0, fact: 0, fossil: 0 },
      });
    }
    expect(res.today).toEqual({ total: 0, topMbti: null });
  });

  it('score_buckets 행을 histogram·types(count·sum·bands)로 집계한다', () => {
    const rows: ScoreBucketRow[] = [
      { mbti: 'ISTJ', score: 0, count: 1 },
      { mbti: 'ISTJ', score: 25, count: 2 },
      { mbti: 'ISTJ', score: 26, count: 3 },
      { mbti: 'ISTJ', score: 55, count: 4 },
      { mbti: 'ISTJ', score: 56, count: 5 },
      { mbti: 'ISTJ', score: 80, count: 6 },
      { mbti: 'ISTJ', score: 81, count: 7 },
      { mbti: 'ISTJ', score: 100, count: 8 },
      { mbti: 'ENFP', score: 50, count: 9 },
    ];
    const res = aggregateRankingRows(rows, [], '2026-12-20T07:30:00.000Z');
    expect(res.total).toBe(45);
    expect(res.histogram.reduce((acc, n) => acc + n, 0)).toBe(45);
    expect(res.histogram[0]).toBe(1);
    expect(res.histogram[25]).toBe(2);
    expect(res.histogram[100]).toBe(8);

    const istj = res.types.ISTJ;
    expect(istj.count).toBe(36);
    expect(istj.sum).toBe(0 * 1 + 25 * 2 + 26 * 3 + 55 * 4 + 56 * 5 + 80 * 6 + 81 * 7 + 100 * 8);
    // 구간 경계: 0~25 escape, 26~55 mild, 56~80 fact, 81~100 fossil
    expect(istj.bands).toEqual({ escape: 3, mild: 7, fact: 11, fossil: 15 });
    expect(istj.bands.escape + istj.bands.mild + istj.bands.fact + istj.bands.fossil).toBe(istj.count);

    expect(res.types.ENFP).toEqual({
      count: 9,
      sum: 450,
      bands: { escape: 0, mild: 9, fact: 0, fossil: 0 },
    });
  });

  it('today: count 합계와 topMbti(동률 시 MBTI 코드순)를 계산한다', () => {
    const res = aggregateRankingRows(
      [],
      [
        { mbti: 'ISTJ', count: 5, sum_score: 300 },
        { mbti: 'ENTP', count: 5, sum_score: 200 },
        { mbti: 'ENFP', count: 3, sum_score: 120 },
      ],
      '2026-12-20T07:30:00.000Z',
    );
    expect(res.today.total).toBe(13);
    expect(res.today.topMbti).toBe('ENTP'); // ENTP < ISTJ (동률 → 코드순)
    expect(res.total).toBe(0);
  });

  it('알 수 없는 mbti·잘못된 score/count 행은 무시한다', () => {
    const res = aggregateRankingRows(
      [
        { mbti: 'XXXX', score: 50, count: 99 },
        { mbti: 'ISTJ', score: 101, count: 5 },
        { mbti: 'ISTJ', score: -1, count: 5 },
        { mbti: 'ISTJ', score: 50.5, count: 5 },
        { mbti: 'ISTJ', score: 50, count: 0 },
        { mbti: 'ISTJ', score: 50, count: -2 },
        { mbti: 'ISTJ', score: 50, count: 2 },
      ],
      [{ mbti: 'XXXX', count: 100 }, { mbti: 'ISTJ', count: 0 }],
      '2026-12-20T07:30:00.000Z',
    );
    expect(res.total).toBe(2);
    expect(res.types.ISTJ.count).toBe(2);
    expect(res.today).toEqual({ total: 0, topMbti: null });
  });
});

describe('rankingStore: D1 업서트 → 조회 왕복 (가짜 D1, SPEC §16.5)', () => {
  it('POST /api/record: 업서트 2건을 batch로 실행하고 최신 요약을 200으로 반환한다', async () => {
    const db = new FakeD1();
    const result = await handleRecord(
      contextOf('POST', JSON.stringify({ mbti: 'ISTJ', score: 72 }), { DB: db }),
      FIXED_NOW,
    );
    expect(result.status).toBe(200);
    expect(result.headers['Cache-Control']).toBe('no-store');
    expect(result.headers['Access-Control-Allow-Origin']).toBeUndefined();

    const body = bodyOf<{ ok: true; ranking: RankingApiResponse }>(result);
    expect(body.ok).toBe(true);
    expect(body.ranking.ok).toBe(true);
    expect(body.ranking.total).toBe(1);
    expect(body.ranking.histogram).toHaveLength(101);
    expect(body.ranking.histogram[72]).toBe(1);
    expect(body.ranking.types.ISTJ).toEqual({
      count: 1,
      sum: 72,
      bands: { escape: 0, mild: 0, fact: 1, fossil: 0 },
    });
    expect(body.ranking.today).toEqual({ total: 1, topMbti: 'ISTJ' });
    expect(body.ranking.updatedAt).toBe(FIXED_NOW.toISOString());
    expect(db.batchCalls).toBe(1);

    // 업서트 SQL 파라미터 바인딩 확인: 문자열 보간 없이 ?1/?2/?3 사용
    const upserts = db.calls.filter((c) => c.sql.startsWith('INSERT'));
    expect(upserts).toHaveLength(2);
    expect(upserts[0].sql).toBe(UPSERT_BUCKET_SQL);
    expect(upserts[0].sql).toContain('?1');
    expect(upserts[0].sql).toContain('?2');
    expect(upserts[0].sql).not.toContain('ISTJ');
    expect(upserts[0].params).toEqual(['ISTJ', 72]);
    expect(upserts[1].sql).toBe(UPSERT_DAILY_SQL);
    expect(upserts[1].sql).toContain('?1');
    expect(upserts[1].sql).toContain('?2');
    expect(upserts[1].sql).toContain('?3');
    expect(upserts[1].sql).not.toContain('ISTJ');
    expect(upserts[1].params).toEqual(['2026-12-20', 'ISTJ', 72]);

    const selects = db.calls.filter((c) => c.sql.startsWith('SELECT'));
    expect(selects[0]).toEqual({ sql: SELECT_BUCKETS_SQL, params: [] });
    expect(selects[1]).toEqual({ sql: SELECT_TODAY_SQL, params: ['2026-12-20'] });
  });

  it('여러 번 기록하면 카운트·점수 합·오늘 인기 유형이 누적된다', async () => {
    const db = new FakeD1();

    await handleRecord(contextOf('POST', '{"mbti":"ISTJ","score":72}', { DB: db }), FIXED_NOW);
    const second = await handleRecord(
      contextOf('POST', '{"mbti":"ISTJ","score":72}', { DB: db }),
      FIXED_NOW,
    );
    const afterSecond = bodyOf<{ ranking: RankingApiResponse }>(second).ranking;
    expect(afterSecond.total).toBe(2);
    expect(afterSecond.histogram[72]).toBe(2);
    expect(afterSecond.types.ISTJ.count).toBe(2);
    expect(afterSecond.types.ISTJ.sum).toBe(144);
    expect(afterSecond.today).toEqual({ total: 2, topMbti: 'ISTJ' });

    await handleRecord(contextOf('POST', '{"mbti":"ENTP","score":20}', { DB: db }), FIXED_NOW);
    const third = await handleRecord(
      contextOf('POST', '{"mbti":"ISTJ","score":80}', { DB: db }),
      FIXED_NOW,
    );
    const afterThird = bodyOf<{ ranking: RankingApiResponse }>(third).ranking;
    expect(afterThird.total).toBe(4);
    expect(afterThird.histogram[72]).toBe(2);
    expect(afterThird.histogram[80]).toBe(1);
    expect(afterThird.histogram[20]).toBe(1);
    expect(afterThird.types.ISTJ.count).toBe(3);
    expect(afterThird.types.ISTJ.sum).toBe(224);
    expect(afterThird.types.ENTP.count).toBe(1);
    expect(afterThird.types.ENTP.bands.escape).toBe(1);
    expect(afterThird.today).toEqual({ total: 4, topMbti: 'ISTJ' });
    expect(db.daily.get('2026-12-20|ISTJ')).toEqual({
      day: '2026-12-20',
      mbti: 'ISTJ',
      count: 3,
      sum_score: 224,
    });

    // GET /api/ranking 왕복
    const getResult = await handleRanking(contextOf('GET', '', { DB: db }), FIXED_NOW);
    expect(getResult.status).toBe(200);
    expect(getResult.headers['Cache-Control']).toBe(RANKING_CACHE_CONTROL);
    expect(getResult.headers['Cache-Control']).toBe('public, max-age=30, stale-while-revalidate=60');
    expect(bodyOf<RankingApiResponse>(getResult)).toEqual(afterThird);
  });

  it('오늘 인기 유형 동률은 MBTI 코드 사전순, UTC 날짜가 바뀌면 today는 새로 시작한다', async () => {
    const db = new FakeD1();
    const day1 = new Date('2026-12-20T23:30:00.000Z');
    const day2 = new Date('2026-12-21T00:30:00.000Z');

    await handleRecord(contextOf('POST', '{"mbti":"ISTJ","score":50}', { DB: db }), day1);
    const tie = await handleRecord(contextOf('POST', '{"mbti":"ENTP","score":50}', { DB: db }), day1);
    const tieRanking = bodyOf<{ ranking: RankingApiResponse }>(tie).ranking;
    expect(tieRanking.today).toEqual({ total: 2, topMbti: 'ENTP' });

    const nextDay = await handleRecord(contextOf('POST', '{"mbti":"INFP","score":30}', { DB: db }), day2);
    const nextRanking = bodyOf<{ ranking: RankingApiResponse }>(nextDay).ranking;
    expect(nextRanking.today).toEqual({ total: 1, topMbti: 'INFP' });
    expect(nextRanking.total).toBe(3);
    expect(nextRanking.histogram[50]).toBe(2);

    const summary = await readRankingSummary(db, day1);
    expect(summary.today).toEqual({ total: 2, topMbti: 'ENTP' });
    expect(dayKeyUtc(day1)).toBe('2026-12-20');
    expect(dayKeyUtc(day2)).toBe('2026-12-21');
  });

  it('빈 DB의 GET /api/ranking은 total 0으로 정상 200', async () => {
    const db = new FakeD1();
    const result = await handleRanking(contextOf('GET', '', { DB: db }), FIXED_NOW);
    expect(result.status).toBe(200);
    const body = bodyOf<RankingApiResponse>(result);
    expect(body.ok).toBe(true);
    expect(body.total).toBe(0);
    expect(body.histogram).toHaveLength(101);
    expect(body.today).toEqual({ total: 0, topMbti: null });
    expect(body.updatedAt).toBe(FIXED_NOW.toISOString());
  });

  it('recordAndSummarize를 직접 호출해도 같은 결과를 낸다', async () => {
    const db = new FakeD1();
    const summary = await recordAndSummarize(db, 'ESFJ', 44, FIXED_NOW);
    expect(summary.total).toBe(1);
    expect(summary.types.ESFJ.sum).toBe(44);
    expect(summary.types.ESFJ.bands).toEqual({ escape: 0, mild: 1, fact: 0, fossil: 0 });
  });
});

describe('rankingStore: 오류 처리 (400·405·503·500, SPEC §16.5)', () => {
  it('허용되지 않은 메서드 → 405 + Allow', async () => {
    const db = new FakeD1();
    const rankingPost = await handleRanking(contextOf('POST', '', { DB: db }), FIXED_NOW);
    expect(rankingPost.status).toBe(405);
    expect(rankingPost.headers.Allow).toBe('GET');
    expect(rankingPost.body).toEqual({ ok: false, error: 'method_not_allowed' });

    const recordGet = await handleRecord(contextOf('GET', '', { DB: db }), FIXED_NOW);
    expect(recordGet.status).toBe(405);
    expect(recordGet.headers.Allow).toBe('POST');
    expect(recordGet.body).toEqual({ ok: false, error: 'method_not_allowed' });
  });

  it('POST /api/record 400: invalid_body · invalid_mbti · invalid_score', async () => {
    const db = new FakeD1();

    const badBody = await handleRecord(contextOf('POST', '{bad', { DB: db }), FIXED_NOW);
    expect(badBody.status).toBe(400);
    expect(badBody.body).toEqual({ ok: false, error: 'invalid_body' });

    const badMbti = await handleRecord(
      contextOf('POST', '{"mbti":"ABCD","score":50}', { DB: db }),
      FIXED_NOW,
    );
    expect(badMbti.status).toBe(400);
    expect(badMbti.body).toEqual({ ok: false, error: 'invalid_mbti' });

    const badScore = await handleRecord(
      contextOf('POST', '{"mbti":"ISTJ","score":101}', { DB: db }),
      FIXED_NOW,
    );
    expect(badScore.status).toBe(400);
    expect(badScore.body).toEqual({ ok: false, error: 'invalid_score' });

    // 잘못된 요청은 DB를 건드리지 않는다.
    expect(db.batchCalls).toBe(0);
    expect(db.calls).toHaveLength(0);
  });

  it('env.DB 바인딩 없음 → 503 db_unavailable (GET·POST 모두)', async () => {
    const rankingNoDb = await handleRanking(contextOf('GET', '', undefined), FIXED_NOW);
    expect(rankingNoDb.status).toBe(503);
    expect(rankingNoDb.body).toEqual({ ok: false, error: 'db_unavailable' });

    const rankingEmptyEnv = await handleRanking(contextOf('GET', '', {}), FIXED_NOW);
    expect(rankingEmptyEnv.status).toBe(503);

    const recordNoDb = await handleRecord(
      contextOf('POST', '{"mbti":"ISTJ","score":50}', {}),
      FIXED_NOW,
    );
    expect(recordNoDb.status).toBe(503);
    expect(recordNoDb.body).toEqual({ ok: false, error: 'db_unavailable' });
  });

  it('D1 오류 → 503 db_unavailable, 내부 정보(스택·SQL) 노출 금지', async () => {
    const dbPrepare = new FakeD1();
    dbPrepare.throwOn = 'prepare';
    const r1 = await handleRanking(contextOf('GET', '', { DB: dbPrepare }), FIXED_NOW);
    expect(r1.status).toBe(503);
    expect(r1.body).toEqual({ ok: false, error: 'db_unavailable' });

    const dbAll = new FakeD1();
    dbAll.throwOn = 'all';
    const r2 = await handleRanking(contextOf('GET', '', { DB: dbAll }), FIXED_NOW);
    expect(r2.status).toBe(503);
    expect(r2.body).toEqual({ ok: false, error: 'db_unavailable' });

    const dbBatch = new FakeD1();
    dbBatch.throwOn = 'batch';
    const r3 = await handleRecord(
      contextOf('POST', '{"mbti":"ISTJ","score":50}', { DB: dbBatch }),
      FIXED_NOW,
    );
    expect(r3.status).toBe(503);
    expect(r3.body).toEqual({ ok: false, error: 'db_unavailable' });

    for (const result of [r1, r2, r3]) {
      const text = JSON.stringify(result.body);
      expect(text).not.toContain('SELECT');
      expect(text).not.toContain('INSERT');
      expect(text).not.toContain('Error');
      expect(text).not.toContain('stack');
    }
  });

  it('그 외 알 수 없는 오류 → 500 server_error', async () => {
    const broken = {
      get request() {
        throw new Error('unexpected boom');
      },
      env: { DB: new FakeD1() },
    } as unknown as PagesContext;

    const ranking = await handleRanking(broken, FIXED_NOW);
    expect(ranking.status).toBe(500);
    expect(ranking.body).toEqual({ ok: false, error: 'server_error' });

    const record = await handleRecord(broken, FIXED_NOW);
    expect(record.status).toBe(500);
    expect(record.body).toEqual({ ok: false, error: 'server_error' });
  });

  it('본문 읽기 실패는 400 invalid_body', async () => {
    const ctx: PagesContext = {
      request: {
        method: 'POST',
        text: async () => {
          throw new Error('body stream failed');
        },
      },
      env: { DB: new FakeD1() },
    };
    const result = await handleRecord(ctx, FIXED_NOW);
    expect(result.status).toBe(400);
    expect(result.body).toEqual({ ok: false, error: 'invalid_body' });
  });

  it('CORS 헤더를 내지 않는다', async () => {
    const db = new FakeD1();
    const contexts: PagesContext[] = [
      contextOf('GET', '', { DB: db }),
      contextOf('POST', '{"mbti":"ISTJ","score":1}', { DB: db }),
      contextOf('PUT', '', { DB: db }),
      contextOf('GET', '', undefined),
    ];
    const results = await Promise.all([
      handleRanking(contexts[0], FIXED_NOW),
      handleRecord(contexts[1], FIXED_NOW),
      handleRanking(contexts[2], FIXED_NOW),
      handleRanking(contexts[3], FIXED_NOW),
    ]);
    for (const result of results) {
      for (const key of Object.keys(result.headers)) {
        expect(key.toLowerCase().startsWith('access-control')).toBe(false);
      }
    }
  });
});

describe('Cloudflare Pages Functions 핸들러 (functions/api/*.ts)', () => {
  it('GET /api/ranking·POST /api/record가 JSON Response를 반환한다', async () => {
    const db = new FakeD1();

    const recordRes = await recordOnRequest(
      contextOf('POST', '{"mbti":"ENFJ","score":64}', { DB: db }),
    );
    expect(recordRes.status).toBe(200);
    expect(recordRes.headers.get('cache-control')).toBe('no-store');
    expect(recordRes.headers.get('content-type')).toContain('application/json');
    expect(recordRes.headers.get('access-control-allow-origin')).toBeNull();
    const recordJson = (await recordRes.json()) as { ok: true; ranking: RankingApiResponse };
    expect(recordJson.ok).toBe(true);
    expect(recordJson.ranking.total).toBe(1);
    expect(recordJson.ranking.types.ENFJ.sum).toBe(64);

    const rankingRes = await rankingOnRequest(contextOf('GET', '', { DB: db }));
    expect(rankingRes.status).toBe(200);
    expect(rankingRes.headers.get('cache-control')).toBe(RANKING_CACHE_CONTROL);
    const rankingJson = (await rankingRes.json()) as RankingApiResponse;
    expect(rankingJson.total).toBe(1);
    expect(rankingJson.histogram[64]).toBe(1);

    const methodRes = await rankingOnRequest(contextOf('DELETE', '', { DB: db }));
    expect(methodRes.status).toBe(405);
    expect(methodRes.headers.get('allow')).toBe('GET');
    const methodJson = (await methodRes.json()) as { ok: false; error: string };
    expect(methodJson).toEqual({ ok: false, error: 'method_not_allowed' });
  });
});
