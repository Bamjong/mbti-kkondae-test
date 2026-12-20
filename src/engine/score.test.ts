import { describe, expect, it } from 'vitest';
import { QUESTIONS } from '../data/questions';
import type { Question } from '../data/questions';
import { BANDS, BAND_IDS } from '../data/bands';
import { MBTI_TYPES } from '../data/mbti';
import { calculateScore, detectMbti, getBand, getQuestionMax, getTotalMax } from './index';

function maxChoice(question: Question) {
  return question.choices.reduce((best, choice) => (choice.weight > best.weight ? choice : best));
}

function minChoice(question: Question) {
  return question.choices.reduce((best, choice) => (choice.weight < best.weight ? choice : best));
}

const MIN_CHOICES = QUESTIONS.map((question) => minChoice(question).id);
const MAX_CHOICES = QUESTIONS.map((question) => maxChoice(question).id);

/** 독립 구현: 데이터에서 바로 totalMax와 raw를 계산해 기대 점수를 구한다. */
function expectedScore(choiceIds: string[]): number {
  const weightById = new Map<string, number>();
  for (const question of QUESTIONS) {
    for (const choice of question.choices) weightById.set(choice.id, choice.weight);
  }
  const byQuestion = new Map<string, number>();
  for (const question of QUESTIONS) {
    for (const choice of question.choices) {
      if (choiceIds.includes(choice.id)) byQuestion.set(question.id, choice.weight);
    }
  }
  const totalMax = QUESTIONS.reduce((sum, question) => sum + Math.max(...question.choices.map((c) => c.weight)), 0);
  const raw = QUESTIONS.reduce((sum, question) => sum + (byQuestion.get(question.id) ?? 0), 0);
  return Math.round((raw / totalMax) * 100);
}

/** 결정적 의사난수 (테스트 재현성을 위해). */
function makeRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

describe('getQuestionMax / getTotalMax', () => {
  it('문항별 만점은 그 문항 선택지 weight의 최댓값이다', () => {
    expect(QUESTIONS.map((question) => getQuestionMax(question))).toEqual([10, 9, 8, 9, 10, 10, 8, 9, 8, 9]);
  });

  it('전체 만점은 문항별 만점의 합(90)이다', () => {
    expect(getTotalMax()).toBe(90);
    expect(getTotalMax()).toBe(QUESTIONS.reduce((sum, question) => sum + getQuestionMax(question), 0));
  });
});

