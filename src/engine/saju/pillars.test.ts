import { describe, expect, it } from 'vitest';
import type { SajuElement } from '../../data/saju';
import {
  SAJU_ELEMENT_ORDER,
  buildPillar,
  calculateSaju,
  getCalendarYearGanji,
} from './pillars';
import type { SajuInput } from './pillars';

const ELEMENTS: readonly SajuElement[] = ['wood', 'fire', 'earth', 'metal', 'water'];

function ganji(chart: ReturnType<typeof calculateSaju>, key: 'year' | 'month' | 'day'): string {
  const pillar = chart.pillars[key];
  return `${pillar.stem}${pillar.branch}`;
}

function sumElements(record: Record<SajuElement, number>): number {
  return ELEMENTS.reduce((sum, element) => sum + record[element], 0);
}

describe('calculateSaju — 공신력 있는 만세력 대조 고정 기대값', () => {
  // 아래 기대값은 한국천문연구원 음양력 대조표·공개 만세력(밑줄사주, 12지, 한국만세 등)과
  // 대조해 고정한 값이다. 절입일 당일 00:00부터 다음 절기로 보는 규칙을 따른다.
  const table: Array<{
    label: string;
    input: SajuInput;
    solarDate: { year: number; month: number; day: number };
    isLeapMonth: boolean;
    pillars: [string, string, string];
    hour?: { hour: number; minute?: number; expected: string };
    hourKnown: boolean;
  }> = [
    {
      label: '1990-01-27 양력 (음력 1990-01-01 설날)',
      input: { year: 1990, month: 1, day: 27, calendar: 'solar' },
      solarDate: { year: 1990, month: 1, day: 27 },
      isLeapMonth: false,
      pillars: ['기사', '정축', '임진'],
      hourKnown: false,
    },
    {
      label: '1990-01-01 음력 → 양력 1990-01-27',
      input: { year: 1990, month: 1, day: 1, calendar: 'lunar' },
      solarDate: { year: 1990, month: 1, day: 27 },
      isLeapMonth: false,
      pillars: ['기사', '정축', '임진'],
      hourKnown: false,
    },
    {
      label: '2000-01-01 양력',
      input: { year: 2000, month: 1, day: 1, calendar: 'solar' },
      solarDate: { year: 2000, month: 1, day: 1 },
      isLeapMonth: false,
      pillars: ['기묘', '병자', '무오'],
      hourKnown: false,
    },
    {
      label: '1985-02-20 양력 (음력 1985-01-01 설날)',
      input: { year: 1985, month: 2, day: 20, calendar: 'solar' },
      solarDate: { year: 1985, month: 2, day: 20 },
      isLeapMonth: false,
      pillars: ['을축', '무인', '경인'],
      hourKnown: false,
    },
    {
      label: '2023-03-22 양력 (음력 2023년 윤2월 1일)',
      input: { year: 2023, month: 3, day: 22, calendar: 'solar' },
      solarDate: { year: 2023, month: 3, day: 22 },
      isLeapMonth: true,
      pillars: ['계묘', '을묘', '기묘'],
      hour: { hour: 14, minute: 30, expected: '신미' },
      hourKnown: true,
    },
    {
      label: '2023년 윤2월 1일 음력 → 양력 2023-03-22',
      input: { year: 2023, month: 2, day: 1, calendar: 'lunar', lunarLeap: true },
      solarDate: { year: 2023, month: 3, day: 22 },
      isLeapMonth: true,
      pillars: ['계묘', '을묘', '기묘'],
      hourKnown: false,
    },
    {
      label: '2024-02-10 양력 (음력 2024-01-01 설날)',
      input: { year: 2024, month: 2, day: 10, calendar: 'solar' },
      solarDate: { year: 2024, month: 2, day: 10 },
      isLeapMonth: false,
      pillars: ['갑진', '병인', '갑진'],
      hour: { hour: 14, minute: 30, expected: '신미' },
      hourKnown: true,
    },
    {
      label: '2024-01-01 음력 → 양력 2024-02-10',
      input: { year: 2024, month: 1, day: 1, calendar: 'lunar' },
      solarDate: { year: 2024, month: 2, day: 10 },
      isLeapMonth: false,
      pillars: ['갑진', '병인', '갑진'],
      hourKnown: false,
    },
    {
      label: '2025-01-29 양력 (음력 2025-01-01 설날)',
      input: { year: 2025, month: 1, day: 29, calendar: 'solar' },
      solarDate: { year: 2025, month: 1, day: 29 },
      isLeapMonth: false,
      pillars: ['갑진', '정축', '무술'],
      hour: { hour: 14, minute: 30, expected: '기미' },
      hourKnown: true,
    },
    {
      label: '2025-01-01 음력 → 양력 2025-01-29',
      input: { year: 2025, month: 1, day: 1, calendar: 'lunar' },
      solarDate: { year: 2025, month: 1, day: 29 },
      isLeapMonth: false,
      pillars: ['갑진', '정축', '무술'],
      hourKnown: false,
    },
    {
      label: '2026-09-25 양력 (음력 2026-08-15 추석)',
      input: { year: 2026, month: 9, day: 25, calendar: 'solar' },
      solarDate: { year: 2026, month: 9, day: 25 },
      isLeapMonth: false,
      pillars: ['병오', '정유', '임인'],
      hour: { hour: 14, minute: 30, expected: '정미' },
      hourKnown: true,
    },
    {
      label: '2026-08-15 음력 → 양력 2026-09-25',
      input: { year: 2026, month: 8, day: 15, calendar: 'lunar' },
      solarDate: { year: 2026, month: 9, day: 25 },
      isLeapMonth: false,
      pillars: ['병오', '정유', '임인'],
      hourKnown: false,
    },
  ];

  for (const row of table) {
    it(row.label, () => {
      const input = row.hour
        ? { ...row.input, hour: row.hour.hour, minute: row.hour.minute ?? 0 }
        : row.input;
      const chart = calculateSaju(input);
      expect(chart.solarDate).toEqual(row.solarDate);
      expect(chart.isLeapMonth).toBe(row.isLeapMonth);
      expect(chart.hourKnown).toBe(row.hourKnown);
      expect(ganji(chart, 'year')).toBe(row.pillars[0]);
      expect(ganji(chart, 'month')).toBe(row.pillars[1]);
      expect(ganji(chart, 'day')).toBe(row.pillars[2]);
      if (row.hour) {
        expect(chart.pillars.hour).not.toBeNull();
        expect(`${chart.pillars.hour!.stem}${chart.pillars.hour!.branch}`).toBe(row.hour.expected);
      } else {
        expect(chart.pillars.hour).toBeNull();
      }
    });
  }

  it('동일 입력은 항상 동일 결과를 돌려준다(결정적, 입력 불변)', () => {
    const input: SajuInput = { year: 1995, month: 5, day: 15, calendar: 'lunar', hour: 14, minute: 30 };
    const snapshot = JSON.stringify(input);
    const first = calculateSaju(input);
    const second = calculateSaju(input);
    expect(second).toEqual(first);
    expect(JSON.stringify(input)).toBe(snapshot);
  });

  it('천간·지지는 한글 한 글자이고 오행 매핑이 규칙과 일치한다', () => {
    expect(buildPillar(0, 0)).toEqual({ stem: '갑', branch: '자', stemElement: 'wood', branchElement: 'water' });
    expect(buildPillar(9, 11)).toEqual({ stem: '계', branch: '해', stemElement: 'water', branchElement: 'water' });
    const chart = calculateSaju({ year: 2024, month: 2, day: 10, calendar: 'solar' });
    for (const pillar of [chart.pillars.year, chart.pillars.month, chart.pillars.day]) {
      expect(Array.from(pillar.stem)).toHaveLength(1);
      expect(Array.from(pillar.branch)).toHaveLength(1);
    }
    expect(getCalendarYearGanji(2024).ganji).toBe('갑진');
    expect(getCalendarYearGanji(2025).ganji).toBe('을사');
    expect(getCalendarYearGanji(2026).ganji).toBe('병오');
  });
});

