/**
 * MBTI 16유형 메타데이터 (SPEC 4.1).
 * 순수 데이터만 담는다 — 런타임 의존성 0.
 */

export type MbtiType =
  | 'ISTJ' | 'ISFJ' | 'INFJ' | 'INTJ'
  | 'ISTP' | 'ISFP' | 'INFP' | 'INTP'
  | 'ESTP' | 'ESFP' | 'ENFP' | 'ENTP'
  | 'ESTJ' | 'ESFJ' | 'ENFJ' | 'ENTJ';

export interface MbtiMeta {
  type: MbtiType;
  /** 예: "청렴결백한 논리주의자" */
  nickname: string;
  emoji: string;
  /** MBTI 선택 화면 한 줄 설명 */
  summary: string;
}

/** 16유형 (선택 화면 그리드 순서: 분석가 → 외교관 → 관리자 → 탐험가 계열). */
export const MBTI_TYPES: readonly MbtiType[] = [
  'ISTJ', 'ISFJ', 'INFJ', 'INTJ',
  'ISTP', 'ISFP', 'INFP', 'INTP',
  'ESTP', 'ESFP', 'ENFP', 'ENTP',
  'ESTJ', 'ESFJ', 'ENFJ', 'ENTJ',
] as const;

export const MBTI_META: Record<MbtiType, MbtiMeta> = {
  ISTJ: {
    type: 'ISTJ',
    nickname: '청렴결백한 논리주의자',
    emoji: '🧾',
    summary: '규칙과 기록으로 일을 정리하는 현실파',
  },
  ISFJ: {
    type: 'ISFJ',
    nickname: '용감한 수호자',
    emoji: '🛡️',
    summary: '팀의 디테일과 사람을 조용히 챙기는 수호자',
  },
  INFJ: {
    type: 'INFJ',
    nickname: '선의의 옹호자',
    emoji: '🔮',
    summary: '사람 마음과 일의 의미를 함께 읽는 통찰가',
  },
  INTJ: {
    type: 'INTJ',
    nickname: '용의주도한 전략가',
    emoji: '♟️',
    summary: '목표에서 거꾸로 계산하는 냉철한 설계자',
  },
  ISTP: {
    type: 'ISTP',
    nickname: '만능 재주꾼',
    emoji: '🔧',
    summary: '말보다 손으로 문제를 고치는 해결사',
  },
  ISFP: {
    type: 'ISFP',
    nickname: '호기심 많은 예술가',
    emoji: '🎨',
    summary: '자기 취향과 감각을 조용히 지키는 예술가',
  },
  INFP: {
    type: 'INFP',
    nickname: '열정적인 중재자',
    emoji: '🌙',
    summary: '겉은 조용하지만 속엔 신념이 가득한 이상가',
  },
  INTP: {
    type: 'INTP',
    nickname: '논리적인 사색가',
    emoji: '💡',
    summary: "모든 것에 '왜?'를 묻는 아이디어 탐험가",
  },
  ESTP: {
    type: 'ESTP',
    nickname: '모험을 즐기는 사업가',
    emoji: '🏄',
    summary: '일단 부딪혀 보며 길을 만드는 행동파',
  },
  ESFP: {
    type: 'ESFP',
    nickname: '자유로운 영혼의 연예인',
    emoji: '🎉',
    summary: '어디서든 분위기를 살리는 무대 체질',
  },
  ENFP: {
    type: 'ENFP',
    nickname: '재기발랄한 활동가',
    emoji: '🌈',
    summary: '아이디어와 텐션이 넘치는 분위기 메이커',
  },
  ENTP: {
    type: 'ENTP',
    nickname: '뜨거운 논쟁을 즐기는 변론가',
    emoji: '⚡',
    summary: '반대편에서 생각해 보는 걸 즐기는 토론러',
  },
  ESTJ: {
    type: 'ESTJ',
    nickname: '엄격한 관리자',
    emoji: '📋',
    summary: '일의 기준과 분장을 분명히 하는 관리자',
  },
  ESFJ: {
    type: 'ESFJ',
    nickname: '사교적인 외교관',
    emoji: '🤝',
    summary: '사람과 사람 사이를 잇는 인맥의 중심',
  },
  ENFJ: {
    type: 'ENFJ',
    nickname: '정의로운 사회운동가',
    emoji: '🌱',
    summary: '함께 성장하자고 이끄는 따뜻한 리더',
  },
  ENTJ: {
    type: 'ENTJ',
    nickname: '대담한 통솔자',
    emoji: '👑',
    summary: '목표를 정하면 끝까지 밀어붙이는 추진력',
  },
};

/** 문자열이 16유형 중 하나인지 좁혀 주는 타입 가드. */
export function isMbtiType(value: string): value is MbtiType {
  return (MBTI_TYPES as readonly string[]).includes(value);
}

export function getMbtiMeta(type: MbtiType): MbtiMeta {
  return MBTI_META[type];
}
