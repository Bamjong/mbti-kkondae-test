/**
 * 꼰대력 구간 4개 (SPEC 3.2 / 4.3). 경계 포함.
 * 0~25 MZ탈출형 / 26~55 은근꼰대 / 56~80 팩폭선배 / 81~100 화석급 대왕꼰대
 */

export type BandId = 'escape' | 'mild' | 'fact' | 'fossil';

export interface Band {
  id: BandId;
  min: number;
  max: number;
  /** MZ탈출형 / 은근꼰대 / 팩폭선배 / 화석급 대왕꼰대 */
  label: string;
  emoji: string;
  /** 구간 한 줄 설명 */
  tagline: string;
}

export const BAND_IDS: readonly BandId[] = ['escape', 'mild', 'fact', 'fossil'] as const;

/** 점수 오름차순 정렬. getBand가 이 표를 그대로 따른다. */
export const BANDS: readonly Band[] = [
  {
    id: 'escape',
    min: 0,
    max: 25,
    label: 'MZ탈출형',
    emoji: '🌱',
    tagline: '"요즘 애들"이라는 말이 입에 붙기 전 세대',
  },
  {
    id: 'mild',
    min: 26,
    max: 55,
    label: '은근꼰대',
    emoji: '🍵',
    tagline: '무심코 던지는 한 마디에 잔소리가 배어 있다',
  },
  {
    id: 'fact',
    min: 56,
    max: 80,
    label: '팩폭선배',
    emoji: '📢',
    tagline: '쓴소리가 조언이 되는 타입',
  },
  {
    id: 'fossil',
    min: 81,
    max: 100,
    label: '화석급 대왕꼰대',
    emoji: '🗿',
    tagline: '조직의 살아있는 전설, 전설의 훈화',
  },
] as const;

export const BAND_MAP: Record<BandId, Band> = {
  escape: BANDS[0],
  mild: BANDS[1],
  fact: BANDS[2],
  fossil: BANDS[3],
};

export function getBandMeta(id: BandId): Band {
  return BAND_MAP[id];
}