describe('연주·월주 절기 경계 (입절일 당일 00:00부터 다음 절기)', () => {
  it('입춘 당일부터 연주·월주가 바뀐다 (2024 입춘 2월 4일)', () => {
    const before = calculateSaju({ year: 2024, month: 2, day: 3, calendar: 'solar' });
    expect(ganji(before, 'year')).toBe('계묘');
    expect(ganji(before, 'month')).toBe('을축');

    const on = calculateSaju({ year: 2024, month: 2, day: 4, calendar: 'solar' });
    expect(ganji(on, 'year')).toBe('갑진');
    expect(ganji(on, 'month')).toBe('병인');
  });

  it('경칩 당일부터 묘월로 바뀐다 (2024 경칩 3월 5일)', () => {
    expect(ganji(calculateSaju({ year: 2024, month: 3, day: 4, calendar: 'solar' }), 'month')).toBe('병인');
    expect(ganji(calculateSaju({ year: 2024, month: 3, day: 5, calendar: 'solar' }), 'month')).toBe('정묘');
  });

  it('소한 당일부터 축월로 바뀐다 (2025 소한 1월 5일)', () => {
    const before = calculateSaju({ year: 2025, month: 1, day: 4, calendar: 'solar' });
    expect(ganji(before, 'year')).toBe('갑진');
    expect(ganji(before, 'month')).toBe('병자');

    const on = calculateSaju({ year: 2025, month: 1, day: 5, calendar: 'solar' });
    expect(ganji(on, 'year')).toBe('갑진');
    expect(ganji(on, 'month')).toBe('정축');
  });

  it('2025 입춘은 2월 3일이라 그 당일부터 을사년으로 바뀐다', () => {
    const before = calculateSaju({ year: 2025, month: 2, day: 2, calendar: 'solar' });
    expect(ganji(before, 'year')).toBe('갑진');
    expect(ganji(before, 'month')).toBe('정축');

    const on = calculateSaju({ year: 2025, month: 2, day: 3, calendar: 'solar' });
    expect(ganji(on, 'year')).toBe('을사');
    expect(ganji(on, 'month')).toBe('무인');
  });

  it('대설 당일부터 자월로 바뀐다 (2024 대설 12월 7일)', () => {
    const before = calculateSaju({ year: 2024, month: 12, day: 6, calendar: 'solar' });
    expect(ganji(before, 'year')).toBe('갑진');
    expect(ganji(before, 'month')).toBe('을해');

    const on = calculateSaju({ year: 2024, month: 12, day: 7, calendar: 'solar' });
    expect(ganji(on, 'year')).toBe('갑진');
    expect(ganji(on, 'month')).toBe('병자');
  });

  it('지원 범위 양 끝의 양력·음력 입력도 계산된다 (1900-01-01, 음력 2100-12)', () => {
    const firstDay = calculateSaju({ year: 1900, month: 1, day: 1, calendar: 'solar' });
    expect(firstDay.solarDate).toEqual({ year: 1900, month: 1, day: 1 });
    expect(ganji(firstDay, 'year')).toBe('기해'); // 입춘 전이라 1899년
    expect(ganji(firstDay, 'month')).toBe('병자'); // 소한 전 자월
    expect(ganji(firstDay, 'day')).toBe('갑술'); // 1900-01-01 = 갑술일 (앵커)

    // 음력 2100년 12월은 양력 2101년 1월로 이어져도 계산돼야 한다.
    const lateLunar = calculateSaju({ year: 2100, month: 12, day: 15, calendar: 'lunar' });
    expect(lateLunar.solarDate.year).toBe(2101);
    expect(lateLunar.hourKnown).toBe(false);
  });

  it('1월 1일은 아직 전년도 사주 연도·자월이다 (2026-01-01)', () => {
    const chart = calculateSaju({ year: 2026, month: 1, day: 1, calendar: 'solar' });
    expect(ganji(chart, 'year')).toBe('을사');
    expect(ganji(chart, 'month')).toBe('무자');
  });
});

