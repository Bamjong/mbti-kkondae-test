/** 인트로 화면 `/` (SPEC §2, §13.3, §15.2, §16.2). */

import { navigate } from '../router';
import { SITE_NAME, SITE_SUBTITLE } from '../site';
import { AdSlot } from './AdSlot';
import { Footer } from './Footer';

export interface IntroScreenProps {
  /** 잘못된 공유 코드·결과 없음 안내 */
  notice?: string | null;
}

export function IntroScreen({ notice }: IntroScreenProps) {
  return (
    <main className="screen intro-screen">
      <div className="intro-hero">
        <div className="brand-stamp anim-rise" style={{ ['--i' as string]: 0 }} aria-hidden="true">
          꼰
        </div>
        <p className="brand-kicker anim-rise" style={{ ['--i' as string]: 1 }}>
          당신의 꼰대력을 감별 중…
        </p>
        <h1 className="brand-title anim-rise" style={{ ['--i' as string]: 2 }}>
          {SITE_NAME}
        </h1>
        <p className="brand-subtitle anim-rise" style={{ ['--i' as string]: 3 }}>
          {SITE_SUBTITLE}
        </p>
        <p className="intro-copy anim-rise" style={{ ['--i' as string]: 4 }}>
          10문항으로 내 MBTI 꼰대 부캐와 꼰대력을 감별해 드려요.
          <br />
          결과는 16유형 × 4구간, 총 64개의 꼰대 부캐 카드!
        </p>
        <div className="intro-badge anim-rise" style={{ ['--i' as string]: 5 }}>
          ⏱️ 10문항 · 약 1분 · 로그인 없음
        </div>
      </div>

      {notice ? (
        <p className="notice-box" role="alert" data-testid="intro-notice">
          {notice}
        </p>
      ) : null}

      <div className="intro-cta">
        <a
          href="/quiz"
          className="btn btn-primary btn-hero intro-start pressable"
          onClick={(event) => {
            event.preventDefault();
            navigate('/quiz');
          }}
        >
          테스트 시작
        </a>
        <p className="preview-note">
          꼰대력 0~100% · 4구간(🌱 MZ탈출형 → 🗿 화석급 대왕꼰대) · 찰떡/상극 MBTI · 꼰대 어록까지
        </p>
      </div>

      <div className="ad-gap">
        <AdSlot slot="intro" />
      </div>

      <div className="intro-links">
        <a
          href="/ranking"
          className="btn btn-ghost pressable"
          onClick={(event) => {
            event.preventDefault();
            navigate('/ranking');
          }}
        >
          🏆 전국 MBTI 꼰대 랭킹 보기
        </a>
        <a
          href="/encyclopedia"
          className="btn btn-ghost pressable"
          onClick={(event) => {
            event.preventDefault();
            navigate('/encyclopedia');
          }}
        >
          📚 16유형 꼰대 도감 보기
        </a>
      </div>

      <Footer />
    </main>
  );
}
