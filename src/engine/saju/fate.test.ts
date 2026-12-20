import { describe, expect, it } from 'vitest';
import { BAND_IDS } from '../../data/bands';
import { MBTI_TYPES } from '../../data/mbti';
import type { MbtiType } from '../../data/mbti';
import {
  BAND_SAJU_DESC,
  BAND_SAJU_ROLE,
  ELEMENT_DESC,
  ELEMENT_PHRASE,
  LACKING_NOTE,
  MBTI_KKONDAE_ADJ,
  SAJU_CAUTION_BAND_LINE,
  SAJU_CAUTION_TEXT,
  SAJU_ELEMENT_META,
  SAJU_LUCKY_BY_ELEMENT,
  SAJU_TALK_TIP_BY_BAND,
} from '../../data/saju';
import type { SajuElement, SajuRelation } from '../../data/saju';
import {
  SAJU_DEFAULT_BASE_URL,
  buildSajuFate,
  buildSajuShareText,
  buildSajuShareUrl,
  getSajuRelation,
} from './fate';
import type { SajuFateResult } from './fate';
import {
  buildSajuFate as buildSajuFateFromIndex,
  buildSajuShareUrl as buildSajuShareUrlFromIndex,
  calculateSaju as calculateSajuFromIndex,
  SAJU_ELEMENT_META as SAJU_ELEMENT_META_FROM_INDEX,
} from '../index';

const ELEMENTS: readonly SajuElement[] = ['wood', 'fire', 'earth', 'metal', 'water'];
const RELATIONS: readonly SajuRelation[] = ['same', 'produces', 'producedBy', 'overcomes', 'overcomeBy'];

/** 1995-05-15 14시 양력: 을해년 신사월 병오일 을미시 — 가장 강한 오행 fire, 부족 없음. */
const FIRE_SAJU = { year: 1995, month: 5, day: 15, calendar: 'solar' as const, hour: 14 };
const FIXED_NOW = new Date('2026-12-20T07:46:00.000Z'); // KST 2026-12-20 16:46

