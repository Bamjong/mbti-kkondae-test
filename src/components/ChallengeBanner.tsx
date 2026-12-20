/**
 * 친구 대결 모드 배너 (SPEC §12.2-(3)).
 * `?r=ISTJ-72&n=범종` 공유 링크로 들어온 방문자에게 친구 결과 요약과 도전 버튼을 보여 준다.
 */

import { navigate } from '../router';
import type { TestResult } from '../engine';
import { saveFriendResult } from '../storage';

export interface ChallengeBannerProps {
  result: TestResult;
  friendNickname: string | null;
}

export function ChallengeBanner({ result, friendNickname }: ChallengeBannerProps) {
  const label = friendNickname ?? '친구';
  const detailPath = `/result?r=${encodeURIComponent(result.resultCode)}${friendNickname ? `&n=${encodeURIComponent(friendNickname)}` : ''}`;

  const handleStart = () => {
    saveFriendResult({ code: result.resultCode, nickname: friendNickname });
    navigate('/quiz');
  };

  return (
    <section className="challenge-banner pop-in" aria-label="친구 대결 모드" data-testid="challenge-banner">
      <p className="challenge-kicker">🔥 친구 대결 모드</p>
      <p className="challenge-text">
        <strong>{label}</strong>님은 [<strong>{result.mbti}</strong> {result.card.title} · <strong>{result.score}%</strong>]!
        <br />
        나도 테스트해서 꼰대력/궁합 비교하기
      </p>
      <div className="challenge-actions">
        <button type="button" className="btn btn-primary pressable" onClick={handleStart} data-testid="challenge-start">
          나도 테스트하기
        </button>
        <a
          href={detailPath}
          className="btn btn-ghost pressable"
          data-testid="challenge-detail"
          onClick={(event) => {
            event.preventDefault();
            navigate(detailPath);
          }}
        >
          친구 결과 자세히 보기
        </a>
      </div>
    </section>
  );
}
