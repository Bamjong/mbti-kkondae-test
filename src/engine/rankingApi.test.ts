import { afterEach, describe, expect, it, vi } from 'vitest';
import { MBTI_TYPES } from '../data/mbti';
import type { MbtiType } from '../data/mbti';
import { fetchRanking, recordResult } from './index';
import type { MbtiAggregate, RankingApiResponse } from './index';

function emptyAggregate(): MbtiAggregate {
  return { count: 0, sum: 0, bands: { escape: 0, mild: 0, fact: 0, fossil: 0 } };
}

function validResponse(overrides: Partial<RankingApiResponse> = {}): RankingApiResponse {
  const types = {} as Record<MbtiType, MbtiAggregate>;
  for (const mbti of MBTI_TYPES) {
    types[mbti] = emptyAggregate();
  }
  return {
    ok: true,
    total: 12,
    updatedAt: '2026-12-20T07:00:00.000Z',
    histogram: new Array<number>(101).fill(0),
    today: { total: 3, topMbti: 'ISTJ' },
    types,
    ...overrides,
  };
}

function jsonResponse(data: unknown, init: { ok?: boolean; status?: number } = {}) {
  return {
    ok: init.ok ?? true,
    status: init.status ?? 200,
    json: async () => data,
  };
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('fetchRanking (SPEC §16.5 · §16.6)', () => {
  it('GET /api/ranking 성공: 검증한 응답을 그대로 반환한다', async () => {
    const payload = validResponse();
    const fetchMock = vi.fn(async () => jsonResponse(payload));
    vi.stubGlobal('fetch', fetchMock);

    const result = await fetchRanking();
    expect(result).toEqual(payload);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, { method?: string }];
    expect(url).toBe('/api/ranking');
    expect(init.method).toBe('GET');
  });

  it('baseUrl의 끝 슬래시를 정리해 /api/ranking을 붙인다', async () => {
    const fetchMock = vi.fn(async () => jsonResponse(validResponse()));
    vi.stubGlobal('fetch', fetchMock);

    await fetchRanking({ baseUrl: 'https://kkondae.ustrust.stream/' });
    await fetchRanking({ baseUrl: 'https://kkondae.ustrust.stream' });
    const calls = fetchMock.mock.calls as unknown as Array<[string]>;
    expect(calls[0][0]).toBe('https://kkondae.ustrust.stream/api/ranking');
    expect(calls[1][0]).toBe('https://kkondae.ustrust.stream/api/ranking');
  });

  it('fetch 실패(네트워크 오류)는 throw 없이 null', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        throw new Error('network down');
      }),
    );
    await expect(fetchRanking()).resolves.toBeNull();
  });

  it('비200 응답은 null', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => jsonResponse(validResponse(), { ok: false, status: 500 })));
    await expect(fetchRanking()).resolves.toBeNull();

    vi.stubGlobal('fetch', vi.fn(async () => jsonResponse(validResponse(), { ok: false, status: 503 })));
    await expect(fetchRanking()).resolves.toBeNull();

    // ok가 true여도 200이 아니면 null
    vi.stubGlobal('fetch', vi.fn(async () => jsonResponse(validResponse(), { ok: true, status: 201 })));
    await expect(fetchRanking()).resolves.toBeNull();
  });

  it('JSON 파싱 오류는 null', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({
        ok: true,
        status: 200,
        json: async () => {
          throw new SyntaxError('bad json');
        },
      })),
    );
    await expect(fetchRanking()).resolves.toBeNull();
  });

  it('타임아웃(기본 2500ms) 시 AbortController로 중단하고 null', async () => {
    let aborted = false;
    const fetchMock = vi.fn(
      (_url: string, init?: { signal?: { addEventListener?: (type: string, cb: () => void) => void } }) =>
        new Promise((_resolve, reject) => {
          const signal = init?.signal;
          if (signal && typeof signal.addEventListener === 'function') {
            signal.addEventListener('abort', () => {
              aborted = true;
              reject(new Error('aborted'));
            });
          }
        }),
    );
    vi.stubGlobal('fetch', fetchMock);

    const started = Date.now();
    const result = await fetchRanking({ timeoutMs: 20 });
    expect(result).toBeNull();
    expect(aborted).toBe(true);
    expect(Date.now() - started).toBeLessThan(1000);
  });

  it('응답 성공 후 타이머를 정리한다(clearTimeout 호출)', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => jsonResponse(validResponse())));
    const timerGlobals = globalThis as unknown as {
      setTimeout: (handler: () => void, timeoutMs?: number) => unknown;
      clearTimeout: (handle: unknown) => void;
    };
    const setSpy = vi.spyOn(timerGlobals, 'setTimeout');
    const clearSpy = vi.spyOn(timerGlobals, 'clearTimeout');

    await fetchRanking();

    expect(setSpy).toHaveBeenCalled();
    expect(clearSpy).toHaveBeenCalled();
  });

  it('응답 셰이프 불량이면 null', async () => {
    const base = validResponse();
    const badPayloads: unknown[] = [
      null,
      [],
      'string',
      { ...base, ok: false },
      { ...base, ok: 'true' },
      { ...base, ok: undefined },
      { ...base, total: '12' },
      { ...base, total: -1 },
      { ...base, updatedAt: undefined },
      { ...base, histogram: new Array<number>(100).fill(0) },
      { ...base, histogram: [...base.histogram, 1] },
      { ...base, histogram: 'not-array' },
      { ...base, histogram: base.histogram.map((_, i) => (i === 0 ? 'x' : 0)) },
      { ...base, today: undefined },
      { ...base, today: { total: '3', topMbti: 'ISTJ' } },
      { ...base, today: { total: 3, topMbti: 'XXXX' } },
      { ...base, today: { total: 3 } },
      { ...base, types: undefined },
      { ...base, types: { ...base.types, ISTJ: undefined } },
      { ...base, types: { ...base.types, ISTJ: { count: -1, sum: 50, bands: { escape: 0, mild: 1, fact: 0, fossil: 0 } } } },
      { ...base, types: { ...base.types, ISTJ: { count: 1, sum: 50, bands: { escape: 0, mild: 1, fact: 0 } } } },
      { ...base, types: { ...base.types, ISTJ: { count: '1', sum: 50, bands: { escape: 0, mild: 1, fact: 0, fossil: 0 } } } },
    ];

    for (const payload of badPayloads) {
      vi.stubGlobal('fetch', vi.fn(async () => jsonResponse(payload)));
      await expect(fetchRanking(), JSON.stringify(payload)?.slice(0, 80)).resolves.toBeNull();
    }
  });

  it('today.topMbti가 null이면 정상 응답이다', async () => {
    const payload = validResponse({ today: { total: 0, topMbti: null } });
    vi.stubGlobal('fetch', vi.fn(async () => jsonResponse(payload)));
    await expect(fetchRanking()).resolves.toEqual(payload);
  });

  it('전역 fetch가 없어도 throw 없이 null', async () => {
    vi.stubGlobal('fetch', undefined);
    await expect(fetchRanking()).resolves.toBeNull();
  });
});

