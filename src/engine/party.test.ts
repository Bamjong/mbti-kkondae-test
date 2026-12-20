import { describe, expect, it } from 'vitest';
import { BAND_MAP } from '../data/bands';
import {
  PARTY_MAX_ENTRIES,
  buildPartyUrl,
  encodePartyParam,
  mergePartyEntries,
  parsePartyInput,
  parsePartyParam,
  sortPartyRanking,
} from './index';
import type { PartyEntry } from './index';

describe('sortPartyRanking (SPEC §16.4)', () => {
  it('점수 내림차순 → MBTI 코드 사전순 → 닉네임 사전순, 경쟁 순위 1,1,3', () => {
    const entries: PartyEntry[] = [
      { mbti: 'ISTJ', score: 80, nickname: '범종' },
      { mbti: 'ISFJ', score: 60, nickname: '영희' },
      { mbti: 'ENTP', score: 80, nickname: '철수' },
      { mbti: 'ESFP', score: 30, nickname: null },
      { mbti: 'ENFP', score: 40, nickname: null },
    ];
    const snapshot = JSON.stringify(entries);
    const rows = sortPartyRanking(entries);
    expect(JSON.stringify(entries)).toBe(snapshot);

    expect(rows.map((r) => `${r.mbti}-${r.score}`)).toEqual([
      'ENTP-80',
      'ISTJ-80',
      'ISFJ-60',
      'ENFP-40',
      'ESFP-30',
    ]);
    expect(rows.map((r) => r.rank)).toEqual([1, 1, 3, 4, 5]);
    expect(rows.map((r) => r.isFirst)).toEqual([true, true, false, false, false]);
    expect(rows.map((r) => r.isLast)).toEqual([false, false, false, false, true]);
    expect(rows.map((r) => r.gapFromFirst)).toEqual([0, 0, 20, 40, 50]);

    // 1위: 👑 단톡방 꼰대 대장 (동점 1위 모두)
    expect(rows[0].title).toBe('단톡방 꼰대 대장');
    expect(rows[0].titleEmoji).toBe('👑');
    expect(rows[1].title).toBe('단톡방 꼰대 대장');
    expect(rows[1].titleEmoji).toBe('👑');

    // 꼴찌: 🐣 단톡방 MZ 요정
    expect(rows[4].title).toBe('단톡방 MZ 요정');
    expect(rows[4].titleEmoji).toBe('🐣');
    expect(rows[4].band).toBe('mild');

    // 그 외: BAND_MAP[getBand(score)]
    expect(rows[2].band).toBe('fact');
    expect(rows[2].title).toBe(BAND_MAP.fact.label);
    expect(rows[2].titleEmoji).toBe(BAND_MAP.fact.emoji);
    expect(rows[3].band).toBe('mild');
    expect(rows[3].title).toBe(BAND_MAP.mild.label);
    expect(rows[3].titleEmoji).toBe(BAND_MAP.mild.emoji);
  });

  it('동점 꼴찌는 해당 행 전부 isLast이고 모두 🐣다', () => {
    const rows = sortPartyRanking([
      { mbti: 'ISTJ', score: 80, nickname: null },
      { mbti: 'ESFP', score: 50, nickname: 'a' },
      { mbti: 'ENFP', score: 50, nickname: 'b' },
    ]);
    expect(rows.map((r) => r.rank)).toEqual([1, 2, 2]);
    expect(rows.map((r) => r.isFirst)).toEqual([true, false, false]);
    expect(rows.map((r) => r.isLast)).toEqual([false, true, true]);
    expect(rows[1].title).toBe('단톡방 MZ 요정');
    expect(rows[2].title).toBe('단톡방 MZ 요정');
    expect(rows[2].titleEmoji).toBe('🐣');
    // 같은 점수·다른 코드에서는 MBTI 코드 사전순(ENFP < ESFP)
    expect(rows[1].mbti).toBe('ENFP');
    expect(rows[2].mbti).toBe('ESFP');
  });

  it('닉네임 사전순 tie-break: 없으면 빈 문자열', () => {
    const rows = sortPartyRanking([
      { mbti: 'ISTJ', score: 50, nickname: '나' },
      { mbti: 'ISTJ', score: 50, nickname: '가' },
      { mbti: 'ISTJ', score: 50, nickname: null },
    ]);
    expect(rows.map((r) => r.nickname)).toEqual([null, '가', '나']);
    expect(rows.map((r) => r.rank)).toEqual([1, 1, 1]);
  });

  it('전원 동점이면 모두 공동 1위이자 공동 꼴찌이고 1위 타이틀을 우선한다', () => {
    const rows = sortPartyRanking([
      { mbti: 'ISTJ', score: 50, nickname: null },
      { mbti: 'ENFP', score: 50, nickname: null },
    ]);
    expect(rows.map((r) => r.rank)).toEqual([1, 1]);
    expect(rows.every((r) => r.isFirst && r.isLast)).toBe(true);
    expect(rows.every((r) => r.title === '단톡방 꼰대 대장' && r.titleEmoji === '👑')).toBe(true);
  });

  it('1명만 있으면 공동 1위·꼴찌이며 👑 타이틀, gap 0', () => {
    const rows = sortPartyRanking([{ mbti: 'ISFJ', score: 70, nickname: '혼자' }]);
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({
      rank: 1,
      isFirst: true,
      isLast: true,
      gapFromFirst: 0,
      band: 'fact',
      title: '단톡방 꼰대 대장',
      titleEmoji: '👑',
    });
  });

  it('빈 입력과 잘못된 항목은 빈 배열·제외된다', () => {
    expect(sortPartyRanking([])).toEqual([]);
    const rows = sortPartyRanking([
      { mbti: 'XXXX' as never, score: 50, nickname: null },
      { mbti: 'ISTJ', score: 101, nickname: null },
      { mbti: ' ISTJ' as never, score: 50, nickname: null },
      { mbti: 'ISTJ', score: 50, nickname: '  범종  ' },
    ]);
    expect(rows).toHaveLength(1);
    expect(rows[0].nickname).toBe('범종');
  });
});

