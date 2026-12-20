import { describe, expect, it } from 'vitest';
import { QUESTIONS } from '../data/questions';
import type { Question } from '../data/questions';
import { BANDS, BAND_IDS, BAND_MAP } from '../data/bands';
import type { BandId } from '../data/bands';
import { MBTI_TYPES } from '../data/mbti';
import type { MbtiType } from '../data/mbti';
import { RESULT_CARDS } from '../data/results';
import {
  DEFAULT_BASE_URL,
  buildShareText,
  buildShareUrl,
  calculateScore,
  decodeResultCode,
  detectMbti,
  encodeResultCode,
  getBand,
  getResultByCode,
  getTestResult,
} from './index';
import type { TestResult } from './index';

function maxChoice(question: Question) {
  return question.choices.reduce((best, choice) => (choice.weight > best.weight ? choice : best));
}

function minChoice(question: Question) {
  return question.choices.reduce((best, choice) => (choice.weight < best.weight ? choice : best));
}

const MIN_CHOICES = QUESTIONS.map((question) => minChoice(question).id);
const MAX_CHOICES = QUESTIONS.map((question) => maxChoice(question).id);

const BOUNDARY_SCORES = [0, 1, 25, 26, 55, 56, 80, 81, 99, 100];

describe('encodeResultCode / decodeResultCode (SPEC 3.4)', () => {
  it('encodeResultCode는 "{MBTI}-{score}" 형식이다', () => {
    expect(encodeResultCode('ISTJ', 72)).toBe('ISTJ-72');
    expect(encodeResultCode('ENFP', 0)).toBe('ENFP-0');
    expect(encodeResultCode('ENTJ', 100)).toBe('ENTJ-100');
  });

  it('16유형 × 경계 점수 전부 왕복한다', () => {
    for (const mbti of MBTI_TYPES) {
      for (const score of BOUNDARY_SCORES) {
        const code = encodeResultCode(mbti, score);
        expect(decodeResultCode(code)).toEqual({ mbti, score });
      }
    }
  });

  it('0~100 모든 정수 점수가 왕복한다', () => {
    for (let score = 0; score <= 100; score += 1) {
      expect(decodeResultCode(encodeResultCode('INFP', score))).toEqual({ mbti: 'INFP', score });
    }
  });

  it('잘못된 코드는 null이다', () => {
    const invalidCodes = [
      '',
      ' ',
      'ISTJ',
      'ISTJ-',
      '-72',
      'ISTJ-101',
      'ISTJ--1',
      'ISTJ-72.5',
      'ISTJ-072',
      'istj-72',
      'Istj-72',
      'XXXX-50',
      'ABCD-50',
      'ENFP-1a',
      'ENFP-50 ',
      ' ENFP-50',
      'ENFP-50\n',
      'ENFP-50-1',
      'ENFP:50',
      'ENFP 50',
      'https://bamjong.github.io/mbti-kkondae-test/?r=ISTJ-72',
    ];
    for (const code of invalidCodes) {
      expect(decodeResultCode(code), JSON.stringify(code)).toBeNull();
    }
    // 런타임에 문자열이 아닌 값이 와도 안전하게 null
    expect(decodeResultCode(null as unknown as string)).toBeNull();
    expect(decodeResultCode(undefined as unknown as string)).toBeNull();
    expect(decodeResultCode(72 as unknown as string)).toBeNull();
  });

  it('encodeResultCode는 잘못된 입력에 RangeError를 던진다', () => {
    expect(() => encodeResultCode('XXXX' as MbtiType, 50)).toThrow(RangeError);
    expect(() => encodeResultCode('ISTJ', -1)).toThrow(RangeError);
    expect(() => encodeResultCode('ISTJ', 101)).toThrow(RangeError);
    expect(() => encodeResultCode('ISTJ', 72.5)).toThrow(RangeError);
    expect(() => encodeResultCode('ISTJ', Number.NaN)).toThrow(RangeError);
  });
});

