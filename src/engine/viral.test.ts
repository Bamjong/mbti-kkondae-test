import { describe, expect, it } from 'vitest';
import { BAND_IDS, BAND_MAP } from '../data/bands';
import { MBTI_TYPES } from '../data/mbti';
import type { MbtiType } from '../data/mbti';
import { RESULT_CARDS, RESULT_CARD_LIST } from '../data/results';
import {
  ENCYCLOPEDIA,
  SAMPLE_SCORE_BY_BAND,
  getEncyclopediaEntry,
} from '../data/encyclopedia';
import { getResultByCode } from './index';

function sentencesOf(text: string): string[] {
  return text
    .split(/(?<=[.!?])\s+/)
    .map((sentence) => sentence.trim())
    .filter((sentence) => sentence.length > 0);
}

describe('ResultCard v0.2 확장 필드 (이슈 #4 · SPEC §12.2 / §12.4.1)', () => {
  it('64개 카드 모두 quotes(3)·howToDeal(2)·escapeTip(2줄)·encyclopediaSummary가 채워져 있다', () => {
    expect(RESULT_CARD_LIST).toHaveLength(64);
    for (const card of RESULT_CARD_LIST) {
      const label = `${card.mbti}:${card.band}`;
      expect(card.quotes, label).toHaveLength(3);
      expect(card.howToDeal, label).toHaveLength(2);
      expect(card.escapeTip.trim().length, label).toBeGreaterThan(0);
      expect(card.encyclopediaSummary.trim().length, label).toBeGreaterThan(0);
    }
  });

  it('quotes는 192개 모두 따옴표로 감싸고 45자 이하·1~2문장이며 카드 간·카드 내 중복이 없다', () => {
    const allQuotes: string[] = [];
    for (const card of RESULT_CARD_LIST) {
      const label = `${card.mbti}:${card.band}`;
      expect(new Set(card.quotes).size, label).toBe(3);
      for (const quote of card.quotes) {
        expect(quote.startsWith('"') && quote.endsWith('"'), `${label} ${quote}`).toBe(true);
        expect(quote.length, `${label} ${quote}`).toBeLessThanOrEqual(45);
        expect(quote, label).not.toContain('\n');
        const sentences = sentencesOf(quote);
        expect(sentences.length, `${label} ${quote}`).toBeGreaterThanOrEqual(1);
        expect(sentences.length, `${label} ${quote}`).toBeLessThanOrEqual(2);
        allQuotes.push(quote);
      }
    }
    expect(allQuotes).toHaveLength(192);
    expect(new Set(allQuotes).size).toBe(192);
  });

  it('quotes는 기존 한줄평(oneLiner)과도 겹치지 않는다', () => {
    const allQuotes = RESULT_CARD_LIST.flatMap((card) => card.quotes);
    const oneLiners = RESULT_CARD_LIST.map((card) => card.oneLiner);
    for (const card of RESULT_CARD_LIST) {
      expect(card.quotes, `${card.mbti}:${card.band}`).not.toContain(card.oneLiner);
    }
    expect(new Set([...allQuotes, ...oneLiners]).size).toBe(192 + 64);
  });

  it('howToDeal은 카드마다 2줄, 한 줄 30~60자이고 전체 128줄이 중복 없다', () => {
    const allLines: string[] = [];
    for (const card of RESULT_CARD_LIST) {
      const label = `${card.mbti}:${card.band}`;
      expect(new Set(card.howToDeal).size, label).toBe(2);
      for (const line of card.howToDeal) {
        expect(line, label).not.toContain('\n');
        expect(line.length, `${label} ${line}`).toBeGreaterThanOrEqual(30);
        expect(line.length, `${label} ${line}`).toBeLessThanOrEqual(60);
        allLines.push(line);
      }
    }
    expect(allLines).toHaveLength(128);
    expect(new Set(allLines).size).toBe(128);
  });

  it('escapeTip은 "\\n"으로 구분한 정확히 2문장(해요체, 각 30~60자)이다', () => {
    const allTips: string[] = [];
    for (const card of RESULT_CARD_LIST) {
      const label = `${card.mbti}:${card.band}`;
      const lines = card.escapeTip.split('\n');
      expect(lines, label).toHaveLength(2);
      for (const line of lines) {
        expect(line.length, `${label} ${line}`).toBeGreaterThanOrEqual(30);
        expect(line.length, `${label} ${line}`).toBeLessThanOrEqual(60);
        expect(line.endsWith('.'), `${label} ${line}`).toBe(true);
        expect(line.endsWith('요.'), `${label} ${line}`).toBe(true);
        expect(sentencesOf(line), `${label} ${line}`).toHaveLength(1);
      }
      expect(sentencesOf(card.escapeTip), label).toHaveLength(2);
      allTips.push(card.escapeTip);
    }
    expect(new Set(allTips).size).toBe(64);
  });

  it('encyclopediaSummary는 2~3문장이고 64개가 중복 없이 description과 겹치지 않게 새로 쓰였다', () => {
    const summaries: string[] = [];
    const descriptions = RESULT_CARD_LIST.map((card) => card.description);
    for (const card of RESULT_CARD_LIST) {
      const label = `${card.mbti}:${card.band}`;
      const summary = card.encyclopediaSummary;
      const count = sentencesOf(summary).length;
      expect(count, label).toBeGreaterThanOrEqual(2);
      expect(count, label).toBeLessThanOrEqual(3);
      expect(summary, label).not.toBe(card.description);
      expect(card.description.includes(summary), label).toBe(false);
      expect(summary.includes(card.description), label).toBe(false);
      summaries.push(summary);
    }
    expect(new Set(summaries).size).toBe(64);
    // 도감 해설이 기존 description 문장을 그대로 복사하지 않았는지 확인한다.
    for (const card of RESULT_CARD_LIST) {
      for (const sentence of sentencesOf(card.description)) {
        for (const summary of summaries) {
          expect(summary.includes(sentence.trim()), `${card.mbti}:${card.band}`).toBe(false);
        }
      }
    }
    expect(descriptions).toHaveLength(64);
  });

  it('RESULT_CARDS 키로 각 카드의 확장 필드를 그대로 조회할 수 있다', () => {
    for (const mbti of MBTI_TYPES) {
      for (const band of BAND_IDS) {
        const card = RESULT_CARDS[`${mbti}:${band}`];
        expect(card.quotes, `${mbti}:${band}`).toHaveLength(3);
        expect(card.howToDeal, `${mbti}:${band}`).toHaveLength(2);
        expect(typeof card.escapeTip, `${mbti}:${band}`).toBe('string');
        expect(typeof card.encyclopediaSummary, `${mbti}:${band}`).toBe('string');
      }
    }
  });
});

