/**
 * 사주 사주팔자(四柱八字) 계산 — 연주·월주·일주·시주와 오행 분포 (SPEC §16.8 (2), 이슈 #9).
 * 순수 TypeScript, 런타임 의존성 0, 동일 입력 → 동일 출력.
 *
 * 규칙 요약:
 * - 연주: 입춘일 기준 연도(입춘일 전이면 전년도)의 연간지 (연도-4) mod 10 / mod 12.
 * - 월주: 12절 입절일 테이블로 절기 월을 정하고(입절일 당일 00:00부터 다음 절기),
 *         월간은 오호둔(五虎遁)으로 연간에서 유도.
 * - 일주: 1900-01-01 = 갑술(60갑자 index 10) 앵커로부터 경과 일수 mod 60.
 *         (2000-01-01 = 무오(54)로도 대조된다.)
 * - 시주: 2시간 단위 12시지, 시간은 오서둔(五鼠遁). 조자시 규칙 — 23:00~23:59는
 *         그날 일주 유지 + 자시 시주, 00:00~00:59도 자시.
 * - 천간·지지는 한글 한 글자(갑~계, 자~해).
 * - 오행: 천간 + 지지 본기 각 1점. 4주=8글자, 시 모름=6글자.
 */

import type { SajuCalendar, SajuElement } from '../../data/saju';
import {
  SAJU_MAX_YEAR,
  SAJU_MIN_YEAR,
  findSolarTermIndexForPillars,
  getSolarMonthDays,
  getSolarTermDateForPillars,
  lunarToSolar,
  solarToLunar,
} from './lunar';

export type { SajuCalendar, SajuElement } from '../../data/saju';

export interface SajuInput {
  /** 1900~2100 */
  year: number;
  /** 1~12 (양력/음력 공통) */
  month: number;
  /** 1~31 */
  day: number;
  calendar: SajuCalendar;
  /** 음력 윤달 여부 (calendar==='lunar'일 때만 유효) */
  lunarLeap?: boolean;
  /** 0~23, null/undefined = 시 모름 */
  hour?: number | null;
  /** 0~59, 기본 0 (시지 경계 판정용) */
  minute?: number | null;
}

export interface SajuPillar {
  /** 한글 1자 ('갑'~'계') */
  stem: string;
  /** 한글 1자 ('자'~'해') */
  branch: string;
  stemElement: SajuElement;
  branchElement: SajuElement;
}

export interface SajuChart {
  /** 변환된 양력 날짜 */
  solarDate: { year: number; month: number; day: number };
  /** 음력 환산 기준 윤달 여부 */
  isLeapMonth: boolean;
  hourKnown: boolean;
  pillars: { year: SajuPillar; month: SajuPillar; day: SajuPillar; hour: SajuPillar | null };
  /** 글자 수(6 또는 8) */
  elements: Record<SajuElement, number>;
  /** 합 100, 소수 1자리 */
  percents: Record<SajuElement, number>;
  strongest: SajuElement;
  lacking: SajuElement | null;
  dayMaster: SajuElement;
}

/** 오행 고정 우선순위: 동률일 때 wood → fire → earth → metal → water. */
export const SAJU_ELEMENT_ORDER: readonly SajuElement[] = ['wood', 'fire', 'earth', 'metal', 'water'];

export const SAJU_STEMS: readonly string[] = ['갑', '을', '병', '정', '무', '기', '경', '신', '임', '계'];
export const SAJU_BRANCHES: readonly string[] = ['자', '축', '인', '묘', '진', '사', '오', '미', '신', '유', '술', '해'];

/** 천간 오행: 갑을=목, 병정=화, 무기=토, 경신=금, 임계=수 */
export const SAJU_STEM_ELEMENTS: readonly SajuElement[] = [
  'wood', 'wood', 'fire', 'fire', 'earth', 'earth', 'metal', 'metal', 'water', 'water',
];

/** 지지 본기 오행: 인·묘=목, 사·오=화, 진·술·축·미=토, 신·유=금, 해·자=수 */
export const SAJU_BRANCH_ELEMENTS: readonly SajuElement[] = [
  'water', 'earth', 'wood', 'wood', 'earth', 'fire', 'fire', 'earth', 'metal', 'metal', 'earth', 'water',
];

const DAY_MS = 86400000;
/** 1900-01-01의 60갑자 인덱스 = 10 (갑술). */
const DAY_ANCHOR_INDEX = 10;
const DAY_ANCHOR_UTC = Date.UTC(1900, 0, 1);

