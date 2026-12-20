/**
 * 전국 MBTI 꼰대 랭킹·티어·백분위 계산 로직 (SPEC §16.1 · §16.6).
 * 순수 함수, 결정적, 런타임 의존성 0.
 */

import type { BandId } from '../data/bands';
import { MBTI_TYPES } from '../data/mbti';
import type { MbtiType } from '../data/mbti';
import { BASELINE_RANKING_STATS } from '../data/rankingSeed';

export type RankTierId = 'challenger' | 'diamond' | 'gold' | 'silver' | 'bronze' | 'mz';

export interface RankTier {
  id: RankTierId;
  /** "꼰대 챌린저" … */
  label: string;
  /** "👑" … */
  emoji: string;
  /** 1, 6, 16, 36, 66, 86 */
  minTopPercent: number;
  /** 5, 15, 35, 65, 85, 100 */
  maxTopPercent: number;
  tagline: string;
}

/** topPercent 오름차순 6개 (§16.1 표). */
export const RANK_TIERS: readonly RankTier[] = [
  {
    id: 'challenger',
    label: '꼰대 챌린저',
    emoji: '👑',
    minTopPercent: 1,
    maxTopPercent: 5,
    tagline: '전국에서 손꼽히는 꼰대 — 훈화 한 편이 레전드',
  },
  {
    id: 'diamond',
    label: '꼰대 다이아',
    emoji: '💎',
    minTopPercent: 6,
    maxTopPercent: 15,
    tagline: '단톡방 존재감 뿜뿜하는 상위권 꼰대',
  },
  {
    id: 'gold',
    label: '꼰대 골드',
    emoji: '🏅',
    minTopPercent: 16,
    maxTopPercent: 35,
    tagline: '가끔 팩폭으로 분위기 싹 정리하는 실력파',
  },
  {
    id: 'silver',
    label: '꼰대 실버',
    emoji: '🥈',
    minTopPercent: 36,
    maxTopPercent: 65,
    tagline: '평균대에 안착한 평범한 꼰대력',
  },
  {
    id: 'bronze',
    label: '꼰대 브론즈',
    emoji: '🥉',
    minTopPercent: 66,
    maxTopPercent: 85,
    tagline: '요즘 애들 말도 통하는 중간층',
  },
  {
    id: 'mz',
    label: 'MZ 새싹',
    emoji: '🌱',
    minTopPercent: 86,
    maxTopPercent: 100,
    tagline: '꼰대력 거의 없는 순수 MZ',
  },
];

/** topPercent를 1~100으로 클램프한 뒤 티어를 매핑한다. */
export function getRankTier(topPercent: number): RankTier {
  const clamped = Number.isFinite(topPercent) ? Math.min(100, Math.max(1, topPercent)) : 100;
  for (const tier of RANK_TIERS) {
    if (clamped <= tier.maxTopPercent) {
      return tier;
    }
  }
  return RANK_TIERS[RANK_TIERS.length - 1];
}

export type RankingSource = 'live' | 'seed';

export interface MbtiAggregate {
  count: number;
  sum: number;
  bands: Record<BandId, number>;
}

export interface RankingApiResponse {
  ok: true;
  total: number;
  updatedAt: string;
  /** 길이 101 */
  histogram: number[];
  today: { total: number; topMbti: MbtiType | null };
  types: Record<MbtiType, MbtiAggregate>;
}

export interface RankingStats {
  source: RankingSource;
  /** 계산에 쓰는 유효 표본 수(시드 보정 포함) */
  total: number;
  /** 실측 참여 수(시드만이면 0) */
  sampleSize: number;
  updatedAt: string | null;
  today: { total: number; topMbti: MbtiType | null };
  /** 길이 101 */
  histogram: number[];
  types: Record<MbtiType, MbtiAggregate>;
}

/** 이 이상 실측이면 시드 없이 실측만 사용 */
export const LIVE_MIN_SAMPLE = 100;

function round1(value: number): number {
  const rounded = Math.round(value * 10) / 10;
  return Object.is(rounded, -0) ? 0 : rounded;
}