describe('buildShareUrl', () => {
  it('기본 주소는 GitHub Pages 프로젝트 사이트 + "?r=" + 코드다', () => {
    expect(DEFAULT_BASE_URL).toBe('https://bamjong.github.io/mbti-kkondae-test/');
    expect(buildShareUrl('ISTJ-72')).toBe('https://bamjong.github.io/mbti-kkondae-test/?r=ISTJ-72');
    expect(buildShareUrl('ENFP-0', DEFAULT_BASE_URL)).toBe(
      'https://bamjong.github.io/mbti-kkondae-test/?r=ENFP-0',
    );
  });

  it('끝 슬래시·index.html·기존 쿼리·해시를 처리한다', () => {
    expect(buildShareUrl('ISTJ-72', 'https://a.test/x/')).toBe('https://a.test/x/?r=ISTJ-72');
    expect(buildShareUrl('ISTJ-72', 'https://a.test/x')).toBe('https://a.test/x/?r=ISTJ-72');
    expect(buildShareUrl('ISTJ-72', 'https://a.test/x/index.html')).toBe(
      'https://a.test/x/index.html?r=ISTJ-72',
    );
    expect(buildShareUrl('ISTJ-72', 'https://a.test/?utm=1')).toBe('https://a.test/?utm=1&r=ISTJ-72');
    expect(buildShareUrl('ISTJ-72', 'https://a.test/#top')).toBe('https://a.test/?r=ISTJ-72');
    expect(buildShareUrl('ISTJ-72', '   ')).toBe(`${DEFAULT_BASE_URL}?r=ISTJ-72`);
  });
});

describe('getTestResult (SPEC 섹션 5)', () => {
  it('MBTI를 직접 고르면 mbtiSource는 selected, 카드·코드·공유 문구가 채워진다', () => {
    const result = getTestResult({ mbti: 'ISTJ', choiceIds: MIN_CHOICES });

    expect(result.mbti).toBe('ISTJ');
    expect(result.mbtiSource).toBe('selected');
    expect(result.score).toBe(0);
    expect(result.band).toBe('escape');
    expect(result.card).toBe(RESULT_CARDS['ISTJ:escape']);
    expect(result.resultCode).toBe('ISTJ-0');
    expect(result.shareUrl).toBe('https://bamjong.github.io/mbti-kkondae-test/?r=ISTJ-0');
    expect(result.shareText).toContain('0');
    expect(result.shareText).toContain('ISTJ');
    expect(result.shareText).toContain('MZ탈출형');
    expect(result.shareText).toContain(result.card.title);
    expect(result.shareText).toContain(result.shareUrl);
    expect(result.shareText).not.toMatch(/\{(score|mbti|band|title|url)\}/);
  });

  it('전부 최대 선택이면 100점 → fossil 구간 카드가 나온다', () => {
    const result = getTestResult({ mbti: 'ISTJ', choiceIds: MAX_CHOICES });
    expect(result.score).toBe(100);
    expect(result.band).toBe('fossil');
    expect(result.card).toBe(RESULT_CARDS['ISTJ:fossil']);
    expect(result.resultCode).toBe('ISTJ-100');
  });

  it('mbti가 null이면 mbtiHint로 판별하고 mbtiSource는 detected다', () => {
    const allMax = getTestResult({ mbti: null, choiceIds: MAX_CHOICES });
    expect(allMax.mbti).toBe(detectMbti(MAX_CHOICES));
    expect(allMax.mbti).toBe('ESTJ');
    expect(allMax.mbtiSource).toBe('detected');
    expect(allMax.score).toBe(100);
    expect(allMax.card).toBe(RESULT_CARDS['ESTJ:fossil']);

    const allMin = getTestResult({ mbti: null, choiceIds: MIN_CHOICES });
    expect(allMin.mbti).toBe('ENFP');
    expect(allMin.mbtiSource).toBe('detected');
    expect(allMin.score).toBe(0);
    expect(allMin.card).toBe(RESULT_CARDS['ENFP:escape']);
  });

  it('선택한 MBTI의 점수·구간·카드가 일관된다 (경계 점수 포함)', () => {
    const rngState = { value: 12345 };
    const next = () => {
      rngState.value = (rngState.value * 1664525 + 1013904223) >>> 0;
      return rngState.value / 0x100000000;
    };
    for (let round = 0; round < 30; round += 1) {
      const choiceIds = QUESTIONS.map((question) => {
        const index = Math.floor(next() * 4);
        return question.choices[index].id;
      });
      const mbti = MBTI_TYPES[Math.floor(next() * MBTI_TYPES.length)];
      const result = getTestResult({ mbti, choiceIds });

      const score = calculateScore(choiceIds);
      const bandId = BAND_IDS.find((id) => score >= BAND_MAP[id].min && score <= BAND_MAP[id].max)!;
      expect(result.score).toBe(score);
      expect(result.band).toBe(bandId);
      expect(result.card).toBe(RESULT_CARDS[`${mbti}:${bandId}`]);
      expect(result.resultCode).toBe(`${mbti}-${score}`);
      expect(result.shareUrl).toBe(`${DEFAULT_BASE_URL}?r=${mbti}-${score}`);
    }
  });

  it('baseUrl을 주면 shareUrl이 그 기준으로 만들어진다', () => {
    const result = getTestResult({
      mbti: 'ENFP',
      choiceIds: MAX_CHOICES,
      baseUrl: 'https://example.com/test/',
    });
    expect(result.shareUrl).toBe('https://example.com/test/?r=ENFP-100');
    expect(result.shareText).toContain('https://example.com/test/?r=ENFP-100');
  });

  it('동일 입력 → 동일 출력(결정성)이고 입력을 변경하지 않는다', () => {
    const choiceIds = [...MAX_CHOICES];
    const copy = [...choiceIds];
    const first = getTestResult({ mbti: 'ISTJ', choiceIds });
    const second = getTestResult({ mbti: 'ISTJ', choiceIds });
    expect(second).toEqual(first);
    expect(choiceIds).toEqual(copy);
  });
});

