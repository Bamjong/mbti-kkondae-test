/**
 * 부적/감정서 스타일 사주 팔자 결과 카드 (SPEC §16.8 (4), 이슈 #10).
 * 위→아래: 감정서 헤더+도장 → 사주 원국 표 → ① 오행 요약·차트 → ② 시너지 타이틀 부적 →
 * ③ 올해·이달 주의 + 개운 처방 4칸 → ④ 공유 버튼 → 유의 문구 → AdSlot(saju).
 */

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  BAND_MAP,
  SAJU_ELEMENT_META,
  buildSajuShareText,
  buildSajuShareUrl,
  getBand,
} from '../engine';
import type { MbtiType, SajuFateResult } from '../engine';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { vibrate } from '../hooks/useHaptics';
import { copyToClipboard, webShareOrCopy } from '../utils/share';
import { BRANCH_HANJA, STEM_HANJA, ganjiLabel } from '../utils/sajuDisplay';
import { AdSlot } from './AdSlot';
import { ElementChart } from './ElementChart';
import { StampSlam } from './effects/StampSlam';

export interface SajuResultCardProps {
  fate: SajuFateResult;
  mbti: MbtiType;
  score: number;
  nickname: string | null;
}

const DISCLAIMER = '재미로 보는 사주 풀이예요 — 실제 운세·의학·심리 진단이 아니에요.';

function ganjiWithHanja(ganji: string): string {
  if (ganji.length >= 2) {
    return ganjiLabel(ganji[0], ganji[1]);
  }
  return ganji;
}

