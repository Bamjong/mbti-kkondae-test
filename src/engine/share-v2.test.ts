import { describe, expect, it } from 'vitest';
import { MBTI_TYPES } from '../data/mbti';
import type { MbtiType } from '../data/mbti';
import {
  DEFAULT_BASE_URL,
  ENCYCLOPEDIA,
  SAMPLE_SCORE_BY_BAND,
  buildChallengeUrl,
  buildShareText,
  buildShareUrl,
  compareResults,
  getEncyclopediaEntry,
  getResultByCode,
  parseNickname,
} from './index';
import type { EncyclopediaEntry, FriendComparison } from './index';

describe('parseNickname (SPEC §12.4.3)', () => {
  it('null·undefined·빈 문자열·공백·제어문자만 있으면 null이다', () => {
    expect(parseNickname(null)).toBeNull();
    expect(parseNickname(undefined)).toBeNull();
    expect(parseNickname('')).toBeNull();
    expect(parseNickname('   ')).toBeNull();
    expect(parseNickname('\u0000\u0007\u001F\u007F')).toBeNull();
    expect(parseNickname('\u200B\uFEFF')).toBeNull();
  });

  it('앞뒤 공백을 자르고 연속 공백을 1칸으로 정리한다', () => {
    expect(parseNickname('  범종  ')).toBe('범종');
    expect(parseNickname('범   종')).toBe('범 종');
    expect(parseNickname('  범\t\t종  ')).toBe('범종');
  });

  it('제어문자와 보이지 않는 문자를 제거한다', () => {
    expect(parseNickname('범\u0000종\u0007')).toBe('범종');
    expect(parseNickname('범\n종')).toBe('범종');
    expect(parseNickname('\u200B범\uFEFF종')).toBe('범종');
    expect(parseNickname('범\u0000 종')).toBe('범 종');
  });

  it('최대 12자(코드포인트 기준)로 자른다', () => {
    const long = '가나다라마바사아자차카타파하';
    expect(Array.from(long).length).toBe(14);
    const parsed = parseNickname(long) as string;
    expect(parsed).toBe('가나다라마바사아자차카타');
    expect(Array.from(parsed).length).toBe(12);

    const emojis = '😀'.repeat(13);
    const parsedEmoji = parseNickname(emojis) as string;
    expect(Array.from(parsedEmoji).length).toBe(12);
    expect(parsedEmoji).toBe('😀'.repeat(12));

    const mixed = '가😀'.repeat(10);
    const parsedMixed = parseNickname(mixed) as string;
    expect(Array.from(parsedMixed).length).toBe(12);
    expect(parsedMixed).toBe('가😀'.repeat(6));

    // 12자에서 잘린 끝이 공백이면 다시 trim한다.
    const withSpace = `${'가나다라마바사아자차카'} `;
    expect(parseNickname(withSpace)).toBe('가나다라마바사아자차카');
  });

  it('문자열이 아닌 런타임 값은 null이다', () => {
    expect(parseNickname(123 as unknown as string)).toBeNull();
    expect(parseNickname({} as unknown as string)).toBeNull();
    expect(parseNickname(['범'] as unknown as string)).toBeNull();
  });
});