describe('사주 데이터 무결성 (src/data/saju.ts)', () => {
  it('필수 데이터 키와 고유성이 요건을 만족한다', () => {
    expect(Object.keys(SAJU_ELEMENT_META).sort()).toEqual([...ELEMENTS].sort());
    expect(Object.keys(ELEMENT_PHRASE).sort()).toEqual([...ELEMENTS].sort());
    expect(Object.keys(ELEMENT_DESC).sort()).toEqual([...ELEMENTS].sort());
    expect(Object.keys(LACKING_NOTE).sort()).toEqual([...ELEMENTS].sort());
    expect(Object.keys(SAJU_LUCKY_BY_ELEMENT).sort()).toEqual([...ELEMENTS].sort());
    expect(Object.keys(MBTI_KKONDAE_ADJ).sort()).toEqual([...MBTI_TYPES].sort());
    expect(Object.keys(BAND_SAJU_ROLE).sort()).toEqual([...BAND_IDS].sort());
    expect(Object.keys(BAND_SAJU_DESC).sort()).toEqual([...BAND_IDS].sort());
    expect(Object.keys(SAJU_TALK_TIP_BY_BAND).sort()).toEqual([...BAND_IDS].sort());
    expect(Object.keys(SAJU_CAUTION_TEXT).sort()).toEqual([...RELATIONS].sort());

    for (const element of ELEMENTS) {
      const meta = SAJU_ELEMENT_META[element];
      expect(meta.label.length).toBeGreaterThan(0);
      expect(meta.hanja.length).toBeGreaterThan(0);
      expect(meta.emoji.length).toBeGreaterThan(0);
      expect(meta.color.length).toBeGreaterThan(0);
      expect(meta.keyword.length).toBeGreaterThan(0);
      expect(ELEMENT_PHRASE[element].length).toBeGreaterThan(0);
      expect(ELEMENT_DESC[element].length).toBeGreaterThan(0);
      expect(LACKING_NOTE[element].length).toBeGreaterThan(0);
      expect(SAJU_LUCKY_BY_ELEMENT[element].luckyItem.length).toBeGreaterThan(0);
      expect(SAJU_LUCKY_BY_ELEMENT[element].luckyColor.length).toBeGreaterThan(0);
      expect(SAJU_LUCKY_BY_ELEMENT[element].luckyPlace.length).toBeGreaterThan(0);
    }
    for (const mbti of MBTI_TYPES) {
      expect(MBTI_KKONDAE_ADJ[mbti].length).toBeGreaterThan(0);
    }
    for (const band of BAND_IDS) {
      expect(BAND_SAJU_ROLE[band].length).toBeGreaterThan(0);
      expect(BAND_SAJU_DESC[band].length).toBeGreaterThan(0);
      expect(SAJU_TALK_TIP_BY_BAND[band].length).toBeGreaterThan(0);
      expect(SAJU_CAUTION_BAND_LINE[band].length).toBeGreaterThan(0);
    }
    for (const relation of RELATIONS) {
      expect(SAJU_CAUTION_TEXT[relation].headline.length).toBeGreaterThan(0);
      expect(SAJU_CAUTION_TEXT[relation].tip.length).toBeGreaterThan(0);
    }
  });

  it('조각은 모두 서로 달라 5×16×4 = 320개 시너지 타이틀이 전부 유일하다', () => {
    expect(new Set(Object.values(ELEMENT_PHRASE)).size).toBe(5);
    expect(new Set(Object.values(MBTI_KKONDAE_ADJ)).size).toBe(16);
    expect(new Set(Object.values(BAND_SAJU_ROLE)).size).toBe(4);

    const titles = new Set<string>();
    for (const element of ELEMENTS) {
      for (const mbti of MBTI_TYPES) {
        for (const band of BAND_IDS) {
          titles.add(`${ELEMENT_PHRASE[element]} ${MBTI_KKONDAE_ADJ[mbti]} ${BAND_SAJU_ROLE[band]} 팔자`);
        }
      }
    }
    expect(titles.size).toBe(320);
  });

  it('관계별 문구·개운 처방 세트가 서로 다르고 브랜드 금지 문자열이 없다', () => {
    expect(new Set(RELATIONS.map((r) => SAJU_CAUTION_TEXT[r].headline)).size).toBe(5);
    expect(new Set(RELATIONS.map((r) => SAJU_CAUTION_TEXT[r].tip)).size).toBe(5);
    expect(new Set(ELEMENTS.map((e) => SAJU_LUCKY_BY_ELEMENT[e].luckyItem)).size).toBe(5);
    expect(new Set(ELEMENTS.map((e) => SAJU_LUCKY_BY_ELEMENT[e].luckyColor)).size).toBe(5);
    expect(new Set(ELEMENTS.map((e) => SAJU_LUCKY_BY_ELEMENT[e].luckyPlace)).size).toBe(5);
    expect(new Set(BAND_IDS.map((b) => SAJU_TALK_TIP_BY_BAND[b])).size).toBe(4);

    const serialized = JSON.stringify({
      SAJU_ELEMENT_META,
      ELEMENT_PHRASE,
      MBTI_KKONDAE_ADJ,
      BAND_SAJU_ROLE,
      ELEMENT_DESC,
      LACKING_NOTE,
      BAND_SAJU_DESC,
      SAJU_CAUTION_TEXT,
      SAJU_CAUTION_BAND_LINE,
      SAJU_LUCKY_BY_ELEMENT,
      SAJU_TALK_TIP_BY_BAND,
    });
    expect(serialized).not.toContain('어스트러스트');
    expect(serialized).not.toContain('ustrust');
  });
});

describe('getSajuRelation — 오행 상생·상극 5종', () => {
  it('대표 관계를 정확히 판정한다', () => {
    expect(getSajuRelation('fire', 'fire')).toBe('same');
    expect(getSajuRelation('wood', 'fire')).toBe('produces'); // 목생화: A생B
    expect(getSajuRelation('fire', 'wood')).toBe('producedBy'); // 목생화: B생A
    expect(getSajuRelation('metal', 'fire')).toBe('overcomes'); // 화극금: B극A
    expect(getSajuRelation('wood', 'earth')).toBe('overcomeBy'); // 목극토: A극B
  });

  it('25개 오행 조합이 같은/생/피생/극/피극에 각 5개씩 정확히 나뉜다', () => {
    const counts: Record<SajuRelation, number> = {
      same: 0, produces: 0, producedBy: 0, overcomes: 0, overcomeBy: 0,
    };
    for (const a of ELEMENTS) {
      for (const b of ELEMENTS) {
        counts[getSajuRelation(a, b)] += 1;
      }
    }
    expect(counts).toEqual({ same: 5, produces: 5, producedBy: 5, overcomes: 5, overcomeBy: 5 });
  });
});