function mod(value: number, divider: number): number {
  return ((value % divider) + divider) % divider;
}

function assertIntegerInRange(value: unknown, name: string, min: number, max: number): number {
  if (typeof value !== 'number' || !Number.isInteger(value) || value < min || value > max) {
    throw new RangeError(`${name} must be an integer between ${min} and ${max}: ${String(value)}`);
  }
  return value;
}

export function buildPillar(stemIndex: number, branchIndex: number): SajuPillar {
  const stem = SAJU_STEMS[mod(stemIndex, 10)];
  const branch = SAJU_BRANCHES[mod(branchIndex, 12)];
  return {
    stem,
    branch,
    stemElement: SAJU_STEM_ELEMENTS[mod(stemIndex, 10)],
    branchElement: SAJU_BRANCH_ELEMENTS[mod(branchIndex, 12)],
  };
}

/** 달력 연도의 연간지 (입춘과 무관한 '올해 간지'용). 예: 2026 → '병오'. */
export function getCalendarYearGanji(year: number): { ganji: string; stemIndex: number; branchIndex: number } {
  if (!Number.isInteger(year)) {
    throw new RangeError(`year must be an integer: ${String(year)}`);
  }
  const stemIndex = mod(year - 4, 10);
  const branchIndex = mod(year - 4, 12);
  return { ganji: `${SAJU_STEMS[stemIndex]}${SAJU_BRANCHES[branchIndex]}`, stemIndex, branchIndex };
}

/**
 * 사주 팔자와 오행 분포를 계산한다. 순수 함수.
 * 잘못된 입력(지원 범위 밖, 존재하지 않는 날짜, 윤달이 아닌 달의 윤달, 잘못된 시·분)은 RangeError.
 */
