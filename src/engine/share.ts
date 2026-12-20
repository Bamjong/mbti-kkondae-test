/**
 * 공유 URL · 공유 문구 생성 (SPEC 3.4 / 4.4 shareText).
 * 순수 함수, 런타임 의존성 0.
 */

import { BAND_MAP } from '../data/bands';
import { isMbtiType } from '../data/mbti';
import type { MbtiType } from '../data/mbti';
import type { TestResult } from './result';

/** GitHub Pages 프로젝트 사이트 기본 주소 (SPEC 3.4). */
export const DEFAULT_BASE_URL = 'https://bamjong.github.io/mbti-kkondae-test/';

/**
 * 결과 코드를 공유 URL의 `?r=` 쿼리로 붙인다.
 * - 기본 baseUrl은 GitHub Pages 주소.
 * - 끝 슬래시 유무, index.html, 기존 쿼리 유무를 모두 처리한다.
 *   buildShareUrl('ISTJ-72')                       → https://bamjong.github.io/mbti-kkondae-test/?r=ISTJ-72
 *   buildShareUrl('ISTJ-72', 'https://a.test/x/')  → https://a.test/x/?r=ISTJ-72
 *   buildShareUrl('ISTJ-72', 'https://a.test/x')   → https://a.test/x/?r=ISTJ-72
 *   buildShareUrl('ISTJ-72', 'https://a.test/x/index.html') → https://a.test/x/index.html?r=ISTJ-72
 *   buildShareUrl('ISTJ-72', 'https://a.test/?utm=1')        → https://a.test/?utm=1&r=ISTJ-72
 */
export function buildShareUrl(resultCode: string, baseUrl: string = DEFAULT_BASE_URL): string {
  const raw = (typeof baseUrl === 'string' ? baseUrl.trim() : '') || DEFAULT_BASE_URL;
  const [beforeHash] = raw.split('#');
  const encodedCode = encodeURIComponent(resultCode);

  if (beforeHash.includes('?')) {
    const base = beforeHash.replace(/[?&]+$/, '');
    const separator = base.includes('?') ? '&' : '?';
    return `${base}${separator}r=${encodedCode}`;
  }

  const base = beforeHash.replace(/\/+$/, '');
  const separator = base.endsWith('.html') ? '?' : '/?';
  return `${base}${separator}r=${encodedCode}`;
}

/**
 * 닉네임 다듬기 (SPEC §12.4.3).
 * - trim, 연속 공백 1칸, 제어문자 제거, 최대 12자(코드포인트 기준).
 * - 다듬고 나서 빈 값이면 null.
 */
export function parseNickname(raw: string | null | undefined): string | null {
  if (typeof raw !== 'string') {
    return null;
  }
  const cleaned = raw
    .replace(/[\u0000-\u001F\u007F-\u009F\u200B-\u200D\u2060\uFEFF]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (cleaned.length === 0) {
    return null;
  }
  const truncated = Array.from(cleaned).slice(0, 12).join('').trim();
  return truncated.length > 0 ? truncated : null;
}

/**
 * 도전 URL: baseUrl + "?r={code}" (+ 닉네임이 있으면 "&n={encodeURIComponent(닉네임)}").
 * - base 처리 규칙(끝 슬래시·index.html·기존 쿼리 병합)은 buildShareUrl과 동일하다.
 * - mbti가 16유형이 아니거나 score가 0~100 정수가 아니면 RangeError.
 */
export function buildChallengeUrl(
  mbti: MbtiType,
  score: number,
  nickname?: string | null,
  baseUrl?: string,
): string {
  if (!isMbtiType(mbti)) {
    throw new RangeError(`Unknown MBTI type: ${String(mbti)}`);
  }
  if (!Number.isInteger(score) || score < 0 || score > 100) {
    throw new RangeError(`Score must be an integer between 0 and 100: ${String(score)}`);
  }
  const url = buildShareUrl(`${mbti}-${score}`, baseUrl ?? DEFAULT_BASE_URL);
  const parsed = parseNickname(nickname);
  if (parsed === null) {
    return url;
  }
  return `${url}&n=${encodeURIComponent(parsed)}`;
}

/**
 * shareText 템플릿의 토큰 {score} {mbti} {band} {title} {url}을 결과 값으로 치환한다.
 * - {band}는 구간 라벨(예: "팩폭선배")로 치환한다.
 * - 같은 토큰이 여러 번 나와도 모두 치환한다.
 */
export function buildShareText(result: TestResult, url: string): string {
  const bandLabel = BAND_MAP[result.band]?.label ?? result.band;
  const tokens: Record<string, string> = {
    score: String(result.score),
    mbti: result.mbti,
    band: bandLabel,
    title: result.card.title,
    url,
  };

  return result.card.shareText.replace(/\{(score|mbti|band|title|url)\}/g, (match, key: string) => {
    return Object.prototype.hasOwnProperty.call(tokens, key) ? tokens[key] : match;
  });
}