describe('시주 — 2시간 단위 12시지·오서둔·조자시', () => {
  it('일간에 따른 시주를 오서둔으로 계산한다 (2024-02-10 갑진일)', () => {
    const expected: Array<[number, number, string]> = [
      [0, 30, '갑자'],
      [1, 0, '을축'],
      [4, 0, '병인'],
      [14, 30, '신미'],
      [22, 30, '을해'],
      [23, 30, '갑자'],
    ];
    for (const [hour, minute, hourGanji] of expected) {
      const chart = calculateSaju({ year: 2024, month: 2, day: 10, calendar: 'solar', hour, minute });
      expect(`${chart.pillars.hour!.stem}${chart.pillars.hour!.branch}`).toBe(hourGanji);
    }
  });

  it('2025-01-29 무술일의 자시는 임자, 미시는 기미다', () => {
    const ja = calculateSaju({ year: 2025, month: 1, day: 29, calendar: 'solar', hour: 0, minute: 30 });
    expect(`${ja.pillars.hour!.stem}${ja.pillars.hour!.branch}`).toBe('임자');
    const mi = calculateSaju({ year: 2025, month: 1, day: 29, calendar: 'solar', hour: 14, minute: 30 });
    expect(`${mi.pillars.hour!.stem}${mi.pillars.hour!.branch}`).toBe('기미');
  });

  it('조자시 규칙: 23:00~23:59는 그날 일주를 유지하고 자시 시주를 쓴다', () => {
    const dayOnly = calculateSaju({ year: 2024, month: 5, day: 15, calendar: 'solar' });
    const at23 = calculateSaju({ year: 2024, month: 5, day: 15, calendar: 'solar', hour: 23, minute: 30 });
    expect(ganji(dayOnly, 'day')).toBe('기묘');
    expect(ganji(at23, 'day')).toBe('기묘'); // 23시대는 그날 일주 유지
    expect(`${at23.pillars.hour!.stem}${at23.pillars.hour!.branch}`).toBe('갑자');

    const at00 = calculateSaju({ year: 2024, month: 5, day: 15, calendar: 'solar', hour: 0, minute: 30 });
    expect(ganji(at00, 'day')).toBe('기묘');
    expect(`${at00.pillars.hour!.stem}${at00.pillars.hour!.branch}`).toBe('갑자');
    expect(at00.pillars.hour).toEqual(at23.pillars.hour);

    const at01 = calculateSaju({ year: 2024, month: 5, day: 15, calendar: 'solar', hour: 1, minute: 0 });
    expect(`${at01.pillars.hour!.stem}${at01.pillars.hour!.branch}`).toBe('을축');

    const nextDay = calculateSaju({ year: 2024, month: 5, day: 16, calendar: 'solar' });
    expect(ganji(nextDay, 'day')).toBe('경진');
  });

  it('분은 시지 판정에만 쓰이고 00:59는 자시, 01:00은 축시다', () => {
    const c0059 = calculateSaju({ year: 2024, month: 2, day: 10, calendar: 'solar', hour: 0, minute: 59 });
    const c0100 = calculateSaju({ year: 2024, month: 2, day: 10, calendar: 'solar', hour: 1, minute: 0 });
    expect(c0059.pillars.hour!.branch).toBe('자');
    expect(c0100.pillars.hour!.branch).toBe('축');
  });

  it('시를 입력하지 않으면 hour는 null, hourKnown은 false이고 6글자다', () => {
    for (const input of [
      { year: 2024, month: 2, day: 10, calendar: 'solar' as const },
      { year: 2024, month: 2, day: 10, calendar: 'solar' as const, hour: null },
      { year: 2024, month: 2, day: 10, calendar: 'solar' as const, hour: null, minute: null },
    ]) {
      const chart = calculateSaju(input);
      expect(chart.hourKnown).toBe(false);
      expect(chart.pillars.hour).toBeNull();
      expect(sumElements(chart.elements)).toBe(6);
      expect(chart.elements).toEqual({ wood: 3, fire: 1, earth: 2, metal: 0, water: 0 });
    }
  });
});