describe('16유형 꼰대 도감 데이터 (src/data/encyclopedia.ts · SPEC §12.4.2)', () => {
  it('16유형이 빠짐없이 존재하고 엔트리 mbti가 키와 일치한다', () => {
    expect(Object.keys(ENCYCLOPEDIA)).toHaveLength(16);
    for (const mbti of MBTI_TYPES) {
      const entry = ENCYCLOPEDIA[mbti];
      expect(entry, mbti).toBeDefined();
      expect(entry.mbti, mbti).toBe(mbti);
      expect(getEncyclopediaEntry(mbti), mbti).toBe(entry);
    }
  });

  it('tagline은 유형별 고유하고 비어 있지 않다', () => {
    const taglines = MBTI_TYPES.map((mbti) => ENCYCLOPEDIA[mbti].tagline);
    for (const tagline of taglines) {
      expect(tagline.trim().length).toBeGreaterThan(0);
    }
    expect(new Set(taglines).size).toBe(16);
  });

  it('overview는 3~5문장·200자 이상, kkondaeStyle은 2~3문장·120자 이상이다', () => {
    for (const mbti of MBTI_TYPES) {
      const entry = ENCYCLOPEDIA[mbti];
      expect(entry.overview.length, `${mbti} overview`).toBeGreaterThanOrEqual(200);
      const overviewSentences = sentencesOf(entry.overview).length;
      expect(overviewSentences, `${mbti} overview`).toBeGreaterThanOrEqual(3);
      expect(overviewSentences, `${mbti} overview`).toBeLessThanOrEqual(5);

      expect(entry.kkondaeStyle.length, `${mbti} kkondaeStyle`).toBeGreaterThanOrEqual(120);
      const styleSentences = sentencesOf(entry.kkondaeStyle).length;
      expect(styleSentences, `${mbti} kkondaeStyle`).toBeGreaterThanOrEqual(2);
      expect(styleSentences, `${mbti} kkondaeStyle`).toBeLessThanOrEqual(3);
    }
    expect(new Set(MBTI_TYPES.map((mbti) => ENCYCLOPEDIA[mbti].overview)).size).toBe(16);
    expect(new Set(MBTI_TYPES.map((mbti) => ENCYCLOPEDIA[mbti].kkondaeStyle)).size).toBe(16);
  });

  it('bandHooks는 4구간 × 16유형 = 64개가 모두 채워지고 고유하다', () => {
    const hooks: string[] = [];
    for (const mbti of MBTI_TYPES) {
      const { bandHooks } = ENCYCLOPEDIA[mbti];
      for (const band of BAND_IDS) {
        const hook = bandHooks[band];
        expect(typeof hook, `${mbti}:${band}`).toBe('string');
        expect(hook.trim().length, `${mbti}:${band}`).toBeGreaterThan(0);
        expect(hook, `${mbti}:${band}`).not.toContain('\n');
        hooks.push(hook);
      }
    }
    expect(hooks).toHaveLength(64);
    expect(new Set(hooks).size).toBe(64);
  });

  it('relatedTypes는 본인을 제외한 유효한 유형 2개다', () => {
    for (const mbti of MBTI_TYPES) {
      const related = ENCYCLOPEDIA[mbti].relatedTypes;
      expect(related, mbti).toHaveLength(2);
      expect(new Set(related).size, mbti).toBe(2);
      for (const type of related) {
        expect(MBTI_TYPES as readonly string[], mbti).toContain(type);
        expect(type, mbti).not.toBe(mbti);
      }
    }
  });

  it('도감 전체 분량(overview + kkondaeStyle + bandHooks)이 6,000자 이상이다', () => {
    let total = 0;
    for (const mbti of MBTI_TYPES) {
      const entry = ENCYCLOPEDIA[mbti];
      total += entry.overview.length + entry.kkondaeStyle.length;
      total += BAND_IDS.reduce((sum, band) => sum + entry.bandHooks[band].length, 0);
    }
    expect(total).toBeGreaterThanOrEqual(6000);
  });

  it('도감 해설은 기존 ResultCard.description을 재사용하지 않는다', () => {
    const descriptions = RESULT_CARD_LIST.map((card) => card.description);
    for (const mbti of MBTI_TYPES) {
      const entry = ENCYCLOPEDIA[mbti];
      for (const description of descriptions) {
        expect(entry.overview.includes(description), mbti).toBe(false);
        expect(entry.kkondaeStyle.includes(description), mbti).toBe(false);
      }
      for (const band of BAND_IDS) {
        expect(descriptions).not.toContain(entry.bandHooks[band]);
      }
    }
  });

  it('SAMPLE_SCORE_BY_BAND는 escape 12 / mild 40 / fact 68 / fossil 92이고 각 구간 범위 안이다', () => {
    expect(SAMPLE_SCORE_BY_BAND).toEqual({ escape: 12, mild: 40, fact: 68, fossil: 92 });
    for (const band of BAND_IDS) {
      const score = SAMPLE_SCORE_BY_BAND[band];
      expect(Number.isInteger(score), band).toBe(true);
      expect(score, band).toBeGreaterThanOrEqual(BAND_MAP[band].min);
      expect(score, band).toBeLessThanOrEqual(BAND_MAP[band].max);
    }
  });

  it('SAMPLE_SCORE_BY_BAND로 16유형 × 4구간 샘플 결과를 모두 열 수 있다', () => {
    for (const mbti of MBTI_TYPES) {
      for (const band of BAND_IDS) {
        const code = `${mbti}-${SAMPLE_SCORE_BY_BAND[band]}` as const;
        const result = getResultByCode(code);
        expect(result, code).not.toBeNull();
        expect(result?.band, code).toBe(band);
        expect(result?.card.mbti, code).toBe(mbti);
        expect(result?.card.band, code).toBe(band);
        expect(ENCYCLOPEDIA[mbti as MbtiType].bandHooks[band].length).toBeGreaterThan(0);
      }
    }
  });
});
