import { describe, expect, it } from 'vitest';
import { MBTI_TYPES } from '../data/mbti';
import type { MbtiType } from '../data/mbti';
import { BASELINE_RANKING_STATS } from '../data/rankingSeed';
import {
  LIVE_MIN_SAMPLE,
  RANK_TIERS,
  binHistogram,
  computeRankBadge,
  computeTypeRanking,
  getRankTier,
  mergeRankingStats,
  rankingStatsFromApi,
  resolveRankingStats,
} from './index';
import type { MbtiAggregate, RankingApiResponse, RankingStats } from './index';

function emptyAggregate(): MbtiAggregate {
  return { count: 0, sum: 0, bands: { escape: 0, mild: 0, fact: 0, fossil: 0 } };
}

function statsFromHistogram(
  histogram: number[],
  typesPatch: Partial<Record<MbtiType, MbtiAggregate>> = {},
): RankingStats {
  const types = {} as Record<MbtiType, MbtiAggregate>;
  for (const mbti of MBTI_TYPES) {
    types[mbti] = emptyAggregate();
  }
  for (const mbti of Object.keys(typesPatch) as MbtiType[]) {
    types[mbti] = typesPatch[mbti] as MbtiAggregate;
  }
  const total = histogram.reduce((acc, n) => acc + n, 0);
  return {
    source: 'live',
    total,
    sampleSize: total,
    updatedAt: null,
    today: { total: 0, topMbti: null },
    histogram,
    types,
  };
}

function apiResponse(overrides: Partial<RankingApiResponse> = {}): RankingApiResponse {
  const types = {} as Record<MbtiType, MbtiAggregate>;
  for (const mbti of MBTI_TYPES) {
    types[mbti] = emptyAggregate();
  }
  return {
    ok: true,
    total: 0,
    updatedAt: '2026-12-20T07:00:00.000Z',
    histogram: new Array<number>(101).fill(0),
    today: { total: 0, topMbti: null },
    types,
    ...overrides,
  };
}

/** total 100명에서 내 점수가 상위 p%가 되는 히스토그램. */
function histogramForTopPercent(p: number): number[] {
  const histogram = new Array<number>(101).fill(0);
  if (p >= 100) {
    histogram[100] = 99;
    histogram[0] = 1;
    return histogram;
  }
  histogram[100] = p - 1;
  histogram[99] = 1;
  histogram[0] = 100 - p;
  return histogram;
}

describe('RANK_TIERS · getRankTier (SPEC §16.1)', () => {
  it('6개 티어가 topPercent 오름차순으로 SPEC 표와 일치한다', () => {
    expect(RANK_TIERS).toHaveLength(6);
    expect(RANK_TIERS.map((t) => t.id)).toEqual(['challenger', 'diamond', 'gold', 'silver', 'bronze', 'mz']);
    expect(RANK_TIERS.map((t) => [t.minTopPercent, t.maxTopPercent])).toEqual([
      [1, 5],
      [6, 15],
      [16, 35],
      [36, 65],
      [66, 85],
      [86, 100],
    ]);
    expect(RANK_TIERS.map((t) => t.label)).toEqual([
      '꼰대 챌린저',
      '꼰대 다이아',
      '꼰대 골드',
      '꼰대 실버',
      '꼰대 브론즈',
      'MZ 새싹',
    ]);
    expect(RANK_TIERS.map((t) => t.emoji)).toEqual(['👑', '💎', '🏅', '🥈', '🥉', '🌱']);
    expect(RANK_TIERS[0].tagline).toBe('전국에서 손꼽히는 꼰대 — 훈화 한 편이 레전드');
    expect(RANK_TIERS[5].tagline).toBe('꼰대력 거의 없는 순수 MZ');
  });

  it('경계 5/6 · 15/16 · 35/36 · 65/66 · 85/86을 정확히 매핑한다', () => {
    const cases: Array<[number, string]> = [
      [1, 'challenger'],
      [5, 'challenger'],
      [6, 'diamond'],
      [15, 'diamond'],
      [16, 'gold'],
      [35, 'gold'],
      [36, 'silver'],
      [65, 'silver'],
      [66, 'bronze'],
      [85, 'bronze'],
      [86, 'mz'],
      [100, 'mz'],
    ];
    for (const [percent, id] of cases) {
      expect(getRankTier(percent).id, `${percent}%`).toBe(id);
    }
  });

  it('1~100 범위 밖은 클램프한다', () => {
    expect(getRankTier(0).id).toBe('challenger');
    expect(getRankTier(-50).id).toBe('challenger');
    expect(getRankTier(101).id).toBe('mz');
    expect(getRankTier(9999).id).toBe('mz');
  });
});

