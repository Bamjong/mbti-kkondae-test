/** 꼰대력 0~100% 점수 게이지 (SPEC §2, §13.3). */

import { useReducedMotion } from '../hooks/useReducedMotion';

export interface ScoreGaugeProps {
  score: number;
  accent?: string;
  className?: string;
}

export function ScoreGauge({ score, accent = '#ff5a5f', className }: ScoreGaugeProps) {
  const reduced = useReducedMotion();
  const ratio = Math.max(0, Math.min(1, score / 100));
  return (
    <div
      className={`score-gauge${reduced ? ' is-reduced' : ''}${className ? ` ${className}` : ''}`}
      role="img"
      aria-label={`꼰대력 게이지 ${score}%`}
      data-testid="score-gauge"
    >
      <div className="score-gauge-track">
        <div
          className="score-gauge-fill"
          style={{ transform: `scaleX(${ratio})`, background: `linear-gradient(90deg, #7bd88f, ${accent})` }}
        />
      </div>
      <div className="score-gauge-scale" aria-hidden="true">
        <span>0%</span>
        <span>MZ</span>
        <span>꼰대</span>
        <span>100%</span>
      </div>
    </div>
  );
}
