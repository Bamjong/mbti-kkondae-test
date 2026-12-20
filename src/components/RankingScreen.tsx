/**
 * /ranking 전국 MBTI 꼰대 랭킹 화면 (SPEC §16.2).
 * 헤더 참여 현황 → 16유형 1~16위 순위표 → 전체 점수 분포 카드 → CTA 2개 → 푸터.
 * API 호출 중 스켈레톤(시머) → 도착 시 stagger 슬라이드인. 실패 시 오류 UI 없이 시드 폴백.
 */

import {
  BANDS,
  BAND_MAP,
  MBTI_META,
  binHistogram,
  computeRankBadge,
  computeTypeRanking,
} from '../engine';
import type { BandId, RankingStats } from '../engine';
import { navigate } from '../router';
import { useRankingFeed } from '../hooks/useRankingStats';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { getOwnResult } from '../storage';
import { Footer } from './Footer';

const BAND_ORDER: BandId[] = ['escape', 'mild', 'fact', 'fossil'];

function bandColorClass(band: BandId): string {
  return `band-seg-${band}`;
}

function HeaderStats({ stats }: { stats: RankingStats }) {
  if (stats.source === 'live') {
    return (
      <div className="ranking-status" data-testid="ranking-status-live">
        <p>
          지금까지 <strong>{stats.total.toLocaleString('ko-KR')}명</strong> 참여 · 실시간 집계
        </p>
        {stats.today.total > 0 && stats.today.topMbti ? (
          <p className="ranking-today">
            오늘 {stats.today.total}명 참여, 오늘의 인기 유형 {MBTI_META[stats.today.topMbti].emoji} {stats.today.topMbti}
          </p>
        ) : null}
      </div>
    );
  }
  return (
    <p className="ranking-status ranking-status-seed" data-testid="ranking-status-seed">
      표본 보정 중 · 실측 {stats.sampleSize}명(기준 분포로 계산)
    </p>
  );
}

