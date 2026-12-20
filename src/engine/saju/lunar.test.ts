import { describe, expect, it } from 'vitest';
import {
  SAJU_MAX_YEAR,
  SAJU_MIN_YEAR,
  SOLAR_TERM_NAMES,
  findSolarTermIndex,
  getLunarLeapMonth,
  getLunarMonthDays,
  getSolarTermDate,
  getSolarTermDates,
  lunarToSolar,
  solarToLunar,
} from './lunar';

describe('음양력 변환 (1900~2100)', () => {
  it('KARI 음양력 대조표 기준 알려진 양력 → 음력 날짜를 맞춘다', () => {
    // 한국천문연구원 음양력 대조표 및 공개 만세력과 대조한 날짜.
    expect(solarToLunar(1990, 1, 27)).toEqual({ year: 1990, month: 1, day: 1, isLeapMonth: false });
    expect(solarToLunar(2023, 1, 22)).toEqual({ year: 2023, month: 1, day: 1, isLeapMonth: false });
    expect(solarToLunar(2023, 3, 22)).toEqual({ year: 2023, month: 2, day: 1, isLeapMonth: true });
    expect(solarToLunar(2024, 2, 10)).toEqual({ year: 2024, month: 1, day: 1, isLeapMonth: false });
    expect(solarToLunar(2025, 1, 29)).toEqual({ year: 2025, month: 1, day: 1, isLeapMonth: false });
    expect(solarToLunar(2026, 2, 17)).toEqual({ year: 2026, month: 1, day: 1, isLeapMonth: false });
    expect(solarToLunar(2026, 9, 25)).toEqual({ year: 2026, month: 8, day: 15, isLeapMonth: false });
  });

  it('알려진 음력 → 양력 날짜(윤달 포함)를 맞춘다', () => {
    expect(lunarToSolar(1990, 1, 1)).toEqual({ year: 1990, month: 1, day: 27 });
    expect(lunarToSolar(2023, 2, 1, true)).toEqual({ year: 2023, month: 3, day: 22 });
    expect(lunarToSolar(2024, 1, 1)).toEqual({ year: 2024, month: 2, day: 10 });
    expect(lunarToSolar(2025, 1, 1)).toEqual({ year: 2025, month: 1, day: 29 });
    expect(lunarToSolar(2026, 1, 1)).toEqual({ year: 2026, month: 2, day: 17 });
    expect(lunarToSolar(2026, 8, 15)).toEqual({ year: 2026, month: 9, day: 25 });
  });

  it('음력 윤달 테이블이 알려진 윤달과 일치한다', () => {
    expect(getLunarLeapMonth(2020)).toBe(4);
    expect(getLunarLeapMonth(2023)).toBe(2);
    expect(getLunarLeapMonth(2024)).toBe(0);
    expect(getLunarLeapMonth(2025)).toBe(6);
    expect(getLunarLeapMonth(2033)).toBe(11);
    expect(getLunarLeapMonth(1900)).toBe(8);
  });

  it('지원 범위 양 끝(1900-01-31, 2100-12-31)에서 왕복 변환이 성립한다', () => {
    expect(solarToLunar(1900, 1, 31)).toEqual({ year: 1900, month: 1, day: 1, isLeapMonth: false });
    expect(lunarToSolar(1900, 1, 1)).toEqual({ year: 1900, month: 1, day: 31 });
    const last = solarToLunar(2100, 12, 31);
    expect(lunarToSolar(last.year, last.month, last.day, last.isLeapMonth)).toEqual({
      year: 2100,
      month: 12,
      day: 31,
    });
  });

  it('1900~2100년 표본 날짜 전체에서 양력 → 음력 → 양력 왕복이 성립한다', () => {
    for (let year = SAJU_MIN_YEAR; year <= SAJU_MAX_YEAR; year += 1) {
      for (const [month, day] of [[1, 15], [2, 28], [6, 15], [8, 15], [12, 31]] as const) {
        if (year === 1900 && month === 1) {
          continue; // 1900-01-15는 테이블 시작(1900-01-31) 이전
        }
        const lunar = solarToLunar(year, month, day);
        expect(lunarToSolar(lunar.year, lunar.month, lunar.day, lunar.isLeapMonth)).toEqual({
          year,
          month,
          day,
        });
      }
    }
  });

  it('윤달이 있는 해의 윤달 날짜도 왕복한다', () => {
    expect(solarToLunar(2023, 4, 19)).toEqual({ year: 2023, month: 2, day: 29, isLeapMonth: true });
    for (let day = 1; day <= 29; day += 1) {
      const solar = lunarToSolar(2023, 2, day, true);
      expect(solarToLunar(solar.year, solar.month, solar.day)).toEqual({
        year: 2023,
        month: 2,
        day,
        isLeapMonth: true,
      });
    }
  });

  it('범위 밖·존재하지 않는 날짜는 RangeError를 던진다', () => {
    expect(() => solarToLunar(1900, 1, 30)).toThrow(RangeError);
    expect(() => solarToLunar(1899, 12, 31)).toThrow(RangeError);
    expect(() => solarToLunar(2101, 1, 1)).toThrow(RangeError);
    expect(() => solarToLunar(2024, 2, 30)).toThrow(RangeError);
    expect(() => solarToLunar(2023, 2, 29)).toThrow(RangeError);
    expect(() => solarToLunar(2024, 13, 1)).toThrow(RangeError);
    expect(() => solarToLunar(2024, 0, 1)).toThrow(RangeError);
    expect(() => solarToLunar(2024, 1, 0)).toThrow(RangeError);
    expect(() => solarToLunar(2024, 1.5, 1)).toThrow(RangeError);

    expect(() => lunarToSolar(1899, 1, 1)).toThrow(RangeError);
    expect(() => lunarToSolar(2101, 1, 1)).toThrow(RangeError);
    expect(() => lunarToSolar(2024, 13, 1)).toThrow(RangeError);
    expect(() => lunarToSolar(2024, 1, 31)).toThrow(RangeError);
    expect(() => lunarToSolar(2024, 1, 0)).toThrow(RangeError);
    // 2024년은 윤달이 없고, 1월은 29일까지다.
    expect(() => lunarToSolar(2024, 2, 1, true)).toThrow(RangeError);
    expect(() => lunarToSolar(2024, 1, 30)).toThrow(RangeError);
    // 2023년 윤달은 2월뿐이다.
    expect(() => lunarToSolar(2023, 3, 1, true)).toThrow(RangeError);
    // 2023년 평달 2월은 30일까지 있다.
    expect(getLunarMonthDays(2023, 2, false)).toBe(30);
    expect(() => lunarToSolar(2023, 2, 31, false)).toThrow(RangeError);
  });
});

