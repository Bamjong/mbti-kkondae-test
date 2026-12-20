/**
 * 사주 × MBTI 꼰대 팔자 풀이 문구·메타 데이터 (SPEC §16.8 (2)(3), 이슈 #9).
 * 순수 데이터만 담는다 — 런타임 의존성 0, 외부 API·AI 호출 없음.
 * 톤: 유쾌·자조. 비하·혐오·차별·공포 조장·과학적/운세 단정 금지, 제안형.
 */

import type { MbtiType } from './mbti';
import type { BandId } from './bands';

export type SajuElement = 'wood' | 'fire' | 'earth' | 'metal' | 'water';
export type SajuCalendar = 'solar' | 'lunar';
export type SajuRelation = 'same' | 'produces' | 'producedBy' | 'overcomes' | 'overcomeBy';

export interface SajuElementMeta {
  id: SajuElement;
  /** 한자식 한 글자 이름: 목·화·토·금·수 */
  label: string;
  /** label과 같은 이름 값 (name 별칭) */
  name: string;
  hanja: string;
  /** 읽기 이름: 나무·불·흙·쇠·물 */
  reading: string;
  emoji: string;
  /** 오행 차트 색 (접근성을 위해 색과 함께 라벨을 병기한다) */
  color: string;
  keyword: string;
}

export const SAJU_ELEMENT_META: Record<SajuElement, SajuElementMeta> = {
  wood: { id: 'wood', label: '목', name: '목', hanja: '木', reading: '나무', emoji: '🌳', color: '#2f9e44', keyword: '성장·뻗음' },
  fire: { id: 'fire', label: '화', name: '화', hanja: '火', reading: '불', emoji: '🔥', color: '#e5484d', keyword: '열정·표현' },
  earth: { id: 'earth', label: '토', name: '토', hanja: '土', reading: '흙', emoji: '⛰️', color: '#b7813c', keyword: '안정·중재' },
  metal: { id: 'metal', label: '금', name: '금', hanja: '金', reading: '쇠', emoji: '🗡️', color: '#8b95a1', keyword: '원칙·결단' },
  water: { id: 'water', label: '수', name: '수', hanja: '水', reading: '물', emoji: '🌊', color: '#3b82f6', keyword: '유연·지혜' },
};

/** 시너지 타이틀 앞자리 — 가장 강한 오행별 수식구 (5개 서로 다름). */
export const ELEMENT_PHRASE: Record<SajuElement, string> = {
  wood: '나무처럼 쭉 뻗는',
  fire: '불 기운 폭주하는',
  earth: '대지처럼 묵직하게 버티는',
  metal: '칼같이 자르는',
  water: '물처럼 스며드는',
};

/** 시너지 타이틀 가운데 — MBTI 16유형 각각 고유 수식구. */
export const MBTI_KKONDAE_ADJ: Record<MbtiType, string> = {
  ISTJ: '원칙과 기록으로 조지는',
  ISFJ: '뒤에서 조용히 챙기다 한 방 남기는',
  INFJ: '한 줄로 속마음 꿰뚫는',
  INTJ: '목표까지 설계도 그려 놓는',
  ISTP: '말보다 손으로 고쳐 버리는',
  ISFP: '자기 취향엔 타협 없는',
  INFP: '조용히 신념 밀어붙이는',
  INTP: '왜?를 끝까지 파고드는',
  ESTP: '일단 부딪혀 길을 여는',
  ESFP: '분위기 한 번에 띄우는',
  ENFP: '텐션으로 분위기 싹쓸이하는',
  ENTP: '반대 의견도 즐거워하는',
  ESTJ: '직진형 팀장',
  ESFJ: '인맥으로 판을 깔아 주는',
  ENFJ: '함께 크자고 이끄는',
  ENTJ: '밀어붙이면 끝까지 가는',
};

/** 시너지 타이틀 뒷자리 — 꼰대력 구간별 역할 (4개 서로 다름). */
export const BAND_SAJU_ROLE: Record<BandId, string> = {
  escape: 'MZ 수호자',
  mild: '은근슬쩍 잔소리하는',
  fact: '팩폭 선배',
  fossil: '훈화 레전드',
};