describe('calculateScore (SPEC 3.1)', () => {
  it('전부 0 선택 → 0%, 전부 최대 선택 → 100%', () => {
    expect(calculateScore(MIN_CHOICES)).toBe(0);
    expect(calculateScore(MAX_CHOICES)).toBe(100);
  });

  it('score = Math.round(Σweight / totalMax * 100) 공식과 일치한다', () => {
    const cases: string[][] = [
      QUESTIONS.map((question) => question.choices[1].id),
      QUESTIONS.map((question) => question.choices[2].id),
      QUESTIONS.map((question, index) => question.choices[index % 4].id),
      QUESTIONS.map((question, index) => question.choices[(index * 3 + 1) % 4].id),
      [...MIN_CHOICES.slice(0, 5), ...MAX_CHOICES.slice(5)],
    ];

    for (const answers of cases) {
      const score = calculateScore(answers);
      expect(score).toBe(expectedScore(answers));
      expect(Number.isInteger(score)).toBe(true);
      expect(score).toBeGreaterThanOrEqual(0);
      expect(score).toBeLessThanOrEqual(100);
    }
  });

  it('결정적 난수 300조합에서도 공식과 항상 일치한다 (0~100 정수)', () => {
    const rng = makeRng(20261220);
    for (let round = 0; round < 300; round += 1) {
      const answers = QUESTIONS.map((question) => {
        const index = Math.floor(rng() * 4);
        return question.choices[index].id;
      });
      const score = calculateScore(answers);
      expect(score).toBe(expectedScore(answers));
      expect(Number.isInteger(score)).toBe(true);
      expect(score).toBeGreaterThanOrEqual(0);
      expect(score).toBeLessThanOrEqual(100);
    }
  });

  it('답 순서가 달라도 같은 점수다', () => {
    const answers = QUESTIONS.map((question, index) => question.choices[(index + 1) % 4].id);
    const reversed = [...answers].reverse();
    expect(calculateScore(reversed)).toBe(calculateScore(answers));
  });

  it('같은 문항에 답이 여러 번 오면 마지막 선택을 쓴다', () => {
    const q1 = QUESTIONS[0];
    const low = q1.choices[0].id;
    const high = maxChoice(q1).id;
    const rest = MIN_CHOICES.slice(1);

    expect(calculateScore([low, ...rest, high])).toBe(calculateScore([high, ...rest]));
    expect(calculateScore([high, ...rest, low])).toBe(calculateScore([low, ...rest]));
    expect(calculateScore([low, ...rest, high])).toBeGreaterThan(calculateScore([low, ...rest]));
  });

  it('알 수 없는 선택지 id는 무시하고, 답하지 않은 문항은 0 가중치로 본다', () => {
    expect(calculateScore([])).toBe(0);
    expect(calculateScore(['not-a-choice', 'q99-z'])).toBe(0);
    expect(calculateScore([...MIN_CHOICES, 'not-a-choice'])).toBe(0);
    expect(calculateScore([...MAX_CHOICES, 'not-a-choice'])).toBe(100);
    expect(calculateScore(['not-a-choice'])).toBe(calculateScore([]));
  });

  it('입력 배열을 변경하지 않는다', () => {
    const input = [...MAX_CHOICES];
    const copy = [...input];
    calculateScore(input);
    expect(input).toEqual(copy);
  });
});

describe('getBand (SPEC 3.2, 경계 포함)', () => {
  it('경계값 0 / 25·26 / 55·56 / 80·81 / 100을 표대로 매핑한다', () => {
    expect(getBand(0)).toBe('escape');
    expect(getBand(25)).toBe('escape');
    expect(getBand(26)).toBe('mild');
    expect(getBand(55)).toBe('mild');
    expect(getBand(56)).toBe('fact');
    expect(getBand(80)).toBe('fact');
    expect(getBand(81)).toBe('fossil');
    expect(getBand(100)).toBe('fossil');
  });

  it('0~100 모든 정수가 정확히 하나의 구간에 매핑된다', () => {
    for (let score = 0; score <= 100; score += 1) {
      const bandId = getBand(score);
      expect(BAND_IDS).toContain(bandId);
      const band = BANDS.find((candidate) => candidate.id === bandId);
      expect(band).toBeDefined();
      expect(score).toBeGreaterThanOrEqual(band!.min);
      expect(score).toBeLessThanOrEqual(band!.max);
    }
  });

  it('범위 밖 값은 0~100으로 잘라서 판정한다', () => {
    expect(getBand(-10)).toBe('escape');
    expect(getBand(101)).toBe('fossil');
    expect(getBand(999)).toBe('fossil');
  });
});

