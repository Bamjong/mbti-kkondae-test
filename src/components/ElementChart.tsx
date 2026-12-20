/**
 * 오행 컬러 바 + 오각형 레이더 차트 (SPEC §16.8 (4), 이슈 #10).
 * 색 + 라벨·이모지·수치 병기로 색각 이상 접근성 대응. prefers-reduced-motion 이면 최종 상태 즉시 표시.
 */

import type { CSSProperties } from 'react';
import { SAJU_ELEMENT_META } from '../engine';
import type { SajuElement } from '../engine';
import { useReducedMotion } from '../hooks/useReducedMotion';

export const ELEMENT_ORDER: SajuElement[] = ['wood', 'fire', 'earth', 'metal', 'water'];

export interface ElementChartProps {
  percents: Record<SajuElement, number>;
  /** 축약 라벨(테스트/스크린리더용) */
  className?: string;
}

const RADAR_SIZE = 240;
const RADAR_CENTER = 120;
const RADAR_RADIUS = 78;

function polar(index: number, ratio: number): { x: number; y: number } {
  const angle = ((-90 + index * 72) * Math.PI) / 180;
  return {
    x: RADAR_CENTER + Math.cos(angle) * RADAR_RADIUS * ratio,
    y: RADAR_CENTER + Math.sin(angle) * RADAR_RADIUS * ratio,
  };
}

function polygonPoints(ratios: number[]): string {
  return ratios.map((r, i) => {
    const p = polar(i, r);
    return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
  }).join(' ');
}

function formatPct(value: number): string {
  return Number.isInteger(value) ? `${value}%` : `${value.toFixed(1)}%`;
}

export function ElementChart({ percents, className }: ElementChartProps) {
  const reduced = useReducedMotion();
  const maxPercent = Math.max(1, ...ELEMENT_ORDER.map((el) => percents[el] ?? 0));
  const valueRatios = ELEMENT_ORDER.map((el) => Math.max(0, (percents[el] ?? 0) / maxPercent));
  const outerPoints = polygonPoints(ELEMENT_ORDER.map(() => 1));
  const midPoints = polygonPoints(ELEMENT_ORDER.map(() => 0.5));
  const valuePoints = polygonPoints(valueRatios);

  const ariaSummary = ELEMENT_ORDER.map((el) => {
    const meta = SAJU_ELEMENT_META[el];
    return `${meta.label}(${meta.reading}) ${formatPct(percents[el] ?? 0)}`;
  }).join(', ');

  return (
    <div className={`element-chart${reduced ? ' is-reduced' : ''}${className ? ` ${className}` : ''}`} data-testid="element-chart">
      <div className="element-bars" role="list" aria-label="오행 비율">
        {ELEMENT_ORDER.map((el, i) => {
          const meta = SAJU_ELEMENT_META[el];
          const percent = percents[el] ?? 0;
          const ratio = Math.max(0, Math.min(1, percent / 100));
          return (
            <div
              key={el}
              role="listitem"
              className="element-bar-row anim-rise"
              style={{ ['--i' as string]: i }}
              data-testid={`element-bar-${el}`}
            >
              <span className="element-bar-label">
                <span aria-hidden="true">{meta.emoji}</span> {meta.label} {meta.reading}
              </span>
              <div className="element-bar-track" aria-hidden="true">
                <div
                  className="element-bar-fill"
                  style={
                    {
                      background: meta.color,
                      ['--ratio' as string]: String(ratio),
                    } as CSSProperties
                  }
                />
              </div>
              <span className="element-bar-value">{formatPct(percent)}</span>
            </div>
          );
        })}
      </div>

      <svg
        className="element-radar"
        viewBox={`0 0 ${RADAR_SIZE} ${RADAR_SIZE}`}
        role="img"
        aria-label={`오행 레이더 차트: ${ariaSummary}`}
        data-testid="element-radar"
      >
        <polygon points={outerPoints} className="radar-grid" />
        <polygon points={midPoints} className="radar-grid radar-grid-mid" />
        {ELEMENT_ORDER.map((el, i) => {
          const outer = polar(i, 1);
          return (
            <line
              key={`axis-${el}`}
              x1={RADAR_CENTER}
              y1={RADAR_CENTER}
              x2={outer.x}
              y2={outer.y}
              className="radar-axis"
            />
          );
        })}
        <polygon
          points={valuePoints}
          className="radar-polygon"
          style={{ transformOrigin: `${RADAR_CENTER}px ${RADAR_CENTER}px` }}
        />
        {ELEMENT_ORDER.map((el, i) => {
          const meta = SAJU_ELEMENT_META[el];
          const pos = polar(i, 1.28);
          return (
            <text
              key={`label-${el}`}
              x={pos.x}
              y={pos.y}
              textAnchor="middle"
              dominantBaseline="middle"
              className="radar-label"
            >
              <tspan className="radar-emoji">{meta.emoji}</tspan>
              <tspan x={pos.x} dy="14" className="radar-label-text">
                {meta.label} {formatPct(percents[el] ?? 0)}
              </tspan>
            </text>
          );
        })}
      </svg>
    </div>
  );
}
