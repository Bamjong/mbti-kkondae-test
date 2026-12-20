/** 상단 진행률 바 + 미니 꼰대 게이지 (SPEC §13.3). */

export interface ProgressBarProps {
  /** 현재 문항 번호 (1-based) */
  current: number;
  total: number;
  /** 지금까지 답한 가중치 합의 0~100% 환산 임시 꼰대력 */
  gauge: number;
}

export function ProgressBar({ current, total, gauge }: ProgressBarProps) {
  const progress = Math.max(0, Math.min(1, current / total));
  const gaugeRatio = Math.max(0, Math.min(1, gauge / 100));
  return (
    <div className="progress-wrap">
      <div className="progress-head">
        <span className="quiz-count" key={current} data-testid="quiz-count">
          Q{current}/{total}
        </span>
        <span className="mini-gauge-label" data-testid="quiz-gauge-value">
          미니 꼰대 게이지 <strong>{gauge}%</strong>
        </span>
      </div>
      <div
        className="progress-track"
        role="progressbar"
        aria-label="문항 진행률"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={current}
      >
        <div className="progress-fill" data-testid="quiz-progress-fill" style={{ transform: `scaleX(${progress})` }} />
      </div>
      <div className="mini-gauge-track" aria-hidden="true">
        <div className="mini-gauge-fill" data-testid="quiz-gauge-fill" style={{ transform: `scaleX(${gaugeRatio})` }} />
      </div>
    </div>
  );
}