describe('detectMbti (SPEC 3.3)', () => {
  it('답이 없거나 힌트 합이 0이면 ENFP다', () => {
    expect(detectMbti([])).toBe('ENFP');
    expect(detectMbti(['unknown-id'])).toBe('ENFP');
  });

  it('축별 동점 시 E / N / F / P를 고른다', () => {
    // q1-c: { E:2, S:1 } → E, S, (T=F=0 → F), (J=P=0 → P) → ESFP
    expect(detectMbti(['q1-c'])).toBe('ESFP');
    // q2-b: { I:1, P:1 } → I, (S=N → N), (T=F → F), P → INFP
    expect(detectMbti(['q2-b'])).toBe('INFP');
    // q1-d: { S:1, J:2 } → (E=I → E), S, (T=F → F), J → ESFJ
    expect(detectMbti(['q1-d'])).toBe('ESFJ');
  });

  it('동일 입력이면 항상 같은 유형을 반환한다 (결정성)', () => {
    const rng = makeRng(77);
    for (let round = 0; round < 20; round += 1) {
      const answers = QUESTIONS.map((question) => {
        const index = Math.floor(rng() * 4);
        return question.choices[index].id;
      });
      const first = detectMbti(answers);
      expect(detectMbti(answers)).toBe(first);
      expect(detectMbti([...answers].reverse())).toBe(first);
      expect(MBTI_TYPES).toContain(first);
    }
  });

  it('같은 문항에 답이 여러 번 오면 마지막 선택의 힌트를 쓴다', () => {
    expect(detectMbti(['q2-b', 'q2-a'])).toBe(detectMbti(['q2-a']));
    expect(detectMbti(['q2-a', 'q2-b'])).toBe(detectMbti(['q2-b']));
  });

  it('16유형 모두 실제 문항 선택만으로 판별 가능하다', () => {
    const samples: Record<string, string> = {
      ISTJ: 'q1-a,q2-a,q3-a,q4-b,q5-b,q6-b,q7-b,q8-b,q9-d,q10-d',
      ISFJ: 'q1-a,q2-a,q3-a,q4-a,q5-a,q6-b,q7-b,q8-d,q9-b,q10-c',
      INFJ: 'q1-a,q2-a,q3-a,q4-a,q5-a,q6-b,q7-b,q8-b,q9-c,q10-c',
      INTJ: 'q1-a,q2-a,q3-b,q4-b,q5-b,q6-c,q7-b,q8-b,q9-b,q10-b',
      ISTP: 'q1-a,q2-a,q3-a,q4-b,q5-b,q6-b,q7-b,q8-b,q9-d,q10-b',
      ISFP: 'q1-a,q2-a,q3-a,q4-a,q5-a,q6-a,q7-c,q8-d,q9-b,q10-a',
      INFP: 'q1-a,q2-a,q3-a,q4-a,q5-a,q6-a,q7-a,q8-a,q9-b,q10-a',
      INTP: 'q1-a,q2-a,q3-b,q4-c,q5-a,q6-b,q7-b,q8-b,q9-b,q10-b',
      ESTP: 'q1-a,q2-a,q3-a,q4-a,q5-a,q6-c,q7-a,q8-d,q9-d,q10-b',
      ESFP: 'q1-a,q2-a,q3-a,q4-a,q5-a,q6-a,q7-a,q8-c,q9-d,q10-c',
      ENFP: 'q1-a,q2-a,q3-a,q4-a,q5-a,q6-a,q7-a,q8-a,q9-a,q10-a',
      ENTP: 'q1-a,q2-a,q3-a,q4-a,q5-a,q6-c,q7-a,q8-a,q9-d,q10-b',
      ESTJ: 'q1-a,q2-a,q3-a,q4-a,q5-a,q6-c,q7-b,q8-a,q9-d,q10-c',
      ESFJ: 'q1-a,q2-a,q3-a,q4-a,q5-a,q6-a,q7-b,q8-c,q9-c,q10-c',
      ENFJ: 'q1-a,q2-a,q3-a,q4-a,q5-a,q6-a,q7-b,q8-c,q9-c,q10-b',
      ENTJ: 'q1-a,q2-a,q3-a,q4-a,q5-a,q6-c,q7-b,q8-b,q9-d,q10-d',
    };

    expect(Object.keys(samples)).toHaveLength(16);
    for (const [expected, csv] of Object.entries(samples)) {
      expect(detectMbti(csv.split(',')), expected).toBe(expected);
    }
    const detected = new Set(Object.values(samples).map((csv) => detectMbti(csv.split(','))));
    expect(detected.size).toBe(16);
  });

  it('전부 최소 선택은 ENFP, 전부 최대 선택은 ESTJ로 판별된다', () => {
    expect(detectMbti(MIN_CHOICES)).toBe('ENFP');
    expect(detectMbti(MAX_CHOICES)).toBe('ESTJ');
  });
});
