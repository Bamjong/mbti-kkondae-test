/**
 * 결과 코드 인코딩/디코딩과 최종 결과 조합 (SPEC 3.4 / 5).
 * 순수 함수, 런타임 의존성 0.
 */

import { MBTI_TYPES, isMbtiType } from '../data/mbti';
import type { MbtiType } from '../data/mbti';
import type { BandId } from '../data/bands';
import { getResultCard } from '../data/results';
import type { ResultCard } from '../data/results';
import { calculateScore, detectMbti, getBand } from './score';
import { DEFAULT_BASE_URL, buildShareText, buildShareUrl } from './share';

export interface TestResult {
  mbti: MbtiType;
  mbtiSource: 'selected' | 'detected';
  /** 0~100 정수 */
  score: number;
  band: BandId;
  card: ResultCard;
  /** buildShareText 결과 */
  shareText: string;
  /** "ISTJ-72" */
  resultCode: string;
  /** baseUrl + "?r=" + resultCode */
  shareUrl: string;
}

export interface TestResultInput {
  mbti: MbtiType | null;
  choiceIds: string[];
  /** 공유 URL의 기준 주소. 생략하면 GitHub Pages 기본 주소. */
  baseUrl?: string;
}

/** 결과 코드 형식: 16유형 중 하나 + 하이픈 + 0~100 정수(앞자리 0 없음). */
const RESULT_CODE_PATTERN = /^([A-Z]{4})-(0|[1-9][0-9]?|100)$/;

/**
 * encodeResultCode('ISTJ', 72) → "ISTJ-72".
 * mbti가 16유형이 아니거나 score가 0~100 정수가 아니면 RangeError.
 */
export function encodeResultCode(mbti: MbtiType, score: number): string {
  if (!isMbtiType(mbti)) {
    throw new RangeError(`Unknown MBTI type: ${String(mbti)}`);
  }
  if (!Number.isInteger(score) || score < 0 || score > 100) {
    throw new RangeError(`Score must be an integer between 0 and 100: ${String(score)}`);
  }
  return `${mbti}-${score}`;
}

/**
 * decodeResultCode('ISTJ-72') → { mbti: 'ISTJ', score: 72 }.
 * 형식이 어긋나거나(유형 16개 외, 소수·범위 밖·앞자리 0·공백 등) 잘못된 코드면 null.
 */
export function decodeResultCode(code: string): { mbti: MbtiType; score: number } | null {
  if (typeof code !== 'string') {
    return null;
  }
  // 양끝 공백·개행이 섞인 코드는 잘못된 코드로 본다.
  if (code.length === 0 || code !== code.trim()) {
    return null;
  }
  const match = RESULT_CODE_PATTERN.exec(code);
  if (!match) {
    return null;
  }
  const mbti = match[1];
  if (!isMbtiType(mbti)) {
    return null;
  }
  const score = Number(match[2]);
  if (!Number.isInteger(score) || score < 0 || score > 100) {
    return null;
  }
  return { mbti, score };
}

function assembleResult(
  mbti: MbtiType,
  mbtiSource: TestResult['mbtiSource'],
  score: number,
  baseUrl?: string,
): TestResult {
  const band = getBand(score);
  const card = getResultCard(mbti, band);
  const resultCode = encodeResultCode(mbti, score);
  const shareUrl = buildShareUrl(resultCode, baseUrl ?? DEFAULT_BASE_URL);

  const result: TestResult = {
    mbti,
    mbtiSource,
    score,
    band,
    card,
    shareText: '',
    resultCode,
    shareUrl,
  };
  result.shareText = buildShareText(result, shareUrl);
  return result;
}

/**
 * 10문항 답과 (선택한) MBTI로 최종 결과를 만든다.
 * - mbti가 null이면 문항 내 mbtiHint로 판별하고 mbtiSource는 'detected'.
 * - mbti를 직접 주면 mbtiSource는 'selected'.
 * - baseUrl을 주면 shareUrl이 그 주소 기준으로 만들어진다.
 */
export function getTestResult(input: TestResultInput): TestResult {
  const score = calculateScore(input.choiceIds);
  const selected = input.mbti !== null && isMbtiType(input.mbti) ? input.mbti : null;
  const mbti = selected ?? detectMbti(input.choiceIds);
  const mbtiSource: TestResult['mbtiSource'] = selected ? 'selected' : 'detected';
  return assembleResult(mbti, mbtiSource, score, input.baseUrl);
}

/**
 * 공유 코드("?r=" 값)로 결과를 다시 만든다. 잘못된 코드면 null.
 * 공유 URL에는 MBTI와 점수만 담기므로 mbtiSource는 'selected'로 둔다.
 */
export function getResultByCode(code: string, baseUrl?: string): TestResult | null {
  const parsed = decodeResultCode(code);
  if (!parsed) {
    return null;
  }
  return assembleResult(parsed.mbti, 'selected', parsed.score, baseUrl);
}

// 재노출: 라우팅 없이도 기본 주소를 참조할 수 있게.
export { DEFAULT_BASE_URL };
export { MBTI_TYPES };