describe('buildSajuFate — 조합 팔자 풀이', () => {
  it('now 고정 시 올해·이달 간지와 relation·문구·remedy를 결정적으로 만든다', () => {
    const result = buildSajuFate({ mbti: 'ESTJ', score: 70, saju: FIRE_SAJU }, FIXED_NOW);

    expect(result.chart.strongest).toBe('fire');
    expect(result.chart.lacking).toBeNull();
    expect(result.generatedFor).toEqual({ yearGanji: '병오', monthGanji: '경자' });

    expect(result.elementSummary).toEqual({
      strongest: 'fire',
      strongestPercent: 37.5,
      lacking: null,
      text: '가장 강한 기운: 화 37.5% · 부족한 기운: 없음',
    });

    expect(result.synergy.title).toBe('불 기운 폭주하는 직진형 팀장 팩폭 선배 팔자');
    expect(result.synergy.emoji).toBe('🔥');
    expect(result.synergy.description).toContain(ELEMENT_DESC.fire);
    expect(result.synergy.description).toContain(BAND_SAJU_DESC.fact);
    expect(result.synergy.description).not.toContain(LACKING_NOTE.fire);

    expect(result.caution.yearElement).toBe('fire');
    expect(result.caution.monthElement).toBe('metal');
    expect(result.caution.relation).toBe('same');
    expect(result.caution.monthRelation).toBe('overcomes');
    expect(result.caution.headline).toBe(
      `${SAJU_CAUTION_TEXT.same.headline} ${SAJU_CAUTION_BAND_LINE.fact}`,
    );
    expect(result.caution.tip).toBe(SAJU_CAUTION_TEXT.overcomes.tip);

    expect(result.remedy).toEqual({
      ...SAJU_LUCKY_BY_ELEMENT.fire,
      talkTip: SAJU_TALK_TIP_BY_BAND.fact,
    });

    expect(result.share.url).toBe('https://kkondae.ustrust.stream/saju?r=ESTJ-70');
    expect(result.share.text).toContain(result.synergy.title);
    expect(result.share.text).toContain(result.elementSummary.text);
    expect(result.share.text).toContain(`내 사주 × 꼰대력 팔자 보러 가기 ${result.share.url}`);
    expect(result.share.text.length).toBeLessThanOrEqual(200);

    // 동일 now 재실행 시 완전히 같은 결과.
    expect(buildSajuFate({ mbti: 'ESTJ', score: 70, saju: FIRE_SAJU }, FIXED_NOW)).toEqual(result);
  });

  it('같은 relation이면 band와 무관하게 같은 문구, 같은 band면 같은 처방을 쓴다', () => {
    const june = buildSajuFate({ mbti: 'ESTJ', score: 70, saju: FIRE_SAJU }, new Date('2026-06-01T03:00:00Z'));
    const october = buildSajuFate({ mbti: 'ESTJ', score: 70, saju: FIRE_SAJU }, new Date('2026-10-10T03:00:00Z'));
    const december = buildSajuFate({ mbti: 'ESTJ', score: 70, saju: FIRE_SAJU }, FIXED_NOW);
    // 올해 relation은 셋 다 same(fire vs fire) → headline 동일.
    expect(june.caution.relation).toBe('same');
    expect(october.caution.relation).toBe('same');
    expect(december.caution.relation).toBe('same');
    expect(june.caution.headline).toBe(december.caution.headline);
    expect(october.caution.headline).toBe(december.caution.headline);
    // 이달 relation: 2026-06 사월(임사: 수) → 수극화(A극B)=overcomeBy,
    // 2026-10-10 술월(무술: 토) → 화생토(B생A)=producedBy, 12월 자월(경자: 금) → 화극금(B극A)=overcomes.
    expect(june.caution.monthRelation).toBe('overcomeBy');
    expect(october.caution.monthRelation).toBe('producedBy');
    expect(december.caution.monthRelation).toBe('overcomes');
    expect(june.caution.tip).toBe(SAJU_CAUTION_TEXT.overcomeBy.tip);
    expect(october.caution.tip).toBe(SAJU_CAUTION_TEXT.producedBy.tip);
    expect(december.caution.tip).toBe(SAJU_CAUTION_TEXT.overcomes.tip);
  });

  it('연도별 올해 오행에 따라 relation 5종이 모두 나오고 문구가 결정적이다', () => {
    // FIRE_SAJU의 가장 강한 오행 = fire 고정.
    const cases: Array<[number, SajuRelation]> = [
      [2024, 'produces'],   // 갑진 해 — 목생화(A생B)
      [2025, 'produces'],   // 을사 해 — 목생화
      [2026, 'same'],       // 병오 해 — 화=화
      [2027, 'same'],       // 정미 해 — 화=화
      [2028, 'producedBy'], // 무신 해 — 화생토(B생A)
      [2029, 'producedBy'], // 기유 해 — 화생토
      [2030, 'overcomes'],  // 경술 해 — 화극금(B극A)
      [2031, 'overcomes'],  // 신해 해 — 화극금
      [2032, 'overcomeBy'], // 임자 해 — 수극화(A극B)
      [2033, 'overcomeBy'], // 계축 해 — 수극화
    ];
    const headlines = new Map<SajuRelation, string>();
    for (const [year, expected] of cases) {
      const result = buildSajuFate(
        { mbti: 'ESTJ', score: 70, saju: FIRE_SAJU },
        new Date(`${year}-06-01T03:00:00Z`),
      );
      expect(result.caution.relation).toBe(expected);
      expect(result.caution.headline).toBe(
        `${SAJU_CAUTION_TEXT[expected].headline} ${SAJU_CAUTION_BAND_LINE.fact}`,
      );
      expect(result.caution.monthRelation).toBe(
        getSajuRelation(result.caution.monthElement, result.chart.strongest),
      );
      expect(result.caution.tip).toBe(SAJU_CAUTION_TEXT[result.caution.monthRelation].tip);
      if (headlines.has(expected)) {
        expect(result.caution.headline).toBe(headlines.get(expected));
      } else {
        headlines.set(expected, result.caution.headline);
      }
    }
    expect(headlines.size).toBe(5);
  });

  it('부족한 오행이 있으면 remedy 기준은 lacking, 설명에는 LACKING_NOTE가 붙는다', () => {
    // 2025-01-29 시 모름: 토 66.6%로 가장 강하고 금·수가 0 → lacking 금(우선순위).
    const result = buildSajuFate(
      { mbti: 'INFP', score: 10, saju: { year: 2025, month: 1, day: 29, calendar: 'solar' } },
      FIXED_NOW,
    );
    expect(result.chart.strongest).toBe('earth');
    expect(result.chart.lacking).toBe('metal');
    expect(result.elementSummary).toEqual({
      strongest: 'earth',
      strongestPercent: 66.6,
      lacking: 'metal',
      text: '가장 강한 기운: 토 66.6% · 부족한 기운: 금 0%',
    });
    expect(result.synergy.title).toBe(
      `대지처럼 묵직하게 버티는 ${MBTI_KKONDAE_ADJ.INFP} ${BAND_SAJU_ROLE.escape} 팔자`,
    );
    expect(result.synergy.description).toContain(ELEMENT_DESC.earth);
    expect(result.synergy.description).toContain(BAND_SAJU_DESC.escape);
    expect(result.synergy.description).toContain(LACKING_NOTE.metal);
    expect(result.remedy).toEqual({
      ...SAJU_LUCKY_BY_ELEMENT.metal,
      talkTip: SAJU_TALK_TIP_BY_BAND.escape,
    });
    expect(result.share.url).toBe('https://kkondae.ustrust.stream/saju?r=INFP-10');
  });

  it('꼰대력 점수 구간(밴드) 경계마다 역할·보정·대화 팁이 바뀐다', () => {
    const cases: Array<[number, (typeof BAND_IDS)[number]]> = [
      [0, 'escape'], [25, 'escape'],
      [26, 'mild'], [55, 'mild'],
      [56, 'fact'], [80, 'fact'],
      [81, 'fossil'], [100, 'fossil'],
    ];
    for (const [score, band] of cases) {
      const result = buildSajuFate({ mbti: 'ENTJ', score, saju: FIRE_SAJU }, FIXED_NOW);
      expect(result.synergy.title).toContain(` ${BAND_SAJU_ROLE[band]} 팔자`);
      expect(result.remedy.talkTip).toBe(SAJU_TALK_TIP_BY_BAND[band]);
      expect(result.caution.headline.endsWith(SAJU_CAUTION_BAND_LINE[band])).toBe(true);
      expect(result.share.url).toBe(`https://kkondae.ustrust.stream/saju?r=ENTJ-${score}`);
    }
  });

  it('now의 Asia/Seoul 경계에서 달력 연도와 절기 월주를 KST 기준으로 읽는다', () => {
    const beforeNewYear = buildSajuFate(
      { mbti: 'ESTJ', score: 70, saju: FIRE_SAJU },
      new Date('2026-12-31T14:59:59Z'), // KST 2026-12-31 23:59:59
    );
    expect(beforeNewYear.generatedFor).toEqual({ yearGanji: '병오', monthGanji: '경자' });

    const newYearKst = buildSajuFate(
      { mbti: 'ESTJ', score: 70, saju: FIRE_SAJU },
      new Date('2026-12-31T15:00:00Z'), // KST 2027-01-01 00:00:00
    );
    expect(newYearKst.generatedFor).toEqual({ yearGanji: '정미', monthGanji: '경자' });

    // 2026 입춘은 2월 4일 — KST 2월 3일 23:59는 축월(기축), 2월 4일 00:00부터 인월(경인).
    const beforeIpchun = buildSajuFate(
      { mbti: 'ESTJ', score: 70, saju: FIRE_SAJU },
      new Date('2026-02-03T14:59:00Z'), // KST 2026-02-03 23:59
    );
    expect(beforeIpchun.generatedFor).toEqual({ yearGanji: '병오', monthGanji: '기축' });
    expect(beforeIpchun.caution.monthElement).toBe('earth');

    const onIpchun = buildSajuFate(
      { mbti: 'ESTJ', score: 70, saju: FIRE_SAJU },
      new Date('2026-02-03T15:00:00Z'), // KST 2026-02-04 00:00
    );
    expect(onIpchun.generatedFor).toEqual({ yearGanji: '병오', monthGanji: '경인' });
    expect(onIpchun.caution.monthElement).toBe('metal');
  });

  it('remedy의 기준 오행이 strongest일 때와 lacking일 때 모두 해당 세트를 정확히 쓴다', () => {
    const strongestFire = buildSajuFate({ mbti: 'ESTJ', score: 70, saju: FIRE_SAJU }, FIXED_NOW);
    expect(strongestFire.remedy.luckyItem).toBe(SAJU_LUCKY_BY_ELEMENT.fire.luckyItem);
    expect(strongestFire.remedy.luckyColor).toBe(SAJU_LUCKY_BY_ELEMENT.fire.luckyColor);
    expect(strongestFire.remedy.luckyPlace).toBe(SAJU_LUCKY_BY_ELEMENT.fire.luckyPlace);

    const lackingMetal = buildSajuFate(
      { mbti: 'INFP', score: 10, saju: { year: 2025, month: 1, day: 29, calendar: 'solar' } },
      FIXED_NOW,
    );
    expect(lackingMetal.chart.lacking).toBe('metal');
    expect(lackingMetal.chart.strongest).toBe('earth');
    expect(lackingMetal.remedy.luckyItem).toBe(SAJU_LUCKY_BY_ELEMENT.metal.luckyItem);
  });
});