describe('encodePartyParam · parsePartyParam (SPEC §16.4)', () => {
  it('항목 형식: {MBTI}-{score} 또는 {MBTI}-{score}~{닉네임}, 쉼표 구분', () => {
    const entries: PartyEntry[] = [
      { mbti: 'ISTJ', score: 72, nickname: '범종' },
      { mbti: 'ENFP', score: 40, nickname: '철수' },
      { mbti: 'ISFJ', score: 55, nickname: null },
    ];
    const encoded = encodePartyParam(entries);
    expect(encoded).toBe(
      'ISTJ-72~%EB%B2%94%EC%A2%85,ENFP-40~%EC%B2%A0%EC%88%98,ISFJ-55',
    );
    expect(parsePartyParam(encoded)).toEqual(entries);
  });

  it('한글 닉네임·쉼표·물결(~)을 포함해 왕복하고 ~는 %7E, 쉼표는 %2C로 인코딩된다', () => {
    const entries: PartyEntry[] = [
      { mbti: 'ISTJ', score: 72, nickname: '범,종' },
      { mbti: 'ENFP', score: 40, nickname: 'a~b' },
      { mbti: 'ENTJ', score: 100, nickname: '가~나,다' },
      { mbti: 'INFP', score: 0, nickname: null },
    ];
    const encoded = encodePartyParam(entries);
    expect(encoded).toContain('%2C');
    expect(encoded).toContain('%7E');
    expect(encoded.split(',')).toHaveLength(4);
    expect(encoded).not.toContain('a~b');
    expect(parsePartyParam(encoded)).toEqual(entries);
  });

  it('첫 ~ 기준 디코딩: 닉네임 안의 ~는 그대로 남는다', () => {
    const parsed = parsePartyParam('ISTJ-72~a~b');
    expect(parsed).toEqual([{ mbti: 'ISTJ', score: 72, nickname: 'a~b' }]);
    const encoded = parsePartyParam('ISTJ-72~a%7Eb');
    expect(encoded).toEqual([{ mbti: 'ISTJ', score: 72, nickname: 'a~b' }]);
  });

  it('전체 URL·쿼리·?g= 값 모두에서 파싱한다', () => {
    const g = encodePartyParam([
      { mbti: 'ISTJ', score: 72, nickname: '범종' },
      { mbti: 'ENFP', score: 40, nickname: '철수' },
    ]);
    const expected: PartyEntry[] = [
      { mbti: 'ISTJ', score: 72, nickname: '범종' },
      { mbti: 'ENFP', score: 40, nickname: '철수' },
    ];
    expect(parsePartyParam(`https://kkondae.ustrust.stream/group?g=${g}`)).toEqual(expected);
    expect(parsePartyParam(`/group?g=${g}&utm=1`)).toEqual(expected);
    expect(parsePartyParam(`?g=${g}`)).toEqual(expected);
    expect(parsePartyParam(`g=${g}`)).toEqual(expected);
    expect(parsePartyParam(`https://kkondae.ustrust.stream/group?g=${g}#frag`)).toEqual(expected);
    expect(parsePartyParam(`?r=ISTJ-72`)).toEqual([]);
    expect(parsePartyParam('https://kkondae.ustrust.stream/group')).toEqual([]);
  });

  it('잘못된 항목은 조용히 버린다', () => {
    const parsed = parsePartyParam(
      'ISTJ-72,XXXX-50,ISTJ-101,ISTJ-72.5,ISTJ-072,ISTJ,ISTJ--1,ENFP-40~%EB%B2%94%EC%A2%85,bad,ISTJ-50~%E0%A4%A',
    );
    expect(parsed).toEqual([
      { mbti: 'ISTJ', score: 72, nickname: null },
      { mbti: 'ENFP', score: 40, nickname: '범종' },
    ]);
  });

  it('닉네임이 비거나 공백뿐이면 null로 둔다', () => {
    expect(parsePartyParam('ISTJ-72~')).toEqual([{ mbti: 'ISTJ', score: 72, nickname: null }]);
    expect(parsePartyParam('ISTJ-72~%20%20')).toEqual([{ mbti: 'ISTJ', score: 72, nickname: null }]);
  });

  it('최대 20명: 인코딩·파싱 모두 뒤에서 버린다', () => {
    expect(PARTY_MAX_ENTRIES).toBe(20);
    const entries: PartyEntry[] = Array.from({ length: 25 }, (_, i) => ({
      mbti: 'ISTJ',
      score: i,
      nickname: `유저${i}`,
    }));
    const encoded = encodePartyParam(entries);
    expect(encoded.split(',')).toHaveLength(20);
    const parsed = parsePartyParam(encoded);
    expect(parsed).toHaveLength(20);
    expect(parsed[19]).toEqual(entries[19]);

    const rawMany = Array.from({ length: 25 }, (_, i) => `ISTJ-${i}`).join(',');
    expect(parsePartyParam(rawMany)).toHaveLength(20);
  });

  it('null·undefined·빈 문자열은 빈 배열이다', () => {
    expect(parsePartyParam(null)).toEqual([]);
    expect(parsePartyParam(undefined)).toEqual([]);
    expect(parsePartyParam('')).toEqual([]);
    expect(parsePartyParam('   ')).toEqual([]);
  });
});

