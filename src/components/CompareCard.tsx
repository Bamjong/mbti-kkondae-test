/** '나 vs 친구' 꼰대력·상성 비교 카드 (SPEC §12.2-(3), §13.3). */

import { compareResults } from '../engine';
import type { TestResult } from '../engine';
import { useReducedMotion } from '../hooks/useReducedMotion';

export interface CompareCardProps {
  mine: TestResult;
  friend: TestResult;
  friendNickname: string | null;
  myNickname: string | null;
}

export function CompareCard({ mine, friend, friendNickname, myNickname }: CompareCardProps) {
  const reduced = useReducedMotion();
  const comparison = compareResults(mine, friend);
  const friendName = friendNickname ?? '친구';
  const diff = Math.abs(comparison.scoreDiff);
  const winnerText =
    comparison.winner === 'me'
      ? `내가 ${diff}%p 더 꼰대`
      : comparison.winner === 'friend'
        ? `${friendName}님이 ${diff}%p 더 꼰대`
        : '완벽 동점';

  return (
    <section
      className={`compare-card pop-in${reduced ? ' is-reduced' : ''}`}
      aria-label="나 vs 친구 꼰대력 비교"
      data-testid="compare-card"
    >
      <p className="compare-kicker">⚔️ 나 vs {friendName}</p>

      <div className="compare-duel">
        <div className={`compare-side compare-me${comparison.winner === 'me' ? ' is-winner' : ''}`}>
          <span className="compare-who">{myNickname ?? '나'}</span>
          <span className="compare-mbti">{mine.mbti}</span>
          <strong className="compare-title">{mine.card.title}</strong>
          <span className="compare-score">{mine.score}%</span>
          <div className="compare-bar" aria-hidden="true">
            <div className="compare-bar-fill compare-bar-me" style={{ transform: `scaleX(${mine.score / 100})` }} />
          </div>
        </div>
        <span className="compare-vs" aria-hidden="true">
          VS
        </span>
        <div className={`compare-side compare-friend${comparison.winner === 'friend' ? ' is-winner' : ''}`}>
          <span className="compare-who">{friendName}</span>
          <span className="compare-mbti">{friend.mbti}</span>
          <strong className="compare-title">{friend.card.title}</strong>
          <span className="compare-score">{friend.score}%</span>
          <div className="compare-bar" aria-hidden="true">
            <div className="compare-bar-fill compare-bar-friend" style={{ transform: `scaleX(${friend.score / 100})` }} />
          </div>
        </div>
      </div>

      <p className="compare-winner" data-testid="compare-winner">
        {comparison.winner === 'tie' ? '🤝 ' : '🏆 '}
        {winnerText}
      </p>
      <p className="compare-gap">{comparison.gapMent}</p>
      <p className="compare-relation">
        <span aria-hidden="true">{comparison.relationEmoji}</span> {comparison.relationLabel}
      </p>
      <p className="compare-summary">{comparison.summary}</p>
    </section>
  );
}