describe('recordResult (SPEC §16.5 · §16.6)', () => {
  it('POST /api/record { mbti, score } → 응답의 ranking을 반환한다', async () => {
    const ranking = validResponse({ total: 13 });
    const fetchMock = vi.fn(async () => jsonResponse({ ok: true, ranking }));
    vi.stubGlobal('fetch', fetchMock);

    const result = await recordResult('ISTJ', 72);
    expect(result).toEqual(ranking);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0] as unknown as [
      string,
      { method?: string; headers?: Record<string, string>; body?: string },
    ];
    expect(url).toBe('/api/record');
    expect(init.method).toBe('POST');
    expect(init.headers?.['Content-Type']).toBe('application/json');
    expect(JSON.parse(init.body as string)).toEqual({ mbti: 'ISTJ', score: 72 });
  });

  it('baseUrl을 반영한다', async () => {
    const fetchMock = vi.fn(async () => jsonResponse({ ok: true, ranking: validResponse() }));
    vi.stubGlobal('fetch', fetchMock);
    await recordResult('ENFP', 40, { baseUrl: 'https://kkondae.ustrust.stream/' });
    expect((fetchMock.mock.calls[0] as unknown as [string])[0]).toBe('https://kkondae.ustrust.stream/api/record');
  });

  it('실패·비200·JSON 오류·타임아웃·셰이프 불량이면 null', async () => {
    const ranking = validResponse();

    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        throw new Error('network');
      }),
    );
    await expect(recordResult('ISTJ', 72)).resolves.toBeNull();

    vi.stubGlobal('fetch', vi.fn(async () => jsonResponse({ ok: false, error: 'invalid_mbti' }, { ok: false, status: 400 })));
    await expect(recordResult('ISTJ', 72)).resolves.toBeNull();

    vi.stubGlobal('fetch', vi.fn(async () => jsonResponse({ ok: false, error: 'db_unavailable' })));
    await expect(recordResult('ISTJ', 72)).resolves.toBeNull();

    vi.stubGlobal('fetch', vi.fn(async () => jsonResponse({ ok: true })));
    await expect(recordResult('ISTJ', 72)).resolves.toBeNull();

    vi.stubGlobal('fetch', vi.fn(async () => jsonResponse({ ok: true, ranking: { ...ranking, histogram: [] } })));
    await expect(recordResult('ISTJ', 72)).resolves.toBeNull();

    vi.stubGlobal(
      'fetch',
      vi.fn(
        (_url: string, init?: { signal?: { addEventListener?: (type: string, cb: () => void) => void } }) =>
          new Promise((_resolve, reject) => {
            init?.signal?.addEventListener?.('abort', () => reject(new Error('aborted')));
          }),
      ),
    );
    await expect(recordResult('ISTJ', 72, { timeoutMs: 20 })).resolves.toBeNull();
  });

  it('잘못된 입력은 fetch하지 않고 null', async () => {
    const fetchMock = vi.fn(async () => jsonResponse({ ok: true, ranking: validResponse() }));
    vi.stubGlobal('fetch', fetchMock);

    await expect(recordResult('XXXX' as never, 50)).resolves.toBeNull();
    await expect(recordResult('ISTJ', 101)).resolves.toBeNull();
    await expect(recordResult('ISTJ', -1)).resolves.toBeNull();
    await expect(recordResult('ISTJ', 50.5)).resolves.toBeNull();
    await expect(recordResult('ISTJ', Number.NaN)).resolves.toBeNull();
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