describe('computeRankBadge (SPEC §16.1 · §16.6)', () => {
  it('결정적이고 입력 통계를 변경하지 않는다', () => {
    const stats = BASELINE_RANKING_STATS;
    const before = JSON.stringify(stats);
    const first = computeRankBadge('ISTJ', 72, stats);
    const second = computeRankBadge('ISTJ', 72, stats);
    expect(second).toEqual(first);
    expect(JSON.stringify(stats)).toBe(before);
  });

  it('티어 경계(5/6, 15/16, 35/36, 65/66, 85/86)를 topPercent 계산으로 통과한다', () => {
    const cases: Array<[number, string]> = [
      [1, 'challenger'],
      [5, 'challenger'],
      [6, 'diamond'],
      [15, 'diamond'],
      [16, 'gold'],
      [35, 'gold'],
      [36, 'silver'],
      [65, 'silver'],
      [66, 'bronze'],
      [85, 'bronze'],
      [86, 'mz'],
      [100, 'mz'],
    ];
    for (const [percent, id] of cases) {
      const histogram = histogramForTopPercent(percent);
      const score = percent >= 100 ? 0 : 99;
      const badge = computeRankBadge('ISTJ', score, statsFromHistogram(histogram));
      expect(badge.topPercent, `${percent}%`).toBe(percent);
      expect(badge.total).toBe(100);
      expect(badge.tier, `${percent}%`).toBe(id);
    }
  });

  it('최상위 1%: rank 1, topPercent 1, 꼰대 챌린저', () => {
    const histogram = new Array<number>(101).fill(0);
    histogram[100] = 1;
    const badge = computeRankBadge('ENTJ', 100, statsFromHistogram(histogram));
    expect(badge.rank).toBe(1);
    expect(badge.total).toBe(1);
    expect(badge.topPercent).toBe(100);
    expect(badge.tier).toBe('mz');

    const hundred = new Array<number>(101).fill(0);
    hundred[100] = 1;
    hundred[0] = 99;
    const top = computeRankBadge('ENTJ', 100, statsFromHistogram(hundred));
    expect(top.rank).toBe(1);
    expect(top.total).toBe(100);
    expect(top.topPercent).toBe(1);
    expect(top.tier).toBe('challenger');
    expect(top.tierLabel).toBe('꼰대 챌린저');
    expect(top.tierEmoji).toBe('👑');
  });

  it('최하위 100%: 점수 0, 100명 중 최하위', () => {
    const histogram = new Array<number>(101).fill(0);
    histogram[100] = 99;
    histogram[0] = 1;
    const badge = computeRankBadge('INFP', 0, statsFromHistogram(histogram));
    expect(badge.rank).toBe(100);
    expect(badge.topPercent).toBe(100);
    expect(badge.tier).toBe('mz');
    expect(badge.tierLabel).toBe('MZ 새싹');
  });

  it('동점 공동 순위: 나보다 높은 점수 인원만 센다', () => {
    const histogram = new Array<number>(101).fill(0);
    histogram[80] = 1;
    histogram[70] = 2;
    histogram[60] = 3;
    const stats = statsFromHistogram(histogram);
    const at70 = computeRankBadge('ISTJ', 70, stats);
    expect(at70.rank).toBe(2);
    expect(at70.total).toBe(6);
    // ceil(2/6*100) = 34 → gold
    expect(at70.topPercent).toBe(34);
    expect(at70.tier).toBe('gold');

    const at60 = computeRankBadge('ISTJ', 60, stats);
    expect(at60.rank).toBe(4);
    // ceil(4/6*100) = 67 → bronze
    expect(at60.topPercent).toBe(67);
    expect(at60.tier).toBe('bronze');

    const top = computeRankBadge('ISTJ', 80, stats);
    expect(top.rank).toBe(1);
    expect(top.topPercent).toBe(17);
  });

  it('표본 1명이면 rank 1, topPercent 100(하위 100%)', () => {
    const histogram = new Array<number>(101).fill(0);
    histogram[50] = 1;
    const badge = computeRankBadge('ISFJ', 50, statsFromHistogram(histogram));
    expect(badge.rank).toBe(1);
    expect(badge.total).toBe(1);
    expect(badge.topPercent).toBe(100);
    expect(badge.tier).toBe('mz');
  });

  it('typeCompare: above / below / even과 유형 평균 소수 1자리', () => {
    const types: Partial<Record<MbtiType, MbtiAggregate>> = {
      ISTJ: { count: 3, sum: 181, bands: { escape: 0, mild: 2, fact: 1, fossil: 0 } }, // avg 60.333…
      ENFP: { count: 4, sum: 240, bands: { escape: 0, mild: 4, fact: 0, fossil: 0 } }, // avg 60
      INFP: emptyAggregate(),
    };
    const stats = statsFromHistogram(new Array<number>(101).fill(0), types);

    const below = computeRankBadge('ISTJ', 60, stats);
    expect(below.typeAvg).toBe(60.3);
    expect(below.typeDiff).toBe(-0.3);
    expect(below.typeCompare).toBe('below');

    const above = computeRankBadge('ISTJ', 61, stats);
    expect(above.typeDiff).toBe(0.7);
    expect(above.typeCompare).toBe('above');

    const even = computeRankBadge('ENFP', 60, stats);
    expect(even.typeAvg).toBe(60);
    expect(even.typeDiff).toBe(0);
    expect(even.typeCompare).toBe('even');

    const noCount = computeRankBadge('INFP', 55, stats);
    expect(noCount.typeAvg).toBe(0);
    expect(noCount.typeDiff).toBe(0);
    expect(noCount.typeCompare).toBe('even');

    // -0이 나오지 않는다.
    const roundToZero = statsFromHistogram(new Array<number>(101).fill(0), {
      ISFJ: { count: 100, sum: 6004, bands: { escape: 0, mild: 0, fact: 100, fossil: 0 } },
    });
    const nearZero = computeRankBadge('ISFJ', 60, roundToZero);
    expect(Object.is(nearZero.typeDiff, -0)).toBe(false);
    expect(nearZero.typeDiff).toBe(0);
    expect(nearZero.typeCompare).toBe('even');
  });

  it('source는 입력 통계의 source를 따라간다', () => {
    const stats = statsFromHistogram(new Array<number>(101).fill(0));
    expect(computeRankBadge('ISTJ', 50, stats).source).toBe('live');
    expect(computeRankBadge('ISTJ', 50, BASELINE_RANKING_STATS).source).toBe('seed');
    expect(computeRankBadge('ISTJ', 50, BASELINE_RANKING_STATS).typeRank).toBeGreaterThanOrEqual(1);
  });
});

