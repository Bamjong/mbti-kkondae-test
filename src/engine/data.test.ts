import { describe, expect, it } from 'vitest';
import { QUESTIONS } from '../data/questions';
import type { MbtiLetter } from '../data/questions';
import { BANDS, BAND_IDS } from '../data/bands';
import { MBTI_META, MBTI_TYPES } from '../data/mbti';
import { RESULT_CARDS, RESULT_CARD_LIST } from '../data/results';

const VALID_LETTERS: readonly MbtiLetter[] = ['E', 'I', 'S', 'N', 'T', 'F', 'J', 'P'];
const HEX_COLOR = /^#[0-9A-Fa-f]{6}$/;

function countSentences(text: string): number {
  return text
    .split(/(?<=[.!?])\s+/)
    .map((sentence) => sentence.trim())
    .filter((sentence) => sentence.length > 0).length;
}

describe('10문항 데이터 (src/data/questions.ts)', () => {
  it('정확히 10문항이고 id가 q1~q10으로 유일하다', () => {
    expect(QUESTIONS).toHaveLength(10);
    const ids = QUESTIONS.map((question) => question.id);
    expect(ids).toEqual(['q1', 'q2', 'q3', 'q4', 'q5', 'q6', 'q7', 'q8', 'q9', 'q10']);
    expect(new Set(ids).size).toBe(10);
  });

  it('카테고리는 5개 이상에 분산되어 있다', () => {
    const categories = new Set(QUESTIONS.map((question) => question.category));
    expect(categories.size).toBeGreaterThanOrEqual(5);
    expect(categories.has('회식')).toBe(true);
    expect(categories.has('카톡')).toBe(true);
    expect(categories.has('출퇴근')).toBe(true);
    expect(categories.has('후배지도')).toBe(true);
    expect(categories.has('요즘애들')).toBe(true);
  });

  it('각 문항은 제목·상황이 비어 있지 않고 정확히 4지선다다', () => {
    for (const question of QUESTIONS) {
      expect(question.title.trim().length).toBeGreaterThan(0);
      expect(question.situation?.trim().length ?? 0).toBeGreaterThan(0);
      expect(question.choices).toHaveLength(4);
      for (const choice of question.choices) {
        expect(choice.text.trim().length).toBeGreaterThan(0);
      }
    }
  });

  it('선택지 id가 "q{n}-{a|b|c|d}" 형식으로 전체 유일하다', () => {
    const allIds = QUESTIONS.flatMap((question) => question.choices.map((choice) => choice.id));
    expect(new Set(allIds).size).toBe(40);
    for (const question of QUESTIONS) {
      const n = question.id.replace('q', '');
      question.choices.forEach((choice, index) => {
        expect(choice.id).toBe(`q${n}-${'abcd'[index]}`);
      });
    }
  });

  it('weight는 0~10 정수, 문항 내 최소 0·최대(≥7) 존재, 낮은 순 → 높은 순으로 배열된다', () => {
    for (const question of QUESTIONS) {
      const weights = question.choices.map((choice) => choice.weight);
      for (const weight of weights) {
        expect(Number.isInteger(weight)).toBe(true);
        expect(weight).toBeGreaterThanOrEqual(0);
        expect(weight).toBeLessThanOrEqual(10);
      }
      expect(Math.min(...weights)).toBe(0);
      expect(Math.max(...weights)).toBeGreaterThanOrEqual(7);
      for (let i = 1; i < weights.length; i += 1) {
        expect(weights[i]).toBeGreaterThan(weights[i - 1]);
      }
    }
  });

  it('모든 선택지에 mbtiHint가 채워져 있고 유효한 글자·양의 정수 값만 갖는다', () => {
    for (const question of QUESTIONS) {
      for (const choice of question.choices) {
        expect(choice.mbtiHint).toBeDefined();
        const entries = Object.entries(choice.mbtiHint ?? {});
        expect(entries.length).toBeGreaterThan(0);
        for (const [letter, value] of entries) {
          expect(VALID_LETTERS).toContain(letter as MbtiLetter);
          expect(Number.isInteger(value)).toBe(true);
          expect(value as number).toBeGreaterThan(0);
        }
      }
    }
  });

  it('8개 MBTI 글자가 모두 최소 한 번 이상 힌트에 등장한다', () => {
    const used = new Set<string>();
    for (const question of QUESTIONS) {
      for (const choice of question.choices) {
        for (const letter of Object.keys(choice.mbtiHint ?? {})) {
          used.add(letter);
        }
      }
    }
    for (const letter of VALID_LETTERS) {
      expect(used.has(letter)).toBe(true);
    }
  });

  it('각 문항에 선택 직후 후배 반응(reaction)이 최소 하나 이상 있다', () => {
    for (const question of QUESTIONS) {
      const reactions = question.choices.filter((choice) => (choice.reaction ?? '').trim().length > 0);
      expect(reactions.length).toBeGreaterThanOrEqual(1);
    }
  });
});

