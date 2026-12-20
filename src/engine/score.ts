/**
 * 꼰대력 점수 산출 · 구간 판정 · 문항 내 MBTI 판별 (SPEC 3.1~3.3).
 * 모두 순수 함수, 동일 입력 → 동일 출력. 런타임 의존성 0.
 */

import { QUESTIONS } from '../data/questions';
import type { Choice, Question } from '../data/questions';
import { BANDS } from '../data/bands';
import type { BandId } from '../data/bands';
import type { MbtiType } from '../data/mbti';

interface ChoiceRef {
  question: Question;
  choice: Choice;
}

/** 선택지 id → (문항, 선택지) 인덱스. 데이터가 바뀌지 않으므로 모듈 로드 때 한 번만 만든다. */
const CHOICE_INDEX: ReadonlyMap<string, ChoiceRef> = (() => {
  const index = new Map<string, ChoiceRef>();
  for (const question of QUESTIONS) {
    for (const choice of question.choices) {
      index.set(choice.id, { question, choice });
    }
  }
  return index;
})();

/**
 * 답(선택지 id 배열)을 문항별 선택으로 정리한다.
 * - 같은 문항의 선택지가 여러 번 오면 마지막 선택을 쓴다(답 변경 흐름 대응).
 * - 알 수 없는 id는 무시하고, 답하지 않은 문항은 선택 없음(가중치 0)으로 본다.
 */
function selectByQuestion(choiceIds: readonly string[]): Map<string, Choice> {
  const selected = new Map<string, Choice>();
  for (const id of choiceIds) {
    const ref = CHOICE_INDEX.get(id);
    if (ref) {
      selected.set(ref.question.id, ref.choice);
    }
  }
  return selected;
}

/** 문항별 만점: 그 문항 선택지 가중치의 최댓값. */
export function getQuestionMax(question: Question): number {
  return question.choices.reduce((max, choice) => Math.max(max, choice.weight), 0);
}

/** 전체 만점: Σ questionMax(q). */
export function getTotalMax(): number {
  return QUESTIONS.reduce((sum, question) => sum + getQuestionMax(question), 0);
}

/**
 * 점수 계산 (SPEC 3.1)
 * raw = Σ 선택한 choice.weight, totalMax = Σ questionMax(q)
 * score = Math.round(raw / totalMax * 100) → 0~100 정수
 */
export function calculateScore(choiceIds: string[]): number {
  const selected = selectByQuestion(choiceIds);
  const totalMax = getTotalMax();
  if (totalMax <= 0) {
    return 0;
  }

  let raw = 0;
  for (const question of QUESTIONS) {
    const choice = selected.get(question.id);
    if (choice) {
      raw += choice.weight;
    }
  }

  const score = Math.round((raw / totalMax) * 100);
  return Math.min(100, Math.max(0, score));
}

/**
 * 점수를 4구간에 매핑한다 (SPEC 3.2, 경계 포함).
 * 0~25 escape / 26~55 mild / 56~80 fact / 81~100 fossil.
 * 표에 없는 값(범위 밖)은 0~100으로 잘라서 판정한다.
 */
export function getBand(score: number): BandId {
  const normalized = Number.isFinite(score) ? Math.min(100, Math.max(0, Math.round(score))) : 0;
  const band = BANDS.find((candidate) => normalized >= candidate.min && normalized <= candidate.max);
  return band ? band.id : 'escape';
}

const MBTI_LETTERS = ['E', 'I', 'S', 'N', 'T', 'F', 'J', 'P'] as const;
type MbtiLetter = (typeof MBTI_LETTERS)[number];

/**
 * 문항 내 선택지 mbtiHint를 4축별로 합산해 MBTI를 판별한다 (SPEC 3.3).
 * - 각 축에서 합이 큰 글자를 고른다.
 * - 동점이면 E / N / F / P.
 * - 힌트 합이 모두 0이면(답이 없거나 힌트가 비면) ENFP.
 */
export function detectMbti(choiceIds: string[]): MbtiType {
  const selected = selectByQuestion(choiceIds);
  const sums: Record<MbtiLetter, number> = { E: 0, I: 0, S: 0, N: 0, T: 0, F: 0, J: 0, P: 0 };

  for (const choice of selected.values()) {
    const hint = choice.mbtiHint;
    if (!hint) {
      continue;
    }
    for (const letter of MBTI_LETTERS) {
      const value = hint[letter];
      if (typeof value === 'number' && Number.isFinite(value)) {
        sums[letter] += value;
      }
    }
  }

  const pick = (first: MbtiLetter, second: MbtiLetter): MbtiLetter => {
    if (sums[first] === sums[second]) {
      // 동점 시 E / N / F / P — 각 축의 첫 번째 글자를 택한다.
      return first === 'E' || first === 'N' || first === 'F' || first === 'P' ? first : second;
    }
    return sums[first] > sums[second] ? first : second;
  };

  const mbti = [
    pick('E', 'I'), // 동점 → E
    pick('N', 'S'), // 동점 → N
    pick('F', 'T'), // 동점 → F
    pick('P', 'J'), // 동점 → P
  ].join('');

  return mbti as MbtiType;
}