describe('computeTypeRanking (SPEC §16.1)', () => {
  it('16행 1→16위, 평균 내림차순 → 참여자 수 내림차순 → 코드 사전순', () => {
    const types: Partial<Record<MbtiType, MbtiAggregate>> = {
      ISTJ: { count: 10, sum: 600, bands: { escape: 1, mild: 2, fact: 5, fossil: 2 } },
      ESTJ: { count: 10, sum: 600, bands: { escape: 1, mild: 2, fact: 5, fossil: 2 } },
      ENTJ: { count: 5, sum: 300, bands: { escape: 0, mild: 1, fact: 3, fossil: 1 } },
      INTJ: { count: 20, sum: 1200, bands: { escape: 2, mild: 3, fact: 10, fossil: 5 } },
      ENFP: emptyAggregate(),
      INFP: emptyAggregate(),
    };
    const stats = statsFromHistogram(new Array<number>(101).fill(0), types);
    const rows = computeTypeRanking(stats);

    expect(rows).toHaveLength(16);
    expect(rows.map((r) => r.rank)).toEqual(Array.from({ length: 16 }, (_, i) => i + 1));
    expect(new Set(rows.map((r) => r.mbti)).size).toBe(16);

    // 평균 60 동률: count 20 INTJ → count 10 ESTJ·ISTJ(코드순) → count 5 ENTJ
    expect(rows.slice(0, 4).map((r) => r.mbti)).toEqual(['INTJ', 'ESTJ', 'ISTJ', 'ENTJ']);
    expect(rows[0].avgScore).toBe(60);
    expect(rows[0].count).toBe(20);

    // count 0 유형은 평균 0으로 맨 뒤, 코드 사전순
    const zeroRows = rows.filter((r) => r.count === 0);
    expect(zeroRows).toHaveLength(12);
    expect(zeroRows[0].avgScore).toBe(0);
    const zeroCodes = zeroRows.map((r) => r.mbti);
    expect(zeroCodes).toEqual([...zeroCodes].sort());

    // 1위 👑 꼰대 화석 왕좌, 16위 🐣 단톡방 막내, 그 외 null
    expect(rows[0].badge).toBe('crown');
    expect(rows[0].badgeEmoji).toBe('👑');
    expect(rows[0].badgeLabel).toBe('꼰대 화석 왕좌');
    expect(rows[15].badge).toBe('baby');
    expect(rows[15].badgeEmoji).toBe('🐣');
    expect(rows[15].badgeLabel).toBe('단톡방 막내');
    for (const row of rows.slice(1, 15)) {
      expect(row.badge).toBeNull();
      expect(row.badgeEmoji).toBeNull();
      expect(row.badgeLabel).toBeNull();
    }

    // bandRates = round1(band/count*100), count 0 → 0
    expect(rows[0].bandCounts).toEqual({ escape: 2, mild: 3, fact: 10, fossil: 5 });
    expect(rows[0].bandRates).toEqual({ escape: 10, mild: 15, fact: 50, fossil: 25 });
    expect(rows[1].bandRates).toEqual({ escape: 10, mild: 20, fact: 50, fossil: 20 });
    expect(rows[15].bandRates).toEqual({ escape: 0, mild: 0, fact: 0, fossil: 0 });
  });

  it('시드 분포의 1위는 👑, 16위는 🐣', () => {
    const rows = computeTypeRanking(BASELINE_RANKING_STATS);
    expect(rows).toHaveLength(16);
    expect(rows[0].badge).toBe('crown');
    expect(rows[15].badge).toBe('baby');
    // 평균 내림차순
    for (let i = 1; i < rows.length; i++) {
      expect(rows[i - 1].avgScore).toBeGreaterThanOrEqual(rows[i].avgScore);
    }
  });
});