describe('꼰대력 구간 데이터 (src/data/bands.ts)', () => {
  it('4구간이 경계 포함으로 0~100을 빈틈없이 덮는다', () => {
    expect(BANDS).toHaveLength(4);
    expect(BANDS.map((band) => band.id)).toEqual(['escape', 'mild', 'fact', 'fossil']);
    expect(BAND_IDS).toEqual(['escape', 'mild', 'fact', 'fossil']);

    expect(BANDS[0]).toMatchObject({ id: 'escape', min: 0, max: 25, label: 'MZ탈출형' });
    expect(BANDS[1]).toMatchObject({ id: 'mild', min: 26, max: 55, label: '은근꼰대' });
    expect(BANDS[2]).toMatchObject({ id: 'fact', min: 56, max: 80, label: '팩폭선배' });
    expect(BANDS[3]).toMatchObject({ id: 'fossil', min: 81, max: 100, label: '화석급 대왕꼰대' });

    expect(BANDS[0].min).toBe(0);
    expect(BANDS[3].max).toBe(100);
    for (let i = 1; i < BANDS.length; i += 1) {
      expect(BANDS[i].min).toBe(BANDS[i - 1].max + 1);
    }
  });

  it('각 구간은 이모지와 한 줄 설명이 비어 있지 않다', () => {
    for (const band of BANDS) {
      expect(band.emoji.trim().length).toBeGreaterThan(0);
      expect(band.tagline.trim().length).toBeGreaterThan(0);
    }
  });
});

describe('MBTI 16유형 메타 (src/data/mbti.ts)', () => {
  it('16유형이 중복 없이 존재하고 메타가 모두 채워져 있다', () => {
    expect(MBTI_TYPES).toHaveLength(16);
    expect(new Set(MBTI_TYPES).size).toBe(16);
    expect(Object.keys(MBTI_META)).toHaveLength(16);

    for (const type of MBTI_TYPES) {
      const meta = MBTI_META[type];
      expect(meta).toBeDefined();
      expect(meta.type).toBe(type);
      expect(meta.nickname.trim().length).toBeGreaterThan(0);
      expect(meta.emoji.trim().length).toBeGreaterThan(0);
      expect(meta.summary.trim().length).toBeGreaterThan(0);
    }
  });

  it('16유형이 각 축의 조합을 빠짐없이 포함한다', () => {
    for (const first of ['I', 'E']) {
      for (const second of ['S', 'N']) {
        for (const third of ['T', 'F']) {
          for (const fourth of ['J', 'P']) {
            expect(MBTI_TYPES as readonly string[]).toContain(first + second + third + fourth);
          }
        }
      }
    }
  });
});

