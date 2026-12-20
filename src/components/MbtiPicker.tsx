/** MBTI 선택 16유형 그리드 + 문항 내 판별 진입 (SPEC §2, §3.3). */

import { MBTI_META, MBTI_TYPES } from '../engine';
import type { MbtiType } from '../engine';

export interface MbtiPickerProps {
  onSelect: (mbti: MbtiType) => void;
  onDetect: () => void;
  onBack: () => void;
}

export function MbtiPicker({ onSelect, onDetect, onBack }: MbtiPickerProps) {
  return (
    <section className="mbti-picker" aria-labelledby="mbti-picker-title">
      <button type="button" className="link-back" onClick={onBack}>
        ← 처음으로
      </button>
      <h1 id="mbti-picker-title" className="section-title">
        내 MBTI는?
      </h1>
      <p className="section-desc">고르면 바로 10문항 감별이 시작돼요.</p>

      <div className="mbti-grid" role="group" aria-label="MBTI 16유형 선택">
        {MBTI_TYPES.map((type, i) => {
          const meta = MBTI_META[type];
          return (
            <button
              key={type}
              type="button"
              className="mbti-card pressable anim-rise"
              style={{ ['--i' as string]: i }}
              data-testid={`mbti-option-${type}`}
              onClick={() => onSelect(type)}
            >
              <span className="mbti-card-emoji" aria-hidden="true">
                {meta.emoji}
              </span>
              <span className="mbti-card-code">{type}</span>
              <span className="mbti-card-summary">{meta.summary}</span>
            </button>
          );
        })}
      </div>

      <button type="button" className="btn btn-ghost detect-btn pressable" onClick={onDetect}>
        내 MBTI를 모르겠어요 — 문항으로 찾기
      </button>
    </section>
  );
}