describe('getResultByCode', () => {
  it('유효 코드로 결과를 복원한다', () => {
    const result = getResultByCode('ISTJ-72');
    expect(result).not.toBeNull();
    const value = result as TestResult;
    expect(value.mbti).toBe('ISTJ');
    expect(value.score).toBe(72);
    expect(value.band).toBe('fact');
    expect(value.card).toBe(RESULT_CARDS['ISTJ:fact']);
    expect(value.resultCode).toBe('ISTJ-72');
    expect(value.mbtiSource).toBe('selected');
    expect(value.shareUrl).toBe(`${DEFAULT_BASE_URL}?r=ISTJ-72`);
    expect(value.shareText).toContain('72');
    expect(value.shareText).toContain('ISTJ');
    expect(value.shareText).toContain(BAND_MAP.fact.label);
    expect(value.shareText).toContain(value.card.title);
    expect(value.shareText).toContain(value.shareUrl);
  });

  it('경계 점수는 구간 경계대로 카드를 고른다', () => {
    const expectations: Array<[number, BandId]> = [
      [0, 'escape'],
      [25, 'escape'],
      [26, 'mild'],
      [55, 'mild'],
      [56, 'fact'],
      [80, 'fact'],
      [81, 'fossil'],
      [100, 'fossil'],
    ];
    for (const [score, band] of expectations) {
      const result = getResultByCode(`ENTP-${score}`);
      expect(result?.band, `score ${score}`).toBe(band);
      expect(result?.card, `score ${score}`).toBe(RESULT_CARDS[`ENTP:${band}`]);
    }
  });

  it('16유형 × 4구간 64개 카드가 모두 코드로 도달 가능하다', () => {
    const reached = new Set<string>();
    for (const mbti of MBTI_TYPES) {
      for (const band of BANDS) {
        const score = Math.min(band.max, Math.max(band.min, Math.floor((band.min + band.max) / 2)));
        const result = getResultByCode(encodeResultCode(mbti, score));
        expect(result, `${mbti}:${band.id}`).not.toBeNull();
        expect(result?.band).toBe(band.id);
        expect(result?.card).toBe(RESULT_CARDS[`${mbti}:${band.id}`]);
        reached.add(`${result?.card.mbti}:${result?.card.band}`);
      }
    }
    expect(reached.size).toBe(64);
  });

  it('baseUrl을 주면 shareUrl에 반영된다', () => {
    const result = getResultByCode('ENFP-60', 'https://mysite.dev/kkondae');
    expect(result?.shareUrl).toBe('https://mysite.dev/kkondae/?r=ENFP-60');
  });

  it('잘못된 코드면 null이다', () => {
    expect(getResultByCode('')).toBeNull();
    expect(getResultByCode('ISTJ')).toBeNull();
    expect(getResultByCode('XXXX-50')).toBeNull();
    expect(getResultByCode('ISTJ-101')).toBeNull();
    expect(getResultByCode('ISTJ-72.5')).toBeNull();
    expect(getResultByCode('istj-72')).toBeNull();
  });
});

