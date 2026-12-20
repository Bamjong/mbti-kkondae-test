import { vi } from 'vitest';
import type { MbtiType, RankingApiResponse } from '../engine';
import { MBTI_TYPES } from '../engine';

/** 테스트용 matchMedia — 기본은 reduced-motion 아님. */
export function mockMatchMedia(reduced: boolean): void {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    configurable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches: query === '(prefers-reduced-motion: reduce)' ? reduced : false,
      media: query,
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });
}

export interface LiveResponseOptions {
  total?: number;
  todayTotal?: number;
  todayTop?: MbtiType | null;
}

/** 실측 total ≥ 100 인 유효한 RankingApiResponse 픽스처. */
export function makeLiveResponse(opts: LiveResponseOptions = {}): RankingApiResponse {
  const total = opts.total ?? 120;
  const histogram = new Array<number>(101).fill(0);
  const highCount = Math.min(20, total);
  histogram[95] = highCount;
  histogram[40] = total - highCount;

  const types = {} as RankingApiResponse['types'];
  for (const m of MBTI_TYPES) {
    types[m] = { count: 0, sum: 0, bands: { escape: 0, mild: 0, fact: 0, fossil: 0 } };
  }
  const istjCount = Math.min(10, total);
  types.ISTJ = {
    count: istjCount,
    sum: istjCount * 62,
    bands: { escape: 0, mild: 0, fact: istjCount, fossil: 0 },
  };
  const rest = total - istjCount;
  types.ENFP = {
    count: rest,
    sum: rest * 40,
    bands: { escape: rest, mild: 0, fact: 0, fossil: 0 },
  };

  return {
    ok: true,
    total,
    updatedAt: '2026-12-21T00:00:00.000Z',
    histogram,
    today: {
      total: opts.todayTotal ?? 3,
      topMbti: opts.todayTop === undefined ? 'ISTJ' : opts.todayTop,
    },
    types,
  };
}

export interface RecordResponse {
  ok: true;
  ranking: RankingApiResponse;
}

export function makeRecordResponse(opts: LiveResponseOptions = {}): RecordResponse {
  return { ok: true, ranking: makeLiveResponse(opts) };
}

export function jsonResponse(data: unknown, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => data,
  };
}

type FetchInit = { method?: string; headers?: Record<string, string>; body?: string };

/** globalThis.fetch 스텁. handler가 반환한 값을 jsonResponse로 감싸지 않고 그대로 돌려준다. */
export function stubFetch(handler: (url: string, init?: FetchInit) => unknown | Promise<unknown>) {
  const fn = vi.fn(async (input: unknown, init?: FetchInit) => handler(String(input), init));
  vi.stubGlobal('fetch', fn);
  return fn;
}

/** fetch 호출 목록에서 특정 경로/메서드만 추려 본다. */
export function fetchCalls(fn: ReturnType<typeof stubFetch>): Array<{ url: string; method: string; body?: string }> {
  return fn.mock.calls.map((call) => ({
    url: String(call[0]),
    method: call[1]?.method ?? 'GET',
    body: call[1]?.body,
  }));
}
