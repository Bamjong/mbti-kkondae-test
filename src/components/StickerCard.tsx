/**
 * 꼰대 등급 스티커/감정서 카드 (SPEC §12.2-(5), §15.4).
 * - 미리보기는 CSS/DOM 경량 렌더로 항상 그리고, PNG 렌더 라이브러리는 저장 클릭 시에만 동적 import 한다.
 * - 인스타 스토리 9:16(1080×1920) · 카톡·피드 1:1(1080×1080).
 */

import { forwardRef } from 'react';
import { BAND_MAP } from '../engine';
import type { TestResult } from '../engine';
import { SITE_WATERMARK } from '../site';

export type StickerRatio = 'story' | 'square';

export const STICKER_DIMS: Record<StickerRatio, { width: number; height: number; label: string }> = {
  story: { width: 1080, height: 1920, label: '9:16 인스타 스토리' },
  square: { width: 1080, height: 1080, label: '1:1 카톡·피드' },
};

export interface StickerCardProps {
  result: TestResult;
  nickname: string | null;
  className?: string;
}

export function StickerCard({ result, nickname, className }: StickerCardProps) {
  const band = BAND_MAP[result.band];
  const [g1, g2] = result.card.theme.gradient;
  const accent = result.card.theme.accent;
  return (
    <section
      className={`sticker-card pop-in${className ? ` ${className}` : ''}`}
      style={{ background: `linear-gradient(155deg, ${g1}, ${g2})`, ['--accent' as string]: accent }}
      data-testid="sticker-card"
      aria-label={`꼰대 등급 스티커: ${band.label} ${result.card.title} ${result.score}%`}
    >
      <div className="sticker-card-top">
        <span className="sticker-brand">꼰대력 감별소</span>
        <span className="sticker-band">
          {band.emoji} {band.label}
        </span>
      </div>
      <div className="sticker-emoji" aria-hidden="true">
        {result.card.emoji}
      </div>
      <h2 className="sticker-title">{result.card.title}</h2>
      <p className="sticker-score">
        꼰대력 <strong>{result.score}%</strong>
      </p>
      <div className="sticker-gauge" aria-hidden="true">
        <div className="sticker-gauge-fill" style={{ transform: `scaleX(${result.score / 100})` }} />
      </div>
      <blockquote className="sticker-quote">{result.card.quotes[0]}</blockquote>
      <div className="sticker-bottom">
        <span className="sticker-mbti">
          {result.mbti}
          {nickname ? ` · ${nickname}` : ''}
        </span>
        <span className="sticker-watermark">{SITE_WATERMARK}</span>
      </div>
    </section>
  );
}

export interface StickerExportNodeProps {
  result: TestResult;
  nickname: string | null;
  ratio: StickerRatio;
}

/** PNG 저장용 원본 크기(1080×1920 / 1080×1080) 노드 — 화면 밖에 렌더해 캡처한다. */
export const StickerExportNode = forwardRef<HTMLDivElement, StickerExportNodeProps>(function StickerExportNode(
  { result, nickname, ratio },
  ref,
) {
  const band = BAND_MAP[result.band];
  const dims = STICKER_DIMS[ratio];
  const [g1, g2] = result.card.theme.gradient;
  const accent = result.card.theme.accent;
  return (
    <div
      ref={ref}
      className={`sticker-full sticker-full-${ratio}`}
      style={{
        width: `${dims.width}px`,
        height: `${dims.height}px`,
        background: `linear-gradient(155deg, ${g1}, ${g2})`,
        ['--accent' as string]: accent,
      }}
      data-testid="sticker-export-node"
    >
      <div className="sticker-full-top">
        <span className="sticker-full-brand">꼰대력 감별소</span>
        <span className="sticker-full-band">
          {band.emoji} {band.label}
        </span>
      </div>
      <div className="sticker-full-emoji" aria-hidden="true">
        {result.card.emoji}
      </div>
      <div className="sticker-full-title">{result.card.title}</div>
      <div className="sticker-full-score">
        꼰대력 <strong>{result.score}%</strong>
      </div>
      <div className="sticker-full-gauge">
        <div className="sticker-full-gauge-fill" style={{ width: `${result.score}%` }} />
      </div>
      <div className="sticker-full-quote">{result.card.quotes[0]}</div>
      <div className="sticker-full-bottom">
        <span>
          {result.mbti}
          {nickname ? ` · ${nickname}` : ''}
        </span>
        <span className="sticker-full-watermark">{SITE_WATERMARK}</span>
      </div>
    </div>
  );
});