describe('buildSajuShareUrl · buildSajuShareText — 생년월일 미포함', () => {
  it('기본 URL은 https://kkondae.ustrust.stream/saju?r={MBTI}-{score}다', () => {
    expect(SAJU_DEFAULT_BASE_URL).toBe('https://kkondae.ustrust.stream/');
    expect(buildSajuShareUrl('ISTJ', 72)).toBe('https://kkondae.ustrust.stream/saju?r=ISTJ-72');
    expect(buildSajuShareUrl('ENFP', 0)).toBe('https://kkondae.ustrust.stream/saju?r=ENFP-0');
    expect(buildSajuShareUrl('ENTJ', 100)).toBe('https://kkondae.ustrust.stream/saju?r=ENTJ-100');
    expect(buildSajuShareUrl('ISTJ', 72, '')).toBe('https://kkondae.ustrust.stream/saju?r=ISTJ-72');
    expect(buildSajuShareUrl('ISTJ', 72, '   ')).toBe('https://kkondae.ustrust.stream/saju?r=ISTJ-72');
  });

  it('baseUrl의 끝 슬래시·index.html·기존 쿼리·해시를 buildShareUrl 규칙대로 처리한다', () => {
    expect(buildSajuShareUrl('ISTJ', 72, 'https://a.test/x/')).toBe('https://a.test/x/saju?r=ISTJ-72');
    expect(buildSajuShareUrl('ISTJ', 72, 'https://a.test/x')).toBe('https://a.test/x/saju?r=ISTJ-72');
    expect(buildSajuShareUrl('ISTJ', 72, 'https://a.test/x/index.html')).toBe('https://a.test/x/saju?r=ISTJ-72');
    expect(buildSajuShareUrl('ISTJ', 72, 'https://a.test/?utm=1')).toBe('https://a.test/saju?utm=1&r=ISTJ-72');
    expect(buildSajuShareUrl('ISTJ', 72, 'https://a.test/saju')).toBe('https://a.test/saju?r=ISTJ-72');
    expect(buildSajuShareUrl('ISTJ', 72, 'https://a.test/saju/')).toBe('https://a.test/saju?r=ISTJ-72');
    expect(buildSajuShareUrl('ISTJ', 72, 'https://a.test/x/#sec')).toBe('https://a.test/x/saju?r=ISTJ-72');
  });

  it('공유 URL·텍스트에 생년월일·태어난 시가 담기지 않는다', () => {
    const birth = { year: 1995, month: 5, day: 15, calendar: 'solar' as const, hour: 14, minute: 30 };
    const result = buildSajuFate({ mbti: 'ESTJ', score: 70, saju: birth }, FIXED_NOW);
    expect(result.share.url).toBe('https://kkondae.ustrust.stream/saju?r=ESTJ-70');
    expect(result.share.url).not.toContain('1995');
    expect(result.share.url).not.toContain('05');
    expect(result.share.url).not.toContain('15');
    expect(result.share.url).not.toContain('14');
    for (const forbidden of ['1995', '05-15', '0515', '14:30', '14시', '생년월일']) {
      expect(result.share.text).not.toContain(forbidden);
    }
    // URL은 다른 쿼리 파라미터 없이 r 하나만 갖는다.
    expect(result.share.url.split('?')).toHaveLength(2);
    expect(result.share.url.split('?')[1]).toBe('r=ESTJ-70');
  });

  it('buildSajuShareText는 타이틀·오행 요약·안내 문구·URL을 담고 닉네임을 반영한다', () => {
    const fate = buildSajuFate({ mbti: 'ESTJ', score: 70, saju: FIRE_SAJU }, FIXED_NOW);
    const plain = buildSajuShareText({ mbti: 'ESTJ', score: 70, fate });
    expect(plain).toBe(fate.share.text);
    expect(plain).toContain(fate.synergy.title);
    expect(plain).toContain(fate.elementSummary.text);
    expect(plain).toContain('내 사주 × 꼰대력 팔자 보러 가기 https://kkondae.ustrust.stream/saju?r=ESTJ-70');

    const withNick = buildSajuShareText({ mbti: 'ESTJ', score: 70, nickname: '테스터', fate });
    expect(withNick.startsWith(`테스터님의 ${fate.synergy.title}`)).toBe(true);
    expect(withNick).toContain(fate.elementSummary.text);
    expect(withNick).toContain('https://kkondae.ustrust.stream/saju?r=ESTJ-70');

    const messyNick = buildSajuShareText({ mbti: 'ESTJ', score: 70, nickname: '  테  스터\u0000 ', fate });
    expect(messyNick.startsWith(`테 스터님의 ${fate.synergy.title}`)).toBe(true);

    const longNick = buildSajuShareText({
      mbti: 'ESTJ', score: 70, nickname: '가나다라마바사아자차카타파하', fate,
    });
    expect(longNick.startsWith(`가나다라마바사아자차카타님의 ${fate.synergy.title}`)).toBe(true);
    expect(longNick.length).toBeLessThanOrEqual(200);

    const nullNick = buildSajuShareText({ mbti: 'ESTJ', score: 70, nickname: null, fate });
    expect(nullNick).toBe(plain);
    const blankNick = buildSajuShareText({ mbti: 'ESTJ', score: 70, nickname: '   ', fate });
    expect(blankNick).toBe(plain);

    const customBase = buildSajuShareText({
      mbti: 'ESTJ', score: 70, nickname: '테스터', fate, baseUrl: 'https://a.test/app/',
    });
    expect(customBase).toContain('https://a.test/app/saju?r=ESTJ-70');
  });

  it('잘못된 mbti·score·saju·now 입력은 RangeError를 던진다', () => {
    expect(() => buildSajuShareUrl('XXXX' as MbtiType, 70)).toThrow(RangeError);
    expect(() => buildSajuShareUrl('ISTJ', -1)).toThrow(RangeError);
    expect(() => buildSajuShareUrl('ISTJ', 101)).toThrow(RangeError);
    expect(() => buildSajuShareUrl('ISTJ', 70.5)).toThrow(RangeError);
    expect(() => buildSajuShareUrl('ISTJ', Number.NaN)).toThrow(RangeError);

    expect(() => buildSajuFate({ mbti: 'XXXX' as MbtiType, score: 70, saju: FIRE_SAJU }, FIXED_NOW)).toThrow(RangeError);
    expect(() => buildSajuFate({ mbti: 'ISTJ', score: 101, saju: FIRE_SAJU }, FIXED_NOW)).toThrow(RangeError);
    expect(() => buildSajuFate({ mbti: 'ISTJ', score: -1, saju: FIRE_SAJU }, FIXED_NOW)).toThrow(RangeError);
    expect(() => buildSajuFate({ mbti: 'ISTJ', score: 50.5, saju: FIRE_SAJU }, FIXED_NOW)).toThrow(RangeError);
    expect(() => buildSajuFate(
      { mbti: 'ISTJ', score: 70, saju: { year: 2024, month: 2, day: 30, calendar: 'solar' } },
      FIXED_NOW,
    )).toThrow(RangeError);
    expect(() => buildSajuFate({ mbti: 'ISTJ', score: 70, saju: FIRE_SAJU }, new Date('invalid'))).toThrow(RangeError);
    expect(() => buildSajuFate(null as unknown as Parameters<typeof buildSajuFate>[0], FIXED_NOW)).toThrow(RangeError);
  });
});

describe('공개 API 재수출 (src/engine/index.ts)', () => {
  it('계약 함수·상수가 engine index를 통해 접근된다', () => {
    expect(typeof buildSajuFateFromIndex).toBe('function');
    expect(typeof buildSajuShareUrlFromIndex).toBe('function');
    expect(typeof calculateSajuFromIndex).toBe('function');
    expect(SAJU_ELEMENT_META_FROM_INDEX).toBe(SAJU_ELEMENT_META);

    const viaIndex = buildSajuFateFromIndex(
      { mbti: 'ESTJ', score: 70, saju: FIRE_SAJU },
      FIXED_NOW,
    );
    expect(viaIndex).toEqual(buildSajuFate({ mbti: 'ESTJ', score: 70, saju: FIRE_SAJU }, FIXED_NOW));
    expect(viaIndex.share.url).toBe(buildSajuShareUrlFromIndex('ESTJ', 70));
    const typed: SajuFateResult = viaIndex;
    expect(typed.chart.dayMaster).toBe('fire');
  });
});