export function calculateSaju(input: SajuInput): SajuChart {
  if (input === null || typeof input !== 'object') {
    throw new RangeError('SajuInput must be an object');
  }
  const calendar: SajuCalendar = (input.calendar ?? 'solar') as SajuCalendar;
  if (calendar !== 'solar' && calendar !== 'lunar') {
    throw new RangeError(`Unknown calendar: ${String(input.calendar)}`);
  }

  let solarDate: { year: number; month: number; day: number };
  let isLeapMonth: boolean;
  if (calendar === 'lunar') {
    const isLeap = input.lunarLeap === true;
    if (input.lunarLeap !== undefined && typeof input.lunarLeap !== 'boolean') {
      throw new RangeError(`lunarLeap must be a boolean: ${String(input.lunarLeap)}`);
    }
    solarDate = lunarToSolar(input.year, input.month, input.day, isLeap);
    isLeapMonth = isLeap;
  } else {
    // 양력 1900-01-01~2100-12-31 전체를 지원한다. 음력 테이블은 1900-01-31부터 시작하므로
    // 그 이전 1900년 1월 1~30일은 별도로 날짜만 검증하고 윤달 여부는 false로 둔다.
    const year = assertIntegerInRange(input.year, 'year', SAJU_MIN_YEAR, SAJU_MAX_YEAR);
    const month = assertIntegerInRange(input.month, 'month', 1, 12);
    const maxDay = getSolarMonthDays(year, month);
    const day = assertIntegerInRange(input.day, 'day', 1, maxDay);
    solarDate = { year, month, day };
    if (year === 1900 && month === 1 && day < 31) {
      isLeapMonth = false;
    } else {
      // 양력 입력도 음력 환산을 거쳐 윤달 여부를 기록한다.
      isLeapMonth = solarToLunar(year, month, day).isLeapMonth;
    }
  }

  // 시·분 검증 (시가 없으면 분은 시지 판정에 쓰이지 않는다).
  const hourKnown = input.hour !== null && input.hour !== undefined;
  let hour = 0;
  let minute = 0;
  if (hourKnown) {
    hour = assertIntegerInRange(input.hour, 'hour', 0, 23);
  }
  if (input.minute !== null && input.minute !== undefined) {
    minute = assertIntegerInRange(input.minute, 'minute', 0, 59);
  }

  const solarNum = solarDate.month * 100 + solarDate.day;

  // 연주: 입춘일(당일 00:00부터) 기준.
  const ipchun = getSolarTermDateForPillars(solarDate.year, 1);
  const ipchunNum = ipchun.month * 100 + ipchun.day;
  const sajuYear = solarNum >= ipchunNum ? solarDate.year : solarDate.year - 1;
  const yearStemIndex = mod(sajuYear - 4, 10);
  const yearBranchIndex = mod(sajuYear - 4, 12);

  // 월주: 12절 입절일 기준 절기 월 + 오호둔.
  const termIndex = findSolarTermIndexForPillars(solarDate.year, solarDate.month, solarDate.day);
  // monthNumber: 1=인월 … 11=자월, 12=축월. 소한 전(-1)은 전년도 대설의 자월(11).
  const monthNumber = termIndex === -1 ? 11 : termIndex === 0 ? 12 : termIndex;
  const monthBranchIndex = (monthNumber + 1) % 12;
  const monthStemIndex = mod((yearStemIndex % 5) * 2 + 2 + (monthNumber - 1), 10);

  // 일주: 1900-01-01(갑술, index 10) 앵커로부터 경과 일수 mod 60.
  const elapsedDays = Math.round(
    (Date.UTC(solarDate.year, solarDate.month - 1, solarDate.day) - DAY_ANCHOR_UTC) / DAY_MS,
  );
  const dayIndex = mod(DAY_ANCHOR_INDEX + elapsedDays, 60);
  const dayStemIndex = dayIndex % 10;
  const dayBranchIndex = dayIndex % 12;

  const yearPillar = buildPillar(yearStemIndex, yearBranchIndex);
  const monthPillar = buildPillar(monthStemIndex, monthBranchIndex);
  const dayPillar = buildPillar(dayStemIndex, dayBranchIndex);

  // 시주: 2시간 단위 12시지(자 23~01 … 해 21~23) + 오서둔. 조자시 규칙은 일주 유지.
  let hourPillar: SajuPillar | null = null;
  if (hourKnown) {
    const totalMinutes = hour * 60 + minute;
    const hourBranchIndex = Math.floor(((totalMinutes + 60) % 1440) / 120);
    const hourStemIndex = mod((dayStemIndex % 5) * 2 + hourBranchIndex, 10);
    hourPillar = buildPillar(hourStemIndex, hourBranchIndex);
  }

  // 오행 분포: 천간 + 지지 본기 각 1점.
  const elements: Record<SajuElement, number> = { wood: 0, fire: 0, earth: 0, metal: 0, water: 0 };
  const allPillars: SajuPillar[] = hourPillar
    ? [yearPillar, monthPillar, dayPillar, hourPillar]
    : [yearPillar, monthPillar, dayPillar];
  for (const pillar of allPillars) {
    elements[pillar.stemElement] += 1;
    elements[pillar.branchElement] += 1;
  }

  // strongest: 최다 오행, 동률이면 고정 우선순위 첫 번째.
  let strongest: SajuElement = SAJU_ELEMENT_ORDER[0];
  for (const element of SAJU_ELEMENT_ORDER) {
    if (elements[element] > elements[strongest]) {
      strongest = element;
    }
  }

  // lacking: 카운트 0인 오행 중 고정 우선순위 첫 번째, 없으면 null.
  let lacking: SajuElement | null = null;
  for (const element of SAJU_ELEMENT_ORDER) {
    if (elements[element] === 0) {
      lacking = element;
      break;
    }
  }

  // percents: 합 100(소수 1자리). 10분율 정수로 반올림한 뒤 차이를 strongest에 보정.
  const totalLetters = hourKnown ? 8 : 6;
  const tenths: Record<SajuElement, number> = { wood: 0, fire: 0, earth: 0, metal: 0, water: 0 };
  let tenthsSum = 0;
  for (const element of SAJU_ELEMENT_ORDER) {
    tenths[element] = Math.round((elements[element] * 1000) / totalLetters);
    tenthsSum += tenths[element];
  }
  tenths[strongest] += 1000 - tenthsSum;
  const percents: Record<SajuElement, number> = { wood: 0, fire: 0, earth: 0, metal: 0, water: 0 };
  for (const element of SAJU_ELEMENT_ORDER) {
    percents[element] = tenths[element] / 10;
  }

  return {
    solarDate,
    isLeapMonth,
    hourKnown,
    pillars: { year: yearPillar, month: monthPillar, day: dayPillar, hour: hourPillar },
    elements,
    percents,
    strongest,
    lacking,
    dayMaster: dayPillar.stemElement,
  };
}
