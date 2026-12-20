/**
 * 랭킹 데이터 로드 + 시드 폴백 훅 (SPEC §16.3, §16.6).
 * - 본인 퀴즈 완료 결과(allowRecord)일 때만 `POST /api/record` 1회 전송(세션당 결과 코드 1개).
 * - 공유 링크(`?r=`) 진입에서는 절대 전송하지 않는다.
 * - API 실패 시에도 `resolveRankingStats(null)` 시드로 항상 값을 내고 오류 UI는 없다.
 */

import { useEffect, useState } from 'react';
import {
  computeRankBadge,
  fetchRanking,
  recordResult,
  resolveRankingStats,
} from '../engine';
import type { MbtiType, RankBadge, RankingApiResponse, RankingStats } from '../engine';
import { getRecordedCode, setRecordedCode } from '../storage';

const CACHE_TTL_MS = 30_000;

let cachedResponse: RankingApiResponse | null = null;
let cachedAt = 0;
let inflight: Promise<RankingApiResponse | null> | null = null;

/** 테스트용 캐시 초기화. */
export function resetRankingCache(): void {
  cachedResponse = null;
  cachedAt = 0;
  inflight = null;
}

/** 같은 탭 안에서 중복 요청을 최소화하는 fetchRanking 래퍼. */
export function fetchRankingCached(
  opts: { force?: boolean; cacheTtlMs?: number } = {},
): Promise<RankingApiResponse | null> {
  const ttl = opts.cacheTtlMs ?? CACHE_TTL_MS;
  if (!opts.force && cachedResponse && Date.now() - cachedAt < ttl) {
    return Promise.resolve(cachedResponse);
  }
  if (inflight) {
    return inflight;
  }
  inflight = fetchRanking()
    .then((res) => {
      inflight = null;
      if (res) {
        cachedResponse = res;
        cachedAt = Date.now();
      }
      return res;
    })
    .catch(() => {
      inflight = null;
      return null;
    });
  return inflight;
}

export interface UseRankingStatsOptions {
  mbti: MbtiType;
  score: number;
  /** 본인 퀴즈 완료 결과일 때만 true — POST /api/record 허용 */
  allowRecord: boolean;
}

export interface UseRankingStatsResult {
  loading: boolean;
  stats: RankingStats | null;
  badge: RankBadge | null;
}

export function useRankingStats({ mbti, score, allowRecord }: UseRankingStatsOptions): UseRankingStatsResult {
  const [state, setState] = useState<UseRankingStatsResult>({
    loading: true,
    stats: null,
    badge: null,
  });

  useEffect(() => {
    let cancelled = false;
    const code = `${mbti}-${score}`;

    const run = async () => {
      let res: RankingApiResponse | null = null;
      if (allowRecord) {
        const lastRecorded = getRecordedCode();
        if (lastRecorded === code) {
          // 같은 결과 코드 재방문 → 재전송 없이 GET /api/ranking 만 호출
          res = await fetchRankingCached({ force: true });
        } else {
          res = await recordResult(mbti, score);
          if (res) {
            setRecordedCode(code);
            cachedResponse = res;
            cachedAt = Date.now();
          } else {
            // 기록 실패 → fetchRanking 1회 재시도 → 그래도 실패하면 시드 폴백
            res = await fetchRankingCached({ force: true });
          }
        }
      } else {
        // 공유 링크(?r=) 진입 등 — 절대 기록하지 않는다.
        res = await fetchRankingCached();
      }
      if (cancelled) {
        return;
      }
      const stats = resolveRankingStats(res);
      setState({
        loading: false,
        stats,
        badge: computeRankBadge(mbti, score, stats),
      });
    };

    setState({ loading: true, stats: null, badge: null });
    void run();

    return () => {
      cancelled = true;
    };
  }, [mbti, score, allowRecord]);

  return state;
}

export interface UseRankingFeedResult {
  loading: boolean;
  stats: RankingStats | null;
}

/** `/ranking` 화면용 — API 호출 후 시드 폴백까지 결정한 통계를 돌려준다. */
export function useRankingFeed(): UseRankingFeedResult {
  const [state, setState] = useState<UseRankingFeedResult>({ loading: true, stats: null });

  useEffect(() => {
    let cancelled = false;
    void fetchRankingCached().then((res) => {
      if (cancelled) {
        return;
      }
      setState({ loading: false, stats: resolveRankingStats(res) });
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return state;
}