describe('parsePartyInput (SPEC §16.4)', () => {
  it("'ISTJ-72' · 'ISTJ-72~범종' 코드를 읽는다", () => {
    expect(parsePartyInput('ISTJ-72')).toEqual([{ mbti: 'ISTJ', score: 72, nickname: null }]);
    expect(parsePartyInput('ISTJ-72~범종')).toEqual([{ mbti: 'ISTJ', score: 72, nickname: '범종' }]);
    expect(parsePartyInput('  ENFP-40~%EC%B2%A0%EC%88%98  ')).toEqual([
      { mbti: 'ENFP', score: 40, nickname: '철수' },
    ]);
  });

  it('?r= 공유 링크(닉네임 포함/미포함, /result·루트 모두)를 읽는다', () => {
    const withNick = 'https://kkondae.ustrust.stream/?r=ISTJ-72&n=%EB%B2%94%EC%A2%85';
    expect(parsePartyInput(withNick)).toEqual([{ mbti: 'ISTJ', score: 72, nickname: '범종' }]);
    expect(parsePartyInput('https://kkondae.ustrust.stream/result?r=ENFP-40')).toEqual([
      { mbti: 'ENFP', score: 40, nickname: null },
    ]);
    expect(parsePartyInput('?r=ISFJ-55&n=철수')).toEqual([{ mbti: 'ISFJ', score: 55, nickname: '철수' }]);
    expect(parsePartyInput('r=ENTJ-100&n=a')).toEqual([{ mbti: 'ENTJ', score: 100, nickname: 'a' }]);
    expect(parsePartyInput('https://kkondae.ustrust.stream/?r=ISTJ-72&n=%EB%B2%94%EC%A2%85#top')).toEqual([
      { mbti: 'ISTJ', score: 72, nickname: '범종' },
    ]);
  });

  it('?g= 그룹 링크를 읽는다', () => {
    const entries: PartyEntry[] = [
      { mbti: 'ISTJ', score: 72, nickname: '범종' },
      { mbti: 'ENFP', score: 40, nickname: '철수' },
      { mbti: 'ISFJ', score: 55, nickname: null },
    ];
    const url = buildPartyUrl(entries);
    expect(parsePartyInput(url)).toEqual(entries);
    expect(parsePartyInput(`?g=${encodePartyParam(entries)}`)).toEqual(entries);
  });

  it('쉼표로 이어 붙인 코드 목록과 잘못된 입력', () => {
    expect(parsePartyInput('ISTJ-72,ENFP-40~철수')).toEqual([
      { mbti: 'ISTJ', score: 72, nickname: null },
      { mbti: 'ENFP', score: 40, nickname: '철수' },
    ]);
    expect(parsePartyInput('안녕')).toEqual([]);
    expect(parsePartyInput('XXXX-50')).toEqual([]);
    expect(parsePartyInput('?r=XXXX-50')).toEqual([]);
    expect(parsePartyInput('https://kkondae.ustrust.stream/about')).toEqual([]);
    expect(parsePartyInput(null)).toEqual([]);
    expect(parsePartyInput(undefined)).toEqual([]);
    expect(parsePartyInput('   ')).toEqual([]);
  });
});