describe('buildShareText (토큰 치환)', () => {
  it('{score} {mbti} {band} {title} {url}을 모두 치환한다', () => {
    const base = getTestResult({ mbti: 'INFJ', choiceIds: MIN_CHOICES });
    const result: TestResult = {
      ...base,
      card: {
        ...base.card,
        shareText: '{score}% {mbti} {band} 「{title}」 {url} / 또 {score} {url}',
      },
    };
    const url = 'https://example.com/?r=INFJ-0';
    const text = buildShareText(result, url);
    expect(text).toBe(`0% INFJ ${BAND_MAP.escape.label} 「${base.card.title}」 ${url} / 또 0 ${url}`);
    expect(text).not.toContain('{score}');
    expect(text).not.toContain('{url}');
  });

  it('알 수 없는 토큰은 그대로 두고, 구간 라벨로 {band}를 채운다', () => {
    const base = getResultByCode('ESTJ-90') as TestResult;
    const result: TestResult = {
      ...base,
      card: { ...base.card, shareText: '{band}|{unknown}|{mbti}|{title}|{score}|{url}' },
    };
    expect(buildShareText(result, 'https://x.test/?r=ESTJ-90')).toBe(
      `${BAND_MAP.fossil.label}|{unknown}|ESTJ|${base.card.title}|90|https://x.test/?r=ESTJ-90`,
    );
  });

  it('64개 카드 모두 토큰이 남지 않고 카드 문구와 값이 들어가 있다', () => {
    for (const mbti of MBTI_TYPES) {
      for (const band of BAND_IDS) {
        const card = RESULT_CARDS[`${mbti}:${band}`];
        const score = band === 'escape' ? 10 : band === 'mild' ? 40 : band === 'fact' ? 70 : 90;
        const result = getResultByCode(encodeResultCode(mbti, score)) as TestResult;
        expect(result.card).toBe(card);

        const text = result.shareText;
        expect(text, `${mbti}:${band}`).not.toMatch(/\{(score|mbti|band|title|url)\}/);
        expect(text, `${mbti}:${band}`).toContain(String(score));
        expect(text, `${mbti}:${band}`).toContain(mbti);
        expect(text, `${mbti}:${band}`).toContain(BAND_MAP[band].label);
        expect(text, `${mbti}:${band}`).toContain(card.title);
        expect(text, `${mbti}:${band}`).toContain(result.shareUrl);
      }
    }
  });

  it('getTestResult의 shareText는 buildShareText(result, shareUrl)과 같다', () => {
    const result = getTestResult({ mbti: null, choiceIds: MAX_CHOICES });
    expect(result.shareText).toBe(buildShareText(result, result.shareUrl));
  });
});

describe('공개 API export (SPEC 섹션 5)', () => {
  it('필수 함수 8개가 함수로 export되어 있다', () => {
    expect(typeof calculateScore).toBe('function');
    expect(typeof getBand).toBe('function');
    expect(typeof detectMbti).toBe('function');
    expect(typeof getTestResult).toBe('function');
    expect(typeof encodeResultCode).toBe('function');
    expect(typeof decodeResultCode).toBe('function');
    expect(typeof getResultByCode).toBe('function');
    expect(typeof buildShareText).toBe('function');
  });
});
