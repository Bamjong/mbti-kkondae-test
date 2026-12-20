/**
 * 결과 직전 감정 전환 화면 `/analyzing` (SPEC §15.3).
 * - 실URL 문서 이동으로 들어오면 게이지 스캔 연출(총 1초 미만) 후 광고 상태와 무관하게 자동으로 `/result`로 이동한다.
 * - 광고를 봐야/눌러야 결과가 열리는 게이트·카운트다운·"광고 보고 결과 보기" 버튼 없음.
 */

import { useEffect } from 'react';
import { hardNavigate, navigate } from '../router';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { getOwnResult } from '../storage';
import { AdSlot } from './AdSlot';
import { Footer } from './Footer';

const ANALYZING_MS = 900;
const REDUCED_MS = 150;

export function AnalyzingScreen() {
  const reduced = useReducedMotion();
  const own = getOwnResult();

  useEffect(() => {
    if (!own) {
      return undefined;
    }
    const timer = setTimeout(
      () => {
        // 기록을 대체(replace)해 뒤로가기로 감정 화면이 반복되지 않게 한다.
        hardNavigate('/result', { replace: true });
      },
      reduced ? REDUCED_MS : ANALYZING_MS,
    );
    return () => clearTimeout(timer);
  }, [own, reduced]);

  if (!own) {
    return (
      <main className="screen analyzing-screen">
        <div className="notice-card pop-in" role="alert" data-testid="analyzing-empty">
          <h1 className="section-title">감별할 결과가 없어요</h1>
          <p className="section-desc">꼰대 테스트를 먼저 완료해 주세요.</p>
          <a
            href="/"
            className="btn btn-primary pressable"
            onClick={(event) => {
              event.preventDefault();
              navigate('/');
            }}
          >
            인트로로 가기
          </a>
        </div>
        <Footer />
      </main>
    );
  }

  return (
    <main className="screen analyzing-screen">
      <div className={`analyzing-card${reduced ? ' is-reduced' : ' pop-in'}`} aria-live="polite">
        <div className="analyzing-stamp" aria-hidden="true">
          꼰
        </div>
        <h1 className="analyzing-title">당신의 꼰대력을 감별 중…</h1>
        <div className="analyzing-gauge" aria-hidden="true" data-testid="analyzing-gauge">
          <div
            className={`analyzing-gauge-fill${reduced ? ' is-reduced' : ''}`}
            style={{ animationDuration: reduced ? '0ms' : '760ms' }}
          />
        </div>
        <p className="analyzing-sub">감별서를 발급하고 있어요</p>
      </div>

      <div className="ad-gap analyzing-ad-gap">
        <AdSlot slot="analyzing" />
      </div>
      <Footer />
    </main>
  );
}