describe('12절 입절일 테이블 (1900~2100)', () => {
  it('12절 이름과 2024년 입절일이 KASI 발표 날짜와 일치한다', () => {
    expect(SOLAR_TERM_NAMES).toEqual([
      '소한', '입춘', '경칩', '청명', '입하', '망종',
      '소서', '입추', '백로', '한로', '입동', '대설',
    ]);
    expect(getSolarTermDates(2024)).toEqual([
      { year: 2024, month: 1, day: 6 },   // 소한
      { year: 2024, month: 2, day: 4 },   // 입춘
      { year: 2024, month: 3, day: 5 },   // 경칩
      { year: 2024, month: 4, day: 4 },   // 청명
      { year: 2024, month: 5, day: 5 },   // 입하
      { year: 2024, month: 6, day: 5 },   // 망종
      { year: 2024, month: 7, day: 6 },   // 소서
      { year: 2024, month: 8, day: 7 },   // 입추
      { year: 2024, month: 9, day: 7 },   // 백로
      { year: 2024, month: 10, day: 8 },  // 한로
      { year: 2024, month: 11, day: 7 },  // 입동
      { year: 2024, month: 12, day: 7 },  // 대설 (KASI: 12월 7일 00:17 KST)
    ]);
  });

  it('입춘·소한 날짜가 해마다 다르며 2025년 입춘은 2월 3일이다', () => {
    expect(getSolarTermDate(2025, 1)).toEqual({ year: 2025, month: 2, day: 3 });
    expect(getSolarTermDate(2025, 0)).toEqual({ year: 2025, month: 1, day: 5 });
    expect(getSolarTermDate(2026, 1)).toEqual({ year: 2026, month: 2, day: 4 });
    expect(getSolarTermDate(2000, 1)).toEqual({ year: 2000, month: 2, day: 4 });
  });

  it('입절일을 기준으로 절기 인덱스를 찾고 소한 전은 -1을 돌려준다', () => {
    expect(findSolarTermIndex(2024, 1, 5)).toBe(-1);
    expect(findSolarTermIndex(2024, 1, 6)).toBe(0);
    expect(findSolarTermIndex(2024, 2, 3)).toBe(0);
    expect(findSolarTermIndex(2024, 2, 4)).toBe(1);
    expect(findSolarTermIndex(2024, 12, 6)).toBe(10);
    expect(findSolarTermIndex(2024, 12, 7)).toBe(11);
  });

  it('1900~2100년 전 연도 테이블이 12절 월·일 순서대로 존재한다', () => {
    for (let year = SAJU_MIN_YEAR; year <= SAJU_MAX_YEAR; year += 1) {
      const terms = getSolarTermDates(year);
      expect(terms).toHaveLength(12);
      for (let i = 0; i < terms.length; i += 1) {
        const term = terms[i];
        expect(term.year).toBe(year);
        expect(term.month).toBe(i + 1);
        expect(term.day).toBeGreaterThanOrEqual(1);
        expect(term.day).toBeLessThanOrEqual(31);
        if (i > 0) {
          const prev = terms[i - 1];
          expect(term.month * 100 + term.day).toBeGreaterThan(prev.month * 100 + prev.day);
        }
      }
    }
  });

  it('범위 밖 연도·절기 인덱스는 RangeError를 던진다', () => {
    expect(() => getSolarTermDate(1899, 1)).toThrow(RangeError);
    expect(() => getSolarTermDate(2101, 1)).toThrow(RangeError);
    expect(() => getSolarTermDate(2024, -1)).toThrow(RangeError);
    expect(() => getSolarTermDate(2024, 12)).toThrow(RangeError);
    expect(() => getSolarTermDate(2024, 1.5)).toThrow(RangeError);
    expect(() => getSolarTermDates(2101)).toThrow(RangeError);
  });
});