describe('결과 카드 64개 (src/data/results.ts)', () => {
  it('16유형 × 4구간 = 64개 조합이 빠짐없이 존재하고 키가 유일하다', () => {
    expect(RESULT_CARD_LIST).toHaveLength(64);
    expect(Object.keys(RESULT_CARDS)).toHaveLength(64);

    for (const mbti of MBTI_TYPES) {
      for (const band of BAND_IDS) {
        const key = `${mbti}:${band}` as const;
        const card = RESULT_CARDS[key];
        expect(card).toBeDefined();
        expect(card.mbti).toBe(mbti);
        expect(card.band).toBe(band);
      }
    }
  });

  it('카드마다 필수 필드가 비어 있지 않고 설명은 2~3문장이다', () => {
    for (const card of RESULT_CARD_LIST) {
      const label = `${card.mbti}:${card.band}`;
      expect(card.title.trim().length, label).toBeGreaterThan(0);
      expect(card.emoji.trim().length, label).toBeGreaterThan(0);
      expect(card.oneLiner.trim().length, label).toBeGreaterThan(0);
      expect(card.description.trim().length, label).toBeGreaterThan(0);

      const sentences = countSentences(card.description);
      expect(sentences, label).toBeGreaterThanOrEqual(2);
      expect(sentences, label).toBeLessThanOrEqual(3);
    }
  });

  it('찰떡/상극 MBTI는 유효한 유형 2개씩이고 본인 유형을 제외하며 서로 겹치지 않는다', () => {
    for (const card of RESULT_CARD_LIST) {
      const label = `${card.mbti}:${card.band}`;
      expect(card.matchMbti, label).toHaveLength(2);
      expect(card.clashMbti, label).toHaveLength(2);

      const four = [...card.matchMbti, ...card.clashMbti];
      expect(new Set(four).size, label).toBe(4);
      for (const type of four) {
        expect(MBTI_TYPES as readonly string[], label).toContain(type);
        expect(type, label).not.toBe(card.mbti);
      }
    }
  });

  it('해시태그는 2~4개이고 #으로 시작한다', () => {
    for (const card of RESULT_CARD_LIST) {
      const label = `${card.mbti}:${card.band}`;
      expect(card.hashtags.length, label).toBeGreaterThanOrEqual(2);
      expect(card.hashtags.length, label).toBeLessThanOrEqual(4);
      for (const tag of card.hashtags) {
        expect(tag.startsWith('#'), `${label} ${tag}`).toBe(true);
        expect(tag.length, label).toBeGreaterThan(1);
      }
    }
  });

  it('shareText 템플릿에 5개 토큰({score} {mbti} {band} {title} {url})이 모두 들어 있다', () => {
    const tokens = ['{score}', '{mbti}', '{band}', '{title}', '{url}'];
    for (const card of RESULT_CARD_LIST) {
      const label = `${card.mbti}:${card.band}`;
      for (const token of tokens) {
        expect(card.shareText.includes(token), `${label} ${token}`).toBe(true);
      }
    }
  });

  it('테마는 그라데이션 2색과 강조색 모두 hex 색상이다', () => {
    for (const card of RESULT_CARD_LIST) {
      const label = `${card.mbti}:${card.band}`;
      expect(card.theme.gradient, label).toHaveLength(2);
      expect(card.theme.gradient[0], label).toMatch(HEX_COLOR);
      expect(card.theme.gradient[1], label).toMatch(HEX_COLOR);
      expect(card.theme.gradient[0], label).not.toBe(card.theme.gradient[1]);
      expect(card.theme.accent, label).toMatch(HEX_COLOR);
    }
  });

  it('64개 카드의 부캐명·한줄평·설명은 서로 겹치지 않는다(복붙 금지)', () => {
    expect(new Set(RESULT_CARD_LIST.map((card) => card.title)).size).toBe(64);
    expect(new Set(RESULT_CARD_LIST.map((card) => card.oneLiner)).size).toBe(64);
    expect(new Set(RESULT_CARD_LIST.map((card) => card.description)).size).toBe(64);
  });

  it('같은 구간 안에서도 유형별 부캐명이 모두 다르다', () => {
    for (const band of BAND_IDS) {
      const titles = RESULT_CARD_LIST.filter((card) => card.band === band).map((card) => card.title);
      expect(new Set(titles).size).toBe(16);
    }
  });
});
