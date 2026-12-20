/**
 * 선택지별 즉각 리액션 토스트 (SPEC §13.2).
 * choice.weight 4구간 결정적 매핑 — 새 탭이 오면 이전 토스트를 즉시 교체한다.
 */

export type ReactionTone = 'mz' | 'mild' | 'fact' | 'fossil';

export interface Reaction {
  id: number;
  text: string;
  tone: ReactionTone;
}

export function reactionForWeight(weight: number): { text: string; tone: ReactionTone } {
  if (weight <= 2) {
    return { text: '오, 완전 MZ 감성!', tone: 'mz' };
  }
  if (weight <= 5) {
    return { text: '음… 슬슬 어른 냄새?', tone: 'mild' };
  }
  if (weight <= 8) {
    return { text: '으음, 꼰대 냄새 솔솔~', tone: 'fact' };
  }
  return { text: '꼰대력 100% 발동!', tone: 'fossil' };
}

export function ReactionToast({ reaction }: { reaction: Reaction | null }) {
  return (
    <div className="reaction-toast-host" role="status" aria-live="polite">
      {reaction ? (
        <div key={reaction.id} className={`reaction-toast reaction-toast-${reaction.tone}`}>
          {reaction.text}
        </div>
      ) : null}
    </div>
  );
}