function compareCode(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

function cloneHistogram(histogram: readonly number[] | null | undefined): number[] {
  const out = new Array<number>(101).fill(0);
  if (Array.isArray(histogram)) {
    const limit = Math.min(101, histogram.length);
    for (let i = 0; i < limit; i++) {
      const value = histogram[i];
      out[i] = typeof value === 'number' && Number.isFinite(value) ? value : 0;
    }
  }
  return out;
}

function cloneTypes(types: Record<MbtiType, MbtiAggregate> | null | undefined): Record<MbtiType, MbtiAggregate> {
  const out = {} as Record<MbtiType, MbtiAggregate>;
  for (const mbti of MBTI_TYPES) {
    const agg = types?.[mbti];
    out[mbti] = {
      count: agg?.count ?? 0,
      sum: agg?.sum ?? 0,
      bands: {
        escape: agg?.bands?.escape ?? 0,
        mild: agg?.bands?.mild ?? 0,
        fact: agg?.bands?.fact ?? 0,
        fossil: agg?.bands?.fossil ?? 0,
      },
    };
  }
  return out;
}

/** API 응답 → RankingStats (source 'live', sampleSize = total) */
export function rankingStatsFromApi(res: RankingApiResponse): RankingStats {
  const histogram = cloneHistogram(res.histogram);
  const total = typeof res.total === 'number' && Number.isFinite(res.total) ? res.total : histogram.reduce((acc, n) => acc + n, 0);
  return {
    source: 'live',
    total,
    sampleSize: total,
    updatedAt: typeof res.updatedAt === 'string' ? res.updatedAt : null,
    today: {
      total: res.today?.total ?? 0,
      topMbti: res.today?.topMbti ?? null,
    },
    histogram,
    types: cloneTypes(res.types),
  };
}

/** 두 통계 합산(히스토그램·유형별 count/sum/bands 각각 더함, source는 호출부에서 지정) */
export function mergeRankingStats(a: RankingStats, b: RankingStats, source: RankingSource): RankingStats {
  const ha = cloneHistogram(a.histogram);
  const hb = cloneHistogram(b.histogram);
  const histogram = new Array<number>(101).fill(0);
  for (let i = 0; i < 101; i++) {
    histogram[i] = ha[i] + hb[i];
  }

  const ta = cloneTypes(a.types);
  const tb = cloneTypes(b.types);
  const types = {} as Record<MbtiType, MbtiAggregate>;
  for (const mbti of MBTI_TYPES) {
    types[mbti] = {
      count: ta[mbti].count + tb[mbti].count,
      sum: ta[mbti].sum + tb[mbti].sum,
      bands: {
        escape: ta[mbti].bands.escape + tb[mbti].bands.escape,
        mild: ta[mbti].bands.mild + tb[mbti].bands.mild,
        fact: ta[mbti].bands.fact + tb[mbti].bands.fact,
        fossil: ta[mbti].bands.fossil + tb[mbti].bands.fossil,
      },
    };
  }

  return {
    source,
    total: (a.total ?? 0) + (b.total ?? 0),
    sampleSize: (a.sampleSize ?? 0) + (b.sampleSize ?? 0),
    updatedAt: b.updatedAt ?? a.updatedAt ?? null,
    today: {
      total: (a.today?.total ?? 0) + (b.today?.total ?? 0),
      topMbti: b.today?.topMbti ?? a.today?.topMbti ?? null,
    },
    histogram,
    types,
  };
}

/**
 * 폴백 결정 규칙:
 * - null/undefined → BASELINE_RANKING_STATS (source 'seed', sampleSize 0, total 1600)
 * - 실측 total < 100 → 시드 + 실측 합산 보정(source 'seed', sampleSize = 실측 total)
 * - 실측 total ≥ 100 → 실측 그대로(source 'live', sampleSize = total)
 */
export function resolveRankingStats(res: RankingApiResponse | null | undefined): RankingStats {
  if (res === null || res === undefined) {
    return BASELINE_RANKING_STATS;
  }
  const live = rankingStatsFromApi(res);
  if (live.total < LIVE_MIN_SAMPLE) {
    const merged = mergeRankingStats(BASELINE_RANKING_STATS, live, 'seed');
    merged.sampleSize = live.total;
    return merged;
  }
  return live;
}

export interface RankBadge {
  mbti: MbtiType;
  score: number;
  /** 1 + 나보다 높은 점수 인원 (동점 공동 순위) */
  rank: number;
  total: number;
  /** 1~100 */
  topPercent: number;
  tier: RankTierId;
  tierLabel: string;
  tierEmoji: string;
  /** 내 MBTI의 16유형 중 순위(1~16) */
  typeRank: number;
  /** 소수 1자리 */
  typeAvg: number;
  /** score - typeAvgRaw, 소수 1자리 */
  typeDiff: number;
  typeCompare: 'above' | 'below' | 'even';
  source: RankingSource;
}

export interface TypeRankingRow {
  /** 1~16 */
  rank: number;
  mbti: MbtiType;
  /** 소수 1자리 */
  avgScore: number;
  count: number;
  bandCounts: Record<BandId, number>;
  /** 0~100 소수 1자리 */
  bandRates: Record<BandId, number>;
  badge: 'crown' | 'baby' | null;
  /** '👑' | '🐣' | null */
  badgeEmoji: string | null;
  /** '꼰대 화석 왕좌' | '단톡방 막내' | null */
  badgeLabel: string | null;
}

function bandRatesFor(count: number, bands: Record<BandId, number>): Record<BandId, number> {
  return {
    escape: count > 0 ? round1((bands.escape / count) * 100) : 0,
    mild: count > 0 ? round1((bands.mild / count) * 100) : 0,
    fact: count > 0 ? round1((bands.fact / count) * 100) : 0,
    fossil: count > 0 ? round1((bands.fossil / count) * 100) : 0,
  };
}

/** 16행, 1위→16위. typeAvgRaw 내림차순 → count 내림차순 → MBTI 코드 사전순. */
export function computeTypeRanking(stats: RankingStats): TypeRankingRow[] {
  const types = cloneTypes(stats.types);
  const items = MBTI_TYPES.map((mbti) => {
    const agg = types[mbti];
    const avgRaw = agg.count > 0 ? agg.sum / agg.count : 0;
    return { mbti, avgRaw, count: agg.count, bands: agg.bands };
  });

  items.sort((x, y) => {
    if (y.avgRaw !== x.avgRaw) {
      return y.avgRaw - x.avgRaw;
    }
    if (y.count !== x.count) {
      return y.count - x.count;
    }
    return compareCode(x.mbti, y.mbti);
  });

  return items.map((item, index) => {
    const rank = index + 1;
    const badge: TypeRankingRow['badge'] = rank === 1 ? 'crown' : rank === 16 ? 'baby' : null;
    return {
      rank,
      mbti: item.mbti,
      avgScore: round1(item.avgRaw),
      count: item.count,
      bandCounts: { ...item.bands },
      bandRates: bandRatesFor(item.count, item.bands),
      badge,
      badgeEmoji: badge === 'crown' ? '👑' : badge === 'baby' ? '🐣' : null,
      badgeLabel: badge === 'crown' ? '꼰대 화석 왕좌' : badge === 'baby' ? '단톡방 막내' : null,
    };
  });
}

export function computeRankBadge(mbti: MbtiType, score: number, stats: RankingStats): RankBadge {
  const histogram = cloneHistogram(stats.histogram);
  let total = 0;
  for (let s = 0; s <= 100; s++) {
    total += histogram[s];
  }

  const safeScore = typeof score === 'number' && Number.isFinite(score) ? score : 0;
  let higher = 0;
  for (let s = 0; s <= 100; s++) {
    if (s > safeScore) {
      higher += histogram[s];
    }
  }
  const rank = 1 + higher;
  const topPercent = total > 0 ? Math.min(100, Math.max(1, Math.ceil((rank / total) * 100))) : 100;
  const tier = getRankTier(topPercent);

  const typeRow = computeTypeRanking(stats).find((row) => row.mbti === mbti);
  const typeRank = typeRow?.rank ?? 16;

  const agg = stats.types?.[mbti];
  const count = agg?.count ?? 0;
  const sum = agg?.sum ?? 0;
  const typeAvgRaw = count > 0 ? sum / count : 0;
  const typeAvg = round1(typeAvgRaw);
  const typeDiff = count > 0 ? round1(safeScore - typeAvgRaw) : 0;
  const typeCompare: RankBadge['typeCompare'] = typeDiff > 0 ? 'above' : typeDiff < 0 ? 'below' : 'even';

  return {
    mbti,
    score: safeScore,
    rank,
    total,
    topPercent,
    tier: tier.id,
    tierLabel: tier.label,
    tierEmoji: tier.emoji,
    typeRank,
    typeAvg,
    typeDiff,
    typeCompare,
    source: stats.source,
  };
}

export interface HistogramBin {
  index: number;
  from: number;
  to: number;
  count: number;
}

/**
 * 전체 분포 히스토그램을 구간으로 묶는다.
 * 기본 11구간: 0~9, 10~19, …, 80~89, 90~100(마지막 구간은 100 포함). 합 = total.
 */
export function binHistogram(histogram: number[], bins: number = 11): HistogramBin[] {
  const hist = cloneHistogram(histogram);
  const binCount = Number.isInteger(bins) && bins > 0 ? Math.min(101, bins) : 11;
  const result: HistogramBin[] = [];

  if (binCount === 11) {
    for (let i = 0; i < 11; i++) {
      const from = i * 10;
      const to = i === 10 ? 100 : i * 10 + 9;
      let count = 0;
      for (let s = from; s <= to && s <= 100; s++) {
        count += hist[s];
      }
      result.push({ index: i, from, to, count });
    }
    return result;
  }

  for (let i = 0; i < binCount; i++) {
    const from = Math.floor((i * 101) / binCount);
    const to = i === binCount - 1 ? 100 : Math.floor(((i + 1) * 101) / binCount) - 1;
    let count = 0;
    for (let s = from; s <= to && s <= 100; s++) {
      count += hist[s];
    }
    result.push({ index: i, from, to, count });
  }
  return result;
}