describe('buildPartyUrl (SPEC §16.4 · §16.6)', () => {
  const entries: PartyEntry[] = [
    { mbti: 'ISTJ', score: 72, nickname: '범종' },
    { mbti: 'ENFP', score: 40, nickname: '철수' },
  ];
  const g = encodePartyParam(entries);

  it('기본 base는 https://kkondae.ustrust.stream/group → /group?g=...', () => {
    expect(buildPartyUrl(entries)).toBe(`https://kkondae.ustrust.stream/group?g=${g}`);
    expect(buildPartyUrl(entries, '')).toBe(`https://kkondae.ustrust.stream/group?g=${g}`);
    expect(buildPartyUrl(entries, 'https://kkondae.ustrust.stream/group/')).toBe(
      `https://kkondae.ustrust.stream/group?g=${g}`,
    );
  });

  it('base 처리(끝 슬래시·index.html·기존 쿼리 병합)는 buildShareUrl 규칙을 따른다', () => {
    expect(buildPartyUrl(entries, 'https://a.test/x/')).toBe(`https://a.test/x/?g=${g}`);
    expect(buildPartyUrl(entries, 'https://a.test/x')).toBe(`https://a.test/x/?g=${g}`);
    expect(buildPartyUrl(entries, 'https://a.test/x/index.html')).toBe(`https://a.test/x/index.html?g=${g}`);
    expect(buildPartyUrl(entries, 'https://a.test/?utm=1')).toBe(`https://a.test/?utm=1&g=${g}`);
    expect(buildPartyUrl(entries, 'https://a.test/?utm=1#frag')).toBe(`https://a.test/?utm=1&g=${g}`);
    expect(buildPartyUrl(entries, 'https://a.test/group?')).toBe(`https://a.test/group?g=${g}`);
  });

  it('빈 목록이면 g= 값이 비어 있고, 잘못된 항목은 빠진다', () => {
    expect(buildPartyUrl([])).toBe('https://kkondae.ustrust.stream/group?g=');
    const mixed = buildPartyUrl([
      { mbti: 'XXXX' as never, score: 50, nickname: null },
      { mbti: 'ISTJ', score: 72, nickname: '범종' },
    ]);
    expect(mixed).toBe(`https://kkondae.ustrust.stream/group?g=${encodePartyParam([entries[0]])}`);
  });
});

