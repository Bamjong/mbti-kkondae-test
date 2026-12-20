/**
 * 결과 화면 4-1 랭크 배지 카드 (SPEC §16.3).
 * 티어 배지 · 전국 상위 N% · 전체 순위 · 유형 평균 대비 · "전체 MBTI 순위 보러가기".
 * 비동기 로딩 스켈레톤 → 데이터 도착 시 팝 + 카운트업. API 실패 시 시드 폴백(오류 UI 없음).
 */

import type { MbtiType, RankBadge } from '../engine';
import { navigate } from '../router';
import { useRankingStats } from '../hooks/useRankingStats';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { ScoreCountUp } from './effects/ScoreCountUp';

export interface RankBadgeCardProps {
  mbti: MbtiType;
  score: number;
  /** 본인 퀴즈 완료 결과일 때만 true → POST /api/record 1회 전송 */
  allowRecord: boolean;
}

export function formatTypeCompare(badge: RankBadge): string {
  const base = `내 유형 ${badge.mbti} 평균 ${badge.typeAvg}% 대비`;
  if (badge.typeCompare === 'above') {
    return `${base} +${badge.typeDiff}%p 높음`;
  }
  if (badge.typeCompare === 'below') {
    return `${base} ${badge.typeDiff}%p 낮음`;
  }
  return `${base} 평균과 동률`;
}

export function RankBadgeCard({ mbti, score, allowRecord }: RankBadgeCardProps) {
  const reduced = useReducedMotion();
  const { loading, badge } = useRankingStats({ mbti, score, allowRecord });

  if (loading || !badge) {
    return (
      <div
        className="rank-badge-skeleton"
        data-testid="rank-badge-skeleton"
        role="status"
        aria-busy="true"
        aria-label="전국 순위를 불러오는 중"
        style={{ minHeight: 210 }}
      >
        <div className="skeleton-line skeleton-w40" />
        <div className="skeleton-line skeleton-w70" />
        <div className="skeleton-line skeleton-w55" />
        <div className="skeleton-line skeleton-w80" />
      </div>
    );
  }

  const shown: RankBadge = badge;

  return (
    <section
      className={`rank-badge-card tier-${shown.tier}${reduced ? ' is-reduced' : ' pop-in'}`}
      aria-label="전국 랭크 배지"
      data-testid="rank-badge-card"
    >
      {!reduced ? <span className="rank-tier-particles" aria-hidden="true" /> : null}
      <button
        type="button"
        className="rank-tier-badge pressable"
        onClick={() => navigate('/ranking')}
        aria-label={`${shown.tierEmoji} ${shown.tierLabel} — 티어 설명은 랭킹에서 확인`}
      >
        <span className="rank-tier-emoji" aria-hidden="true">
          {shown.tierEmoji}
        </span>
        <span className="rank-tier-label">{shown.tierLabel}</span>
      </button>

      <p className="rank-top">
        전국 상위 <ScoreCountUp value={shown.topPercent} className="rank-top-value" duration={800} />
      </p>
      <p className="rank-line" data-testid="rank-position">
        전체 {shown.total.toLocaleString('ko-KR')}명 중 {shown.rank}위
      </p>
      <p className="rank-line" data-testid="rank-type-compare">
        {formatTypeCompare(shown)}
      </p>
      <p className="rank-line rank-typerank">16유형 중 내 유형은 {shown.typeRank}위</p>

      {shown.source === 'seed' ? (
        <p className="rank-seed-caption" data-testid="rank-seed-caption">
          표본 보정 중 — 기준 분포로 계산했어요
        </p>
      ) : null}

      <a
        href="/ranking"
        className="btn btn-primary rank-cta pressable"
        data-google-vignette="false"
        onClick={(event) => {
          event.preventDefault();
          navigate('/ranking');
        }}
      >
        전체 MBTI 순위 보러가기
      </a>
    </section>
  );
}
