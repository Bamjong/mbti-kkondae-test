/** 사주 화면 표시용 — 천간·지지 한자 병기 및 시각 라벨 (엔진 데이터는 수정하지 않는다). */

export const STEM_HANJA: Record<string, string> = {
  갑: '甲',
  을: '乙',
  병: '丙',
  정: '丁',
  무: '戊',
  기: '己',
  경: '庚',
  신: '辛',
  임: '壬',
  계: '癸',
};

export const BRANCH_HANJA: Record<string, string> = {
  자: '子',
  축: '丑',
  인: '寅',
  묘: '卯',
  진: '辰',
  사: '巳',
  오: '午',
  미: '未',
  신: '申',
  유: '酉',
  술: '戌',
  해: '亥',
};

/** '병' + '오' → '병오(丙午)' 표시용 문자열. */
export function ganjiLabel(stem: string, branch: string): string {
  return `${stem}${branch}(${STEM_HANJA[stem] ?? stem}${BRANCH_HANJA[branch] ?? branch})`;
}

/** 태어난 시 셀렉트 라벨: 0 → '0시(자시)' … 23 → '23시(자시)'. */
const HOUR_BRANCHES = ['자', '축', '인', '묘', '진', '사', '오', '미', '신', '유', '술', '해'];

export function hourLabel(hour: number): string {
  const branchIndex = Math.floor(((hour + 1) % 24) / 2);
  return `${hour}시 (${HOUR_BRANCHES[branchIndex]}시)`;
}

export const HOUR_OPTIONS: number[] = Array.from({ length: 24 }, (_, i) => i);