/** 가장 강한 오행 설명 (1~2문장). */
export const ELEMENT_DESC: Record<SajuElement, string> = {
  wood: '목 기운이 가장 강한 사주예요. 새싹이 쭉 올라오듯 시작한 일은 끝까지 키워 내는 추진력이 있어요. 가끔은 옆 가지도 챙기면 더 넓게 뻗어요.',
  fire: '화 기운이 가장 강한 사주예요. 생각이 떠오르면 바로 표현하고 분위기를 데우는 열정이 있어요. 한 박자 쉬어 가면 그 불빛이 오래가요.',
  earth: '토 기운이 가장 강한 사주예요. 중심을 잡고 사람들 사이를 묵묵히 잇는 안정감이 있어요. 가끔은 내 몫도 챙기면 주변이 더 편해져요.',
  metal: '금 기운이 가장 강한 사주예요. 기준이 분명하고 옳고 그름을 또렷하게 가르는 결단력이 있어요. 칼날에 살짝 포장지를 더하면 훨씬 낫게 들어요.',
  water: '수 기운이 가장 강한 사주예요. 상황을 유연하게 읽고 빈틈을 스며들듯 파고드는 감각이 있어요. 가끔은 흐름을 정해 두면 더 멀리 가요.',
};

/** 부족한 오행별 한 문장 보충 조언. */
export const LACKING_NOTE: Record<SajuElement, string> = {
  wood: '부족한 목 기운은 새 계획을 세우거나 초록빛 야외에서 채워 보세요.',
  fire: '부족한 화 기운은 좋아하는 일에 열정을 한 스푼 더하거나 따뜻한 햇볕으로 채워 보세요.',
  earth: '부족한 토 기운은 규칙적인 루틴과 든든한 한 끼로 채워 보세요.',
  metal: '부족한 금 기운은 할 일을 깔끔하게 정리하고 기준을 한 줄 적어 보며 채워 보세요.',
  water: '부족한 수 기운은 물을 자주 마시고 혼자 생각을 정리하는 시간으로 채워 보세요.',
};

/** 꼰대력 구간별 한 문장 설명. */
export const BAND_SAJU_DESC: Record<BandId, string> = {
  escape: "꼰대력은 아직 새싹 단계, 옆 사람 얘기를 '요즘은 이렇구나' 하고 들어주는 유연함이 무기예요.",
  mild: "은근꼰대 기질은 한마디 잔소리로 스며들 때가 많으니, 조언을 한 겹 부드럽게 포장하면 완성형이 돼요.",
  fact: "팩폭선배 기질은 쓴소리도 조언이 되는 순간에 빛나요. 결론 앞에 공감 한 스푼을 얹으면 설득력이 배가 돼요.",
  fossil: "화석급 대왕꼰대 기운은 훈화 한 편으로 회의실을 정리하는 전설급 존재감이에요. 가끔은 '요즘은 이렇더라'로 시작해 봐요.",
};

export interface SajuCautionText {
  /** 올해 relation 기준 주의 포인트 한 줄 */
  headline: string;
  /** 이달 relation 기준 팁 한 줄 */
  tip: string;
}

/**
 * 오행 관계 5종 문구. relation의 A는 올해(또는 이달) 오행, B는 내 가장 강한 오행.
 * - same: 같은 기운 증폭 — 꼰대력 과열 주의
 * - produces: A생B — 올해가 내 강한 기운을 키움, 폭주 주의
 * - producedBy: B생A — 내 기운이 새는 달/해, 말조심·체력
 * - overcomes: B극A — 내가 올해 기운을 누름, 직설 주의
 * - overcomeBy: A극B — 올해가 나를 압박, 압박 꼰대력 주의
 */
