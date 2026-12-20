/**
 * MBTI별 꼰대 테스트 — 데이터·점수 엔진 공개 API (SPEC 섹션 5, #1 ↔ #2 계약 + v0.2 §12.4 확장).
 * 모두 순수 함수, 동일 입력 → 동일 출력, 런타임 의존성 0.
 */

export type { TestResult, TestResultInput } from './result';

export { calculateScore, getBand, detectMbti, getQuestionMax, getTotalMax } from './score';
export {
  encodeResultCode,
  decodeResultCode,
  getTestResult,
  getResultByCode,
  DEFAULT_BASE_URL,
} from './result';
export { buildShareText, buildShareUrl, parseNickname, buildChallengeUrl } from './share';
export { compareResults } from './compare';
export type { FriendComparison } from './compare';

// v0.5 랭킹·서열표 (#7)
export {
  RANK_TIERS,
  getRankTier,
  LIVE_MIN_SAMPLE,
  rankingStatsFromApi,
  mergeRankingStats,
  resolveRankingStats,
  computeRankBadge,
  computeTypeRanking,
  binHistogram,
} from './ranking';
export type {
  RankTierId,
  RankTier,
  RankingSource,
  MbtiAggregate,
  RankingApiResponse,
  RankingStats,
  RankBadge,
  TypeRankingRow,
  HistogramBin,
} from './ranking';
export { BASELINE_RANKING_STATS } from '../data/rankingSeed';
export { fetchRanking, recordResult } from './rankingApi';
export type { RankingApiOptions } from './rankingApi';
export {
  PARTY_MAX_ENTRIES,
  sortPartyRanking,
  encodePartyParam,
  parsePartyParam,
  buildPartyUrl,
  parsePartyInput,
  mergePartyEntries,
} from './party';
export type { PartyEntry, PartyRankRow } from './party';

// #2(FE)가 데이터와 타입을 한 곳에서 import할 수 있게 재노출한다.
export type { MbtiType, MbtiMeta } from '../data/mbti';
export { MBTI_TYPES, MBTI_META, isMbtiType, getMbtiMeta } from '../data/mbti';
export type { BandId, Band } from '../data/bands';
export { BANDS, BAND_IDS, BAND_MAP, getBandMeta } from '../data/bands';
export type { Question, Choice, QuestionCategory, MbtiLetter } from '../data/questions';
export { QUESTIONS, getQuestion } from '../data/questions';
export type { ResultCard, ResultCardKey } from '../data/results';
export { RESULT_CARDS, RESULT_CARD_LIST, getResultCard } from '../data/results';
export type { EncyclopediaEntry } from '../data/encyclopedia';
export { ENCYCLOPEDIA, getEncyclopediaEntry, SAMPLE_SCORE_BY_BAND } from '../data/encyclopedia';

// v0.5 사주 × 꼰대 팔자 풀이 (#9) — SPEC §16.8 (3)
export type {
  SajuElement,
  SajuCalendar,
  SajuRelation,
  SajuInput,
  SajuPillar,
  SajuChart,
  SajuFateInput,
  SajuFateResult,
  LunarDate,
  SolarDate,
  SolarTermName,
} from './saju';
export {
  calculateSaju,
  getCalendarYearGanji,
  buildPillar,
  SAJU_ELEMENT_ORDER,
  buildSajuFate,
  buildSajuShareText,
  buildSajuShareUrl,
  getSajuRelation,
  SAJU_DEFAULT_BASE_URL,
  solarToLunar,
  lunarToSolar,
  getSolarTermDate,
  getSolarTermDates,
  findSolarTermIndex,
  getLunarLeapMonth,
  getLunarMonthDays,
  SOLAR_TERM_NAMES,
  SAJU_MIN_YEAR,
  SAJU_MAX_YEAR,
} from './saju';
export type {
  SajuElementMeta,
  SajuCautionText,
  SajuLuckyByElement,
} from '../data/saju';
export {
  SAJU_ELEMENT_META,
  ELEMENT_PHRASE,
  MBTI_KKONDAE_ADJ,
  BAND_SAJU_ROLE,
  ELEMENT_DESC,
  LACKING_NOTE,
  BAND_SAJU_DESC,
  SAJU_CAUTION_TEXT,
  SAJU_CAUTION_BAND_LINE,
  SAJU_LUCKY_BY_ELEMENT,
  SAJU_TALK_TIP_BY_BAND,
  SAJU_PRODUCES,
  SAJU_OVERCOMES,
} from '../data/saju';
