import { describe, expect, it } from 'vitest';
import { MBTI_TYPES } from '../data/mbti';
import type { MbtiType } from '../data/mbti';
import { compareResults, getResultByCode } from './index';
import type { FriendComparison, TestResult } from './index';

function resultOf(code: string): TestResult {
  const result = getResultByCode(code);
  if (!result) {
    throw new Error(`invalid result code: ${code}`);
  }
  return result;
}

function compareScore(mine: number, friend: number): FriendComparison {
  return compareResults(resultOf(`ISTJ-${mine}`), resultOf(`ISTJ-${friend}`));
}

function withCard(
  result: TestResult,
  patch: Partial<Pick<TestResult['card'], 'matchMbti' | 'clashMbti'>>,
): TestResult {
  return { ...result, card: { ...result.card, ...patch } };
}

describe('compareResults (SPEC §12.4.3)', () => {
  it('동일 입력 → 동일 출력(결정성)이고 입력을 변경하지 않는다', () => {
    const mine = resultOf('ISTJ-72');
    const friend = resultOf('ENTP-40');
    const mineBefore = JSON.stringify(mine);
    const friendBefore = JSON.stringify(friend);

    const first = compareResults(mine, friend);
    const second = compareResults(mine, friend);

    expect(second).toEqual(first);
    expect(JSON.stringify(mine)).toBe(mineBefore);
    expect(JSON.stringify(friend)).toBe(friendBefore);
  });

  it('myScore·friendScore·scoreDiff는 myScore - friendScore이고 winner가 부호와 일치한다', () => {
    const meWins = resultOf('ISTJ-72');
    const friendLoses = resultOf('ENTP-40');
    const c1 = compareResults(meWins, friendLoses);
    expect(c1.myScore).toBe(72);
    expect(c1.friendScore).toBe(40);
    expect(c1.scoreDiff).toBe(32);
    expect(c1.winner).toBe('me');

    const c2 = compareResults(friendLoses, meWins);
    expect(c2.myScore).toBe(40);
    expect(c2.friendScore).toBe(72);
    expect(c2.scoreDiff).toBe(-32);
    expect(c2.winner).toBe('friend');

    const c3 = compareResults(resultOf('ISTJ-50'), resultOf('ENTP-50'));
    expect(c3.scoreDiff).toBe(0);
    expect(c3.winner).toBe('tie');

    expect(compareResults(resultOf('ISTJ-0'), resultOf('ENTP-100')).scoreDiff).toBe(-100);
    expect(compareResults(resultOf('ISTJ-100'), resultOf('ENTP-0')).scoreDiff).toBe(100);
  });

  it('relation은 clash → match → neutral 순서로 판정한다', () => {
    // ISTJ: match ISFJ·ESTJ / clash ENTP·ENFP
    const istj = resultOf('ISTJ-60');
    expect(compareResults(istj, resultOf('ENTP-40')).relation).toBe('clash');
    expect(compareResults(istj, resultOf('ENFP-40')).relation).toBe('clash');
    expect(compareResults(istj, resultOf('ISFJ-40')).relation).toBe('match');
    expect(compareResults(istj, resultOf('ESTJ-40')).relation).toBe('match');
    expect(compareResults(istj, resultOf('INFJ-40')).relation).toBe('neutral');
    expect(compareResults(istj, resultOf('ISTJ-40')).relation).toBe('neutral');
  });

  it('clash가 match보다 우선하고, 반대쪽 카드에만 있어도 판정한다', () => {
    const mine = withCard(resultOf('ISTJ-60'), {
      clashMbti: ['ISFJ', 'ESTJ'],
      matchMbti: ['ISFJ', 'ESTJ'],
    });
    const friend = resultOf('ISFJ-40');
    expect(compareResults(mine, friend).relation).toBe('clash');

    // 내 카드에는 상극이 없다고 해도, 친구 카드가 나를 clashMbti에 두면 clash.
    const mineNoClash = withCard(resultOf('ISTJ-60'), {
      clashMbti: ['ENFP', 'ENFJ'],
      matchMbti: ['ISFJ', 'ESTJ'],
    });
    const friendClash = withCard(resultOf('ISFJ-40'), {
      clashMbti: ['ISTJ', 'ESTJ'],
      matchMbti: ['ESFJ', 'ENFJ'],
    });
    expect(compareResults(mineNoClash, friendClash).relation).toBe('clash');
    expect(compareResults(friendClash, mineNoClash).relation).toBe('clash');
  });

  it('relation은 입력 순서를 바꿔도 대칭이고 winner·scoreDiff는 반전된다', () => {
    for (const a of MBTI_TYPES) {
      for (const b of MBTI_TYPES) {
        const ab = compareResults(resultOf(`${a}-60`), resultOf(`${b}-40`));
        const ba = compareResults(resultOf(`${b}-40`), resultOf(`${a}-60`));
        expect(ab.relation, `${a} vs ${b}`).toBe(ba.relation);
        expect(ab.relationLabel, `${a} vs ${b}`).toBe(ba.relationLabel);
        expect(ab.relationEmoji, `${a} vs ${b}`).toBe(ba.relationEmoji);
        expect(ba.scoreDiff, `${a} vs ${b}`).toBe(-ab.scoreDiff);
        expect(ab.winner, `${a} vs ${b}`).toBe('me');
        expect(ba.winner, `${a} vs ${b}`).toBe('friend');
      }
    }
  });

  it('relationLabel·relationEmoji는 relation 값별 고정 매핑이다', () => {
    const clash = compareResults(resultOf('ISTJ-60'), resultOf('ENTP-40'));
    expect(clash.relationLabel).toBe('상극 케미');
    expect(clash.relationEmoji).toBe('💥');

    const match = compareResults(resultOf('ISTJ-60'), resultOf('ISFJ-40'));
    expect(match.relationLabel).toBe('찰떡 케미');
    expect(match.relationEmoji).toBe('🤝');

    const neutral = compareResults(resultOf('ISTJ-60'), resultOf('INFJ-40'));
    expect(neutral.relationLabel).toBe('무난 케미');
    expect(neutral.relationEmoji).toBe('🙂');
  });

  it('gapMent는 |scoreDiff| 경계(0·1·9·10·29·30)마다 결정적으로 바뀐다', () => {
    const tie0 = compareScore(50, 50);
    const diff1 = compareScore(51, 50);
    const diff9 = compareScore(59, 50);
    const diff10 = compareScore(60, 50);
    const diff29 = compareScore(79, 50);
    const diff30 = compareScore(80, 50);

    expect(tie0.scoreDiff).toBe(0);
    expect(diff1.scoreDiff).toBe(1);
    expect(diff9.scoreDiff).toBe(9);
    expect(diff10.scoreDiff).toBe(10);
    expect(diff29.scoreDiff).toBe(29);
    expect(diff30.scoreDiff).toBe(30);

    for (const [label, comparison] of [
      ['0', tie0],
      ['1', diff1],
      ['9', diff9],
      ['10', diff10],
      ['29', diff29],
      ['30', diff30],
    ] as const) {
      expect(comparison.gapMent.trim().length, label).toBeGreaterThan(0);
      expect(comparison.winner, label).toBe(label === '0' ? 'tie' : 'me');
    }

    // 같은 구간(1~9, 10~29, ≥30)은 같은 문구, 다른 구간은 다른 문구.
    expect(diff1.gapMent).toBe(diff9.gapMent);
    expect(diff10.gapMent).toBe(diff29.gapMent);
    expect(diff9.gapMent).not.toBe(diff10.gapMent);
    expect(diff29.gapMent).not.toBe(diff30.gapMent);
    expect(tie0.gapMent).not.toBe(diff1.gapMent);
    expect(tie0.gapMent).toContain('동점');
    expect(diff30.gapMent).toContain('압도');
  });

  it('gapMent는 같은 |차| 구간에서도 winner(me/friend)에 따라 다른 문구다', () => {
    const me = compareScore(80, 50);
    const friend = compareScore(50, 80);
    expect(me.gapMent).not.toBe(friend.gapMent);
    expect(me.winner).toBe('me');
    expect(friend.winner).toBe('friend');

    const meSmall = compareScore(51, 50);
    const friendSmall = compareScore(50, 51);
    expect(meSmall.gapMent).not.toBe(friendSmall.gapMent);

    // 동점은 winner와 무관하게 같은 문구.
    expect(compareScore(50, 50).gapMent).toBe(compareScore(50, 50).gapMent);
  });

  it('summary는 relation × winner 9개 조합마다 결정적이고 서로 다른 문구다', () => {
    const pairs: Array<[string, MbtiType, number, number]> = [
      ['clash-me', 'ENTP', 60, 40],
      ['clash-friend', 'ENTP', 40, 60],
      ['clash-tie', 'ENTP', 50, 50],
      ['match-me', 'ISFJ', 60, 40],
      ['match-friend', 'ISFJ', 40, 60],
      ['match-tie', 'ISFJ', 50, 50],
      ['neutral-me', 'INFJ', 60, 40],
      ['neutral-friend', 'INFJ', 40, 60],
      ['neutral-tie', 'INFJ', 50, 50],
    ];
    const summaries: string[] = [];
    for (const [label, friendType, myScore, friendScore] of pairs) {
      const mine = resultOf(`ISTJ-${myScore}`);
      const friend = resultOf(`${friendType}-${friendScore}`);
      const first = compareResults(mine, friend);
      const second = compareResults(mine, friend);
      expect(first.summary, label).toBe(second.summary);
      expect(first.summary.trim().length, label).toBeGreaterThan(0);
      expect(compareResults(friend, mine).relation, label).toBe(first.relation);
      summaries.push(first.summary);
    }
    expect(summaries).toHaveLength(9);
    expect(new Set(summaries).size).toBe(9);
  });
});