describe('mergePartyEntries (SPEC §16.4)', () => {
  it('(mbti, score, nickname) 완전 중복 제거, 기존 순서 유지 후 새 항목 추가', () => {
    const existing: PartyEntry[] = [
      { mbti: 'ISTJ', score: 72, nickname: '범종' },
      { mbti: 'ENFP', score: 40, nickname: null },
    ];
    const incoming: PartyEntry[] = [
      { mbti: 'ISTJ', score: 72, nickname: '범종' }, // 완전 중복
      { mbti: 'ISFJ', score: 55, nickname: null },
      { mbti: 'ENFP', score: 40, nickname: '철수' }, // 닉네임이 다르면 다른 항목
      { mbti: 'ENFP', score: 40, nickname: null }, // 중복
      { mbti: 'ISTJ', score: 72, nickname: '다른이' }, // 닉네임이 다르면 다른 항목
    ];
    expect(mergePartyEntries(existing, incoming)).toEqual([
      { mbti: 'ISTJ', score: 72, nickname: '범종' },
      { mbti: 'ENFP', score: 40, nickname: null },
      { mbti: 'ISFJ', score: 55, nickname: null },
      { mbti: 'ENFP', score: 40, nickname: '철수' },
      { mbti: 'ISTJ', score: 72, nickname: '다른이' },
    ]);
  });

  it('최대 20명 유지: 기존이 우선이고 초과분은 뒤에서 버린다', () => {
    const existing: PartyEntry[] = Array.from({ length: 18 }, (_, i) => ({
      mbti: 'ISTJ',
      score: i,
      nickname: `기존${i}`,
    }));
    const incoming: PartyEntry[] = Array.from({ length: 10 }, (_, i) => ({
      mbti: 'ENFP',
      score: i + 30,
      nickname: `신규${i}`,
    }));
    const merged = mergePartyEntries(existing, incoming);
    expect(merged).toHaveLength(20);
    expect(merged.slice(0, 18)).toEqual(existing);
    expect(merged.slice(18)).toEqual(incoming.slice(0, 2));

    const tooMany = mergePartyEntries(incoming, []);
    expect(tooMany).toHaveLength(10);
    const bigExisting = Array.from({ length: 25 }, (_, i) => ({
      mbti: 'ISFJ' as const,
      score: i,
      nickname: null,
    }));
    expect(mergePartyEntries(bigExisting, [])).toHaveLength(20);
  });

  it('닉네임은 parseNickname으로 정제되고 잘못된 항목은 버린다', () => {
    const merged = mergePartyEntries(
      [{ mbti: 'ISTJ', score: 72, nickname: '  범종  ' }],
      [
        { mbti: 'ISTJ', score: 72, nickname: '범종' }, // 정제 후 중복
        { mbti: 'XXXX' as never, score: 50, nickname: null },
        { mbti: 'ENFP', score: 40, nickname: '  철수 ' },
      ],
    );
    expect(merged).toEqual([
      { mbti: 'ISTJ', score: 72, nickname: '범종' },
      { mbti: 'ENFP', score: 40, nickname: '철수' },
    ]);
  });
});