describe('buildChallengeUrl (SPEC §12.4.3)', () => {
  it('닉네임이 없으면 ?r={code}만 붙인다', () => {
    expect(buildChallengeUrl('ISTJ', 72)).toBe(`${DEFAULT_BASE_URL}?r=ISTJ-72`);
    expect(buildChallengeUrl('ISTJ', 72, null)).toBe(`${DEFAULT_BASE_URL}?r=ISTJ-72`);
    expect(buildChallengeUrl('ISTJ', 72, undefined)).toBe(`${DEFAULT_BASE_URL}?r=ISTJ-72`);
    expect(buildChallengeUrl('ISTJ', 72, '')).toBe(`${DEFAULT_BASE_URL}?r=ISTJ-72`);
    expect(buildChallengeUrl('ISTJ', 72, '   ')).toBe(`${DEFAULT_BASE_URL}?r=ISTJ-72`);
    expect(buildChallengeUrl('ENFP', 0)).toBe(`${DEFAULT_BASE_URL}?r=ENFP-0`);
    expect(buildChallengeUrl('ENTJ', 100)).toBe(`${DEFAULT_BASE_URL}?r=ENTJ-100`);
  });

  it('닉네임이 있으면 &n={encodeURIComponent(닉네임)}을 붙이고 한글을 인코딩한다', () => {
    expect(buildChallengeUrl('ISTJ', 72, '범종')).toBe(
      `${DEFAULT_BASE_URL}?r=ISTJ-72&n=%EB%B2%94%EC%A2%85`,
    );
    expect(buildChallengeUrl('ISTJ', 72, '  범   종  ')).toBe(
      `${DEFAULT_BASE_URL}?r=ISTJ-72&n=%EB%B2%94%20%EC%A2%85`,
    );
    expect(buildChallengeUrl('ISTJ', 72, '범\u0000종')).toBe(
      `${DEFAULT_BASE_URL}?r=ISTJ-72&n=%EB%B2%94%EC%A2%85`,
    );
  });

  it('닉네임은 12자(코드포인트)로 잘라서 붙인다', () => {
    const parsed = '가나다라마바사아자차카타';
    expect(buildChallengeUrl('ISTJ', 72, '가나다라마바사아자차카타파하')).toBe(
      `${DEFAULT_BASE_URL}?r=ISTJ-72&n=${encodeURIComponent(parsed)}`,
    );
  });

  it('buildShareUrl과 같은 base 처리 규칙(끝 슬래시·index.html·기존 쿼리·해시)을 따른다', () => {
    const nickname = '범종';
    const n = `&n=${encodeURIComponent(nickname)}`;

    expect(buildChallengeUrl('ISTJ', 72, nickname, 'https://a.test/x/')).toBe(
      `https://a.test/x/?r=ISTJ-72${n}`,
    );
    expect(buildChallengeUrl('ISTJ', 72, nickname, 'https://a.test/x')).toBe(
      `https://a.test/x/?r=ISTJ-72${n}`,
    );
    expect(buildChallengeUrl('ISTJ', 72, nickname, 'https://a.test/x/index.html')).toBe(
      `https://a.test/x/index.html?r=ISTJ-72${n}`,
    );
    expect(buildChallengeUrl('ISTJ', 72, nickname, 'https://a.test/?utm=1')).toBe(
      `https://a.test/?utm=1&r=ISTJ-72${n}`,
    );
    expect(buildChallengeUrl('ISTJ', 72, nickname, 'https://a.test/?utm=1&')).toBe(
      `https://a.test/?utm=1&r=ISTJ-72${n}`,
    );
    expect(buildChallengeUrl('ISTJ', 72, nickname, 'https://a.test/#top')).toBe(
      `https://a.test/?r=ISTJ-72${n}`,
    );
    expect(buildChallengeUrl('ISTJ', 72, nickname, '   ')).toBe(
      `${DEFAULT_BASE_URL}?r=ISTJ-72${n}`,
    );
  });

  it('닉네임이 없을 때는 모든 base에서 buildShareUrl과 결과가 같다(하위 호환)', () => {
    const bases = [
      undefined,
      '',
      '   ',
      'https://a.test/x/',
      'https://a.test/x',
      'https://a.test/x/index.html',
      'https://a.test/?utm=1',
      'https://a.test/#top',
    ];
    for (const base of bases) {
      expect(buildChallengeUrl('INFP', 56, null, base)).toBe(buildShareUrl('INFP-56', base));
      expect(buildChallengeUrl('INFP', 56, '  ', base)).toBe(buildShareUrl('INFP-56', base));
    }
  });

  it('16유형 × 대표 점수 전부 유효한 도전 URL을 만든다', () => {
    for (const mbti of MBTI_TYPES) {
      for (const score of [0, 25, 26, 55, 56, 80, 81, 100]) {
        const url = buildChallengeUrl(mbti, score, '친구');
        expect(url.startsWith(`${DEFAULT_BASE_URL}?r=${mbti}-${score}&n=`), `${mbti}-${score}`).toBe(
          true,
        );
        expect(getResultByCode(`${mbti}-${score}`), `${mbti}-${score}`).not.toBeNull();
      }
    }
  });

  it('잘못된 mbti·점수에는 encodeResultCode와 같이 RangeError를 던진다', () => {
    expect(() => buildChallengeUrl('XXXX' as MbtiType, 50)).toThrow(RangeError);
    expect(() => buildChallengeUrl('ISTJ', -1)).toThrow(RangeError);
    expect(() => buildChallengeUrl('ISTJ', 101)).toThrow(RangeError);
    expect(() => buildChallengeUrl('ISTJ', 72.5)).toThrow(RangeError);
    expect(() => buildChallengeUrl('ISTJ', Number.NaN)).toThrow(RangeError);
  });
});

describe('v0.2 공개 API export (SPEC §12.4.4)', () => {
  it('신규 함수·상수가 index.ts에서 export되어 있다', () => {
    expect(typeof compareResults).toBe('function');
    expect(typeof getEncyclopediaEntry).toBe('function');
    expect(typeof parseNickname).toBe('function');
    expect(typeof buildChallengeUrl).toBe('function');
    expect(typeof buildShareUrl).toBe('function');
    expect(typeof buildShareText).toBe('function');
    expect(ENCYCLOPEDIA).toBeDefined();
    expect(SAMPLE_SCORE_BY_BAND).toBeDefined();
  });

  it('신규 타입과 확장된 ResultCard 필드를 타입 수준에서 쓸 수 있다', () => {
    const entry: EncyclopediaEntry = getEncyclopediaEntry('ISTJ');
    expect(entry.mbti).toBe('ISTJ');

    const mine = getResultByCode('ISTJ-72');
    const friend = getResultByCode('ENFP-40');
    expect(mine).not.toBeNull();
    expect(friend).not.toBeNull();

    const comparison: FriendComparison = compareResults(mine!, friend!);
    expect(comparison.winner).toBe('me');
    expect(comparison.relation).toBe('clash');

    const card = mine!.card;
    const quotes: [string, string, string] = card.quotes;
    const howToDeal: [string, string] = card.howToDeal;
    expect(quotes).toHaveLength(3);
    expect(howToDeal).toHaveLength(2);
    expect(typeof card.escapeTip).toBe('string');
    expect(typeof card.encyclopediaSummary).toBe('string');
  });
});
