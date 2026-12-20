/**
 * 16유형 꼰대 도감 `/encyclopedia` (+ `?type=ISTJ`) — SPEC §12.2-(4).
 * 목록: 16유형 그리드 + 상/하단 AdSlot. 상세: 유형 해설 + 4구간 미리보기 → 샘플 결과 링크.
 */

import {
  BANDS,
  ENCYCLOPEDIA,
  MBTI_META,
  MBTI_TYPES,
  SAMPLE_SCORE_BY_BAND,
  getEncyclopediaEntry,
  getResultCard,
  isMbtiType,
} from '../engine';
import type { MbtiType } from '../engine';
import { navigate } from '../router';
import { AdSlot } from './AdSlot';
import { Footer } from './Footer';

export interface EncyclopediaScreenProps {
  typeParam: string | null;
}

function go(event: { preventDefault: () => void }, to: string) {
  event.preventDefault();
  navigate(to);
}

export function EncyclopediaScreen({ typeParam }: EncyclopediaScreenProps) {
  const selected: MbtiType | null =
    typeParam && isMbtiType(typeParam.toUpperCase()) ? (typeParam.toUpperCase() as MbtiType) : null;

  if (selected) {
    const entry = getEncyclopediaEntry(selected);
    const meta = MBTI_META[selected];
    return (
      <main className="screen encyclopedia-screen" data-testid="encyclopedia-detail">
        <div className="screen-top">
          <a href="/encyclopedia" className="link-back pressable" onClick={(e) => go(e, '/encyclopedia')}>
            ← 도감 목록
          </a>
        </div>

        <header className="enc-detail-head slide-in-forward">
          <span className="enc-detail-emoji" aria-hidden="true">
            {meta.emoji}
          </span>
          <h1 className="enc-detail-title">
            {selected} <span>{meta.nickname}</span>
          </h1>
          <p className="enc-detail-tagline">{entry.tagline}</p>
        </header>

        <section className="card-surface enc-section">
          <h2 className="detail-heading">이 유형은?</h2>
          <p className="enc-overview">{entry.overview}</p>
          <h2 className="detail-heading">이 유형이 꼰대가 되는 순간</h2>
          <p className="enc-style">{entry.kkondaeStyle}</p>
        </section>

        <section className="enc-bands" aria-labelledby="enc-bands-title">
          <h2 id="enc-bands-title" className="detail-heading">
            4구간 미리보기
          </h2>
          <p className="tiny-note">카드를 누르면 그 구간의 샘플 감별서로 이동해요.</p>
          <div className="enc-band-list">
            {BANDS.map((band, i) => {
              const sampleScore = SAMPLE_SCORE_BY_BAND[band.id];
              const card = getResultCard(selected, band.id);
              const href = `/?r=${selected}-${sampleScore}`;
              return (
                <a
                  key={band.id}
                  href={href}
                  className="enc-band-card pressable anim-rise"
                  style={{ ['--i' as string]: i, ['--band-color' as string]: card.theme.accent }}
                  data-testid={`enc-band-${band.id}`}
                  onClick={(e) => go(e, href)}
                >
                  <div className="enc-band-head">
                    <span className="enc-band-label">
                      {band.emoji} {band.label}
                    </span>
                    <span className="enc-band-score">{sampleScore}%</span>
                  </div>
                  <p className="enc-band-hook">{entry.bandHooks[band.id]}</p>
                  <p className="enc-band-summary">{card.encyclopediaSummary}</p>
                  <span className="enc-band-more">샘플 결과 보기 →</span>
                </a>
              );
            })}
          </div>
        </section>

        <div className="enc-cta">
          <a href="/quiz" className="btn btn-primary pressable" onClick={(e) => go(e, '/quiz')}>
            내 MBTI 결과 보러 가기
          </a>
        </div>

        <section className="enc-related" aria-labelledby="enc-related-title">
          <h2 id="enc-related-title" className="detail-heading">
            함께 보면 좋은 유형
          </h2>
          <div className="enc-related-list">
            {entry.relatedTypes.map((rel) => (
              <a
                key={rel}
                href={`/encyclopedia?type=${rel}`}
                className="enc-related-link pressable"
                onClick={(e) => go(e, `/encyclopedia?type=${rel}`)}
              >
                {MBTI_META[rel].emoji} {rel} · {ENCYCLOPEDIA[rel].tagline}
              </a>
            ))}
          </div>
        </section>

        <Footer />
      </main>
    );
  }

  return (
    <main className="screen encyclopedia-screen" data-testid="encyclopedia-list">
      <div className="screen-top">
        <a href="/" className="link-back pressable" onClick={(e) => go(e, '/')}>
          ← 처음으로
        </a>
      </div>
      <header className="enc-head">
        <h1 className="section-title">16유형 꼰대 도감</h1>
        <p className="section-desc">유형을 누르면 꼰대 해설과 4구간 미리보기를 볼 수 있어요.</p>
      </header>

      <div className="ad-gap">
        <AdSlot slot="encyclopediaTop" />
      </div>

      <div className="enc-grid" role="list" aria-label="16유형 꼰대 도감 목록">
        {MBTI_TYPES.map((type, i) => {
          const meta = MBTI_META[type];
          const entry = ENCYCLOPEDIA[type];
          return (
            <a
              key={type}
              role="listitem"
              href={`/encyclopedia?type=${type}`}
              className="enc-card pressable anim-rise"
              style={{ ['--i' as string]: i }}
              data-testid={`enc-card-${type}`}
              onClick={(e) => go(e, `/encyclopedia?type=${type}`)}
            >
              <span className="enc-card-emoji" aria-hidden="true">
                {meta.emoji}
              </span>
              <span className="enc-card-code">{type}</span>
              <span className="enc-card-tagline">{entry.tagline}</span>
            </a>
          );
        })}
      </div>

      <div className="ad-gap">
        <AdSlot slot="encyclopediaBottom" />
      </div>
      <Footer />
    </main>
  );
}