export const SAJU_CAUTION_TEXT: Record<SajuRelation, SajuCautionText> = {
  same: {
    headline: '올해 기운이 내 주력 오행과 같은 기운이라 꼰대력이 증폭되기 쉬운 해예요. 말이 세지기 전에 한 템포만 참아 보세요.',
    tip: '이달도 같은 기운이 겹치니 작은 지적이 훈화로 커질 수 있어요. 오늘은 한 번 더 물어보는 화법으로 가요.',
  },
  produces: {
    headline: '올해 기운이 내 강한 오행을 살려 주는 해예요. 기세가 좋은 만큼 폭주하지 않게 속도를 조절해 보세요.',
    tip: '이달 기운이 내 강한 오행을 북돋아요. 열정이 말보다 앞서지 않게 숨 한 번 고르기 좋아요.',
  },
  producedBy: {
    headline: '내 기운이 올해로 흘러 나가는 해라 들뜬 마음에 말이 앞서기 쉬워요. 말조심과 체력 관리가 포인트예요.',
    tip: '이달에는 내 기운이 새기 쉬우니 중요한 말은 한 박자 천천히 꺼내 보세요.',
  },
  overcomes: {
    headline: '내 오행이 올해 기운을 누르는 해예요. 내가 맞다는 확신이 세질 수 있으니 직설은 한 겹만 덜어 보세요.',
    tip: '이달에도 내 기운이 올해 기운을 눌러요. 틀린 사람보다 다른 사람으로 보는 눈이 필요해요.',
  },
  overcomeBy: {
    headline: '올해 기운이 내 주력 오행을 압박하는 해예요. 압박을 받으면 꼰대력이 툭 튀어나올 수 있으니 의식해 보세요.',
    tip: '이달에도 압박이 이어질 수 있어요. 답답할수록 고함보다 질문 한 줄이 효과적이에요.',
  },
};

/** 올해 relation 문구 뒤에 붙는 꼰대력 구간별 보정 한 줄. */
export const SAJU_CAUTION_BAND_LINE: Record<BandId, string> = {
  escape: '꼰대력이 피어나는 중이니 무심코 던지는 한마디만 살짝 살펴요.',
  mild: '은근히 배어 나오는 잔소리는 한 번만 줄여 보세요.',
  fact: '팩폭이 조언으로 들리도록 공감 한 스푼을 먼저 얹어요.',
  fossil: '훈화가 길어지지 않게 오늘은 세 줄 안으로 줄여 봐요.',
};

export interface SajuLuckyByElement {
  luckyItem: string;
  luckyColor: string;
  luckyPlace: string;
}

/** 개운 처방 — 기준 오행(lacking ?? strongest)별 5세트. 제안형. */
export const SAJU_LUCKY_BY_ELEMENT: Record<SajuElement, SajuLuckyByElement> = {
  wood: { luckyItem: '초록 화분', luckyColor: '연두·초록', luckyPlace: '공원 산책' },
  fire: { luckyItem: '캔들 한 자루', luckyColor: '빨강·주황', luckyPlace: '햇살 드는 창가' },
  earth: { luckyItem: '도자기 컵', luckyColor: '노랑·갈색', luckyPlace: '조용한 카페 구석' },
  metal: { luckyItem: '금속 펜', luckyColor: '흰색·회색', luckyPlace: '깔끔히 정리한 책상' },
  water: { luckyItem: '유리 물병', luckyColor: '파랑·남색', luckyPlace: '물가 산책로' },
};

/** 꼰대력 구간별 대화 팁 (4개). */
export const SAJU_TALK_TIP_BY_BAND: Record<BandId, string> = {
  escape: "'요즘은 이렇더라'로 시작해 서로의 말을 한 번 더 들어 보세요.",
  mild: "'내가 옛날엔 말야'를 '요즘은 이렇더라'로 바꿔 말해 보세요.",
  fact: "팩폭 대신 '이렇게 하면 어때요?' 질문형으로 한 번만 바꿔 보세요.",
  fossil: "오늘만큼은 '요즘은 이렇더라'로 시작해 보세요.",
};

/** 오행 상생: 목→화→토→금→수→목 */
export const SAJU_PRODUCES: Record<SajuElement, SajuElement> = {
  wood: 'fire',
  fire: 'earth',
  earth: 'metal',
  metal: 'water',
  water: 'wood',
};

/** 오행 상극: 목→토→수→화→금→목 */
export const SAJU_OVERCOMES: Record<SajuElement, SajuElement> = {
  wood: 'earth',
  earth: 'water',
  water: 'fire',
  fire: 'metal',
  metal: 'wood',
};
