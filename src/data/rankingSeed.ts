/**
 * 시드 기준 랭킹 분포 (SPEC §16.6).
 * API 미연결·실패·표본 부족 시 프론트가 절대 깨지지 않도록 쓰는 폴백 통계.
 *
 * - 16유형 × 각 100명 = total 1,600
 * - 난수 없이 결정적 해시 공식으로 유형별로 서로 다른 기준 평균(대략 38~72%)과
 *   0~100 점수 분포를 만든다.
 * - `source: 'seed'`, `sampleSize: 0`, `updatedAt: null`, `today: { total: 0, topMbti: null }`.
 */

import type { BandId } from './bands';
import { MBTI_TYPES } from './mbti';
import type { MbtiType } from './mbti';
import type { MbtiAggregate, RankingStats } from '../engine/ranking';

/** 유형별 기준 평균 꼰대력(%). 유형 성향을 반영해 서로 다른 값을 쓴다. */
const TYPE_BASE_MEANS: Record<MbtiType, number> = {
  ISTJ: 68,
  ESTJ: 70,
  ENTJ: 72,
  INTJ: 65,
  ISFJ: 62,
  INFJ: 57,
  ENFJ: 55,
  ESFJ: 54,
  ENTP: 50,
  INTP: 48,
  ISTP: 46,
  ESTP: 45,
  ESFP: 44,
  ISFP: 42,
  ENFP: 41,
  INFP: 40,
};

const SEED_PER_TYPE = 100;
const SEED_TOTAL = MBTI_TYPES.length * SEED_PER_TYPE;
/** 기준 분포의 표준편차(점). */
const SEED_SPREAD = 15;

/** 정수 해시 → [0, 1) 결정적 난수(엔진·플랫폼 무관하게 같은 값). */
function hashUnit(seed: number): number {
  let x = seed >>> 0;
  x = Math.imul(x ^ (x >>> 16), 0x45d9f3b) >>> 0;
  x = Math.imul(x ^ (x >>> 16), 0x45d9f3b) >>> 0;
  x = (x ^ (x >>> 16)) >>> 0;
  return x / 4294967296;
}

function bandForScore(score: number): BandId {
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

function emptyBands(): Record<BandId, number> {
  return { escape: 0, mild: 0, fact: 0, fossil: 0 };
}

function buildBaselineRankingStats(): RankingStats {
  const histogram = new Array<number>(101).fill(0);
  const types = {} as Record<MbtiType, MbtiAggregate>;

  MBTI_TYPES.forEach((mbti, typeIndex) => {
    const mean = TYPE_BASE_MEANS[mbti];
    const bands = emptyBands();
    let count = 0;
    let sum = 0;

    for (let i = 0; i < SEED_PER_TYPE; i++) {
      const base = (typeIndex * SEED_PER_TYPE + i) * 3 + 1;
      // 세 개의 균등 난수 합(중심극한정리)으로 종 모양 분포를 만든다.
      const bell = (hashUnit(base) + hashUnit(base + 1) + hashUnit(base + 2) - 1.5) / 0.5;
      const raw = Math.round(mean + SEED_SPREAD * bell);
      const score = raw < 0 ? 0 : raw > 100 ? 100 : raw;
      histogram[score] += 1;
      bands[bandForScore(score)] += 1;
      count += 1;
      sum += score;
    }

    types[mbti] = { count, sum, bands };
  });

  return {
    source: 'seed',
    total: SEED_TOTAL,
    sampleSize: 0,
    updatedAt: null,
    today: { total: 0, topMbti: null },
    histogram,
    types,
  };
}

export const BASELINE_RANKING_STATS: RankingStats = buildBaselineRankingStats();