describe('rankingStatsFromApi · mergeRankingStats · resolveRankingStats (SPEC §16.6)', () => {
  it('rankingStatsFromApi: source live, sampleSize = total, 깊은 복사', () => {
    const res = apiResponse({
      total: 120,
      histogram: new Array<number>(101).fill(0).map((_, i) => (i === 50 ? 120 : 0)),
      types: {
        ...apiResponse().types,
        ISTJ: { count: 120, sum: 6000, bands: { escape: 0, mild: 60, fact: 60, fossil: 0 } },
      },
      today: { total: 7, topMbti: 'ISTJ' },
    });
    const stats = rankingStatsFromApi(res);
    expect(stats.source).toBe('live');
    expect(stats.total).toBe(120);
    expect(stats.sampleSize).toBe(120);
    expect(stats.updatedAt).toBe(res.updatedAt);
    expect(stats.today).toEqual({ total: 7, topMbti: 'ISTJ' });
    expect(stats.types.ISTJ).toEqual({ count: 120, sum: 6000, bands: { escape: 0, mild: 60, fact: 60, fossil: 0 } });
    expect(stats.histogram[50]).toBe(120);

    stats.histogram[50] = 999;
    stats.types.ISTJ.bands.mild = 999;
    expect(res.histogram[50]).toBe(120);
    expect(res.types.ISTJ.bands.mild).toBe(60);
  });

  it('mergeRankingStats: 히스토그램·유형별 count/sum/bands를 더하고 source는 호출부 지정', () => {
    const a = statsFromHistogram(
      new Array<number>(101).fill(0).map((_, i) => (i === 30 ? 2 : 0)),
      { ISTJ: { count: 2, sum: 60, bands: { escape: 0, mild: 2, fact: 0, fossil: 0 } } },
    );
    const b: RankingStats = {
      ...statsFromHistogram(
        new Array<number>(101).fill(0).map((_, i) => (i === 70 ? 3 : 0)),
        { ISTJ: { count: 3, sum: 210, bands: { escape: 0, mild: 0, fact: 3, fossil: 0 } } },
      ),
      source: 'seed',
      updatedAt: '2026-12-20T08:00:00.000Z',
      today: { total: 3, topMbti: 'ISTJ' },
    };
    const merged = mergeRankingStats(a, b, 'seed');
    expect(merged.source).toBe('seed');
    expect(merged.total).toBe(5);
    expect(merged.sampleSize).toBe(5);
    expect(merged.histogram[30]).toBe(2);
    expect(merged.histogram[70]).toBe(3);
    expect(merged.types.ISTJ).toEqual({
      count: 5,
      sum: 270,
      bands: { escape: 0, mild: 2, fact: 3, fossil: 0 },
    });
    expect(merged.types.ENFP).toEqual(emptyAggregate());
    expect(merged.updatedAt).toBe('2026-12-20T08:00:00.000Z');
    expect(merged.today).toEqual({ total: 3, topMbti: 'ISTJ' });
  });

  it('resolveRankingStats: null/undefined → 시드 (source seed, sampleSize 0, total 1600)', () => {
    for (const value of [null, undefined]) {
      const stats = resolveRankingStats(value);
      expect(stats.source).toBe('seed');
      expect(stats.sampleSize).toBe(0);
      expect(stats.total).toBe(1600);
      expect(stats.updatedAt).toBeNull();
      expect(stats.today).toEqual({ total: 0, topMbti: null });
      expect(stats).toBe(BASELINE_RANKING_STATS);
    }
  });

  it('실측 total < 100 → 시드 + 실측 합산 보정(source seed, sampleSize = 실측 total)', () => {
    const histogram = new Array<number>(101).fill(0);
    histogram[70] = 50;
    const res = apiResponse({
      total: 50,
      histogram,
      types: {
        ...apiResponse().types,
        ISTJ: { count: 50, sum: 3500, bands: { escape: 0, mild: 0, fact: 50, fossil: 0 } },
      },
      today: { total: 12, topMbti: 'ISTJ' },
    });
    const stats = resolveRankingStats(res);
    expect(stats.source).toBe('seed');
    expect(stats.sampleSize).toBe(50);
    expect(stats.total).toBe(1650);
    expect(stats.histogram[70]).toBe(BASELINE_RANKING_STATS.histogram[70] + 50);
    expect(stats.histogram.reduce((acc, n) => acc + n, 0)).toBe(1650);
    expect(stats.types.ISTJ.count).toBe(BASELINE_RANKING_STATS.types.ISTJ.count + 50);
    expect(stats.types.ISTJ.sum).toBe(BASELINE_RANKING_STATS.types.ISTJ.sum + 3500);
    expect(stats.types.ISTJ.bands.fact).toBe(BASELINE_RANKING_STATS.types.ISTJ.bands.fact + 50);
    expect(stats.today).toEqual({ total: 12, topMbti: 'ISTJ' });
    expect(stats.updatedAt).toBe(res.updatedAt);

    // 경계 99명까지 보정
    const res99 = apiResponse({
      total: 99,
      histogram: new Array<number>(101).fill(0).map((_, i) => (i === 10 ? 99 : 0)),
    });
    const stats99 = resolveRankingStats(res99);
    expect(stats99.source).toBe('seed');
    expect(stats99.sampleSize).toBe(99);
    expect(stats99.total).toBe(1699);
  });

  it('실측 total ≥ 100(LIVE_MIN_SAMPLE) → 실측만 사용(source live, sampleSize = total)', () => {
    expect(LIVE_MIN_SAMPLE).toBe(100);
    for (const total of [100, 150]) {
      const histogram = new Array<number>(101).fill(0);
      histogram[55] = total;
      const res = apiResponse({ total, histogram });
      const stats = resolveRankingStats(res);
      expect(stats.source).toBe('live');
      expect(stats.total).toBe(total);
      expect(stats.sampleSize).toBe(total);
      expect(stats.histogram[55]).toBe(total);
      expect(stats.types.ISTJ.count).toBe(0);
    }
  });
});

