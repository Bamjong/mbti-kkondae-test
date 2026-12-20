/**
 * 등급 도장("쾅!") 스탬프 임팩트 (SPEC §13.3).
 * prefers-reduced-motion 이면 모션 없이 최종 상태만 표시한다.
 */

import { useReducedMotion } from '../../hooks/useReducedMotion';

export interface StampSlamProps {
  /** 도장 안에 찍히는 등급 라벨 (예: "팩폭선배") */
  label: string;
  sublabel?: string;
  className?: string;
}

export function StampSlam({ label, sublabel = '감별 완료', className }: StampSlamProps) {
  const reduced = useReducedMotion();
  return (
    <div
      className={`stamp-slam${reduced ? ' is-reduced' : ''}${className ? ` ${className}` : ''}`}
      role="img"
      aria-label={`${sublabel} 도장: ${label}`}
    >
      <span className="stamp-slam-sub">{sublabel}</span>
      <span className="stamp-slam-label">{label}</span>
      <span className="stamp-slam-bang" aria-hidden="true">
        쾅!
      </span>
    </div>
  );
}
