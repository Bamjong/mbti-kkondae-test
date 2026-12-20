/**
 * 친구 꼰대력 · 상성 비교 로직 (SPEC §12.4.3).
 * 순수 함수, 결정적(난수 없음), 입력 순서를 바꿔도 relation은 대칭이다.
 */

import type { TestResult } from './result';

export interface FriendComparison {
  myScore: number;
  friendScore: number;
  /** myScore - friendScore (-100 ~ 100) */
  scoreDiff: number;
  winner: 'me' | 'friend' | 'tie';
  /** 점수 차이 한 줄 멘트 (|차| 구간 × winner) */
  gapMent: string;
  /** 두 유형의 상성: clash 우선 → match → neutral */
  relation: 'match' | 'clash' | 'neutral';
  /** 예: "찰떡 케미" / "상극 케미" / "무난 케미" */
  relationLabel: string;
  relationEmoji: string;
  /** 종합 한 줄평 (점수 차이 + 상성 반영, 결정적) */
  summary: string;
}

type ScoreGap = '0' | '1-9' | '10-29' | '30+';

const RELATION_META: Record<
  FriendComparison['relation'],
  { label: string; emoji: string }
> = {
  clash: { label: '상극 케미', emoji: '💥' },
  match: { label: '찰떡 케미', emoji: '🤝' },
  neutral: { label: '무난 케미', emoji: '🙂' },
};

const GAP_MENT: Record<ScoreGap, Record<FriendComparison['winner'], string>> = {
  '0': {
    me: '0%p 차이! 완벽한 동점이에요.',
    friend: '0%p 차이! 완벽한 동점이에요.',
    tie: '0%p 차이! 완벽한 동점이에요.',
  },
  '1-9': {
    me: '아슬아슬하게 내가 앞서요. 한 끗 차이 승부!',
    friend: '아슬아슬하게 친구가 앞서요. 한 끗 차이 승부!',
    tie: '아슬아슬하게 이어지는 승부예요.',
  },
  '10-29': {
    me: '내가 제법 앞서요. 꼰대 기질이 보이기 시작하네요.',
    friend: '친구가 제법 앞서요. 나는 아직 은근한 수준이에요.',
    tie: '10%p 넘게 차이 나는 접전이에요.',
  },
  '30+': {
    me: '내가 압도적 꼰대예요. 이 대결은 내 승리!',
    friend: '친구가 압도적 꼰대예요. 이 대결은 친구 승리!',
    tie: '압도적인 차이의 대결이에요.',
  },
};

const SUMMARY: Record<FriendComparison['relation'], Record<FriendComparison['winner'], string>> = {
  clash: {
    me: '상극 케미인데 내가 더 꼰대예요. 은근히 신경 쓰이는 사이죠.',
    friend: '상극 케미에 꼰대력까지 밀렸어요. 다음엔 꼭 이겨 봐요!',
    tie: '상극 케미인데 꼰대력까지 똑같아요. 티격태격해도 통하는 단짝이죠.',
  },
  match: {
    me: '찰떡 케미에 꼰대력 우세까지! 오늘 대결의 승자는 나예요.',
    friend: '찰떡 케미인데 꼰대력은 친구가 한 수 위예요. 이 정도면 배울 만해요.',
    tie: '찰떡 케미에 꼰대력까지 똑같아요. 둘이 함께면 완벽한 꼰대 듀오예요.',
  },
  neutral: {
    me: '무난한 케미에 꼰대력은 내가 우세해요. 적당히 거리 두면 편한 사이죠.',
    friend: '무난한 케미, 꼰대력은 친구가 우세해요. 서로 다른 색이 잘 어울려요.',
    tie: '무난한 케미에 꼰대력까지 똑같아요. 알고 보면 닮은 구석이 많은 사이예요.',
  },
};

function getScoreGap(absDiff: number): ScoreGap {
  if (absDiff >= 30) {
    return '30+';
  }
  if (absDiff >= 10) {
    return '10-29';
  }
  if (absDiff >= 1) {
    return '1-9';
  }
  return '0';
}

function getWinner(myScore: number, friendScore: number): FriendComparison['winner'] {
  if (myScore > friendScore) {
    return 'me';
  }
  if (myScore < friendScore) {
    return 'friend';
  }
  return 'tie';
}

/**
 * 두 결과를 비교한다 (SPEC §12.4.3).
 * - winner: 점수가 높은 쪽, 같으면 'tie'.
 * - relation: 어느 한쪽이라도 상대를 clashMbti에 두면 clash → matchMbti에 두면 match → 그 외 neutral.
 * - gapMent: |scoreDiff| 구간(≥30 / 10~29 / 1~9 / 0) × winner.
 * - summary: relation × winner 조합의 결정적 문구.
 */
export function compareResults(mine: TestResult, friend: TestResult): FriendComparison {
  const myScore = mine.score;
  const friendScore = friend.score;
  const scoreDiff = myScore - friendScore;
  const winner = getWinner(myScore, friendScore);

  const isClash =
    mine.card.clashMbti.includes(friend.mbti) || friend.card.clashMbti.includes(mine.mbti);
  const isMatch =
    mine.card.matchMbti.includes(friend.mbti) || friend.card.matchMbti.includes(mine.mbti);
  const relation: FriendComparison['relation'] = isClash ? 'clash' : isMatch ? 'match' : 'neutral';

  const gap = getScoreGap(Math.abs(scoreDiff));
  const relationMeta = RELATION_META[relation];

  return {
    myScore,
    friendScore,
    scoreDiff,
    winner,
    gapMent: GAP_MENT[gap][winner],
    relation,
    relationLabel: relationMeta.label,
    relationEmoji: relationMeta.emoji,
    summary: SUMMARY[relation][winner],
  };
}