describe('시드 분포 BASELINE_RANKING_STATS (SPEC §16.6)', () => {
  it('메타: source seed, sampleSize 0, updatedAt null, today 비어 있음', () => {
    expect(BASELINE_RANKING_STATS.source).toBe('seed');
    expect(BASELINE_RANKING_STATS.sampleSize).toBe(0);
    expect(BASELINE_RANKING_STATS.updatedAt).toBeNull();
    expect(BASELINE_RANKING_STATS.today).toEqual({ total: 0, topMbti: null });
  });

  it('total 1,600 · 16유형 각 100명 · 히스토그램 길이 101 합 1,600', () => {
    expect(BASELINE_RANKING_STATS.total).toBe(1600);
    expect(BASELINE_RANKING_STATS.histogram).toHaveLength(101);
    expect(BASELINE_RANKING_STATS.histogram.reduce((acc, n) => acc + n, 0)).toBe(1600);
    for (const n of BASELINE_RANKING_STATS.histogram) {
      expect(Number.isInteger(n)).toBe(true);
      expect(n).toBeGreaterThanOrEqual(0);
    }

    let typeTotal = 0;
    for (const mbti of MBTI_TYPES) {
      const agg = BASELINE_RANKING_STATS.types[mbti];
      expect(agg.count, mbti).toBe(100);
      typeTotal += agg.count;
      const bandSum = agg.bands.escape + agg.bands.mild + agg.bands.fact + agg.bands.fossil;
      expect(bandSum, mbti).toBe(agg.count);
      for (const value of Object.values(agg.bands)) {
        expect(Number.isInteger(value)).toBe(true);
        expect(value).toBeGreaterThanOrEqual(0);
      }
      expect(Number.isInteger(agg.sum)).toBe(true);
      expect(agg.sum).toBeGreaterThanOrEqual(0);
      expect(agg.sum).toBeLessThanOrEqual(100 * agg.count);
    }
    expect(typeTotal).toBe(1600);
  });

  it('유형별 기준 평균이 서로 다르고 대략 38~72% 범위다 (ISTJ·ESTJ·ENTJ 상위, ENFP·ESFP·INFP 하위)', () => {
    const means = MBTI_TYPES.map((m) => BASELINE_RANKING_STATS.types[m].sum / BASELINE_RANKING_STATS.types[m].count);
    expect(new Set(means.map((m) => m.toFixed(2))).size).toBe(16);
    for (const mean of means) {
      expect(mean).toBeGreaterThanOrEqual(38);
      expect(mean).toBeLessThanOrEqual(72);
    }
    const avg = (m: MbtiType) =>
      BASELINE_RANKING_STATS.types[m].sum / BASELINE_RANKING_STATS.types[m].count;
    expect(avg('ENTJ')).toBeGreaterThan(60);
    expect(avg('ESTJ')).toBeGreaterThan(60);
    expect(avg('ISTJ')).toBeGreaterThan(60);
    expect(avg('ENFP')).toBeLessThan(50);
    expect(avg('ESFP')).toBeLessThan(50);
    expect(avg('INFP')).toBeLessThan(50);
    expect(avg('ENTJ')).toBeGreaterThan(avg('INFP'));
  });

  it('결정적: 모듈을 다시 불러도 같은 값이며 시드 통계로 computeRankBadge가 값을 낸다', () => {
    const badge = computeRankBadge('ISTJ', 72, BASELINE_RANKING_STATS);
    expect(badge.source).toBe('seed');
    expect(badge.total).toBe(1600);
    expect(badge.rank).toBeGreaterThanOrEqual(1);
    expect(badge.topPercent).toBeGreaterThanOrEqual(1);
    expect(badge.topPercent).toBeLessThanOrEqual(100);
    expect(badge.typeRank).toBeGreaterThanOrEqual(1);
    expect(badge.typeRank).toBeLessThanOrEqual(16);
  });
});

