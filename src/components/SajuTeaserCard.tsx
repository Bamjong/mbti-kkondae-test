/**
 * 결과 화면 하단 "내 사주랑 합치면 무슨 팔자일까?" 진입 카드 (SPEC §16.8 (1)).
 * `<a href="/saju?r=…">` 실제 문서 이동(AdSense Vignette 추가 노출 지점) — data-google-vignette="false" 미부착.
 * 생년월일은 전달하지 않는다(결과 재현용 `?r=`, 선택 닉네임 `&n=`만).
 */

import type { TestResult } from '../engine';

export interface SajuTeaserCardProps {
  result: TestResult;
  nickname: string | null;
}

export function buildSajuHref(resultCode: string, nickname: string | null): string {
  const base = `/saju?r=${encodeURIComponent(resultCode)}`;
  return nickname ? `${base}&n=${encodeURIComponent(nickname)}` : base;
}

export function SajuTeaserCard({ result, nickname }: SajuTeaserCardProps) {
  const href = buildSajuHref(result.resultCode, nickname);
  return (
    <section className="saju-teaser-card" aria-labelledby="saju-teaser-title" data-testid="saju-teaser">
      <p className="saju-teaser-kicker">이어보기</p>
      <h2 id="saju-teaser-title" className="saju-teaser-title">
        🔮 내 사주랑 합치면 무슨 팔자일까?
      </h2>
      <p className="saju-teaser-desc">
        생년월일만 넣으면 사주 오행과 <strong>{result.mbti}</strong> 꼰대력을 합친 팔자 감정서를 만들어 드려요. 생년월일은
        서버로 보내지 않고 이 브라우저에서만 계산돼요.
      </p>
      <a href={href} className="btn btn-accent saju-teaser-btn pressable" data-testid="saju-teaser-link">
        사주 합치기
      </a>
    </section>
  );
}