export function SajuResultCard({ fate, mbti, score, nickname }: SajuResultCardProps) {
  const reduced = useReducedMotion();
  const { chart, synergy, caution, remedy, generatedFor } = fate;
  const band = BAND_MAP[getBand(score)];

  const [toast, setToast] = useState<{ id: number; text: string } | null>(null);
  const [exporting, setExporting] = useState(false);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const toastIdRef = useRef(0);
  const cardRef = useRef<HTMLDivElement | null>(null);

  const shareUrl = useMemo(() => buildSajuShareUrl(mbti, score), [mbti, score]);
  const shareText = useMemo(
    () => buildSajuShareText({ mbti, score, nickname, fate }),
    [mbti, score, nickname, fate],
  );

  useEffect(
    () => () => {
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
    },
    [],
  );

  // 결과 등장 진동 1회 (§13.2 규칙 내)
  useEffect(() => {
    if (!reduced) {
      vibrate([12, 40, 24]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const showToast = (text: string) => {
    toastIdRef.current += 1;
    setToast({ id: toastIdRef.current, text });
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = setTimeout(() => {
      toastTimerRef.current = null;
      setToast(null);
    }, 1900);
  };

  const handleCopy = async () => {
    const ok = await copyToClipboard(shareUrl);
    showToast(ok ? '링크 복사됨!' : '복사에 실패했어요 — 길게 눌러 링크를 복사해 주세요');
  };

  const handleShare = async () => {
    const outcome = await webShareOrCopy({ title: fate.synergy.title, text: shareText, url: shareUrl });
    if (outcome === 'shared') {
      showToast('공유 완료!');
    } else if (outcome === 'copied') {
      showToast('공유 미지원 기기예요 — 링크를 복사했어요!');
    } else {
      showToast('공유에 실패했어요 — 링크를 길게 눌러 복사해 주세요');
    }
  };

  const handleSaveImage = async () => {
    if (exporting) {
      return;
    }
    const node = cardRef.current;
    if (!node) {
      showToast('저장에 실패했어요 — 이미지를 길게 눌러 저장해 주세요');
      return;
    }
    setExporting(true);
    try {
      const mod = await import('html-to-image');
      const dataUrl = await mod.toPng(node, { cacheBust: true, pixelRatio: 2 });
      const link = document.createElement('a');
      link.href = dataUrl;
      link.download = `kkondae-saju-${mbti}-${score}.png`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      showToast('부적 이미지 저장 완료!');
    } catch {
      showToast('저장에 실패했어요 — 이미지를 길게 눌러 저장해 주세요');
    } finally {
      setExporting(false);
    }
  };

  const pillars = chart.pillars;

  return (
    <div className={`saju-result-wrap${reduced ? ' is-reduced' : ''}`}>
      <div className="toast-host" role="status" aria-live="polite" data-testid="saju-toast">
        {toast ? (
          <div key={toast.id} className="action-toast">
            {toast.text}
          </div>
        ) : null}
      </div>

      <article
        ref={cardRef}
        className={`saju-card${reduced ? ' is-reduced' : ' drop-in'}`}
        aria-label="사주 팔자 감정서"
        data-testid="saju-result-card"
      >
        {/* 1. 감정서 헤더 + 도장 */}
        <header className="saju-card-header" data-testid="saju-header">
          <p className="saju-card-brand">꼰대력 감별소 · 사주 팔자 감정서</p>
          <StampSlam label="팔자 감정 완료" sublabel="사주 팔자" />
        </header>

        {/* 2. 사주 원국 표 */}
        <section className="saju-section" aria-labelledby="saju-pillars-title" data-testid="saju-pillars">
          <h2 id="saju-pillars-title" className="detail-heading">
            사주 원국 표
          </h2>
          <p className="tiny-note">
            양력 {chart.solarDate.year}.{String(chart.solarDate.month).padStart(2, '0')}.
            {String(chart.solarDate.day).padStart(2, '0')} 기준 · {chart.hourKnown ? '태어난 시 반영' : '태어난 시 미상'}
          </p>
          <table className="saju-pillars-table">
            <caption className="sr-only">연주·월주·일주·시주 천간과 지지</caption>
            <thead>
              <tr>
                <th scope="col">구분</th>
                <th scope="col">연주</th>
                <th scope="col">월주</th>
                <th scope="col">일주</th>
                <th scope="col">시주</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">천간</th>
                <td>
                  {pillars.year.stem}
                  <span className="pillar-hanja">{STEM_HANJA[pillars.year.stem]}</span>
                </td>
                <td>
                  {pillars.month.stem}
                  <span className="pillar-hanja">{STEM_HANJA[pillars.month.stem]}</span>
                </td>
                <td className="is-daymaster">
                  <span className="daymaster-tag">일간</span>
                  {pillars.day.stem}
                  <span className="pillar-hanja">{STEM_HANJA[pillars.day.stem]}</span>
                </td>
                {pillars.hour ? (
                  <td>
                    {pillars.hour.stem}
                    <span className="pillar-hanja">{STEM_HANJA[pillars.hour.stem]}</span>
                  </td>
                ) : (
                  <td rowSpan={2} className="saju-hour-unknown">
                    시 미상
                  </td>
                )}
              </tr>
              <tr>
                <th scope="row">지지</th>
                <td>
                  {pillars.year.branch}
                  <span className="pillar-hanja">{BRANCH_HANJA[pillars.year.branch]}</span>
                </td>
                <td>
                  {pillars.month.branch}
                  <span className="pillar-hanja">{BRANCH_HANJA[pillars.month.branch]}</span>
                </td>
                <td>
                  {pillars.day.branch}
                  <span className="pillar-hanja">{BRANCH_HANJA[pillars.day.branch]}</span>
                </td>
                {pillars.hour ? (
                  <td>
                    {pillars.hour.branch}
                    <span className="pillar-hanja">{BRANCH_HANJA[pillars.hour.branch]}</span>
                  </td>
                ) : null}
              </tr>
            </tbody>
          </table>
        </section>

        {/* 3. ① 오행 요약 + 차트 */}
        <section className="saju-section" aria-labelledby="saju-element-title" data-testid="saju-element">
          <h2 id="saju-element-title" className="detail-heading">
            ① 오행 요약
          </h2>
          <p className="saju-element-summary">{fate.elementSummary.text}</p>
          <p className="saju-element-desc">
            가장 강한 기운은 {SAJU_ELEMENT_META[fate.elementSummary.strongest].emoji}{' '}
            {SAJU_ELEMENT_META[fate.elementSummary.strongest].label}(
            {SAJU_ELEMENT_META[fate.elementSummary.strongest].keyword})이고,{' '}
            {fate.elementSummary.lacking
              ? `부족한 기운은 ${SAJU_ELEMENT_META[fate.elementSummary.lacking].emoji} ${SAJU_ELEMENT_META[fate.elementSummary.lacking].label}(${SAJU_ELEMENT_META[fate.elementSummary.lacking].keyword})예요.`
              : '부족한 오행 없이 다섯 기운이 고루 있어요.'}
          </p>
          <ElementChart percents={chart.percents} />
        </section>

        {/* 4. ② 시너지 타이틀 부적 카드 */}
        <section className="saju-synergy-talisman" aria-labelledby="saju-synergy-title" data-testid="saju-synergy">
          <span className="talisman-seal" aria-hidden="true">
            감별
          </span>
          <p className="saju-synergy-kicker">② 사주 × 꼰대력 시너지</p>
          <p className="saju-synergy-emoji" aria-hidden="true">
            {synergy.emoji}
          </p>
          <h2 id="saju-synergy-title" className="saju-synergy-title">
            {synergy.title.split(' ').map((word, i) => (
              <span key={i} className="synergy-word anim-rise" style={{ ['--i' as string]: i }}>
                {word}{' '}
              </span>
            ))}
          </h2>
          <p className="saju-synergy-desc">{synergy.description}</p>
        </section>

        {/* 5. ③ 올해·이달 포인트 & 개운 처방 */}
        <section className="saju-section" aria-labelledby="saju-caution-title" data-testid="saju-caution">
          <h2 id="saju-caution-title" className="detail-heading">
            ③ 올해·이달 포인트 &amp; 개운 처방
          </h2>
          <p className="saju-ganji">
            올해 <strong>{ganjiWithHanja(generatedFor.yearGanji)}</strong> · 이달{' '}
            <strong>{ganjiWithHanja(generatedFor.monthGanji)}</strong>
          </p>
          <div className="saju-caution-box">
            <p className="saju-caution-headline">
              <span aria-hidden="true">⚠️</span> {caution.headline}
            </p>
            <p className="saju-caution-tip">
              <span aria-hidden="true">💡</span> {caution.tip}
            </p>
          </div>
          <div className="saju-remedy-grid" role="list" aria-label="개운 처방 4칸">
            <div className="remedy-box" role="listitem">
              <span className="remedy-label">🍀 행운 아이템</span>
              <span className="remedy-value">{remedy.luckyItem}</span>
            </div>
            <div className="remedy-box" role="listitem">
              <span className="remedy-label">🎨 행운 컬러</span>
              <span className="remedy-value">{remedy.luckyColor}</span>
            </div>
            <div className="remedy-box" role="listitem">
              <span className="remedy-label">📍 행운 장소</span>
              <span className="remedy-value">{remedy.luckyPlace}</span>
            </div>
            <div className="remedy-box" role="listitem">
              <span className="remedy-label">💬 대화 팁</span>
              <span className="remedy-value">{remedy.talkTip}</span>
            </div>
          </div>
        </section>

        {/* 6. 공유 버튼 — URL은 /saju?r={MBTI}-{score} 만 (생년월일 미포함) */}
        <section className="saju-share" aria-label="팔자 공유" data-testid="saju-share">
          <button
            type="button"
            className="btn btn-primary pressable"
            data-google-vignette="false"
            onClick={handleShare}
          >
            🔮 팔자 공유하기
          </button>
          <button
            type="button"
            className="btn btn-accent pressable"
            data-google-vignette="false"
            onClick={handleCopy}
          >
            🔗 링크 복사
          </button>
          <button
            type="button"
            className="btn btn-ghost pressable"
            data-google-vignette="false"
            onClick={handleSaveImage}
            disabled={exporting}
          >
            🧧 부적 이미지 저장
          </button>
        </section>

        {/* 7. 유의 문구 */}
        <p className="saju-disclaimer" data-testid="saju-disclaimer">
          {DISCLAIMER}
        </p>
        <p className="tiny-note">
          {band.emoji} {band.label} · {mbti} 꼰대력 {score}% 조합으로 풀이했어요.
        </p>
      </article>

      {/* 8. 여백 ≥24px → AdSlot(saju) */}
      <div className="ad-gap">
        <AdSlot slot="saju" />
      </div>
    </div>
  );
}