export function RankingScreen() {
  const reduced = useReducedMotion();
  const { loading, stats } = useRankingFeed();
  const own = getOwnResult();

  const rows = stats ? computeTypeRanking(stats) : [];
  const bins = stats ? binHistogram(stats.histogram, 11) : [];
  const ownBadge = stats && own ? computeRankBadge(own.mbti, own.score, stats) : null;
  const maxBin = bins.reduce((max, bin) => Math.max(max, bin.count), 0);

  const go = (event: { preventDefault: () => void }, to: string) => {
    event.preventDefault();
    navigate(to);
  };

  return (
    <main className="screen ranking-screen">
      <div className="screen-top">
        <a href="/" className="link-back pressable" onClick={(e) => go(e, '/')}>
          ← 처음으로
        </a>
      </div>

      <header className="ranking-head">
        <p className="ranking-kicker">🏆 전국 집계</p>
        <h1 className="section-title">전국 MBTI 꼰대 랭킹</h1>
        {loading || !stats ? (
          <div className="ranking-status-skeleton" role="status" aria-busy="true" aria-label="순위를 불러오는 중">
            <div className="skeleton-line skeleton-w70" />
            <div className="skeleton-line skeleton-w45" />
          </div>
        ) : (
          <HeaderStats stats={stats} />
        )}
      </header>

      {loading || !stats ? (
        <div className="ranking-skeleton" aria-hidden="true" data-testid="ranking-skeleton">
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="ranking-skeleton-row skeleton-shimmer" />
          ))}
        </div>
      ) : (
        <>
          <p className="sr-only" aria-live="polite">
            실시간 순위를 불러왔어요
          </p>

          <section aria-labelledby="ranking-table-title">
            <h2 id="ranking-table-title" className="detail-heading">
              MBTI 유형별 꼰대력 순위
            </h2>
            <ol
              className={`ranking-list${reduced ? ' is-reduced' : ''}`}
              aria-label="MBTI 유형별 꼰대력 순위"
              data-testid="type-ranking-list"
            >
              {rows.map((row, i) => {
                const meta = MBTI_META[row.mbti];
                const isMine = own?.mbti === row.mbti;
                return (
                  <li key={row.mbti} style={{ ['--i' as string]: i }} data-testid={`ranking-item-${row.mbti}`}>
                    <a
                      href={`/encyclopedia?type=${row.mbti}`}
                      className={`ranking-row anim-rise${isMine ? ' is-mine' : ''}${row.badge === 'crown' ? ' is-crown' : ''}${row.badge === 'baby' ? ' is-baby' : ''}`}
                      data-testid={`ranking-row-${row.mbti}`}
                      onClick={(e) => go(e, `/encyclopedia?type=${row.mbti}`)}
                    >
                      <div className="ranking-row-top">
                        <span className={`ranking-rank${row.badge === 'crown' ? ' rank-crown' : ''}${row.badge === 'baby' ? ' rank-baby' : ''}`}>
                          {row.rank}위
                        </span>
                        {row.badge ? (
                          <span className={`ranking-badge ranking-badge-${row.badge}`}>
                            {row.badgeEmoji} {row.badgeLabel}
                          </span>
                        ) : null}
                        <span className="ranking-mbti">
                          <span aria-hidden="true">{meta.emoji}</span> {row.mbti}
                        </span>
                        {isMine ? (
                          <span className="my-chip" data-testid="my-type-chip">
                            MY
                          </span>
                        ) : null}
                      </div>

                      <div className="ranking-avg-row">
                        <div className="ranking-bar" aria-hidden="true">
                          <div
                            className="ranking-bar-fill"
                            style={{ transform: `scaleX(${Math.max(0, Math.min(1, row.avgScore / 100))})` }}
                          />
                        </div>
                        <span className="ranking-avg" data-testid={`ranking-avg-${row.mbti}`}>
                          평균 {row.avgScore.toFixed(1)}%
                        </span>
                      </div>

                      <div className="ranking-meta-row">
                        <span className="ranking-count">참여자 {row.count}명</span>
                        <div
                          className="ranking-stack"
                          role="img"
                          aria-label={`${row.mbti} 구간 분포: ${BAND_ORDER.map((b) => `${BAND_MAP[b].label} ${row.bandRates[b]}%`).join(', ')}`}
                        >
                          {BAND_ORDER.map((b) =>
                            row.bandRates[b] > 0 ? (
                              <span
                                key={b}
                                className={`ranking-stack-seg ${bandColorClass(b)}`}
                                style={{ width: `${row.bandRates[b]}%` }}
                              />
                            ) : null,
                          )}
                        </div>
                      </div>
                    </a>
                  </li>
                );
              })}
            </ol>

            <ul className="ranking-legend" aria-label="4구간 분포 범례">
              {BANDS.map((band) => (
                <li key={band.id}>
                  <span className={`legend-dot ${bandColorClass(band.id)}`} aria-hidden="true" />
                  {band.emoji} {band.label}
                </li>
              ))}
            </ul>
          </section>

          <section className="card-surface histogram-card" aria-labelledby="histogram-title" data-testid="histogram-card">
            <h2 id="histogram-title" className="detail-heading">
              남들은 몇 점 나왔지?
            </h2>
            <div className={`histogram-bars${reduced ? ' is-reduced' : ''}`} role="img" aria-label="전체 꼰대력 점수 11구간 분포">
              {bins.map((bin, i) => {
                const heightPct = maxBin > 0 ? Math.round((bin.count / maxBin) * 100) : 0;
                const isMyBin = own ? own.score >= bin.from && own.score <= bin.to : false;
                return (
                  <div key={bin.index} className="histogram-col" style={{ ['--i' as string]: i }}>
                    <div className="histogram-bar-track">
                      <div
                        className={`histogram-bar${isMyBin ? ' is-mine' : ''}`}
                        style={{ transform: `scaleY(${heightPct / 100})` }}
                        title={`${bin.from}~${bin.to}점 · ${bin.count}명`}
                      />
                    </div>
                    <span className="histogram-label">
                      {bin.index === 0 ? `${bin.from}` : bin.from}
                    </span>
                  </div>
                );
              })}
            </div>
            <div className="histogram-axis" aria-hidden="true">
              <span>0점</span>
              <span>50점</span>
              <span>100점</span>
            </div>
            {own && ownBadge ? (
              <p className="histogram-my" data-testid="histogram-my">
                내 점수 {own.score}%는 상위 {ownBadge.topPercent}% · {ownBadge.tierEmoji} {ownBadge.tierLabel}
              </p>
            ) : null}
          </section>
        </>
      )}

      <div className="ranking-cta">
        <a href="/quiz" className="btn btn-primary btn-hero pressable" onClick={(e) => go(e, '/quiz')}>
          내 꼰대력 순위 확인하기
        </a>
        <a href="/group" className="btn btn-accent pressable" onClick={(e) => go(e, '/group')}>
          👥 단톡방 꼰대 서열표 만들기
        </a>
      </div>

      <Footer />
    </main>
  );
}