describe('binHistogram (SPEC §16.1)', () => {
  it('기본 11구간: 0~9, 10~19, …, 90~99, 100~100 (마지막 100 포함, 합 = total)', () => {
    const bins = binHistogram(BASELINE_RANKING_STATS.histogram);
    expect(bins).toHaveLength(11);
    expect(bins.map((b) => b.index)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    expect(bins.map((b) => [b.from, b.to])).toEqual([
      [0, 9],
      [10, 19],
      [20, 29],
      [30, 39],
      [40, 49],
      [50, 59],
      [60, 69],
      [70, 79],
      [80, 89],
      [90, 99],
      [100, 100],
    ]);
    expect(bins.reduce((acc, b) => acc + b.count, 0)).toBe(1600);
    for (let i = 0; i < 11; i++) {
      const expected = BASELINE_RANKING_STATS.histogram
        .slice(bins[i].from, bins[i].to + 1)
        .reduce((acc, n) => acc + n, 0);
      expect(bins[i].count).toBe(expected);
    }
  });

  it('100점은 마지막 구간에 포함되고 각 구간 합 = total', () => {
    const histogram = new Array<number>(101).fill(0);
    histogram[0] = 2;
    histogram[9] = 3;
    histogram[10] = 4;
    histogram[99] = 5;
    histogram[100] = 6;
    const bins = binHistogram(histogram);
    expect(bins[0].count).toBe(5);
    expect(bins[1].count).toBe(4);
    expect(bins[9].count).toBe(5);
    expect(bins[10].count).toBe(6);
    expect(bins.reduce((acc, b) => acc + b.count, 0)).toBe(20);
  });

  it('임의 bins 개수에서도 합 = total이고 0~100을 빈틈없이 덮는다', () => {
    for (const binsCount of [1, 5, 10, 20, 101]) {
      const bins = binHistogram(BASELINE_RANKING_STATS.histogram, binsCount);
      expect(bins).toHaveLength(binsCount);
      expect(bins[0].from).toBe(0);
      expect(bins[bins.length - 1].to).toBe(100);
      for (let i = 1; i < bins.length; i++) {
        expect(bins[i].from).toBe(bins[i - 1].to + 1);
      }
      expect(bins.reduce((acc, b) => acc + b.count, 0)).toBe(1600);
    }
  });
});
