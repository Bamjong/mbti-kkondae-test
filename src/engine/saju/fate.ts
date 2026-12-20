/**
 * 사주 × MBTI·꼰대력 조합 팔자 풀이 (SPEC §16.8 (2)(3), 이슈 #9).
 * 순수 TypeScript, 런타임 의존성 0. 생년월일·태어난 시는 공유 URL·텍스트에 담지 않는다.
 */

import { isMbtiType } from '../../data/mbti';
import type { MbtiType } from '../../data/mbti';
import { getBand } from '../score';
import { parseNickname } from '../share';
import {
  BAND_SAJU_DESC,
  BAND_SAJU_ROLE,
  ELEMENT_DESC,
  ELEMENT_PHRASE,
  LACKING_NOTE,
  MBTI_KKONDAE_ADJ,
  SAJU_CAUTION_BAND_LINE,
  SAJU_CAUTION_TEXT,
  SAJU_ELEMENT_META,
  SAJU_LUCKY_BY_ELEMENT,
  SAJU_OVERCOMES,
  SAJU_PRODUCES,
  SAJU_TALK_TIP_BY_BAND,
} from '../../data/saju';
import type { SajuElement, SajuRelation } from '../../data/saju';
import { calculateSaju, getCalendarYearGanji, SAJU_STEM_ELEMENTS } from './pillars';
import type { SajuChart, SajuInput } from './pillars';

export type { SajuElement, SajuRelation } from '../../data/saju';

export interface SajuFateInput {
  mbti: MbtiType;
  /** 0~100 정수 */
  score: number;
  saju: SajuInput;
}

export interface SajuFateResult {
  chart: SajuChart;
  /** 예: '병오', '경자' */
  generatedFor: { yearGanji: string; monthGanji: string };
  elementSummary: {
    strongest: SajuElement;
    strongestPercent: number;
    lacking: SajuElement | null;
    /** "가장 강한 기운: 화 37.5% · 부족한 기운: 금 0%" */
    text: string;
  };
  synergy: { title: string; description: string; emoji: string };
  caution: {
    yearElement: SajuElement;
    monthElement: SajuElement;
    relation: SajuRelation;
    monthRelation: SajuRelation;
    headline: string;
    tip: string;
  };
  remedy: { luckyItem: string; luckyColor: string; luckyPlace: string; talkTip: string };
  share: { text: string; url: string };
}

/** 사주 공유 기본 주소 (SPEC §15.1 · §16.8 (3)). */
export const SAJU_DEFAULT_BASE_URL = 'https://kkondae.ustrust.stream/';

const KST_OFFSET_MS = 9 * 3600 * 1000;

/**
 * 오행 관계 판정 — A는 올해(또는 이달) 오행, B는 내 가장 강한 오행.
 * 상생 목→화→토→금→수→목, 상극 목→토→수→화→금→목.
 */
export function getSajuRelation(a: SajuElement, b: SajuElement): SajuRelation {
  if (a === b) {
    return 'same';
  }
  if (SAJU_PRODUCES[a] === b) {
    return 'produces'; // A생B
  }
  if (SAJU_PRODUCES[b] === a) {
    return 'producedBy'; // B생A
  }
  if (SAJU_OVERCOMES[b] === a) {
    return 'overcomes'; // B극A
  }
  return 'overcomeBy'; // A극B
}

function assertMbtiAndScore(mbti: MbtiType, score: number): void {
  if (typeof mbti !== 'string' || !isMbtiType(mbti)) {
    throw new RangeError(`Unknown MBTI type: ${String(mbti)}`);
  }
  if (!Number.isInteger(score) || score < 0 || score > 100) {
    throw new RangeError(`Score must be an integer between 0 and 100: ${String(score)}`);
  }
}

function formatPercent(percent: number): string {
  return Number.isInteger(percent) ? String(percent) : percent.toFixed(1);
}

/**
 * 사주 공유 URL: `https://kkondae.ustrust.stream/saju?r={MBTI}-{score}`.
 * 생년월일·태어난 시는 담지 않는다.
 * baseUrl은 사이트 루트(기본 `https://kkondae.ustrust.stream/`)로 보고 `/saju` 경로를 붙인다.
 * 끝 슬래시·index.html·기존 쿼리 병합 규칙은 buildShareUrl과 같은 방식(기존 쿼리가 있으면 `&r=`)을 따른다.
 */
export function buildSajuShareUrl(mbti: MbtiType, score: number, baseUrl?: string): string {
  assertMbtiAndScore(mbti, score);
  const code = `${mbti}-${score}`;
  const raw = (typeof baseUrl === 'string' ? baseUrl.trim() : '') || SAJU_DEFAULT_BASE_URL;
  const [beforeHash] = raw.split('#');
  const queryIndex = beforeHash.indexOf('?');
  const pathPart = queryIndex >= 0 ? beforeHash.slice(0, queryIndex) : beforeHash;
  const queryPart = queryIndex >= 0 ? beforeHash.slice(queryIndex + 1) : '';

  let cleanPath = pathPart.replace(/\/+$/, '');
  if (/\/saju$/i.test(cleanPath)) {
    // 이미 /saju 경로가 붙어 있으면 그대로 둔다.
  } else if (/\/index\.html$/i.test(cleanPath)) {
    cleanPath = cleanPath.replace(/\/index\.html$/i, '/saju');
  } else if (/\.html?$/i.test(cleanPath)) {
    cleanPath = cleanPath.replace(/\/[^/]*\.html?$/i, '/saju');
  } else {
    cleanPath = `${cleanPath}/saju`;
  }

  const encodedCode = encodeURIComponent(code);
  const trimmedQuery = queryPart.replace(/[?&]+$/, '');
  if (trimmedQuery) {
    return `${cleanPath}?${trimmedQuery}&r=${encodedCode}`;
  }
  return `${cleanPath}?r=${encodedCode}`;
}

