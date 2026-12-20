/**
 * 사주 × MBTI 꼰대 팔자 풀이 공개 API (SPEC §16.8 (3), 이슈 #9).
 * 순수 함수, 런타임 의존성 0. `src/engine/index.ts`에서 재수출한다.
 */

export type { SajuElement, SajuCalendar, SajuRelation } from '../../data/saju';
export type { SajuInput, SajuPillar, SajuChart } from './pillars';
export { calculateSaju, getCalendarYearGanji, buildPillar, SAJU_ELEMENT_ORDER } from './pillars';
export type { SajuFateInput, SajuFateResult } from './fate';
export {
  buildSajuFate,
  buildSajuShareText,
  buildSajuShareUrl,
  getSajuRelation,
  SAJU_DEFAULT_BASE_URL,
} from './fate';
export {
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
} from './lunar';
export type { LunarDate, SolarDate, SolarTermName } from './lunar';
