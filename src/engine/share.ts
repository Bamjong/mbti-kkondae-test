/**
 * 공유 URL · 공유 문구 생성 (SPEC 3.4 / 4.4 shareText).
 * 순수 함수, 런타임 의존성 0.
 */

import { BAND_MAP } from '../data/bands';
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