/**
 * 사주 공유 텍스트: 시너지 타이틀 + 한 줄 오행 요약 + 안내 문구 + URL.
 * 닉네임이 있으면 타이틀 앞에 "닉네임님의 "를 붙인다(parseNickname 규칙).
 * 토큰 치환 완료, 생년월일·태어난 시 미포함.
 */
export function buildSajuShareText(args: {
  mbti: MbtiType;
  score: number;
  nickname?: string | null;
  fate: SajuFateResult;
  baseUrl?: string;
}): string {
  const { mbti, score, nickname, fate, baseUrl } = args;
  const url = buildSajuShareUrl(mbti, score, baseUrl);
  const parsedNickname = parseNickname(nickname);
  const titleLine = parsedNickname
    ? `${parsedNickname}님의 ${fate.synergy.title}`
    : fate.synergy.title;
  return [
    titleLine,
    fate.elementSummary.text,
    `내 사주 × 꼰대력 팔자 보러 가기 ${url}`,
  ].join('\n');
}

/**
 * 사주 팔자 + MBTI·꼰대력 조합 풀이를 만든다. 순수·결정적.
 * now(기본 new Date())는 Asia/Seoul(KST, UTC+9) 기준 달력 연도·절기 월주로 변환한다.
 * 잘못된 mbti/score/saju 입력은 RangeError.
 */
export function buildSajuFate(input: SajuFateInput, now: Date = new Date()): SajuFateResult {
  if (input === null || typeof input !== 'object') {
    throw new RangeError('SajuFateInput must be an object');
  }
  assertMbtiAndScore(input.mbti, input.score);
  if (!(now instanceof Date) || Number.isNaN(now.getTime())) {
    throw new RangeError('now must be a valid Date');
  }

  const chart = calculateSaju(input.saju);
  const band = getBand(input.score);

  // KST 기준 오늘 날짜.
  const kst = new Date(now.getTime() + KST_OFFSET_MS);
  const todayYear = kst.getUTCFullYear();
  const todayMonth = kst.getUTCMonth() + 1;
  const todayDay = kst.getUTCDate();

  // 올해 간지 = KST 달력 연도의 연간지 (입춘과 무관).
  const calendarYear = getCalendarYearGanji(todayYear);
  const yearGanji = calendarYear.ganji;
  const yearElement = SAJU_STEM_ELEMENTS[calendarYear.stemIndex];

  // 이달 간지 = KST 오늘 날짜의 절기 월주.
  const todayChart = calculateSaju({ year: todayYear, month: todayMonth, day: todayDay, calendar: 'solar' });
  const monthPillar = todayChart.pillars.month;
  const monthGanji = `${monthPillar.stem}${monthPillar.branch}`;
  const monthElement = monthPillar.stemElement;

  const relation = getSajuRelation(yearElement, chart.strongest);
  const monthRelation = getSajuRelation(monthElement, chart.strongest);

  const strongestMeta = SAJU_ELEMENT_META[chart.strongest];
  const strongestPercent = chart.percents[chart.strongest];
  const lackingMeta = chart.lacking ? SAJU_ELEMENT_META[chart.lacking] : null;
  const lackingText = lackingMeta ? `${lackingMeta.label} 0%` : '없음';
  const elementSummaryText = `가장 강한 기운: ${strongestMeta.label} ${formatPercent(strongestPercent)}% · 부족한 기운: ${lackingText}`;

  const title = `${ELEMENT_PHRASE[chart.strongest]} ${MBTI_KKONDAE_ADJ[input.mbti]} ${BAND_SAJU_ROLE[band]} 팔자`;
  const descriptionParts = [ELEMENT_DESC[chart.strongest], BAND_SAJU_DESC[band]];
  if (chart.lacking) {
    descriptionParts.push(LACKING_NOTE[chart.lacking]);
  }
  const description = descriptionParts.join(' ');

  const headline = `${SAJU_CAUTION_TEXT[relation].headline} ${SAJU_CAUTION_BAND_LINE[band]}`;
  const tip = SAJU_CAUTION_TEXT[monthRelation].tip;

  const remedyElement = chart.lacking ?? chart.strongest;
  const lucky = SAJU_LUCKY_BY_ELEMENT[remedyElement];

  const url = buildSajuShareUrl(input.mbti, input.score);
  const result: SajuFateResult = {
    chart,
    generatedFor: { yearGanji, monthGanji },
    elementSummary: {
      strongest: chart.strongest,
      strongestPercent,
      lacking: chart.lacking,
      text: elementSummaryText,
    },
    synergy: {
      title,
      description,
      emoji: strongestMeta.emoji,
    },
    caution: {
      yearElement,
      monthElement,
      relation,
      monthRelation,
      headline,
      tip,
    },
    remedy: {
      luckyItem: lucky.luckyItem,
      luckyColor: lucky.luckyColor,
      luckyPlace: lucky.luckyPlace,
      talkTip: SAJU_TALK_TIP_BY_BAND[band],
    },
    share: { text: '', url },
  };
  result.share.text = buildSajuShareText({ mbti: input.mbti, score: input.score, fate: result });
  return result;
}