describe('오행 분포·퍼센트·strongest/lacking/dayMaster', () => {
  it('천간+지지 본기 각 1점으로 세고 4주(8글자) 분포를 만든다', () => {
    const chart = calculateSaju({ year: 2024, month: 2, day: 10, calendar: 'solar', hour: 14, minute: 30 });
    expect(chart.hourKnown).toBe(true);
    expect(sumElements(chart.elements)).toBe(8);
    // 갑진(목·토) 병인(화·목) 갑진(목·토) 신미(금·토)
    expect(chart.elements).toEqual({ wood: 3, fire: 1, earth: 3, metal: 1, water: 0 });
    expect(chart.percents).toEqual({ wood: 37.5, fire: 12.5, earth: 37.5, metal: 12.5, water: 0 });
  });

  it('퍼센트 합은 시 입력 시 8글자·미입력 시 6글자 모두 100이다', () => {
    const samples: SajuInput[] = [
      { year: 2024, month: 2, day: 10, calendar: 'solar' },
      { year: 2024, month: 2, day: 10, calendar: 'solar', hour: 14 },
      { year: 2025, month: 1, day: 29, calendar: 'solar' },
      { year: 2025, month: 1, day: 29, calendar: 'solar', hour: 14 },
      { year: 2026, month: 9, day: 25, calendar: 'solar', hour: 14 },
      { year: 1990, month: 1, day: 27, calendar: 'solar', hour: 4 },
    ];
    for (const sample of samples) {
      const chart = calculateSaju(sample);
      const total = sumElements(chart.percents);
      expect(total).toBeCloseTo(100, 5);
      for (const element of ELEMENTS) {
        expect(Number.isInteger(Math.round(chart.percents[element] * 10))).toBe(true);
        expect(chart.percents[element] >= 0).toBe(true);
      }
    }
  });

  it('6글자 퍼센트 반올림 보정으로 합 100을 맞춘다 (2025-01-29 시 모름)', () => {
    const chart = calculateSaju({ year: 2025, month: 1, day: 29, calendar: 'solar' });
    expect(chart.elements).toEqual({ wood: 1, fire: 1, earth: 4, metal: 0, water: 0 });
    expect(chart.percents.earth).toBe(66.6);
    expect(chart.percents.wood).toBe(16.7);
    expect(chart.percents.fire).toBe(16.7);
    expect(chart.percents.metal).toBe(0);
    expect(chart.percents.water).toBe(0);
    expect(sumElements(chart.percents)).toBeCloseTo(100, 5);
  });

  it('strongest 동률은 고정 우선순위 wood→fire→earth→metal→water를 따른다', () => {
    expect(SAJU_ELEMENT_ORDER).toEqual(['wood', 'fire', 'earth', 'metal', 'water']);
    // 2024-02-10 14:30: 목 3·토 3 동률 → 목이 우선.
    const woodEarthTie = calculateSaju({ year: 2024, month: 2, day: 10, calendar: 'solar', hour: 14, minute: 30 });
    expect(woodEarthTie.elements.wood).toBe(woodEarthTie.elements.earth);
    expect(woodEarthTie.strongest).toBe('wood');
  });

  it('lacking은 0인 오행 중 우선순위 첫 번째, 없으면 null이다', () => {
    // 2025-01-29 시 모름: 금 0·수 0 → 금이 우선.
    const lackingTie = calculateSaju({ year: 2025, month: 1, day: 29, calendar: 'solar' });
    expect(lackingTie.lacking).toBe('metal');

    // 2024-02-10 14:30: 수 0 → 수.
    const lackingWater = calculateSaju({ year: 2024, month: 2, day: 10, calendar: 'solar', hour: 14, minute: 30 });
    expect(lackingWater.lacking).toBe('water');

    // 2026-09-25 14:30: 다섯 오행 모두 존재 → null.
    const allPresent = calculateSaju({ year: 2026, month: 9, day: 25, calendar: 'solar', hour: 14, minute: 30 });
    expect(allPresent.elements).toEqual({ wood: 1, fire: 4, earth: 1, metal: 1, water: 1 });
    expect(allPresent.lacking).toBeNull();
    expect(allPresent.strongest).toBe('fire');
  });

  it('dayMaster는 일간(일주 천간)의 오행이다', () => {
    const gabjin = calculateSaju({ year: 2024, month: 2, day: 10, calendar: 'solar' });
    expect(gabjin.dayMaster).toBe('wood');
    const imjin = calculateSaju({ year: 1990, month: 1, day: 27, calendar: 'solar' });
    expect(imjin.dayMaster).toBe('water'); // 임진일 — 임=수
  });
});

describe('calculateSaju — 잘못된 입력 RangeError', () => {
  it('날짜·범위·달력이 잘못되면 RangeError', () => {
    const invalid: unknown[] = [
      { year: 1899, month: 12, day: 31, calendar: 'solar' },
      { year: 2101, month: 1, day: 1, calendar: 'solar' },
      { year: 2024, month: 2, day: 30, calendar: 'solar' },
      { year: 2023, month: 2, day: 29, calendar: 'solar' },
      { year: 2024, month: 13, day: 1, calendar: 'solar' },
      { year: 2024, month: 1, day: 0, calendar: 'solar' },
      { year: 2024, month: 1, day: 1, calendar: 'lunar', lunarLeap: true }, // 2024년 윤달 없음
      { year: 2023, month: 3, day: 1, calendar: 'lunar', lunarLeap: true },
      { year: 2024, month: 1, day: 30, calendar: 'lunar' },
      { year: 2024, month: 1, day: 1, calendar: 'julian' },
      { year: 2024.5, month: 1, day: 1, calendar: 'solar' },
      { year: 2024, month: 1, day: 1, calendar: 'solar', hour: 24 },
      { year: 2024, month: 1, day: 1, calendar: 'solar', hour: -1 },
      { year: 2024, month: 1, day: 1, calendar: 'solar', hour: 12.5 },
      { year: 2024, month: 1, day: 1, calendar: 'solar', hour: 12, minute: 60 },
      { year: 2024, month: 1, day: 1, calendar: 'solar', hour: 12, minute: -1 },
      { year: 2024, month: 1, day: 1, calendar: 'solar', hour: 12, minute: 1.5 },
      { year: 2024, month: 1, day: 1, calendar: 'lunar', lunarLeap: 'yes' },
    ];
    for (const input of invalid) {
      expect(() => calculateSaju(input as SajuInput)).toThrow(RangeError);
    }
    expect(() => calculateSaju(null as unknown as SajuInput)).toThrow(RangeError);
  });
});
