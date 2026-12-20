/**
 * MBTI 16유형 × 꼰대력 4구간 = 64개 결과 카드 (SPEC 4.4).
 * - 키는 `${mbti}:${band}`로 유일하며, 레코드 타입이 64개 조합을 컴파일 타임에 보장한다.
 * - 같은 구간이라도 유형별 성향을 살려 부캐명·한줄평·설명을 모두 다르게 썼다.
 * - 유쾌하되 비하·혐오 표현은 피하고, 구간이 높을수록 자조·풍자 톤.
 */

import type { MbtiType } from './mbti';
import type { BandId } from './bands';

export interface ResultCard {
  mbti: MbtiType;
  band: BandId;
  /** 꼰대 부캐명 (예: "칼퇴 수호자 MZ 대리") */
  title: string;
  emoji: string;
  /** 팩폭 한줄평 */
  oneLiner: string;
  /** 2~3문장 설명 */
  description: string;
  /** 찰떡 MBTI 2개 (본인 유형 제외) */
  matchMbti: [MbtiType, MbtiType];
  /** 상극 MBTI 2개 (본인 유형 제외) */
  clashMbti: [MbtiType, MbtiType];
  /** 2~4개 */
  hashtags: string[];
  /** 공유 문구 템플릿. 치환 토큰: {score} {mbti} {band} {title} {url} */
  shareText: string;
  theme: {
    /** 결과 카드 배경 그라데이션 (hex 2개) */
    gradient: [string, string];
    /** 강조색 hex */
    accent: string;
  };
  // ── v0.2 바이럴 확장 (SPEC §12.4.1) ──
  /** 꼰대 어록 TOP 3 — 이 유형이 무의식중에 내뱉는 킹받는 대표 멘트 */
  quotes: [string, string, string];
  /** 이 꼰대 대처법 2줄 — 주변 사람이 회사·단톡방에서 쓰는 실전 멘트/행동 */
  howToDeal: [string, string];
  /** 꼰대 탈출 처방전 2줄 — "\n"으로 구분한 2문장(해요체) */
  escapeTip: string;
  /** 도감용 해설 2~3문장 (제3자 시점, description과 겹치지 않게) */
  encyclopediaSummary: string;
}

export type ResultCardKey = `${MbtiType}:${BandId}`;

const SHARE_ESCAPE =
  '내 꼰대력은 {score}% · {band}! 꼰대 부캐는 「{title}」 ({mbti}) 나왔다. 너도 해봐: {url}';
const SHARE_MILD =
  '내 꼰대력 {score}% · {band} ☕\nMBTI 꼰대 부캐는 「{title}」 ({mbti})\n너는 몇 %일까? {url}';
const SHARE_FACT =
  '꼰대력 {score}% · {band} 판정!\n내 꼰대 부캐는 「{title}」 ({mbti})\n너도 한번 해봐: {url}';
const SHARE_FOSSIL =
  '내 꼰대력은 {score}% · {band} 🗿\nMBTI 꼰대 부캐: 「{title}」 ({mbti})\n전설에 도전해 보기: {url}';

/** 유형별 강조색. */
const ACCENTS: Record<MbtiType, string> = {
  ISTJ: '#3B82F6',
  ISFJ: '#14B8A6',
  INFJ: '#8B5CF6',
  INTJ: '#6366F1',
  ISTP: '#64748B',
  ISFP: '#EC4899',
  INFP: '#A78BFA',
  INTP: '#06B6D4',
  ESTP: '#F97316',
  ESFP: '#F43F5E',
  ENFP: '#F59E0B',
  ENTP: '#10B981',
  ESTJ: '#0EA5E9',
  ESFJ: '#FB7185',
  ENFJ: '#22C55E',
  ENTJ: '#EF4444',
};

type ResultCardBase = Omit<ResultCard, 'quotes' | 'howToDeal' | 'escapeTip' | 'encyclopediaSummary'>;

const BASE_CARDS: Record<ResultCardKey, ResultCardBase> = {
  // ───────────────────────────── ISTJ ─────────────────────────────
  'ISTJ:escape': {
    mbti: 'ISTJ',
    band: 'escape',
    title: '칼퇴도 원칙대로 하는 선배',
    emoji: '⏰',
    oneLiner: '"정시 퇴근도 규칙이다. 내 규칙 1조."',
    description:
      'ISTJ의 꼼꼼함이 잔소리가 아니라 자기관리로 향하는 타입. 퇴근 시간도 업무 분장도 정확히 지켜서 후배들이 오히려 편안해한다. 다만 체크리스트를 혼자만 알면 조금 서운해한다.',
    matchMbti: ['ISFJ', 'ESTJ'],
    clashMbti: ['ENTP', 'ENFP'],
    hashtags: ['#MZ탈출형', '#ISTJ', '#정시퇴근도원칙'],
    shareText: SHARE_ESCAPE,
    theme: { gradient: ['#34D399', '#38BDF8'], accent: ACCENTS.ISTJ },
  },
  'ISTJ:mild': {
    mbti: 'ISTJ',
    band: 'mild',
    title: '체크리스트를 살짝 건네는 선배',
    emoji: '📋',
    oneLiner: '"그거 내가 실수해서 적어 둔 건데... 필요하면 봐."',
    description:
      '말은 담담해도 후배가 실수할 자리를 미리 메워 두는 ISTJ. 잔소리 대신 이미 정리된 표를 슬쩍 건네는 방식이라 은근히 고맙다. 본인은 아직 자기가 꼰대인 줄 모른다.',
    matchMbti: ['ISFJ', 'ESTJ'],
    clashMbti: ['ENTP', 'ENFP'],
    hashtags: ['#은근꼰대', '#ISTJ', '#조용한챙김'],
    shareText: SHARE_MILD,
    theme: { gradient: ['#FBBF24', '#FB923C'], accent: ACCENTS.ISTJ },
  },
  'ISTJ:fact': {
    mbti: 'ISTJ',
    band: 'fact',
    title: '근거 들고 오는 팩폭 선배',
    emoji: '📊',
    oneLiner: '"기분 말고 기록으로 얘기하자. 내가 정리해 뒀다."',
    description:
      '규칙과 절차가 곧 신뢰라고 믿는 ISTJ. 쓴소리를 하기 전에 늘 날짜와 근거를 준비해 와서 반박할 틈을 주지 않는다. 무섭지만 결국 후배들이 가장 믿고 찾는 보고 창구.',
    matchMbti: ['ISFJ', 'ESTJ'],
    clashMbti: ['ENTP', 'ENFP'],
    hashtags: ['#팩폭선배', '#ISTJ', '#근거있는잔소리'],
    shareText: SHARE_FACT,
    theme: { gradient: ['#F87171', '#FBBF24'], accent: ACCENTS.ISTJ },
  },
  'ISTJ:fossil': {
    mbti: 'ISTJ',
    band: 'fossil',
    title: '매뉴얼의 화석 수호자',
    emoji: '🗿',
    oneLiner: '"이 규정은 내가 입사했을 때부터 있었다. 바꿀 생각 없다."',
    description:
      '조직의 모든 서류가 자기 손을 거쳐야 직성이 풀리는 산증인. 새 규정이 나와도 결국 익숙한 양식으로 돌아오게 만드는 힘을 가졌다. 후배들은 농담 반 존경 반으로 그를 "걸어 다니는 규정집"이라 부른다.',
    matchMbti: ['ISFJ', 'ESTJ'],
    clashMbti: ['ENTP', 'ENFP'],
    hashtags: ['#화석급대왕꼰대', '#ISTJ', '#걸어다니는규정집'],
    shareText: SHARE_FOSSIL,
    theme: { gradient: ['#4F46E5', '#0F172A'], accent: ACCENTS.ISTJ },
  },

  // ───────────────────────────── ISFJ ─────────────────────────────
  'ISFJ:escape': {
    mbti: 'ISFJ',
    band: 'escape',
    title: '챙김은 하되 선은 지키는 선배',
    emoji: '🧣',
    oneLiner: '"밥은 먹었지? 아, 잔소리는 안 할게."',
    description:
      '누구보다 잘 챙기지만 요즘 후배들의 경계선을 배우려 애쓰는 ISFJ. 걱정이 앞서도 한 박자 참고 물어봐 주는 덕에 후배들이 먼저 다가온다. 가끔 참다 못해 겉옷 얘기 한 번쯤은 꺼낸다.',
    matchMbti: ['ESFJ', 'ISTJ'],
    clashMbti: ['ENTP', 'ESTP'],
    hashtags: ['#MZ탈출형', '#ISFJ', '#참는챙김'],
    shareText: SHARE_ESCAPE,
    theme: { gradient: ['#4ADE80', '#22D3EE'], accent: ACCENTS.ISFJ },
  },
  'ISFJ:mild': {
    mbti: 'ISFJ',
    band: 'mild',
    title: '겉옷 챙기라고 세 번 말하는 선배',
    emoji: '🧥',
    oneLiner: '"아니 내가 안 추워 보인다고 했잖아... 일단 입어."',
    description:
      '식사 챙기기, 감기 조심, 우산 챙기기까지 알림이 잦은 ISFJ. 듣다 보면 잔소리인 줄 알았는데 알고 보면 전부 걱정이라는 게 보인다. 거절해도 다음 날 또 챙겨 준다.',
    matchMbti: ['ESFJ', 'ISTJ'],
    clashMbti: ['ENTP', 'ESTP'],
    hashtags: ['#은근꼰대', '#ISFJ', '#겉옷챙겨'],
    shareText: SHARE_MILD,
    theme: { gradient: ['#FBBF24', '#FB923C'], accent: ACCENTS.ISFJ },
  },
  'ISFJ:fact': {
    mbti: 'ISFJ',
    band: 'fact',
    title: '실무보다 사람을 먼저 진단하는 팩폭 선배',
    emoji: '🩺',
    oneLiner: '"그 표정은 무슨 일 있으면 틀렸어. 집에 좀 일찍 가."',
    description:
      '후배의 컨디션을 코드 한 줄보다 먼저 읽어내는 ISFJ. 따끔한 말로 일정을 조정하라고 잘라 말하지만, 그 밑바닥에는 망가지지 말라는 마음이 깔려 있다. 위로가 필요할 땐 가장 먼저 찾게 되는 선배.',
    matchMbti: ['ESFJ', 'ISTJ'],
    clashMbti: ['ENTP', 'ESTP'],
    hashtags: ['#팩폭선배', '#ISFJ', '#사람부터읽는다'],
    shareText: SHARE_FACT,
    theme: { gradient: ['#FB7185', '#F59E0B'], accent: ACCENTS.ISFJ },
  },
  'ISFJ:fossil': {
    mbti: 'ISFJ',
    band: 'fossil',
    title: '조직의 마지막 어머니',
    emoji: '👵',
    oneLiner: '"다 내 자식 같아서 그래. 나 없으면 너희 밥은 누가 챙겨."',
    description:
      '입사 1일 차 후배의 혈액형까지 꿰고 있는 산증인. 챙김이 지나쳐 가끔 일까지 알아서 정리해 주지만, 그 손길이 없으면 팀이 하루 만에 흐트러진다. 거절할 수 없는 온정의 화석.',
    matchMbti: ['ESFJ', 'ISTJ'],
    clashMbti: ['ENTP', 'ESTP'],
    hashtags: ['#화석급대왕꼰대', '#ISFJ', '#조직의어머니'],
    shareText: SHARE_FOSSIL,
    theme: { gradient: ['#4F46E5', '#0F172A'], accent: ACCENTS.ISFJ },
  },

  // ───────────────────────────── INFJ ─────────────────────────────
  'INFJ:escape': {
    mbti: 'INFJ',
    band: 'escape',
    title: '마음부터 읽는 조용한 선배',
    emoji: '🔮',
    oneLiner: '"그건 표정이 말해 주더라. 말 안 해도 돼."',
    description:
      '후배의 말투 한 번에 컨디션을 눈치채는 INFJ. 꼰대가 되지 않으려 오히려 한 걸음 물러서서 듣는다. 가끔 너무 깊게 읽어서 상대를 놀라게 하는 게 작은 흠.',
    matchMbti: ['ENFJ', 'INFP'],
    clashMbti: ['ESTP', 'ESFP'],
    hashtags: ['#MZ탈출형', '#INFJ', '#눈치백단'],
    shareText: SHARE_ESCAPE,
    theme: { gradient: ['#34D399', '#38BDF8'], accent: ACCENTS.INFJ },
  },
  'INFJ:mild': {
    mbti: 'INFJ',
    band: 'mild',
    title: "회의 끝에 '본질'을 꺼내는 선배",
    emoji: '🕯️',
    oneLiner: '"좋아, 그런데 우리 이거 왜 하는 거더라?"',
    description:
      "실무가 끝날 무렵 살짝 진지하게 '의미'를 묻는 INFJ. 분위기가 차갑지는 않게, 은근슬쩍 방향을 되짚어 준다. 후배들은 '또 시작이다' 하면서도 그 질문이 은근히 남는다.",
    matchMbti: ['ENFJ', 'INFP'],
    clashMbti: ['ESTP', 'ESFP'],
    hashtags: ['#은근꼰대', '#INFJ', '#본질탐구'],
    shareText: SHARE_MILD,
    theme: { gradient: ['#FCD34D', '#F472B6'], accent: ACCENTS.INFJ },
  },
  'INFJ:fact': {
    mbti: 'INFJ',
    band: 'fact',
    title: '세 줄 통찰을 던지는 팩폭 선배',
    emoji: '📜',
    oneLiner: '"너 지금 그거 보여 주려는 게 아니라 인정받으려는 거지."',
    description:
      '마음속까지 읽고도 굳이 꺼내는 INFJ의 팩폭. 따끔하지만 어쩐지 정확해서 반박이 안 된다. 후배들은 상처받으면서도 일기장에 적어 둘 만한 한마디를 얻어 간다.',
    matchMbti: ['ENFJ', 'INFP'],
    clashMbti: ['ESTP', 'ESFP'],
    hashtags: ['#팩폭선배', '#INFJ', '#마음속까지읽힘'],
    shareText: SHARE_FACT,
    theme: { gradient: ['#F87171', '#FBBF24'], accent: ACCENTS.INFJ },
  },
  'INFJ:fossil': {
    mbti: 'INFJ',
    band: 'fossil',
    title: '전설의 훈화 연출가',
    emoji: '🎭',
    oneLiner: '"내가 지금 이 이야기를 꺼내는 건... 너희가 나중에 후회하지 않게."',
    description:
      '잔소리 한 번이 스무 분짜리 인생 특강으로 이어지는 산증인. 조명도 음악도 없는데 절로 분위기가 잡히는 연출력을 지녔다. 후배들 사이에서 훈화 시작이라는 말만 나와도 다들 엎드린다.',
    matchMbti: ['ENFJ', 'INFP'],
    clashMbti: ['ESTP', 'ESFP'],
    hashtags: ['#화석급대왕꼰대', '#INFJ', '#훈화20분'],
    shareText: SHARE_FOSSIL,
    theme: { gradient: ['#7C3AED', '#1E293B'], accent: ACCENTS.INFJ },
  },

  // ───────────────────────────── INTJ ─────────────────────────────
  'INTJ:escape': {
    mbti: 'INTJ',
    band: 'escape',
    title: '목표만 말하고 방법은 맡기는 선배',
    emoji: '♟️',
    oneLiner: '"방법은 네가 정해. 나는 결과만 볼게."',
    description:
      '효율과 자율을 동시에 존중하는 INTJ. 지시가 짧아서 처음에는 무관심인 줄 알았는데, 나중에 보면 이미 다 계산된 안내였다는 걸 알게 된다. 틀을 벗어나도 웬만하면 어디까지 봐 준다.',
    matchMbti: ['INFJ', 'ENTJ'],
    clashMbti: ['ESFP', 'ESFJ'],
    hashtags: ['#MZ탈출형', '#INTJ', '#방법은네가정해'],
    shareText: SHARE_ESCAPE,
    theme: { gradient: ['#4ADE80', '#22D3EE'], accent: ACCENTS.INTJ },
  },
  'INTJ:mild': {
    mbti: 'INTJ',
    band: 'mild',
    title: '효율 따지다 꾹 참는 선배',
    emoji: '🧮',
    oneLiner: '"...그 방법도 있네. 내가 말하려던 건 아니었지만."',
    description:
      '머릿속에서는 이미 세 가지 대안이 돌아가지만, 후배의 방식을 일부러 끝까지 지켜봐 주는 INTJ. 그러면서 마지막에 살짝 덧붙이는 한 마디가 은근히 정확하다. 참는 걸 참 잘 참았다는 티를 낸다.',
    matchMbti: ['INFJ', 'ENTJ'],
    clashMbti: ['ESFP', 'ESFJ'],
    hashtags: ['#은근꼰대', '#INTJ', '#참는중'],
    shareText: SHARE_MILD,
    theme: { gradient: ['#FBBF24', '#FB923C'], accent: ACCENTS.INTJ },
  },
  'INTJ:fact': {
    mbti: 'INTJ',
    band: 'fact',
    title: '비효율 보면 스위치 켜지는 팩폭 선배',
    emoji: '⚡',
    oneLiner: '"그거 세 번 반복하면 자동화할 수 있었는데, 왜 손으로 했지?"',
    description:
      '낭비된 시간을 그냥 지나치지 못하는 INTJ. 지적은 냉정하지만 해법까지 세 줄로 정리해 준다. 결과적으로 후배들의 퇴근 시간을 앞당겨 주는, 사랑받는 독설가.',
    matchMbti: ['INFJ', 'ENTJ'],
    clashMbti: ['ESFP', 'ESFJ'],
    hashtags: ['#팩폭선배', '#INTJ', '#자동화하자'],
    shareText: SHARE_FACT,
    theme: { gradient: ['#FB7185', '#F59E0B'], accent: ACCENTS.INTJ },
  },
  'INTJ:fossil': {
    mbti: 'INTJ',
    band: 'fossil',
    title: '조직 개편안을 혼자 다 짜둔 설계자',
    emoji: '🏗️',
    oneLiner: '"이 조직이 5년 뒤에 어디로 갈지는 내가 더 잘 안다."',
    description:
      '회의실에서 말없이 노트북을 치다가 결정적인 순간에 완성된 계획을 꺼내는 산증인. 그 계획이 맞아떨어져 본 적이 많아 아무도 토를 달지 못한다. 어느새 그의 머릿속이 조직의 로드맵이 되었다.',
    matchMbti: ['INFJ', 'ENTJ'],
    clashMbti: ['ESFP', 'ESFJ'],
    hashtags: ['#화석급대왕꼰대', '#INTJ', '#전략은내가짜둠'],
    shareText: SHARE_FOSSIL,
    theme: { gradient: ['#4F46E5', '#0F172A'], accent: ACCENTS.INTJ },
  },

  // ───────────────────────────── ISTP ─────────────────────────────
  'ISTP:escape': {
    mbti: 'ISTP',
    band: 'escape',
    title: '말 없이 해결하고 사라지는 선배',
    emoji: '🔧',
    oneLiner: '"어, 고쳤어. 별말은 필요 없지."',
    description:
      '군말 없이 막힌 문제를 뚝딱 해결하는 ISTP. 회식 자리보다 장비 앞이 편해 보이지만, 후배가 막히면 제일 먼저 손을 내민다. 관심 없는 것처럼 보여도 다 보고 있다.',
    matchMbti: ['ESTP', 'ISFP'],
    clashMbti: ['ENFJ', 'ESFJ'],
    hashtags: ['#MZ탈출형', '#ISTP', '#말없이해결'],
    shareText: SHARE_ESCAPE,
    theme: { gradient: ['#34D399', '#38BDF8'], accent: ACCENTS.ISTP },
  },
  'ISTP:mild': {
    mbti: 'ISTP',
    band: 'mild',
    title: "'안 되면 말해'가 양보하는 선배",
    emoji: '🛠️',
    oneLiner: '"내 방식은 이건데... 뭐 네가 편한 대로 해도 돼."',
    description:
      '손에 익은 방법을 알려 주고 싶지만 후배가 다른 길을 택해도 뭐라 안 하는 ISTP. 그러다 결과가 이상하면 조용히 옆에서 손만 슬쩍 얹어 준다. 그게 다정인지 훈수인지 후배는 아직도 모른다.',
    matchMbti: ['ESTP', 'ISFP'],
    clashMbti: ['ENFJ', 'ESFJ'],
    hashtags: ['#은근꼰대', '#ISTP', '#조용한훈수'],
    shareText: SHARE_MILD,
    theme: { gradient: ['#FCD34D', '#F472B6'], accent: ACCENTS.ISTP },
  },
  'ISTP:fact': {
    mbti: 'ISTP',
    band: 'fact',
    title: '장비 탓 전에 실력 탓하는 팩폭 선배',
    emoji: '🔩',
    oneLiner: '"도구 문제가 아니야. 손이 아직 안 익어서 그래."',
    description:
      '결과가 안 나오면 환경 탓부터 하는 후배에게 정곡을 찌르는 ISTP. 말은 툭툭 던지지만 곧바로 시범을 보여 주기 때문에 미워할 수가 없다. 팩폭 뒤에 늘 한 번 더 해 봐가 붙는다.',
    matchMbti: ['ESTP', 'ISFP'],
    clashMbti: ['ENFJ', 'ESFJ'],
    hashtags: ['#팩폭선배', '#ISTP', '#손부터익혀'],
    shareText: SHARE_FACT,
    theme: { gradient: ['#F87171', '#FBBF24'], accent: ACCENTS.ISTP },
  },
  'ISTP:fossil': {
    mbti: 'ISTP',
    band: 'fossil',
    title: '조직의 살아있는 공구함',
    emoji: '🧰',
    oneLiner: '"이거 고장 나면 나 부르기 전에 일단 두드려 봐. 그게 국룰이야."',
    description:
      '사무실의 모든 고장 난 물건을 혼자 살려내는 산증인. 후배가 새 장비를 사겠다고 하면 일단 그거 내가 고쳐 줄게부터 나온다. 주변을 다 고치고 나니 본인만 고칠 수 없는 화석이 되었다.',
    matchMbti: ['ESTP', 'ISFP'],
    clashMbti: ['ENFJ', 'ESFJ'],
    hashtags: ['#화석급대왕꼰대', '#ISTP', '#그거내가고쳐줄게'],
    shareText: SHARE_FOSSIL,
    theme: { gradient: ['#7C3AED', '#1E293B'], accent: ACCENTS.ISTP },
  },

  // ───────────────────────────── ISFP ─────────────────────────────
  'ISFP:escape': {
    mbti: 'ISFP',
    band: 'escape',
    title: '퇴근 후 감성 사는 선배',
    emoji: '🎨',
    oneLiner: '"일 끝났으면 취향대로 살아야지. 나도 가서 그림 그린다."',
    description:
      '일과 삶을 나란히 놓는 ISFP. 회식 대신 좋아하는 걸 하러 가는 후배의 등 뒤를 흔쾌히 밀어 준다. 조용하지만 은근히 자기 색이 뚜렷해서 옷차림만 봐도 기분을 안다.',
    matchMbti: ['ESFP', 'INFP'],
    clashMbti: ['ESTJ', 'ENTJ'],
    hashtags: ['#MZ탈출형', '#ISFP', '#취향대로'],
    shareText: SHARE_ESCAPE,
    theme: { gradient: ['#4ADE80', '#22D3EE'], accent: ACCENTS.ISFP },
  },
  'ISFP:mild': {
    mbti: 'ISFP',
    band: 'mild',
    title: "'난 상관없어~' 하고 한 마디",
    emoji: '🌷',
    oneLiner: '"난 상관없는데~ 그건 좀 아닌 것 같아."',
    description:
      "겉으로는 다 괜찮다고 하면서 슬쩍 자기 미감을 드러내는 ISFP. 강요하지 않는 대신 '이렇게 해 보는 게 어때'라는 말로 은근히 방향을 잡아 준다. 그 말투가 이상하게 설득력 있다.",
    matchMbti: ['ESFP', 'INFP'],
    clashMbti: ['ESTJ', 'ENTJ'],
    hashtags: ['#은근꼰대', '#ISFP', '#감성적한마디'],
    shareText: SHARE_MILD,
    theme: { gradient: ['#FBBF24', '#FB923C'], accent: ACCENTS.ISFP },
  },
  'ISFP:fact': {
    mbti: 'ISFP',
    band: 'fact',
    title: '감성으로 팩폭 날리는 선배',
    emoji: '🖌️',
    oneLiner: '"그 디자인, 너는 예쁘다고 생각해? 나는 솔직히 별로야."',
    description:
      '독설을 부드러운 목소리로 건네는 ISFP. 따끔하지만 이상하게 미워할 수 없는 이유는 직접 예쁜 안을 그려 와서 보여 주기 때문. 미적 기준만큼은 후배도 인정하게 된다.',
    matchMbti: ['ESFP', 'INFP'],
    clashMbti: ['ESTJ', 'ENTJ'],
    hashtags: ['#팩폭선배', '#ISFP', '#감성팩폭'],
    shareText: SHARE_FACT,
    theme: { gradient: ['#FB7185', '#F59E0B'], accent: ACCENTS.ISFP },
  },
  'ISFP:fossil': {
    mbti: 'ISFP',
    band: 'fossil',
    title: '취향은 지나가도 이 선배는 남는다',
    emoji: '🕰️',
    oneLiner: '"그거 유행이야. 나 때는 이게 전부였지."',
    description:
      "새로운 유행이 올 때마다 '나 때는'을 조용히 꺼내는 산증인. 화내지 않고 톤 하나로 지금 유행을 순간 품격 없는 것으로 만들어 버린다. 그런데 그가 손수 만든 카드는 후배들이 다 모으고 있다.",
    matchMbti: ['ESFP', 'INFP'],
    clashMbti: ['ESTJ', 'ENTJ'],
    hashtags: ['#화석급대왕꼰대', '#ISFP', '#나때는이게전부였지'],
    shareText: SHARE_FOSSIL,
    theme: { gradient: ['#4F46E5', '#0F172A'], accent: ACCENTS.ISFP },
  },

  // ───────────────────────────── INFP ─────────────────────────────
  'INFP:escape': {
    mbti: 'INFP',
    band: 'escape',
    title: '세대차 느끼고 혼자 상처받는 선배',
    emoji: '🌙',
    oneLiner: '"아, 요즘은 그렇구나... 난 아직 괜찮은 거지?"',
    description:
      '후배의 새로운 말투를 이해하려고 검색까지 해 보는 INFP. 세대차를 느낄 때마다 조용히 혼자 삐져서 다음 날 웃으며 인사한다. 그 부지런한 노력 덕에 후배들이 마음을 연다.',
    matchMbti: ['INFJ', 'ENFP'],
    clashMbti: ['ESTJ', 'ISTJ'],
    hashtags: ['#MZ탈출형', '#INFP', '#열심히이해중'],
    shareText: SHARE_ESCAPE,
    theme: { gradient: ['#34D399', '#38BDF8'], accent: ACCENTS.INFP },
  },
  'INFP:mild': {
    mbti: 'INFP',
    band: 'mild',
    title: '단톡방 눈팅하다 이모티콘 다는 선배',
    emoji: '🌱',
    oneLiner: '"(...한참 고민 끝에) ㅋㅋㅋ !"',
    description:
      '후배들 대화에 끼고 싶어서 한참 뒤에야 웃음 이모티콘을 남기는 INFP. 그 한 줄에도 고민이 담겨 있어 받는 쪽이 은근히 미소 짓는다. 조용하지만 분위기에 상처 주지 않으려 애쓴다.',
    matchMbti: ['INFJ', 'ENFP'],
    clashMbti: ['ESTJ', 'ISTJ'],
    hashtags: ['#은근꼰대', '#INFP', '#늦은참여'],
    shareText: SHARE_MILD,
    theme: { gradient: ['#FCD34D', '#F472B6'], accent: ACCENTS.INFP },
  },
  'INFP:fact': {
    mbti: 'INFP',
    band: 'fact',
    title: '조용조용 팩폭 편지 쓰는 선배',
    emoji: '✉️',
    oneLiner: '"지금 기분은 알겠어. 그런데 너 진짜 그렇게 생각하는 거야?"',
    description:
      '말은 부드럽지만 꾹꾹 눌러 담은 한마디가 뼈를 때리는 INFP. 감정을 공감해 주면서도 가치관만큼은 물러서지 않는다. 후배들은 이 편지(?) 한 장에 며칠을 곱씹는다.',
    matchMbti: ['INFJ', 'ENFP'],
    clashMbti: ['ESTJ', 'ISTJ'],
    hashtags: ['#팩폭선배', '#INFP', '#뼈때리는공감'],
    shareText: SHARE_FACT,
    theme: { gradient: ['#F87171', '#FBBF24'], accent: ACCENTS.INFP },
  },
  'INFP:fossil': {
    mbti: 'INFP',
    band: 'fossil',
    title: '가슴속에 90년대를 품은 화석 시인',
    emoji: '📻',
    oneLiner: '"요즘 것들은 그냥... 아무튼 그렇다니까."',
    description:
      '말 끝을 흐리지만 그 여운이 신입에게까지 도착하는 산증인. 예전 노래와 옛날 감성 얘기를 하다 보면 어느새 회의가 추억 토크로 바뀐다. 젊은 감각에 뒤처지지 않으려 밤마다 유행어를 외우지만 티가 난다.',
    matchMbti: ['INFJ', 'ENFP'],
    clashMbti: ['ESTJ', 'ISTJ'],
    hashtags: ['#화석급대왕꼰대', '#INFP', '#그냥아무튼그래'],
    shareText: SHARE_FOSSIL,
    theme: { gradient: ['#7C3AED', '#1E293B'], accent: ACCENTS.INFP },
  },

  // ───────────────────────────── INTP ─────────────────────────────
  'INTP:escape': {
    mbti: 'INTP',
    band: 'escape',
    title: "일단 '왜?'부터 묻는 선배",
    emoji: '💡',
    oneLiner: '"잠깐, 그거 왜 그렇게 하기로 했지?"',
    description:
      '꼰대가 아니라 그냥 호기심 많은 선배인 INTP. 후배의 방식을 그냥 받아들이지 않고 이유를 물어보지만, 납득하면 오히려 적극적으로 돕는다. 질문이 많아서 첫 인상은 조금 무섭다.',
    matchMbti: ['ENTP', 'INTJ'],
    clashMbti: ['ESFJ', 'ESFP'],
    hashtags: ['#MZ탈출형', '#INTP', '#왜요물보'],
    shareText: SHARE_ESCAPE,
    theme: { gradient: ['#4ADE80', '#22D3EE'], accent: ACCENTS.INTP },
  },
  'INTP:mild': {
    mbti: 'INTP',
    band: 'mild',
    title: "회의에서 '그거 왜?' 세 번 묻는 선배",
    emoji: '❓',
    oneLiner: '"아니 그냥, 왜 그렇게 정한 건지 궁금해서."',
    description:
      '회의에서 결정 사항의 근본 이유를 꼬리에 꼬리를 물어 캐내는 INTP. 그러다 본인도 얘기가 길어져 가끔 분위기를 살짝 식힌다. 하지만 덕분에 후배들이 왜를 생각하는 습관을 얻는다.',
    matchMbti: ['ENTP', 'INTJ'],
    clashMbti: ['ESFJ', 'ESFP'],
    hashtags: ['#은근꼰대', '#INTP', '#궁금하면못참아'],
    shareText: SHARE_MILD,
    theme: { gradient: ['#FBBF24', '#FB923C'], accent: ACCENTS.INTP },
  },
  'INTP:fact': {
    mbti: 'INTP',
    band: 'fact',
    title: '논리로 후배를 꺾는 팩폭 선배',
    emoji: '🧠',
    oneLiner: '"그 논리는 전제부터 틀렸어. 반박해 볼래?"',
    description:
      '후배의 주장을 조목조목 뜯어 보며 논리 구멍을 찾아내는 INTP. 이긴 뒤에도 자존심을 아니꼽게 남기지 않고 대안을 던져 준다. 회의에서 가장 피하고 싶지만 가장 궁금한 상대.',
    matchMbti: ['ENTP', 'INTJ'],
    clashMbti: ['ESFJ', 'ESFP'],
    hashtags: ['#팩폭선배', '#INTP', '#전제부터틀렸어'],
    shareText: SHARE_FACT,
    theme: { gradient: ['#FB7185', '#F59E0B'], accent: ACCENTS.INTP },
  },
  'INTP:fossil': {
    mbti: 'INTP',
    band: 'fossil',
    title: '모든 규칙의 기원을 추적하는 박사',
    emoji: '🔬',
    oneLiner: '"그 규정이 왜 생겼는지 아냐? 1998년에..."',
    description:
      '규칙을 하나 없애려면 먼저 족보를 조사해야 하는 산증인. 회의가 종종 역사 탐구로 변하지만, 그 덕에 오래된 불합리한 규정이 몇 개나 정리되었다. 준비는 느린데 결론은 누구보다 빠르다.',
    matchMbti: ['ENTP', 'INTJ'],
    clashMbti: ['ESFJ', 'ESFP'],
    hashtags: ['#화석급대왕꼰대', '#INTP', '#규정족보박사'],
    shareText: SHARE_FOSSIL,
    theme: { gradient: ['#4F46E5', '#0F172A'], accent: ACCENTS.INTP },
  },

  // ───────────────────────────── ESTP ─────────────────────────────
  'ESTP:escape': {
    mbti: 'ESTP',
    band: 'escape',
    title: '1차만 하고 즐겁게 헤어지는 선배',
    emoji: '🏄',
    oneLiner: '"오늘은 여기까지! 잘 놀았으면 됐지."',
    description:
      '행동파 ESTP지만 요즘 후배들의 퇴근 후 일정을 존중하는 타입. 회식도 신나게 즐기다가 정한 시각이 되면 깔끔하게 정리한다. 다음 날 아침 텐션도 그대로라 후배들이 신기해한다.',
    matchMbti: ['ISTP', 'ESFP'],
    clashMbti: ['INFJ', 'ISFJ'],
    hashtags: ['#MZ탈출형', '#ESTP', '#깔끔한해산'],
    shareText: SHARE_ESCAPE,
    theme: { gradient: ['#34D399', '#38BDF8'], accent: ACCENTS.ESTP },
  },
  'ESTP:mild': {
    mbti: 'ESTP',
    band: 'mild',
    title: '2차 가자 말은 꾹 참는 선배',
    emoji: '🍻',
    oneLiner: '"어, 2차? ...아니 오늘은 1차로 만족하자. (한 번 더 본다)"',
    description:
      "속으로는 벌써 노래방을 그리고 있지만 꾹 참는 ESTP. 참는 표정이 너무 티 나서 후배들이 먼저 '한 잔만 더요'를 건넨다. 결국엔 분위기를 살리는 건 이 사람이다.",
    matchMbti: ['ISTP', 'ESFP'],
    clashMbti: ['INFJ', 'ISFJ'],
    hashtags: ['#은근꼰대', '#ESTP', '#참는중인텐션'],
    shareText: SHARE_MILD,
    theme: { gradient: ['#FCD34D', '#F472B6'], accent: ACCENTS.ESTP },
  },
  'ESTP:fact': {
    mbti: 'ESTP',
    band: 'fact',
    title: '행동으로 증명하라며 끌고 가는 팩폭 선배',
    emoji: '🔥',
    oneLiner: '"말로 하지 말고 직접 해 봐. 안 되면 내가 옆에서 봐 줄게."',
    description:
      '설명보다 몸으로 보여 주는 걸 믿는 ESTP. 말이 거칠 때도 있지만 직접 발 벗고 같이 뛰기 때문에 후배들이 따라간다. 지적한 뒤에 꼭 손을 내미는 게 진짜 강함이다.',
    matchMbti: ['ISTP', 'ESFP'],
    clashMbti: ['INFJ', 'ISFJ'],
    hashtags: ['#팩폭선배', '#ESTP', '#해보면알지'],
    shareText: SHARE_FACT,
    theme: { gradient: ['#F87171', '#FBBF24'], accent: ACCENTS.ESTP },
  },
  'ESTP:fossil': {
    mbti: 'ESTP',
    band: 'fossil',
    title: '야근·회식 전설의 산증인',
    emoji: '🎤',
    oneLiner: '"나 때는 회식이 끝나고도 한 잔 더 갔어. 그게 인생이지."',
    description:
      "회식 자리에서 그 시절 이야기를 풀면 무대가 그대로 바뀌는 산증인. 웃는 얼굴로 던지는 '나 때는'이 신입들의 어깨를 절로 펴게 만든다. 주변에선 이미 전설이라는 타이틀을 달아 두었다.",
    matchMbti: ['ISTP', 'ESFP'],
    clashMbti: ['INFJ', 'ISFJ'],
    hashtags: ['#화석급대왕꼰대', '#ESTP', '#회식의전설'],
    shareText: SHARE_FOSSIL,
    theme: { gradient: ['#7C3AED', '#1E293B'], accent: ACCENTS.ESTP },
  },

  // ───────────────────────────── ESFP ─────────────────────────────
  'ESFP:escape': {
    mbti: 'ESFP',
    band: 'escape',
    title: '단톡방 반응 제일 빠른 선배',
    emoji: '🎉',
    oneLiner: '"짤 보내면 3초 안에 ㅋㅋㅋㅋ 달아 줄게!"',
    description:
      '분위기를 살리는 데 진심인 ESFP. 후배가 보낸 밈에 누구보다 빠르게 반응해 주고, 퇴근 후 약속에도 제일 먼저 가방을 멘다. 세대차라기보다 세대를 잇는 사람이다.',
    matchMbti: ['ISFP', 'ENFP'],
    clashMbti: ['INTJ', 'ISTJ'],
    hashtags: ['#MZ탈출형', '#ESFP', '#3초반응'],
    shareText: SHARE_ESCAPE,
    theme: { gradient: ['#4ADE80', '#22D3EE'], accent: ACCENTS.ESFP },
  },
  'ESFP:mild': {
    mbti: 'ESFP',
    band: 'mild',
    title: '분위기 메이커지만 시간은 지키는 선배',
    emoji: '📣',
    oneLiner: '"오늘 회식, 9시에는 다들 집 가는 거야! 약속!"',
    description:
      '분위기를 띄우다가도 슬쩍 시계를 보며 해산 시간을 정하는 ESFP. 재미와 규칙을 둘 다 챙기려고 노력하는 게 눈에 보여서 후배들이 따라온다. 가끔 흥이 올라 시간 약속이 살짝 뒤로 밀린다.',
    matchMbti: ['ISFP', 'ENFP'],
    clashMbti: ['INTJ', 'ISTJ'],
    hashtags: ['#은근꼰대', '#ESFP', '#약속은지켜'],
    shareText: SHARE_MILD,
    theme: { gradient: ['#FBBF24', '#FB923C'], accent: ACCENTS.ESFP },
  },
  'ESFP:fact': {
    mbti: 'ESFP',
    band: 'fact',
    title: '흥 올라가면 끝까지 가는 선배',
    emoji: '🎶',
    oneLiner: '"여기서 끝내기 아깝잖아! 마지막 한 곡만!"',
    description:
      "한 번 올라간 텐션은 식지 않는다는 걸 보여 주는 ESFP. '한 곡만'이 세 곡이 되지만 그 과정이 즐거워서 아무도 뭐라 못 한다. 다음 날 출근도 씩씩한 게 유일한 위안.",
    matchMbti: ['ISFP', 'ENFP'],
    clashMbti: ['INTJ', 'ISTJ'],
    hashtags: ['#팩폭선배', '#ESFP', '#마지막한곡만'],
    shareText: SHARE_FACT,
    theme: { gradient: ['#FB7185', '#F59E0B'], accent: ACCENTS.ESFP },
  },
  'ESFP:fossil': {
    mbti: 'ESFP',
    band: 'fossil',
    title: '노래방 지배자, 전설의 마이크',
    emoji: '🪩',
    oneLiner: '"신곡? 나는 그 시절 노래가 아직도 최고야. 들어 봐."',
    description:
      '노래방에 가면 리모컨을 먼저 잡는 산증인. 신곡을 틀어 달라는 후배에게 옛날 명곡을 한 곡 불러 주며 시작하는 게 국룰이 되었다. 그 노래가 끝나면 다들 신기하게 따라 부르고 있다.',
    matchMbti: ['ISFP', 'ENFP'],
    clashMbti: ['INTJ', 'ISTJ'],
    hashtags: ['#화석급대왕꼰대', '#ESFP', '#노래방전설'],
    shareText: SHARE_FOSSIL,
    theme: { gradient: ['#4F46E5', '#0F172A'], accent: ACCENTS.ESFP },
  },

  // ───────────────────────────── ENFP ─────────────────────────────
  'ENFP:escape': {
    mbti: 'ENFP',
    band: 'escape',
    title: '후배 아이디어에 먼저 박수 치는 선배',
    emoji: '🌈',
    oneLiner: '"와, 그거 완전 좋다! 나도 옛날에 그런 생각 했는데!"',
    description:
      '어떤 아이디어가 와도 일단 신나하는 ENFP. 틀에 박힌 선배가 아니라 함께 놀아 주는 사람이라 후배들이 편하게 의견을 낸다. 다만 아이디어가 넘쳐서 정리는 다음 사람 몫.',
    matchMbti: ['INFP', 'ENTP'],
    clashMbti: ['ISTJ', 'ESTJ'],
    hashtags: ['#MZ탈출형', '#ENFP', '#일단박수'],
    shareText: SHARE_ESCAPE,
    theme: { gradient: ['#34D399', '#38BDF8'], accent: ACCENTS.ENFP },
  },
  'ENFP:mild': {
    mbti: 'ENFP',
    band: 'mild',
    title: '아이디어 넘쳐 새벽에 카톡 보내는 선배',
    emoji: '🌃',
    oneLiner: '"자는데 생각났는데 말이야... (새벽 1시 12분)"',
    description:
      '밤에 떠오른 아이디어를 참지 못하고 카톡을 보내는 ENFP. 내용은 의외로 쓸모 있어서 후배들이 아침에 놀란다. 미안함은 읽음 표시로 대신한다.',
    matchMbti: ['INFP', 'ENTP'],
    clashMbti: ['ISTJ', 'ESTJ'],
    hashtags: ['#은근꼰대', '#ENFP', '#새벽아이디어'],
    shareText: SHARE_MILD,
    theme: { gradient: ['#FCD34D', '#F472B6'], accent: ACCENTS.ENFP },
  },
  'ENFP:fact': {
    mbti: 'ENFP',
    band: 'fact',
    title: '꿈 얘기하다 현실로 끌어내리는 팩폭 선배',
    emoji: '🚀',
    oneLiner: '"그거 좋은 계획인데, 그럼 첫 단계는 언제 시작할 거야?"',
    description:
      '후배의 꿈을 한껏 부풀려 주다가 갑자기 일정표를 꺼내는 ENFP. 열정으로 팩폭을 하다 보니 분위기는 뜨거운데 사정없이 구체적이다. 후배는 웃으면서도 다음 날 진짜로 실행하게 된다.',
    matchMbti: ['INFP', 'ENTP'],
    clashMbti: ['ISTJ', 'ESTJ'],
    hashtags: ['#팩폭선배', '#ENFP', '#꿈보다일정'],
    shareText: SHARE_FACT,
    theme: { gradient: ['#F87171', '#FBBF24'], accent: ACCENTS.ENFP },
  },
  'ENFP:fossil': {
    mbti: 'ENFP',
    band: 'fossil',
    title: '모두를 아우르는 전설의 텐션',
    emoji: '🎪',
    oneLiner: '"내가 신입 때 이랬어. 너희도 이렇게 지치면 안 돼!"',
    description:
      '세대를 불문하고 누구와도 5분 만에 친해지는 산증인. 옛날 이야기를 예능처럼 풀어내서 신입들도 모르게 흥미롭게 듣게 된다. 그 텐션의 원천은 아직도 미지의 영역이다.',
    matchMbti: ['INFP', 'ENTP'],
    clashMbti: ['ISTJ', 'ESTJ'],
    hashtags: ['#화석급대왕꼰대', '#ENFP', '#텐션은전설'],
    shareText: SHARE_FOSSIL,
    theme: { gradient: ['#7C3AED', '#1E293B'], accent: ACCENTS.ENFP },
  },

  // ───────────────────────────── ENTP ─────────────────────────────
  'ENTP:escape': {
    mbti: 'ENTP',
    band: 'escape',
    title: "후배 말에 '왜?' 한 번만 묻는 선배",
    emoji: '⚡',
    oneLiner: '"왜 그렇게 생각했어? 오, 괜찮은데?"',
    description:
      "후배의 의견에 반대부터 하지 않으려 조심하는 ENTP. 질문이 앞서지만 꼰대의 냄새 없이 토론을 즐기는 태도가 보인다. 가끔 장난이 지나쳐 '선배, 진심이에요?'라는 말을 듣는다.",
    matchMbti: ['INTP', 'ENFP'],
    clashMbti: ['ISFJ', 'ISTJ'],
    hashtags: ['#MZ탈출형', '#ENTP', '#토론은즐겁게'],
    shareText: SHARE_ESCAPE,
    theme: { gradient: ['#4ADE80', '#22D3EE'], accent: ACCENTS.ENTP },
  },
  'ENTP:mild': {
    mbti: 'ENTP',
    band: 'mild',
    title: '반대 의견부터 던져 보는 선배',
    emoji: '🗨️',
    oneLiner: '"아니, 일부러 반대한 건 아니고... 반대해 봤어."',
    description:
      '아이디어를 듣자마자 반대편에서 생각하기 시작하는 ENTP. 그게 꼰대질이 아니라 두뇌 스위치라서 후배도 조금씩 적응한다. 가끔 진짜 반대인 척해서 회의를 뒤집어 놓는다.',
    matchMbti: ['INTP', 'ENFP'],
    clashMbti: ['ISFJ', 'ISTJ'],
    hashtags: ['#은근꼰대', '#ENTP', '#일단반대해봄'],
    shareText: SHARE_MILD,
    theme: { gradient: ['#FBBF24', '#FB923C'], accent: ACCENTS.ENTP },
  },
  'ENTP:fact': {
    mbti: 'ENTP',
    band: 'fact',
    title: '논쟁에서 이기려고 회의 소집하는 팩폭 선배',
    emoji: '🧨',
    oneLiner: '"그래서 네 논거는 그게 다야? 하나 더 있는데."',
    description:
      "회의에서 후배의 논리를 반박하며 토론을 즐기는 ENTP. 이긴 직후에는 '그래도 네 포인트 좋았어'라며 상대를 살려 주는 여유가 있다. 당하지만 않으면 꽤 유쾌한 상대.",
    matchMbti: ['INTP', 'ENFP'],
    clashMbti: ['ISFJ', 'ISTJ'],
    hashtags: ['#팩폭선배', '#ENTP', '#논거하나더'],
    shareText: SHARE_FACT,
    theme: { gradient: ['#FB7185', '#F59E0B'], accent: ACCENTS.ENTP },
  },
  'ENTP:fossil': {
    mbti: 'ENTP',
    band: 'fossil',
    title: '조직 최고의 반대 의견, 전설의 화석',
    emoji: '🦴',
    oneLiner: '"내가 왜 반대하는지 알지? 이 회의에서 내가 안 틀린 적 없어."',
    description:
      '새 제안이 나오기 무섭게 반대 의견을 준비해 두는 산증인. 그런데 그 반대 의견이 꼭 한 번은 맞아서 아무도 무시하지 못한다. 후배들은 농담으로 전설의 반대파라 부른다.',
    matchMbti: ['INTP', 'ENFP'],
    clashMbti: ['ISFJ', 'ISTJ'],
    hashtags: ['#화석급대왕꼰대', '#ENTP', '#전설의반대파'],
    shareText: SHARE_FOSSIL,
    theme: { gradient: ['#4F46E5', '#0F172A'], accent: ACCENTS.ENTP },
  },

  // ───────────────────────────── ESTJ ─────────────────────────────
  'ESTJ:escape': {
    mbti: 'ESTJ',
    band: 'escape',
    title: '업무 분장은 확실히 하는 선배',
    emoji: '📋',
    oneLiner: '"담당만 딱 정하자. 그럼 다들 퇴근할 수 있어."',
    description:
      '일의 경계를 분명히 해서 오히려 서로 편하게 만드는 ESTJ. 지시처럼 들리지만 막상 해 보면 후배 시간을 아껴 주는 구조다. 가끔 말투만 부드럽게 하려고 노력하는 티가 난다.',
    matchMbti: ['ISTJ', 'ENTJ'],
    clashMbti: ['INFP', 'ISFP'],
    hashtags: ['#MZ탈출형', '#ESTJ', '#분장확실히'],
    shareText: SHARE_ESCAPE,
    theme: { gradient: ['#34D399', '#38BDF8'], accent: ACCENTS.ESTJ },
  },
  'ESTJ:mild': {
    mbti: 'ESTJ',
    band: 'mild',
    title: '일일 보고 양식 살짝 챙기는 선배',
    emoji: '🗂️',
    oneLiner: '"보고는 세 줄이면 돼. 근데 양식은 지켜 주면 좋겠어."',
    description:
      '부탁하는 말투로 양식을 챙기는 ESTJ. 부드럽게 말하면서도 기준만큼은 슬쩍 못 박아 둔다. 후배들은 이 선배 양식은 어기면 안 된다는 걸 본능으로 학습한다.',
    matchMbti: ['ISTJ', 'ENTJ'],
    clashMbti: ['INFP', 'ISFP'],
    hashtags: ['#은근꼰대', '#ESTJ', '#양식은지켜줘'],
    shareText: SHARE_MILD,
    theme: { gradient: ['#FCD34D', '#F472B6'], accent: ACCENTS.ESTJ },
  },
  'ESTJ:fact': {
    mbti: 'ESTJ',
    band: 'fact',
    title: '회의록 안 쓰면 불러오는 팩폭 선배',
    emoji: '📝',
    oneLiner: '"회의록은 내 기억이 아니라 팀의 기억이야. 지금 쓰자."',
    description:
      '결정이 나오면 그 자리에서 회의록을 쓰도록 하는 ESTJ. 번거로워 보이지만 나중에 책임 소재를 둘러싼 다툼을 미리 막아 준다. 고맙다는 말을 잘 안 듣지만 사실 고맙다.',
    matchMbti: ['ISTJ', 'ENTJ'],
    clashMbti: ['INFP', 'ISFP'],
    hashtags: ['#팩폭선배', '#ESTJ', '#회의록은팀의기억'],
    shareText: SHARE_FACT,
    theme: { gradient: ['#F87171', '#FBBF24'], accent: ACCENTS.ESTJ },
  },
  'ESTJ:fossil': {
    mbti: 'ESTJ',
    band: 'fossil',
    title: '책상 정리부터 시작하는 규율의 화신',
    emoji: '📐',
    oneLiner: '"책상이 어지러우면 업무도 어지러워. 지금 정리해."',
    description:
      '팀 전체의 규율을 지키는 산증인. 후배의 책상 모서리까지 눈에 들어와서 슬쩍 손을 보게 만들지만, 정작 본인의 서랍은 어딘지 수상하게 정리가 안 되어 있다. 그게 그의 유일한 반전 매력.',
    matchMbti: ['ISTJ', 'ENTJ'],
    clashMbti: ['INFP', 'ISFP'],
    hashtags: ['#화석급대왕꼰대', '#ESTJ', '#책상부터정리'],
    shareText: SHARE_FOSSIL,
    theme: { gradient: ['#4F46E5', '#0F172A'], accent: ACCENTS.ESTJ },
  },

  // ───────────────────────────── ESFJ ─────────────────────────────
  'ESFJ:escape': {
    mbti: 'ESFJ',
    band: 'escape',
    title: '팀 단합보다 개인 일정 존중하는 선배',
    emoji: '🤝',
    oneLiner: '"그날 안 되는 사람 있으면 모임은 다음에 하자!"',
    description:
      '모임을 좋아하면서도 후배의 저녁 일정을 먼저 물어보는 ESFJ. 함께하는 것과 각자의 시간 둘 다 챙기려는 센스 덕에 팀 분위기가 밝다. 가끔 참석 숫자가 줄어들면 혼자 아쉬워한다.',
    matchMbti: ['ISFJ', 'ENFJ'],
    clashMbti: ['INTP', 'ISTP'],
    hashtags: ['#MZ탈출형', '#ESFJ', '#일정먼저물어봄'],
    shareText: SHARE_ESCAPE,
    theme: { gradient: ['#4ADE80', '#22D3EE'], accent: ACCENTS.ESFJ },
  },
  'ESFJ:mild': {
    mbti: 'ESFJ',
    band: 'mild',
    title: '경조사 빠짐없이 챙기는 선배',
    emoji: '💐',
    oneLiner: '"그거 축의금은 언제 줘야 돼? 내가 알려 줄게."',
    description:
      '서랍에 각종 봉투와 경조사 일정표가 있는 ESFJ. 챙김이 지나칠 때도 있지만 알려 주는 정보는 정확해서 결국 고맙다. 후배의 기념일까지 외우고 있는 게 문제다.',
    matchMbti: ['ISFJ', 'ENFJ'],
    clashMbti: ['INTP', 'ISTP'],
    hashtags: ['#은근꼰대', '#ESFJ', '#경조사박사'],
    shareText: SHARE_MILD,
    theme: { gradient: ['#FBBF24', '#FB923C'], accent: ACCENTS.ESFJ },
  },
  'ESFJ:fact': {
    mbti: 'ESFJ',
    band: 'fact',
    title: '누가 누구와 점심을 먹었는지 아는 팩폭 선배',
    emoji: '🍚',
    oneLiner: '"오늘 점심에 그 사람이랑 밥 먹었지? 무슨 얘기 했어?"',
    description:
      '팀 내 인간관계의 모든 지도를 그리는 ESFJ. 후배가 숨기고 싶은 점심 약속도 자연스럽게 캐묻지만, 그 정보로 갈등을 미리 막아 주니 미워할 수가 없다. 가끔 너무 많이 알고 있어서 무섭다.',
    matchMbti: ['ISFJ', 'ENFJ'],
    clashMbti: ['INTP', 'ISTP'],
    hashtags: ['#팩폭선배', '#ESFJ', '#인맥지도완성'],
    shareText: SHARE_FACT,
    theme: { gradient: ['#FB7185', '#F59E0B'], accent: ACCENTS.ESFJ },
  },
  'ESFJ:fossil': {
    mbti: 'ESFJ',
    band: 'fossil',
    title: '경조사·모임·회식 총괄, 인맥의 화석',
    emoji: '🗓️',
    oneLiner: '"우리 팀 경조사는 내가 다 안다. 지난 10년 것까지."',
    description:
      "조직의 모든 경조사·모임·회식이 이 사람을 거쳐 간다. 신입에게 '들어오면 다 알려 줄게'라며 수첩을 꺼내는 순간 모두 조용해진다. 그 수첩에는 10년 전 팀원의 전화번호까지 살아 있다.",
    matchMbti: ['ISFJ', 'ENFJ'],
    clashMbti: ['INTP', 'ISTP'],
    hashtags: ['#화석급대왕꼰대', '#ESFJ', '#경조사총괄'],
    shareText: SHARE_FOSSIL,
    theme: { gradient: ['#7C3AED', '#1E293B'], accent: ACCENTS.ESFJ },
  },

  // ───────────────────────────── ENFJ ─────────────────────────────
  'ENFJ:escape': {
    mbti: 'ENFJ',
    band: 'escape',
    title: '후배 성장을 돕는 성장 파트너',
    emoji: '🌿',
    oneLiner: '"네가 어떻게 하면 더 잘할 수 있을지 같이 생각해 보자."',
    description:
      '후배의 가능성을 먼저 알아봐 주는 ENFJ. 조언도 부탁하듯 건네서 부담이 없고, 필요할 때는 직접 손을 잡아 끌어 올린다. 후배들이 오래 챙겨 주고 싶어 하는 선배 1순위.',
    matchMbti: ['INFJ', 'ESFJ'],
    clashMbti: ['ISTP', 'INTP'],
    hashtags: ['#MZ탈출형', '#ENFJ', '#성장파트너'],
    shareText: SHARE_ESCAPE,
    theme: { gradient: ['#34D399', '#38BDF8'], accent: ACCENTS.ENFJ },
  },
  'ENFJ:mild': {
    mbti: 'ENFJ',
    band: 'mild',
    title: "'너는 될 수 있어'를 다섯 번 말하는 선배",
    emoji: '🌻',
    oneLiner: '"잘하고 있어! ...근데 한 번만 더 해 볼래?"',
    description:
      '격려를 아끼지 않지만 그 격려가 은근히 압박이 되는 ENFJ. 다섯 번 말하면 후배가 거절하지 못하고 한 번 더 하게 된다. 그게 놀랍게도 좋은 결과로 돌아온다.',
    matchMbti: ['INFJ', 'ESFJ'],
    clashMbti: ['ISTP', 'INTP'],
    hashtags: ['#은근꼰대', '#ENFJ', '#다섯번격려'],
    shareText: SHARE_MILD,
    theme: { gradient: ['#FCD34D', '#F472B6'], accent: ACCENTS.ENFJ },
  },
  'ENFJ:fact': {
    mbti: 'ENFJ',
    band: 'fact',
    title: '인생 조언 30분 브리핑 팩폭 선배',
    emoji: '🎙️',
    oneLiner: '"지금 이거 말해 주는 거, 내 경험으로는 정말 중요해."',
    description:
      '후배의 고민을 듣다가 어느새 경력 관리 특강으로 넘어가는 ENFJ. 30분이 지나도 지루하지 않은 이유는 지나치게 구체적이어서다. 끝나면 후배는 왠지 감사하고 또 피곤하다.',
    matchMbti: ['INFJ', 'ESFJ'],
    clashMbti: ['ISTP', 'INTP'],
    hashtags: ['#팩폭선배', '#ENFJ', '#30분조언'],
    shareText: SHARE_FACT,
    theme: { gradient: ['#F87171', '#FBBF24'], accent: ACCENTS.ENFJ },
  },
  'ENFJ:fossil': {
    mbti: 'ENFJ',
    band: 'fossil',
    title: '입사 첫날부터 인생 목표 묻는 전설의 멘토',
    emoji: '🧭',
    oneLiner: '"10년 뒤에 어디에 있고 싶어? 지금 정해 둬."',
    description:
      '신입이 오면 첫날부터 인생 계획을 묻는 산증인. 그 말이 부담스럽다가도 몇 년 뒤 돌아보면 먼저 묻는 사람은 그뿐이었다는 사실을 알게 된다. 사무실에서 나오면 다들 입사 목표가 적힌 노트 한 권씩 들고 있다.',
    matchMbti: ['INFJ', 'ESFJ'],
    clashMbti: ['ISTP', 'INTP'],
    hashtags: ['#화석급대왕꼰대', '#ENFJ', '#10년뒤어디에'],
    shareText: SHARE_FOSSIL,
    theme: { gradient: ['#4F46E5', '#0F172A'], accent: ACCENTS.ENFJ },
  },

  // ───────────────────────────── ENTJ ─────────────────────────────
  'ENTJ:escape': {
    mbti: 'ENTJ',
    band: 'escape',
    title: '결과만 말하고 과정은 맡기는 선배',
    emoji: '👑',
    oneLiner: '"결과만 정해 주면 과정은 네가 짜."',
    description:
      '목표와 권한을 동시에 주는 ENTJ. 지시는 짧고 기준은 분명해서 오히려 후배가 성장하고, 잘만 굴러가면 회의 시간도 줄어든다. 대신 중간 보고를 빼먹으면 불려 간다.',
    matchMbti: ['INTJ', 'ESTJ'],
    clashMbti: ['ISFP', 'INFP'],
    hashtags: ['#MZ탈출형', '#ENTJ', '#목표만말해'],
    shareText: SHARE_ESCAPE,
    theme: { gradient: ['#4ADE80', '#22D3EE'], accent: ACCENTS.ENTJ },
  },
  'ENTJ:mild': {
    mbti: 'ENTJ',
    band: 'mild',
    title: "일정표 보내면서 '이 정도는 기본' 하는 선배",
    emoji: '⏱️',
    oneLiner: '"일정표는 보냈어. 이 정도는 기본 아닐까?"',
    description:
      "계획표를 슬쩍 보내면서 꼭 한 마디를 덧붙이는 ENTJ. 요구 수준은 조금 높지만 그만큼 성장한다는 걸 후배들도 안다. '기본'이라는 말이 왠지 부담스러운 건 기분 탓이 아니다.",
    matchMbti: ['INTJ', 'ESTJ'],
    clashMbti: ['ISFP', 'INFP'],
    hashtags: ['#은근꼰대', '#ENTJ', '#기본은지켜야지'],
    shareText: SHARE_MILD,
    theme: { gradient: ['#FBBF24', '#FB923C'], accent: ACCENTS.ENTJ },
  },
  'ENTJ:fact': {
    mbti: 'ENTJ',
    band: 'fact',
    title: '데드라인을 당기고 밤을 굽는 팩폭 선배',
    emoji: '🔥',
    oneLiner: '"금요일? 목요일 저녁까지로 앞당기자. 되잖아?"',
    description:
      '할 수 있는데 왜 안 하냐고 되묻는 ENTJ. 무리한 요구 같지만 결국 해내고 나면 후배 자신감도 올라간다. 다음 프로젝트에서는 후배가 먼저 데드라인을 앞당겨 온다.',
    matchMbti: ['INTJ', 'ESTJ'],
    clashMbti: ['ISFP', 'INFP'],
    hashtags: ['#팩폭선배', '#ENTJ', '#앞당기는선배'],
    shareText: SHARE_FACT,
    theme: { gradient: ['#FB7185', '#F59E0B'], accent: ACCENTS.ENTJ },
  },
  'ENTJ:fossil': {
    mbti: 'ENTJ',
    band: 'fossil',
    title: '소리만 들어도 기립하는 카리스마 화석',
    emoji: '🦁',
    oneLiner: '"내가 이걸 왜 말하는지 알지? 그 한 마디에 다들 엎드린다."',
    description:
      '회의실 문을 여는 것만으로 공기가 바뀌는 산증인. 말 한 번에 팀의 방향이 정해지고, 그 방향이 틀린 적이 거의 없어 아무도 토를 달지 못한다. 후배들은 속으로 전설이라 부르지만 앞에서는 함부로 말 못 한다.',
    matchMbti: ['INTJ', 'ESTJ'],
    clashMbti: ['ISFP', 'INFP'],
    hashtags: ['#화석급대왕꼰대', '#ENTJ', '#말한마디로기립'],
    shareText: SHARE_FOSSIL,
    theme: { gradient: ['#7C3AED', '#1E293B'], accent: ACCENTS.ENTJ },
  },
};

// ── v0.2 바이럴 확장 필드 (SPEC §12.2 / §12.4.1) — 64개 카드 전부 고유 문구 ──
const CARD_EXTENSIONS: Record<
  ResultCardKey,
  Pick<ResultCard, 'quotes' | 'howToDeal' | 'escapeTip' | 'encyclopediaSummary'>
> = {
  "ISTJ:escape": {
    quotes: ["\"정시 퇴근은 원칙이고, 어기는 쪽이 이상한 거예요.\"", "\"회식비는 더치페이가 맞아요. 계산서는 제가 정리할게요.\"", "\"제가 아직 젊어서 그런지 '요즘 애들'은 잘 모르겠어요.\""],
    howToDeal: ["약속 시간 5분 전에 도착하고, 일정 변경은 미리 말하면 좋아요.", "공유 문서에 날짜와 담당자를 적어 두면 이 선배는 바로 안심해요."],
    escapeTip: "후배가 정한 방식을 보기 전에 내 방식이 맞다고 단정하지 마세요.\n퇴근 시간을 지키는 것처럼 다른 사람의 일정도 원칙으로 인정해 주세요.",
    encyclopediaSummary: "ISTJ는 눈에 보이지 않는 규칙을 안정감의 근거로 삼는 유형이다. 조직에서 이들은 매뉴얼과 기록을 통해 모두가 같은 기준으로 움직이게 만든다. 꼰대력이 낮을 때는 그 기준이 자기관리로 향하고, 높을 때는 바뀌지 않는 규정 그 자체가 된다.",
  },
  "ISTJ:mild": {
    quotes: ["\"그거 혹시 제가 정리해 둔 양식대로 써 줄 수 있나요?\"", "\"제가 말을 안 해도 알아서 하면 더 좋고요.\"", "\"체크리스트에 빠진 항목이 하나 있어요. 다시 확인해 봐요.\""],
    howToDeal: ["지적받기 전에 체크리스트를 먼저 공유해 달라고 요청해 두면 좋아요.", "실수는 사실대로 보고하고 수정안을 함께 들고 가면 혼나지 않아요."],
    escapeTip: "후배의 결과물을 보기 전에 내 체크리스트부터 욕심을 덜어 보세요.\n이 정도면 충분하다고 말해 주면 팀 분위기가 훨씬 편해져요.",
    encyclopediaSummary: "ISTJ에게 체크리스트는 남을 통제하는 도구라기보다 실수를 줄이려는 안전장치다. 그래서 잔소리처럼 들리는 한마디에도 대개 미리 정리해 둔 근거가 따라붙는다. 다만 그 표를 혼자만 알고 있으면 주변은 이유를 모른 채 답답해진다.",
  },
  "ISTJ:fact": {
    quotes: ["\"기분 말고 기록으로 얘기하죠. 제가 날짜별로 정리해 뒀어요.\"", "\"지난번에도 같은 실수였어요. 원인은 두 가지입니다.\"", "\"규정에는 확인 후 즉시 보고라고 적혀 있어요. 지금이죠.\""],
    howToDeal: ["보고 전에 날짜·수치·원인을 세 줄로 적어 가면 반박할 거리가 줄어요.", "확인했습니다, 수정해서 다시 보고드리겠습니다로 받아치면 끝나요."],
    escapeTip: "지적하기 전에 그 말이 상대에게 어떻게 들릴지 한 번만 생각해 보세요.\n근거는 세 개면 충분하고, 마지막 한마디는 격려로 바꿔 보세요.",
    encyclopediaSummary: "꼰대력이 올라간 ISTJ는 기억이 아니라 문서를 무기로 쓴다. 회의에서 누가 무슨 말을 했는지 날짜와 함께 꺼내 들기 때문에 반박하려면 같은 수준의 기록이 필요하다. 그 냉정함 덕에 팀의 실수가 줄어드는 것도 사실이다.",
  },
  "ISTJ:fossil": {
    quotes: ["\"이 규정은 제가 입사했을 때부터 있었어요. 바꿀 생각 없어요.\"", "\"문서는 제가 결재해야 공식이에요. 순서를 지켜요.\"", "\"예전 양식이 왜 좋은지 하나부터 열까지 다 설명해 줄게요.\""],
    howToDeal: ["새 제안은 반드시 기존 규정과 비교표로 만들어 가면 설득이 빨라요.", "양식 변경은 제출 전에 먼저 커피와 함께 조용히 여쭤보면 통과돼요."],
    escapeTip: "예전 방식이 편하다는 건 나만 편하다는 뜻일 수 있음을 인정해 보세요.\n새 양식을 한 번만 써 보겠다고 허락해 주면 후배들이 더 가까이 와요.",
    encyclopediaSummary: "ISTJ의 꼰대력이 정점에 오르면 규정집이 곧 그 사람의 다른 이름이 된다. 새 제도가 들어와도 결국 익숙한 결재선과 양식으로 되돌아오게 만드는 힘이 있다. 후배들은 투덜거리면서도 일이 꼬였을 때 가장 먼저 그 규정집을 찾는다.",
  },
  "ISFJ:escape": {
    quotes: ["\"밥은 먹었어요? 아, 잔소리는 안 하려고요.\"", "\"우산 챙겼는지까지만 물어볼게요. 정말이에요.\"", "\"이거 제가 만든 간식인데, 부담 없으면 나눠 먹어요.\""],
    howToDeal: ["먼저 안부를 물어봐 주면 이 선배는 챙김을 두 배로 덜어 내요.", "거절할 때는 걱정해 주셔서 고마워요를 붙이면 기분이 안 상해요."],
    escapeTip: "챙겨 주고 싶을 때는 먼저 내가 도와줄 일이 있을까요라고 물어보세요.\n내가 안 챙기면 누가 챙기냐는 생각은 잠깐 내려놓아도 괜찮아요.",
    encyclopediaSummary: "ISFJ는 주변 사람의 작은 불편을 먼저 알아채고 조용히 채워 주는 유형이다. 이 시기의 ISFJ는 걱정이 앞서도 한 박자 참고 물어봐 주는 법을 배우고 있다. 그 덕분에 후배들은 부담 없이 먼저 다가가 안부를 묻는다.",
  },
  "ISFJ:mild": {
    quotes: ["\"겉옷은 챙겼어요? 안 추워 보여도 일단 입어요.\"", "\"아침 먹었어요? 요즘 아침 거르는 사람이 많다더라고요.\"", "\"감기 도는 것 같던데, 오늘은 좀 일찍 들어가요.\""],
    howToDeal: ["챙겨 달라는 말에 일단 네라고 대답하면 그 이상은 안 이어져요.", "제가 챙길게요보다 걱정돼서 그러시는 거죠, 고마워요가 잘 통해요."],
    escapeTip: "걱정이 앞서 말이 길어지려 할 때는 물어봐도 될까요를 먼저 꺼내세요.\n후배의 대답을 다 듣고 나서 천천히 챙겨도 늦지 않아요.",
    encyclopediaSummary: "ISFJ가 은근한 꼰대가 되는 지점은 걱정이 잔소리로 번지는 순간이다. 식사와 옷차림을 세 번씩 확인해도 나쁜 마음이 아니라는 걸 알기에 후배들은 웃으며 들어준다. 다만 거절해도 다음 날 또 챙긴다는 점에서 끊어내기 어려운 유형이다.",
  },
  "ISFJ:fact": {
    quotes: ["\"그 표정은 무슨 일 있으면 틀렸어요. 오늘은 집에 일찍 가요.\"", "\"후배야, 네가 괜찮냐고 묻는 건 내가 아니라 너잖아요.\"", "\"식사 안 하고 일하는 거 보이니까 일정 조절해 줘야겠어요.\""],
    howToDeal: ["기분이 안 좋을 때는 먼저 털어놓으면 이 선배가 일정을 조정해 줘요.", "괜찮아요보다 조금 힘들어요라고 솔직하게 말하면 도움을 받아요."],
    escapeTip: "걱정과 참견의 경계를 자주 확인하고, 상대가 원하지 않으면 말을 멈추세요.\n내가 먼저 다 해결해 주기보다 스스로 해낼 기회를 남겨 두세요.",
    encyclopediaSummary: "ISFJ는 숫자로 드러나지 않는 사람의 상태를 먼저 살피는 유형이다. 쓴소리처럼 들리는 조언도 결국 상대가 지치지 않기를 바라는 마음에서 나온다. 그래서 이 유형의 팩폭은 시간이 지날수록 더 고맙게 느껴진다.",
  },
  "ISFJ:fossil": {
    quotes: ["\"다 내 자식 같아서 그래요. 내가 없으면 너희 밥은 누가 챙겨요.\"", "\"입사한 지 얼마 안 됐지? 혈액형부터 알려 줘요, 내가 꿰고 있을게요.\"", "\"점심 뭐 먹을지 고민될 땐 내가 정해 준 메뉴로 먹어요.\""],
    howToDeal: ["점심 메뉴 추천은 제가 좋아하는 걸로 할게요로 웃으며 넘기면 돼요.", "이 선배가 챙겨 준 일정표는 한 번 받아 두고 내 계획과 함께 써요."],
    escapeTip: "후배의 사생활은 그들이 먼저 말할 때만 들어 주겠다고 정해 보세요.\n돌봐 주는 일을 줄이고, 오늘 하루는 내 식사부터 챙겨 보세요.",
    encyclopediaSummary: "ISFJ의 꼰대력이 끝까지 오르면 조직의 마지막 어머니가 된다. 입사한 지 하루 된 후배의 혈액형까지 꿰고 있을 정도로 모두를 자식처럼 챙긴다. 그 손길이 없으면 팀이 하루 만에 흐트러질 만큼 존재감이 크지만, 가끔은 그 온정이 숨 막히게 느껴지기도 한다.",
  },
  "INFJ:escape": {
    quotes: ["\"그건 말하지 않아도 표정이 다 말해 주더라고요.\"", "\"오늘은 제가 시끄럽게 굴지 않고 네 얘기만 들을게요.\"", "\"사람마다 속도가 있다는 걸 배우는 중이에요.\""],
    howToDeal: ["이 선배가 눈치챈 기분을 언급하면 솔직하게 조금 지쳤어요라고 말해요.", "조용히 있을 때는 적당한 거리를 주고, 먼저 말 걸면 편하게 대답해요."],
    escapeTip: "상대의 표정을 읽었다고 해서 그 마음을 단정하지 말고 확인해 보세요.\n내가 너를 잘 안다보다 네가 어떤지 듣고 싶다를 먼저 꺼내요.",
    encyclopediaSummary: "INFJ는 사람의 말투와 표정 뒤에 숨은 마음을 읽어내는 통찰형 유형이다. 꼰대력이 낮을 때는 그 눈치가 상대를 배려하는 방식으로 쓰여 조용한 위로가 된다. 다만 너무 깊게 읽어 상대를 놀라게 하는 순간이 가끔 있다.",
  },
  "INFJ:mild": {
    quotes: ["\"좋아요, 그런데 우리 이 일, 왜 하는 건지부터 다시 짚어 볼까요?\"", "\"회의는 끝났는데, 방금 결정의 의미가 조금 아쉽네요.\"", "\"다들 바쁜 건 알지만, 이게 정말 중요한 일인지 한 번 생각해 봐요.\""],
    howToDeal: ["회의 전에 이 일의 목적을 한 줄로 적어 가면 본질 질문이 짧아져요.", "왜 하는지를 먼저 꺼내면 이 선배는 바로 방향 정리에 힘을 보태요."],
    escapeTip: "의미를 묻기 전에 지금 회의가 어디까지 왔는지 한 번 살펴보세요.\n꼭 필요한 질문 하나만 고르고, 나머지는 메모로 남겨 두세요.",
    encyclopediaSummary: "INFJ의 은근한 꼰대력은 회의가 끝날 무렵에 드러난다. 실무 얘기가 정리되고 나서야 조용히 본질을 되묻는 질문을 던진다. 분위기를 차갑게 하지 않으려 노력하지만, 그 질문이 은근히 오래 남아 팀을 다시 생각하게 만든다.",
  },
  "INFJ:fact": {
    quotes: ["\"너 지금 그거 보여 주려는 게 아니라 인정받으려는 거잖아.\"", "\"좋아 보이는 이유부터 말하지 말고, 불안한 이유부터 말해 봐.\"", "\"그 사람 말에 상처받은 거 맞지? 다음엔 다르게 말해 봐.\""],
    howToDeal: ["평소에 진심을 꾹꾹 눌러 담는 편이니, 핵심만 질문해서 받아내요.", "맞아요, 그런 면이 있어요라고 인정부터 하면 대화가 길지 않아요."],
    escapeTip: "깨달음을 전달하기 전에 상대가 지금 조언을 원하는지 먼저 물어보세요.\n한 번에 하나만 말하고, 나머지는 상대가 물을 때 꺼내 주세요.",
    encyclopediaSummary: "INFJ가 팩폭 선배가 되면 상대의 동기까지 정확히 짚어 낸다. 따끔하지만 어쩐지 정확해서 반박이 잘 되지 않고, 상처받으면서도 일기장에 적어 둘 만한 한마디를 얻어 간다. 통찰이 길어지지 않도록 세 줄 안에서 끊어 주는 것이 관건이다.",
  },
  "INFJ:fossil": {
    quotes: ["\"내가 이 얘기를 꺼내는 건, 너희가 나중에 후회하지 않게 하려는 거야.\"", "\"자, 다들 앉아요. 오늘은 스무 분만 내 얘기를 들어요.\"", "\"너희 지금 중요한 걸 놓치고 있어요. 내가 다 알려 줄게요.\""],
    howToDeal: ["훈화가 시작되면 핸드폰을 덮고 네, 새겨 듣겠습니다로 먼저 받아요.", "핵심은 정리해서 다시 말씀드리겠습니다로 끊으면 길어지지 않아요."],
    escapeTip: "스무 분짜리 이야기를 세 문장으로 줄여 볼 수는 없을까 생각해 보세요.\n조언은 상대가 먼저 물었을 때만 꺼내는 연습을 해 보세요.",
    encyclopediaSummary: "INFJ의 꼰대력이 정점에 오르면 잔소리 한 번이 스무 분짜리 인생 특강이 된다. 조명도 음악도 없는데 회의실 공기가 절로 잡히는 연출력을 지녔다. 후배들 사이에서는 훈화 시작이라는 말만 나와도 다들 조용히 앉는다.",
  },
  "INTJ:escape": {
    quotes: ["\"방법은 네가 정해요. 저는 결과만 볼게요.\"", "\"회의는 다섯 줄 정리면 충분해요. 군말 말고 요약부터 봐요.\"", "\"제 방식이 정답은 아니니까, 바꿀 이유가 있으면 바로 바꿔요.\""],
    howToDeal: ["목표와 마감만 확인하고, 중간 과정은 자율에 맡겨 달라고 하면 좋아요.", "결과 보고는 결론과 근거, 리스크 순서로 짧게 정리해서 전달해요."],
    escapeTip: "상대가 틀을 벗어난다고 해서 바로 교정하지 말고, 결과를 먼저 기다려 보세요.\n내 계획대로가 아니라 함께 맞춰 가는 것이라고 말을 바꿔요.",
    encyclopediaSummary: "INTJ는 목표에서 거꾸로 계산해 가장 짧은 길을 설계하는 유형이다. 이 시기의 INTJ는 지시가 짧아 무관심처럼 보이지만, 이미 어디까지 봐줄지 계산해 두고 자율을 준다. 틀을 벗어나도 웬만하면 흔들리지 않는 편안한 선배다.",
  },
  "INTJ:mild": {
    quotes: ["\"...그 방법도 있네요. 제가 말하려던 건 아니었지만요.\"", "\"이대로 가면 두 시간은 걸릴 것 같은데, 한 번만 더 생각해 볼래요?\"", "\"지금 그거 세 번 반복하면 결과가 달라질 것 같아요.\""],
    howToDeal: ["대안을 말하기 전에 제가 이렇게 해 보려는데 어떨까요로 시작해요.", "이 선배가 참는 중이라는 티를 내면, 먼저 장단을 맞춰 질문해 보세요."],
    escapeTip: "참은 척 뒤에서 따지기보다, 자꾸 나오는 효율이라는 말을 입에 올리지 않도록 해요.\n후배가 자기 방식으로 해 볼 수 있는 시간을 충분히 주세요.",
    encyclopediaSummary: "INTJ가 은근꼰대가 되는 순간은 머릿속의 대안을 꾹 참고 있을 때다. 후배의 방식을 끝까지 지켜보고 나서 마지막에 슬쩍 덧붙이는 한마디가 은근히 정확하다. 참았다는 티를 숨기지 못하는 것이 이 유형의 작은 매력이다.",
  },
  "INTJ:fact": {
    quotes: ["\"그거 세 번 반복하면 자동화할 수 있었어요. 왜 손으로 했죠?\"", "\"이 프로세스는 시간이 두 배로 드는 구조예요. 숫자로 보여 드릴게요.\"", "\"회의 자료 열 장이면 충분해요. 그 이상은 요약을 못 한 거예요.\""],
    howToDeal: ["지적이 나오면 반박보다 어떻게 고치면 되나요를 먼저 물어요.", "해법까지 세 줄로 정리해 주니, 개선안을 받아 적어 다음 회의에 써요."],
    escapeTip: "효율을 따지기 전에 그 일이 사람에게 어떤 의미인지 먼저 들어 보세요.\n냉정한 지적 뒤에는 따뜻한 칭찬 한 줄을 꼭 덧붙여 주세요.",
    encyclopediaSummary: "꼰대력이 오른 INTJ는 낭비된 시간을 그냥 지나치지 못한다. 냉정하게 문제를 짚지만 해법까지 세 줄로 정리해 주기 때문에, 결과적으로는 후배들의 퇴근 시간을 앞당겨 주는 독설가가 된다.",
  },
  "INTJ:fossil": {
    quotes: ["\"이 조직이 5년 뒤에 어디로 갈지는 제가 더 잘 알아요.\"", "\"개편안은 이미 다 짜 뒀어요. 다음 주에 발표하죠.\"", "\"회의에서 굳이 설명하지 않아도 제 계획이 맞다는 거 다들 알잖아요.\""],
    howToDeal: ["장기 계획이 나오면 1년 단위로 함께 점검해 보자고 제안해요.", "설계안에 의견을 붙이려면 데이터와 실행 계획을 함께 들고 가요."],
    escapeTip: "미래를 혼자 다 설계해 놓지 말고, 팀이 같이 움직일 이유를 먼저 설명해 보세요.\n내 계획이 틀렸을 때의 대안도 하나쯤은 미리 곁들여 둬요.",
    encyclopediaSummary: "INTJ의 꼰대력이 끝에 닿으면 조직 개편안을 혼자 다 짜 두는 설계자가 된다. 회의실에서 말없이 노트북을 치다가 결정적인 순간에 완성된 계획을 꺼낸다. 그 계획이 맞아떨어진 적이 많아 아무도 토를 달지 못하고, 어느새 그의 머릿속이 조직의 로드맵이 된다.",
  },
  "ISTP:escape": {
    quotes: ["\"어, 고쳤어요. 별말은 필요 없죠.\"", "\"그거 지금 안 되면 말해요. 제가 한번 봐 줄게요.\"", "\"회식은 빠질게요. 대신 막히는 거 있으면 언제든 불러요.\""],
    howToDeal: ["막힌 게 있으면 장황한 설명 대신 증상과 시도한 방법만 정리해 가요.", "도움을 받은 뒤에는 가볍게 덕분에 해결했어요 한마디면 충분해요."],
    escapeTip: "해결해 주고 싶을 때도 상대가 먼저 부탁할 때까지 기다려 보세요.\n관심을 말로 안 표현한다고 해서 관심이 없는 건 아니라는 걸 보여 주세요.",
    encyclopediaSummary: "ISTP는 말보다 손으로 문제를 해결하는 유형이다. 이 시기의 ISTP는 군말 없이 막힌 일을 뚝딱 정리하고, 후배가 막히면 제일 먼저 손을 내민다. 관심 없는 것처럼 보여도 다 보고 있다는 점이 이 유형의 반전 매력이다.",
  },
  "ISTP:mild": {
    quotes: ["\"제 방식은 이건데... 뭐, 네가 편한 대로 해도 돼요.\"", "\"그거 괜찮은데, 내가 쓰던 방식도 한번 보지 않을래요?\"", "\"안 되면 말해요. 말하기 전에 혼자 끙끙대지 말고요.\""],
    howToDeal: ["이 선배가 손을 슬쩍 얹으면 조언을 들을 준비가 된 거예요, 그때 물어봐요.", "방식을 고를 때는 두 방법 다 해 보고 좋은 걸 고르겠다고 말해요."],
    escapeTip: "후배가 고른 방법이 손에 익지 않아도 끝까지 보게 두세요.\n이렇게 하는 게 편해요라는 말은 한 번만 하고 참아요.",
    encyclopediaSummary: "ISTP가 은근꼰대가 되는 순간은 손에 익은 방식을 슬쩍 권할 때다. 후배가 다른 길을 택해도 뭐라 하지 않지만, 결과가 이상하면 조용히 옆에서 손만 얹어 준다. 그게 다정인지 훈수인지 후배는 아직도 헷갈려한다.",
  },
  "ISTP:fact": {
    quotes: ["\"도구 문제가 아니에요. 손이 아직 안 익어서 그래요.\"", "\"설명은 나중에 하고, 일단 한번 해 봐요. 바로 보여 줄게요.\"", "\"장비 탓 하기 전에 세 번 더 해 보세요. 세 번째엔 감이 와요.\""],
    howToDeal: ["말이 툭툭 나와도 미워하지 말고, 시범을 보여 주면 꼭 따라 해 봐요.", "그래서 어떻게 하면 되나요라고 물으면 바로 시범을 보여 줘요."],
    escapeTip: "툭 던지는 한마디가 상대에게는 뼈로 꽂힌다는 걸 기억하세요.\n시범을 보여 주기 전에 해 볼래요라고 물어보는 습관을 들여요.",
    encyclopediaSummary: "ISTP는 결과가 안 좋을 때 환경을 탓하기보다 자기 손을 먼저 돌아보게 만드는 유형이다. 툭툭 던지는 조언도 곧바로 시범을 보여 주니 신뢰가 쌓인다. 팩폭이 끝난 뒤에도 옆에서 계속 지켜봐 주는 것이 이 유형의 진짜 다정함이다.",
  },
  "ISTP:fossil": {
    quotes: ["\"이거 고장 나면 나 부르기 전에 일단 두드려 봐요. 그게 국룰이에요.\"", "\"새 장비는 사지 말고, 내가 고쳐 줄게요. 새것보다 튼튼해요.\"", "\"요즘 장비는 왜 이리 잘 고장 나는지 모르겠어요. 예전 게 나았지.\""],
    howToDeal: ["고쳐 달라고 부탁할 때는 증상을 정확히 말하고, 결과는 바로 감사해요.", "새 장비가 필요하면 이게 오래 갈 것 같다는 계산을 함께 보여 줘요."],
    escapeTip: "모든 걸 직접 고치려 하기보다, 후배가 고쳐 볼 기회를 먼저 주세요.\n예전이 나았다는 말 대신 네가 어떻게 고쳐 볼래를 건네 보세요.",
    encyclopediaSummary: "ISTP의 꼰대력이 정점에 오르면 사무실의 살아있는 공구함이 된다. 고장 난 물건은 일단 그에게 가고, 새 장비를 사겠다는 말에는 내가 고쳐 줄게가 먼저 나온다. 주변을 다 고치고 나니 정작 본인만은 고쳐 줄 사람이 없는 화석이 되었다.",
  },
  "ISFP:escape": {
    quotes: ["\"일 끝났으면 취향대로 살아야죠. 저도 가서 그림 그릴게요.\"", "\"오늘 회식은 사양할게요. 대신 내일 차 한잔은 좋아요.\"", "\"그 아이디어, 색감이 참 좋네요. 저도 영감 받고 갑니다.\""],
    howToDeal: ["취향과 퇴근 후 시간을 존중해 주면 이 선배는 훨씬 편하게 대해요.", "감각에 대한 조언은 먼저 의도를 묻고 감상을 나누면 잘 통해서요."],
    escapeTip: "공감하고 싶을 때 먼저 해결책을 꺼내지 말고, 잔잔히 들어 주세요.\n난 상관없어라고 말할 때 진짜 속마음이 있는지 스스로 되짚어요.",
    encyclopediaSummary: "ISFP는 일과 삶을 나란히 놓고 자기만의 감각을 조용히 지키는 유형이다. 이 시기의 ISFP는 후배가 좋아하는 일을 하러 가는 등 뒤를 흔쾌히 밀어 준다. 조용하지만 자기 색이 뚜렷해서 옷차림만 봐도 기분을 알 수 있다.",
  },
  "ISFP:mild": {
    quotes: ["\"난 상관없는데~ 그건 좀 아닌 것 같아요.\"", "\"이렇게 해 보는 게 어때요? 어렵게 말하는 건 아니고요.\"", "\"디자인은 그대로인데, 이 부분만 살짝 바꿔 보면 좋겠어요.\""],
    howToDeal: ["의견을 물으면 어떻게 느꼈는지를 먼저 물어보면 숨은 기준을 알려 줘요.", "이 선배가 괜찮다고 할 때는 진짜 좋다는 뜻인지 한 번 더 확인해요."],
    escapeTip: "난 상관없어 뒤에 숨은 기준이 있다면 솔직하게 한 번 말해 보세요.\n후배가 다르게 고른 취향도 그저 취향으로 인정해 주세요.",
    encyclopediaSummary: "ISFP가 은근꼰대가 되는 순간은 상관없다면서 슬쩍 기준을 내비칠 때다. 강요하지 않는 대신 이렇게 해 보는 게 어때라는 말로 방향을 은근히 잡아 준다. 그 말투가 이상하게 설득력 있어 후배들은 결국 따라가게 된다.",
  },
  "ISFP:fact": {
    quotes: ["\"그 디자인, 본인은 예쁘다고 생각해요? 저는 솔직히 별로예요.\"", "\"그거 유행을 따른 거죠? 사람이 아니라 유행이 보여요.\"", "\"이따 보여 줄게요. 제가 그린 안이 더 나을 것 같아요.\""],
    howToDeal: ["감성 팩폭은 미움 없이 나오니, 왜 별로인지만 물으면 설명해 줘요.", "대안을 보여 주면 감정적으로 받지 말고 장점부터 하나씩 비교해 봐요."],
    escapeTip: "별로예요라는 말을 하기 전에 상대가 들었을 기분을 먼저 생각해 보세요.\n마음에 안 드는 부분을 말한 뒤에는 꼭 좋은 점도 하나 붙여 주세요.",
    encyclopediaSummary: "ISFP의 팩폭은 부드러운 목소리로 날아온다. 따끔하지만 미워할 수 없는 이유는 직접 예쁜 안을 그려 와 보여 주기 때문이다. 미적 기준만큼은 후배도 결국 인정하게 되는 유형이다.",
  },
  "ISFP:fossil": {
    quotes: ["\"그거 유행이잖아요. 제가 어렸을 땐 이게 전부였어요.\"", "\"요즘 것들은 다 비슷비슷해요. 옛날 게 그립지 않아요?\"", "\"제가 아끼는 그 시절 감성, 너희도 한번 느껴 봐요.\""],
    howToDeal: ["옛것을 권해도 그럼 요즘 건 어떤 게 좋은지만 되물으면 대화가 끝나요.", "이 선배가 손수 만든 것에는 진심으로 감탄해 주면 관계가 좋아져요."],
    escapeTip: "새로운 유행을 지난 유행과 비교하지 말고, 한 번은 직접 써 보세요.\n나 때는이 입에 오르려 할 때 바꿔 말할 표현을 미리 정해 두세요.",
    encyclopediaSummary: "ISFP의 꼰대력이 정점에 오르면 새 유행 앞에서 조용히 나 때는을 꺼내는 산증인이 된다. 목소리를 높이지 않아도 한마디 톤으로 요즘 취향을 낡은 것처럼 느끼게 만든다. 하지만 정작 그가 직접 만든 카드는 후배들 책상 위에 하나둘 모이고 있다.",
  },
  "INFP:escape": {
    quotes: ["\"아, 요즘은 그렇구나... 제가 아직 괜찮은 거겠죠?\"", "\"그런 말투가 유행인 줄 몰랐어요. 하나 배워 갑니다.\"", "\"저는 뒤에서 조용히 응원할게요. 다 잘 될 거예요.\""],
    howToDeal: ["세대차 이야기를 꺼내면 요즘 말을 알려 주며 웃어 넘기면 좋아요.", "이 선배가 써 둔 글과 생각을 읽어 주면 금방 마음을 열어요."],
    escapeTip: "후배의 말을 이해하려다 혼자 상처받지 말고, 모르는 건 그냥 물어보세요.\n내가 세대차를 느낀다고 해서 관계가 멀어지는 건 아니에요.",
    encyclopediaSummary: "INFP는 낯선 세대의 언어 앞에서도 포기하지 않고 이해하려 애쓰는 유형이다. 모르는 표현이 나오면 검색해 보고, 혼자 속상해도 다음 날이면 먼저 웃으며 인사를 건넨다. 그 진심이 천천히 쌓여 후배들의 마음을 열어 준다.",
  },
  "INFP:mild": {
    quotes: ["\"(...한참 고민 끝에) ㅋㅋㅋ!\"", "\"이 이모티콘 맞나요? 요즘 애들은 어떤 걸 쓰는지 궁금해서요.\"", "\"단톡방에 괜히 끼는 건가 싶어서... 읽고만 갈게요.\""],
    howToDeal: ["단톡방에 늦게 단 답장에는 이모티콘이나 짧은 리액션으로 답해 줘요.", "먼저 말을 걸어 주면 이 선배는 생각보다 훨씬 재미있는 얘기를 해요."],
    escapeTip: "표현이 어색해도 용기 내어 글을 남겨 보세요, 기다리는 사람이 있어요.\n난 끼어도 되나라는 생각 대신 가볍게 인사 한 줄을 건네요.",
    encyclopediaSummary: "INFP가 은근꼰대가 되는 모습은 단톡방에서 볼 수 있다. 후배들 대화에 끼고 싶어 한참 뒤에야 웃음 이모티콘을 남기고, 그 한 줄에도 고민이 담겨 있다. 조용하지만 분위기에 상처 주지 않으려 애쓰는 마음이 은근히 전해진다.",
  },
  "INFP:fact": {
    quotes: ["\"지금 기분은 알겠어요. 그런데 정말 그렇게 생각하는 거예요?\"", "\"그 선택이 너에게 맞는지, 마음속 목소리를 한 번 들어 봐요.\"", "\"그 사람이 화난 게 아니라, 네가 상처받았던 걸 먼저 보세요.\""],
    howToDeal: ["이 선배의 질문은 비난이 아니라 관심이니, 진짜 속마음을 말해 봐요.", "조용한 편지 같은 조언은 며칠 뒤에 한 번 더 돌아보면 도움이 돼요."],
    escapeTip: "가치관을 이야기할 때는 상대를 설득하려 하기보다 내 마음을 설명해 보세요.\n꾹 눌러 담은 한마디를 말하기 전에, 부드러운 첫 문장을 준비해요.",
    encyclopediaSummary: "INFP가 팩폭 선배가 되면 말은 부드럽지만 꾹꾹 눌러 담은 한마디가 뼈를 때린다. 감정은 공감해 주면서도 가치관만큼은 물러서지 않는다. 후배들은 이 편지 같은 한 장에 며칠을 곱씹게 된다.",
  },
  "INFP:fossil": {
    quotes: ["\"요즘 것들은 그냥... 아무튼 그렇다니까요.\"", "\"그 시절 노래 한번 들어 봐요. 요즘 곡이랑은 느낌이 달라요.\"", "\"예전엔 회의가 끝나면 다 같이 시를 쓰기도 했어요. 참 좋았는데.\""],
    howToDeal: ["추억 이야기가 나오면 잘 듣고 그때는 어땠어요라고 한 번 더 물어요.", "옛날 노래를 권하면 한 곡은 들어 주고, 내 취향 한 곡도 나눠 봐요."],
    escapeTip: "젊은 감각에 맞추려 애쓰지 말고, 궁금한 건 솔직하게 물어보세요.\n옛날 이야기를 꺼낼 때는 지금 상대의 이야기부터 먼저 들어 줘요.",
    encyclopediaSummary: "INFP의 꼰대력이 정점에 오르면 옛 감성을 품은 화석 시인이 되어 회의를 추억 토크로 이끈다. 말끝이 흐려도 그 여운은 신입에게까지 닿아 한동안 잊히지 않는다. 뒤처지지 않으려 매일 밤 유행어를 몰래 연습하지만, 다음 날 쓰는 말에서는 어김없이 옛 티가 난다.",
  },
  "INTP:escape": {
    quotes: ["\"잠깐, 그거 왜 그렇게 하기로 했죠? 그냥 궁금해서요.\"", "\"그 가정이 틀렸다는 건 아니고요, 전제부터 한번 확인해 볼까요?\"", "\"규칙이 왜 생겼는지 아세요? 저도 최근에 알았어요.\""],
    howToDeal: ["왜라는 질문에는 짧게라도 이유를 말해 주면 대화가 깊어져요.", "이 선배가 질문을 이어 갈 때는 결론부터 말하고 질문에 답해요."],
    escapeTip: "궁금한 걸 다 물어보고 싶어도, 회의에서 질문은 두 개까지만 해 보세요.\n상대가 설명을 끝낼 때까지 기다렸다가 조용히 질문해요.",
    encyclopediaSummary: "INTP는 호기심이 꼰대기보다 먼저 튀어나오는 유형이다. 궁금증을 참지 못해 질문을 이어 가지만, 설명을 듣고 수긍하면 누구보다 든든한 조력자가 된다. 질문이 많은 첫인상 때문에 오해받기도 하지만 함께 일해 보면 금방 정이 든다.",
  },
  "INTP:mild": {
    quotes: ["\"아니 그냥, 왜 그렇게 정한 건지 궁금해서요.\"", "\"그건 앞뒤가 안 맞는데요, 다시 설명해 줄래요?\"", "\"회의가 길어질 것 같아요. 그 이유 하나만 더 물어볼게요.\""],
    howToDeal: ["결정 요약과 왜를 한 장에 적어 가면 질문이 줄고 이해도 빨라져요.", "질문이 길어지면 핵심이 그거죠라고 되물어 방향을 잡아 줘요."],
    escapeTip: "궁금한 걸 모두 따라가다 보면 상대가 지칠 수 있음을 잊지 마세요.\n호기심을 메모해 두고, 나중에 따로 물어보는 것도 방법이에요.",
    encyclopediaSummary: "INTP가 은근꼰대가 되는 순간은 회의에서 결정의 이유를 꼬리에 꼬리를 물을 때다. 그러다 본인도 얘기가 길어져 분위기를 살짝 식히곤 한다. 덕분에 후배들이 왜를 생각하는 습관을 얻는 것은 분명한 장점이다.",
  },
  "INTP:fact": {
    quotes: ["\"그 논리는 전제부터 틀렸어요. 하나씩 짚어 볼게요.\"", "\"반박하기 전에 그 자료의 출처부터 확인해 봤어요?\"", "\"주장은 좋은데 근거가 세 번째 문장에서 무너져요.\""],
    howToDeal: ["회의 전에 내 주장의 전제와 근거를 세 줄로 점검해 가요.", "반박을 듣고 나면 그럼 어떤 조건이면 가능한가요를 먼저 물어요."],
    escapeTip: "논리에서 이기는 것보다 상대가 지치지 않게 하는 게 더 중요해요.\n지적을 시작하기 전에 좋은 점 하나를 먼저 말해 보세요.",
    encyclopediaSummary: "INTP의 팩폭은 상대 주장의 전제를 조목조목 뜯어보며 시작된다. 논리 구멍을 찾아내고도 자존심을 아니꼽게 남기지 않도록 대안을 던져 주는 것이 이 유형의 방식이다. 회의에서 가장 피하고 싶지만 가장 궁금한 상대가 된다.",
  },
  "INTP:fossil": {
    quotes: ["\"그 규정이 왜 생겼는지 아세요? 1998년인가에...\"", "\"제가 족보를 다 조사해 봤는데요, 이 규칙은 세 번 바뀌었어요.\"", "\"잠깐, 그거 20년 전 규정이랑 충돌하는데요. 다들 모르시나요?\""],
    howToDeal: ["역사 탐구가 길어지면 지금 정리할 건 이거죠로 결론을 먼저 꺼내요.", "규정을 바꾸려면 이 선배의 족보 조사부터 같이 하면 반대가 없어요."],
    escapeTip: "규칙의 기원을 아는 만큼 지금 필요한 규칙인지도 함께 물어보세요.\n역사 이야기를 줄이고, 결론을 먼저 꺼내는 습관을 들여요.",
    encyclopediaSummary: "INTP의 꼰대력이 정점에 오르면 모든 규칙의 기원을 추적하는 박사가 된다. 남은 규정 하나를 없애려 해도 먼저 족보를 조사해야 하니, 회의가 종종 역사 탐구로 변한다. 그 덕에 오래된 불합리한 규정이 몇 개나 정리된 것도 사실이다.",
  },
  "ESTP:escape": {
    quotes: ["\"오늘은 여기까지! 잘 놀았으면 됐지 않았어요?\"", "\"2차는 다음에 해요. 저도 내일 일찍 일어나야 해서요.\"", "\"회식은 짧게, 대신 다음 날 아침에 텐션 좋게 만나요!\""],
    howToDeal: ["이 선배가 해산을 선언하면 깔끔하게 일어나 함께 나오면 끝나요.", "농담이 심해도 웃어 넘기고, 진지한 건 회식 끝난 뒤 따로 말해요."],
    escapeTip: "재미있는 걸 좋아하듯이 후배들의 퇴근 후 일정도 즐겁게 존중해 주세요.\n한 잔만 더라는 말이 나오기 전에 시계를 한 번 보는 습관을 들여요.",
    encyclopediaSummary: "ESTP는 행동파이면서도 요즘 후배들의 퇴근 후 시간을 존중할 줄 아는 유형이다. 분위기가 무르익어도 약속한 시각이 되면 미련 없이 자리를 정리한다. 다음 날 아침에도 맑은 기운으로 나타나서 주변을 놀라게 한다.",
  },
  "ESTP:mild": {
    quotes: ["\"2차는 무슨, 오늘은 1차로 만족하자. (한 번 더 본다)\"", "\"노래방은 가되, 두 곡만 부르고 나오는 걸로 해요.\"", "\"한 잔만 마시고 집에 갑시다. 내가 시간 보고 있을게요.\""],
    howToDeal: ["이 선배가 참는 표정을 보면 한 잔만 더요보다 오늘은 여기까지요로 받아요.", "다음 날 일정이 있다고 미리 말해 두면 해산 시간 합의가 빨라요."],
    escapeTip: "2차를 가고 싶은 마음을 꾹 참아 주면 후배들이 고마워해요.\n오늘은 여기까지라고 큰 소리로 외치는 연습을 해 보세요.",
    encyclopediaSummary: "ESTP가 은근꼰대가 되는 순간은 2차를 가고 싶은 마음을 참을 때다. 속으로는 벌써 노래방을 그리고 있지만, 참는 표정이 너무 티 나서 후배들이 먼저 한 잔만 더요를 건넨다. 결국 분위기를 살리는 건 이 유형이다.",
  },
  "ESTP:fact": {
    quotes: ["\"말로 하지 말고 직접 해 봐요. 안 되면 옆에서 봐 줄게요.\"", "\"설명 백 번보다 한 번 부딪혀 보는 게 빨라요. 지금 해 봐요.\"", "\"회의는 여기서 끝내고 현장 가서 확인합시다. 그게 답이에요.\""],
    howToDeal: ["말로 길게 설명하기보다 지금 해 보고 오겠다는 태도가 잘 통해요.", "행동으로 부딪힐 때는 미리 안전선과 마감을 함께 정해 두면 좋아요."],
    escapeTip: "먼저 해 보자고 말하기 전에 상대가 준비됐는지 한 번 확인해 주세요.\n행동으로 보여 준 뒤에는 꼭 수고했어 한마디를 붙여 주세요.",
    encyclopediaSummary: "ESTP의 팩폭은 말이 아니라 행동으로 증명하라는 데서 나온다. 거칠게 들릴 때도 있지만 직접 발 벗고 같이 뛰기 때문에 후배들이 따라간다. 지적한 뒤에 꼭 손을 내미는 것이 이 유형의 진짜 강함이다.",
  },
  "ESTP:fossil": {
    quotes: ["\"나 때는 회식이 끝나고도 한 잔 더 갔어요. 그게 인생이었죠.\"", "\"마이크는 내가 먼저 잡아요. 그 시절 노래 한 곡은 들어 봐야죠.\"", "\"요즘 회식은 왜 이렇게 일찍 끝나요? 세상이 너무 재미없어졌어요.\""],
    howToDeal: ["전설의 회식담은 고개 끄덕이며 듣고, 해산 시간은 미리 정해 둬요.", "노래는 한 곡은 신나게, 다음 곡은 다음에요로 웃으며 넘겨요."],
    escapeTip: "옛날 회식이 그립다고 해서 지금도 그렇게 해야 하는 건 아니에요.\n후배들의 빨리 집에 가고 싶다는 마음도 존중해 주세요.",
    encyclopediaSummary: "ESTP의 꼰대력이 끝까지 오르면 야근과 회식의 전설이 된다. 회식 자리에서 그 시절 이야기를 풀면 무대가 그대로 바뀌고, 웃는 얼굴로 던지는 나 때는이 신입들의 어깨를 절로 펴게 만든다. 꼰대력이 높아질수록 이 전설은 더 길어지고 화려해진다.",
  },
  "ESFP:escape": {
    quotes: ["\"짤 보내면 3초 안에 ㅋㅋㅋㅋ 달아 줄게요!\"", "\"회식은 신나게, 해산은 정한 시각에 딱! 그게 멋이죠.\"", "\"새 노래 추천받는 거 좋아해요. 요즘 것도 알려 줘요!\""],
    howToDeal: ["밈이나 짤을 보내면 이 선배가 제일 먼저 반응해 주니 자주 나눠요.", "분위기를 살리는 데는 박수를, 해산 시간에는 함께 맞춰 주면 좋아요."],
    escapeTip: "신난다고 해서 다들 같은 텐션이라고 생각하지 말고 한 번 살펴보세요.\n재미있는 말도 상대가 지쳤을 땐 한 박자 늦춰 말해요.",
    encyclopediaSummary: "ESFP는 어디서든 분위기를 살리는 무대 체질의 유형이다. 이 시기의 ESFP는 후배가 보낸 밈에 누구보다 빠르게 반응해 주고, 퇴근 후 약속에도 제일 먼저 가방을 맨다. 세대차라기보다 세대를 잇는 사람이라는 평가가 어울린다.",
  },
  "ESFP:mild": {
    quotes: ["\"오늘 회식, 9시에는 다들 집 가는 거예요! 약속!\"", "\"재미있게 놀되, 내일 지각하면 안 돼요. 내가 시간 지킬게요.\"", "\"분위기는 내가 살릴 테니, 해산 시간은 다 같이 정해요.\""],
    howToDeal: ["이 선배가 시간을 정하면 네, 9시에 나가요라고 맞장구를 쳐 줘요.", "흥이 올라 시간이 밀리면 다음에 더 신나게 놀아요로 마무리해요."],
    escapeTip: "오늘 재미에 취해 약속 시간을 가볍게 넘기지 않게 시계를 한 번 보세요.\n한 곡만이 길어지지 않게 미리 해산 곡을 정해 두세요.",
    encyclopediaSummary: "ESFP가 은근꼰대가 되는 지점은 재미와 규칙을 둘 다 챙기려는 순간이다. 분위기를 띄우다가도 슬쩍 시계를 보며 해산 시간을 정한다. 그 노력이 눈에 보여서 후배들이 따라오지만, 가끔 흥이 올라 시간 약속이 뒤로 밀리기도 한다.",
  },
  "ESFP:fact": {
    quotes: ["\"여기서 끝내기 아깝잖아요! 마지막 한 곡만 더!\"", "\"다 같이 노는 것도 일이잖아요, 오늘은 끝까지 가는 거예요!\"", "\"텐션은 내가 책임지고 살릴 테니, 다들 내 흥을 따라와요!\""],
    howToDeal: ["마지막 한 곡을 부르면 진짜 마지막이 되게 내일 일정을 이유로 들어요.", "리모컨은 이 선배에게 양보하고, 한 곡만 함께 부른 뒤 나와요."],
    escapeTip: "흥이 올라갈수록 지금 상대도 즐거운가요를 한 번쯤 물어보세요.\n최고의 분위기는 오늘을 길게 늘리는 게 아니라 깔끔하게 마무리하는 거예요.",
    encyclopediaSummary: "ESFP의 팩폭은 한 번 올라간 텐션은 식지 않는다는 걸 보여 주는 데서 나온다. 한 곡만이 세 곡이 되지만 그 과정이 즐거워서 아무도 뭐라 못 한다. 다음 날 출근도 씩씩한 것이 유일한 위안이다.",
  },
  "ESFP:fossil": {
    quotes: ["\"신곡은 됐고, 그 시절 노래 한번 들어 봐요. 진짜 최고예요.\"", "\"노래방 가면 리모컨은 제가 먼저 잡아요. 국룰이니까요.\"", "\"그 시절엔 이 노래 하나로 밤을 새웠어요. 지금도 느낌이 살아요.\""],
    howToDeal: ["노래방에선 첫 곡은 양보하고, 두 번째 곡부터 신청해요.", "옛날 노래 한 곡 들려주세요로 먼저 부탁하면 분위기가 좋아져요."],
    escapeTip: "신곡을 틀어 달라는 후배 말에는 한 곡쯤 들어 보세요.\n그 시절 노래가 최고라는 말은 한 번만 말하고 웃어 넘겨요.",
    encyclopediaSummary: "ESFP의 꼰대력이 정점에 오르면 노래방의 전설이 되어 리모컨을 먼저 잡는다. 신곡을 원하는 후배 앞에서도 옛 명곡 한 곡을 먼저 불러 주는 것이 이제 팀의 국룰이 되었다. 처음엔 반신반의하던 후배들도 어느새 그 노래를 따라 부르고 있다.",
  },
  "ENFP:escape": {
    quotes: ["\"와, 그거 완전 좋아요! 저도 예전에 그런 생각 했어요!\"", "\"아이디어가 샘솟는데, 오늘은 여기까지 정리해 둘게요.\"", "\"회식이든 각자 퇴근이든 다 좋아요. 여러분 편한 대로 해요!\""],
    howToDeal: ["새 아이디어에는 일단 좋아요로 받아 주고, 정리는 함께 해요.", "아이디어가 많으면 가장 먼저 할 하나만 골라 제안해 봐요."],
    escapeTip: "아이디어가 떠올라도 지금 해야 할 일부터 끝내 보세요.\n후배가 정리하는 걸 도와주면 팀 전체가 훨씬 즐거워져요.",
    encyclopediaSummary: "ENFP는 아이디어와 텐션이 넘쳐 어디서든 분위기 메이커가 되는 유형이다. 이 시기의 ENFP는 어떤 아이디어가 와도 일단 신나하고, 후배들이 편하게 의견을 낼 수 있게 해 준다. 다만 아이디어가 넘쳐서 정리는 다음 사람 몫이 되는 게 작은 흠이다.",
  },
  "ENFP:mild": {
    quotes: ["\"자는데 생각났는데... 이거 내일 해 보면 좋겠는데요 (새벽 1시 12분)\"", "\"어제 얘기한 그거 기억나요? 제가 다시 정리해 봤어요.\"", "\"이 아이디어, 나만 좋은 건지 모르겠어서 한번 물어봐요.\""],
    howToDeal: ["새벽 카톡에는 다음 날 아침에 답하고, 의견은 한 줄로 정리해 답해요.", "이 선배의 아이디어 중 하나만 골라 이거부터 해 봐요라고 말해요."],
    escapeTip: "새벽에 떠오른 생각은 메모만 해 두고 아침에 다시 보세요.\n아이디어를 꺼내기 전에 상대가 바쁜지 한 번 확인해요.",
    encyclopediaSummary: "ENFP가 은근꼰대가 되는 모습은 한밤중에 올라오는 카톡에서 드러난다. 잠들기 직전 떠오른 생각을 못 참고 보내지만, 막상 열어 보면 쓸 만한 아이디어라 아침마다 감탄이 나온다. 늦은 시간에 보낸 데 대한 미안함은 읽음 표시로만 조용히 전한다.",
  },
  "ENFP:fact": {
    quotes: ["\"그거 좋은 계획인데요, 첫 단계는 언제부터 할 거예요?\"", "\"꿈은 좋은데 마감이 없으면 안 돼요. 이번 주 목요일까지 어때요?\"", "\"와 대박! 그럼 오늘 당장 할 수 있는 거 하나만 정해요.\""],
    howToDeal: ["꿈 이야기가 나오면 첫 단계와 마감을 함께 적어 두라고 말해요.", "열정에 휩쓸리지 않게 이번 주에 할 일 세 개만 정리해 공유해요."],
    escapeTip: "꿈을 꺾지 않으면서도 구체적인 다음 행동을 하나만 같이 정해 주세요.\n열정이 식은 뒤에 남는 일정표까지 챙겨 주면 더 좋아요.",
    encyclopediaSummary: "ENFP의 팩폭은 따뜻한 응원 뒤에 날아오는 질문에서 시작된다. 꿈을 키워 주다가도 첫 단계와 마감을 묻는 순간만큼은 누구보다 현실적이다. 웃음이 남은 대화지만 이상하게 다음 날 일정표가 진짜로 채워진다.",
  },
  "ENFP:fossil": {
    quotes: ["\"제가 신입 때 이랬어요. 너희도 이렇게 지치면 안 돼요!\"", "\"그 시절 이야기를 하면 밤이 새는데, 오늘은 삼십 분만 할게요.\"", "\"누구든 5분만 이야기해 봐요. 제가 다 품어 줄게요.\""],
    howToDeal: ["전설의 텐션은 함께 즐기되, 해산 시간은 미리 정해 두고 시작해요.", "옛날 이야기가 길어지면 그때 얘기 다음에 더 들려주세요로 끊어요."],
    escapeTip: "모두를 아우르려다 지치지 않게, 오늘은 한 사람의 이야기부터 들어 보세요.\n옛날 이야기를 예능처럼 풀더라도 후배의 이야기 순서를 먼저 챙겨요.",
    encyclopediaSummary: "ENFP의 꼰대력이 정점에 오르면 회사에서 모르는 사람이 없는 전설의 텐션이 된다. 옛이야기를 예능처럼 펼치는 솜씨에 신입들도 어느새 고개를 끄덕이며 빠져든다. 그 유쾌함이 어디서 오는지는 본인도 설명하지 못한다.",
  },
  "ENTP:escape": {
    quotes: ["\"왜 그렇게 생각했어요? 오, 괜찮은데요?\"", "\"반대하려는 건 아니고요, 그냥 다른 쪽도 궁금해서요.\"", "\"그 의견 좋은데, 한 가지 더 궁금한 게 있어요.\""],
    howToDeal: ["질문이 반대가 아니라 호기심이라는 걸 알면 대화가 훨씬 즐거워져요.", "반대 의견이 나오면 그럼 이렇게 하면 어때요로 내 의견을 보태요."],
    escapeTip: "토론을 시작하기 전에 지금 상대가 대화할 여유가 있는지 먼저 물어보세요.\n이기는 질문보다 진심으로 궁금한 질문을 꼭 던져 보세요.",
    encyclopediaSummary: "ENTP는 반대편에서 생각해 보는 것을 즐기는 토론형 유형이다. 이 시기의 ENTP는 후배의 의견에 반대부터 하지 않으려 조심하면서도 질문을 통해 대화를 키운다. 가끔 장난이 지나쳐 선배, 진심이에요라는 말을 듣는다.",
  },
  "ENTP:mild": {
    quotes: ["\"아니, 일부러 반대한 건 아니고... 반대해 봤어요.\"", "\"아이디어는 좋은데요, 반대 상황도 한번 생각해 봐요.\"", "\"그거 흥미로운데, 혹시 반대 의견은 들어 봤어요?\""],
    howToDeal: ["반대 의견을 던질 때는 테스트 삼아 한번이라고 웃으며 받아요.", "이 선배가 반대해 봤다고 하면 내 논거를 한 줄로 정리해 보여요."],
    escapeTip: "반대 의견을 말하기 전에 상대 의견 중 좋은 점을 먼저 말해 보세요.\n회의를 뒤집어 놓는 장난은 한 번만, 그리고 웃을 때만 해요.",
    encyclopediaSummary: "ENTP가 은근꼰대가 되는 순간은 아이디어를 듣자마자 반대편에서 생각하기 시작할 때다. 그게 꼰대질이 아니라 두뇌 스위치라서 후배들도 조금씩 적응한다. 가끔 진짜 반대인 척해서 회의를 뒤집어 놓기도 한다.",
  },
  "ENTP:fact": {
    quotes: ["\"그래서 그 논거는 그게 다예요? 하나 더 있는데요.\"", "\"그 주장이면 반대 사례 세 개는 준비해 와야죠.\"", "\"회의 잡았어요. 오늘 반대 의견으로 토론해 봐요.\""],
    howToDeal: ["논쟁에서 지더라도 좋은 포인트였어요라고 받아 주면 금방 친해져요.", "토론이 길어지면 결론은 이렇게 정리하죠로 방향을 잡아 줘요."],
    escapeTip: "이기는 토론이 아니라 상대가 편해지는 대화를 목표로 해 보세요.\n반박을 하기 전에 상대의 말을 요약해서 확인해 주세요.",
    encyclopediaSummary: "ENTP의 팩폭은 회의에서 상대의 논리를 반박하며 시작된다. 이긴 직후에는 그래도 네 포인트 좋았어라며 상대를 살려 주는 여유가 있다. 당하지만 않으면 꽤 유쾌한 상대지만, 당하면 하루 종일 그 장면이 떠오른다.",
  },
  "ENTP:fossil": {
    quotes: ["\"제가 왜 반대하는지 알죠? 이 회의에서 제가 안 틀린 적 없어요.\"", "\"새 제안이 나오면 반대 의견부터 준비해 두는 게 기본이에요.\"", "\"그 아이디어, 제가 20년 전에 이미 반대했던 건데요.\""],
    howToDeal: ["반대 의견이 나오면 그럼 어떤 조건이면 가능한가요를 먼저 물어요.", "이 선배의 반대 의견은 한 번은 맞으니, 불편해도 핵심만 기록해 둬요."],
    escapeTip: "반대할 이유가 명확해도, 상대가 먼저 아이디어를 펼칠 시간을 주세요.\n내가 안 틀렸다는 말보다 다 같이 한번 검증해 보자로 바꿔요.",
    encyclopediaSummary: "ENTP의 꼰대력이 정점에 오르면 조직 최고의 반대 의견이 된다. 새 제안이 나오기 무섭게 반대 의견을 준비해 두는데, 그 반대가 꼭 한 번은 맞아서 아무도 무시하지 못한다. 후배들은 농담 반 존경 반으로 전설의 반대파라 부른다.",
  },
  "ESTJ:escape": {
    quotes: ["\"담당만 딱 정하자고요. 그럼 다들 퇴근할 수 있어요.\"", "\"회의록은 제가 정리할게요. 다들 가서 쉬세요.\"", "\"이번 일은 내가 맡을게요. 여러분은 맡은 일만 하면 돼요.\""],
    howToDeal: ["업무 분장이 나오면 제가 맡을 부분은 여기까지라고 확인해 둬요.", "분장이 명확할수록 이 선배는 신뢰하니, 역할 표를 적어 공유해요."],
    escapeTip: "분장을 정할 때도 상대가 어떤 일을 좋아하는지 한 번 물어보세요.\n내가 정한다가 아니라 같이 정한다는 말을 먼저 꺼내요.",
    encyclopediaSummary: "ESTJ는 일의 기준과 분장을 분명히 해 팀을 굴러가게 하는 관리자형 유형이다. 이 시기의 ESTJ는 지시처럼 들리지만 막상 해 보면 후배의 시간을 아껴 주는 구조를 만든다. 말투만 부드럽게 하려는 노력이 티가 나는 것이 귀엽다.",
  },
  "ESTJ:mild": {
    quotes: ["\"보고는 세 줄이면 돼요. 근데 양식은 지켜 주면 좋겠어요.\"", "\"보고서에 날짜 하나만 빠졌어요. 다음부터는 챙겨 주면 좋죠.\"", "\"업무 분장표 보내 드릴게요. 크게 어렵지 않아요.\""],
    howToDeal: ["보고 양식을 미리 받아서 첫 줄에 결론·담당·기한을 맞춰 써요.", "양식이 조금 불편하면 이렇게 바꿔도 될까요로 한 번만 물어봐요."],
    escapeTip: "양식을 지키라고 할 때는 왜 그 양식이 필요한지도 함께 설명해 주세요.\n후배가 자기 방식을 쓸 여지를 한 칸쯤은 남겨 두세요.",
    encyclopediaSummary: "ESTJ가 은근꼰대가 되는 순간은 정중한 요청 속에 기준이 살짝 숨어 있을 때다. 말끝은 부드럽지만 양식과 형식에 대한 고집은 어김없이 드러난다. 그 결과 후배들은 자연스럽게 이 선배의 양식을 몸에 익히게 된다.",
  },
  "ESTJ:fact": {
    quotes: ["\"회의록은 제 기억이 아니라 팀의 기억이에요. 지금 쓰죠.\"", "\"담당자를 정하지 않은 결정은 결정이 아니에요. 누가 해요?\"", "\"보고가 늦으면 일도 늦어요. 마감 전에 중간 보고부터 해요.\""],
    howToDeal: ["회의록은 회의 끝나기 전에 쓰고, 결정·담당·기한을 눈으로 확인해요.", "네, 지금 정리해서 보내 드리겠습니다로 바로 움직이면 신뢰를 얻어요."],
    escapeTip: "기준을 세우기 전에 팀이 실제로 어떻게 일하는지 먼저 지켜보세요.\n지적한 뒤에는 잘하고 있어요라는 한마디를 꼭 덧붙여요.",
    encyclopediaSummary: "ESTJ의 팩폭은 결정이 나오는 자리에서 바로 나온다. 회의록을 그 자리에서 쓰게 하고, 담당자를 정하지 않은 결정은 결정이 아니라고 잘라 말한다. 번거로워 보이지만 나중에 책임 소재를 둘러싼 다툼을 미리 막아 주는 덕에 사실 고맙다.",
  },
  "ESTJ:fossil": {
    quotes: ["\"책상이 어지러우면 업무도 어지러워요. 지금 정리해요.\"", "\"매일 아침 9시 정각에 자리 정리 점검할게요.\"", "\"제가 정한 규율은 다 이유가 있어요. 다들 따라야 해요.\""],
    howToDeal: ["책상과 출근 시간만 맞춰 두면 대부분의 잔소리는 피할 수 있어요.", "정리 지적이 나오면 네, 지금 정리하겠습니다로 웃으며 따르면 금방 끝나요."],
    escapeTip: "규율을 강조하기 전에 오늘 팀이 무엇을 이루었는지 먼저 챙겨 보세요.\n내 서랍처럼, 모두에게 완벽한 기준을 요구하지 않도록 해요.",
    encyclopediaSummary: "ESTJ의 꼰대력이 끝까지 오르면 책상 정리부터 시작하는 규율의 화신이 된다. 후배의 책상 모서리까지 눈에 들어와서 슬쩍 손을 보게 만들지만, 정작 본인 서랍은 수상하게 정리가 안 되어 있다. 그게 이 유형의 유일한 반전 매력이다.",
  },
  "ESFJ:escape": {
    quotes: ["\"그날 안 되는 사람 있으면 모임은 다음에 하는 걸로 해요!\"", "\"각자 일정이 우선이죠. 제가 다음에 다시 잡을게요.\"", "\"다 같이 어디 가자는 말, 이번엔 여러분이 정해요.\""],
    howToDeal: ["모임이 잡히면 그날은 일정이 있어서라고 솔직하게 말해도 괜찮아요.", "이 선배가 일정을 물어보면 먼저 내 계획을 공유하면 편해져요."],
    escapeTip: "모임을 잡기 전에 참석자 한 명 한 명의 일정을 먼저 물어보세요.\n모두 함께하지 못해도 다음을 기약하면 그것으로 충분해요.",
    encyclopediaSummary: "ESFJ는 사람과 사람 사이를 잇는 인맥의 중심에 서는 유형이다. 이 시기의 ESFJ는 모임을 좋아하면서도 후배의 저녁 일정을 먼저 물어본다. 함께하는 것과 각자의 시간을 둘 다 챙기려는 센스 덕에 팀 분위기가 밝다.",
  },
  "ESFJ:mild": {
    quotes: ["\"그거 축의금은 언제 줘야 돼요? 제가 알려 줄게요.\"", "\"기념일이 다음 주던데, 잊지 말고 챙겨요.\"", "\"단체 사진 찍는 거 잊지 마요. 나중에 다들 아쉬워해요.\""],
    howToDeal: ["경조사 안내는 고맙게 받아 두고, 내 일정과 양식대로 맞춰 챙겨요.", "챙겨 주셔서 고마워요 한마디를 먼저 건네면 기분 좋게 도와줘요."],
    escapeTip: "알려 주고 싶은 건 한 번만 말하고, 그 뒤는 상대 선택으로 남겨요.\n경조사 일정을 외우기보다 상대가 알려 주길 기다려 보세요.",
    encyclopediaSummary: "ESFJ가 은근꼰대가 되는 모습은 서랍 속 봉투와 경조사 일정표에서 드러난다. 때로는 챙김이 과해서 부담스럽지만, 알려 주는 정보만큼은 정확해서 결국 고마운 존재가 된다. 문제는 후배의 기념일까지 전부 기억한다는 점이다.",
  },
  "ESFJ:fact": {
    quotes: ["\"오늘 점심에 그 사람이랑 밥 먹었죠? 무슨 얘기 했어요?\"", "\"팀 분위기가 어수선해요. 누구랑 무슨 일 있었는지 말해 봐요.\"", "\"그 사람이랑은 선을 지키는 게 좋겠어요. 제가 다 봐요.\""],
    howToDeal: ["점심 이야기는 가볍게 넘기고, 중요한 건 저는 괜찮아요로 선을 지켜요.", "이 선배의 정보망을 빌려 갈등은 미리 조심스럽게 정리해 달라고 해요."],
    escapeTip: "사람들 사이의 일을 캐묻기 전에, 직접 해결할 기회를 남겨 주세요.\n내가 아는 정보를 다 말하지 않는다는 것도 다정함이에요.",
    encyclopediaSummary: "ESFJ의 팩폭은 팀의 인간관계를 꿰고 있기 때문에 가능하다. 어디서 누구와 밥을 먹었는지까지 환하게 알고 있고, 그 정보로 갈등의 싹을 미리 잘라 내기도 한다. 다만 아는 게 너무 많아서 가끔은 그 정보량에 후배들이 움찔하게 된다.",
  },
  "ESFJ:fossil": {
    quotes: ["\"우리 팀 경조사는 제가 다 알아요. 지난 10년 것까지요.\"", "\"들어오면 다 알려 줄게요. 수첩에 다 적어 뒀어요.\"", "\"이 모임은 제가 정한 순서대로 해요. 다들 경험 있잖아요.\""],
    howToDeal: ["수첩 같은 기억력에 감탄해 주고, 내 일정은 직접 챙기겠다고 말해요.", "모임 순서는 한 번 양보하고, 다음 순서는 내가 정해 보겠다고 해요."],
    escapeTip: "인맥을 챙겨 주는 것도 좋지만, 이제 후배들이 스스로 꾸려 가게 맡겨 보세요.\n수첩에 없는 오늘의 일에도 관심을 한 번쯤 기울여 보세요.",
    encyclopediaSummary: "ESFJ의 꼰대력이 정점에 오르면 경조사와 모임을 총괄하는 인맥의 화석이 된다. 신입이 자리 잡자마자 수첩을 꺼내며 모든 걸 알려 주겠다고 나서는 모습에 주변은 숨을 죽인다. 오래된 팀원의 연락처까지 빼곡한 그 수첩은 사실상 살아 있는 조직 연감이다.",
  },
  "ENFJ:escape": {
    quotes: ["\"네가 어떤 방향으로 가고 싶은지 먼저 말해 줘.\"", "\"네 속도대로 해도 돼. 나는 옆에서 응원할게.\"", "\"잘하고 있어요. 오늘은 인정받아도 충분해요.\""],
    howToDeal: ["성장 조언을 해 주면 고맙다고 말하고, 내 속도가 있다는 걸 알려요.", "이 선배가 응원해 줄 때는 같이 점검해 주세요로 하나씩만 부탁해요."],
    escapeTip: "후배가 무엇을 원하는지 먼저 물어보고 조언을 꺼내세요.\n너는 될 수 있어보다 지금은 어떤 게 어려워를 먼저 말해요.",
    encyclopediaSummary: "ENFJ는 후배가 아직 스스로 믿지 못하는 가능성까지 먼저 발견해 주는 유형이다. 조언을 건넬 때도 허락을 구하듯 조심스럽게 말을 꺼내 부담을 덜어 준다. 정말 필요할 때는 망설임 없이 곁을 내주는 덕에 오래 기억되는 선배가 된다.",
  },
  "ENFJ:mild": {
    quotes: ["\"잘하고 있어요! ...근데 한 번만 더 해 볼래요?\"", "\"네가 이걸 해내면 분명 성장할 거야. 믿어요.\"", "\"오늘도 고생했어요. 한 가지만 더 점검하고 마무리해요.\""],
    howToDeal: ["격려가 부담으로 느껴지면 지금은 여기까지가 한계예요라고 말해요.", "네 덕분에 해냈어요라고 감사를 먼저 전하면 요구 수준이 조절돼요."],
    escapeTip: "응원이 압박이 되지 않게 한 번만 더라는 말은 한 번만 세어 보세요.\n후배의 속도가 느려도 마음의 준비가 될 때까지 기다려요.",
    encyclopediaSummary: "ENFJ가 은근꼰대가 되는 순간은 격려가 은근히 압박으로 바뀔 때다. 잘하고 있어를 다섯 번 말하면 후배는 거절하지 못하고 한 번 더 하게 된다. 그게 놀랍게도 좋은 결과로 돌아오지만, 가끔은 꾹 참아 주는 것도 필요하다.",
  },
  "ENFJ:fact": {
    quotes: ["\"지금 이거 말해 주는 거예요, 제 경험으로는 정말 중요해요.\"", "\"너는 이 일을 더 크게 해낼 수 있어요. 지금이 기회예요.\"", "\"그건 네 경력에 도움이 안 돼요. 내가 본 길로 가요.\""],
    howToDeal: ["인생 조언이 시작되면 핵심을 적어 두고 한 가지씩만 해 볼게요로 조절해요.", "조언이 끝나면 정말 필요한 말이었어요라고 감사를 전해 줘요."],
    escapeTip: "조언을 하기 전에 지금 들어도 될까요라고 먼저 물어보세요.\n삼십 분 이야기를 세 문장으로 요약하는 연습을 해 보세요.",
    encyclopediaSummary: "ENFJ의 팩폭은 상담이 어느새 진로 특강으로 바뀌는 순간 시작된다. 경험담을 구체적으로 풀어내서 시간이 길어도 지루할 틈이 없다. 대화가 끝난 뒤 후배의 마음에는 감사함과 함께 알 수 없는 피로감이 남는다.",
  },
  "ENFJ:fossil": {
    quotes: ["\"10년 뒤에 어디에 있고 싶어요? 지금 정해 둬요.\"", "\"입사 첫날이 지나가면 다시 물어볼 기회가 없어요. 지금 답해요.\"", "\"내가 봐 온 사람들은 다 인생 목표를 적어 뒀어요. 너도요.\""],
    howToDeal: ["인생 목표 질문에는 아직 알아 가는 중이에요라고 솔직하게 답해요.", "이 선배가 노트를 주면 한 줄이라도 적어 두고, 나중에 다시 이야기해요."],
    escapeTip: "후배의 인생 목표를 묻기 전에, 그들 하루가 어떤지 먼저 들어 보세요.\n정해 준 길보다 후배가 스스로 찾아가는 길을 응원해 주세요.",
    encyclopediaSummary: "ENFJ의 꼰대력이 정점에 오르면 입사 첫날부터 인생 목표를 묻는 전설의 멘토가 된다. 그 말이 부담스럽다가도 몇 년 뒤 돌아보면 먼저 묻는 사람은 그뿐이었다는 걸 알게 된다. 사무실에서 나오면 다들 입사 목표가 적힌 노트를 한 권씩 들고 있다.",
  },
  "ENTJ:escape": {
    quotes: ["\"결과만 정해 주면 과정은 네가 짜요.\"", "\"중간 보고는 다섯 줄이면 돼요. 나머지는 알아서 해요.\"", "\"이번엔 네가 방향을 정해 봐요. 나는 뒤에서 받칠게요.\""],
    howToDeal: ["목표를 받으면 이 정도로 잡겠다고 내 기준을 확인시켜 둬요.", "중간 보고는 짧게라도 미리 해 두면 팀의 신뢰가 쌓여요."],
    escapeTip: "결과를 맡겼으면 중간에 자꾸 끼어들지 말고 기다려 보세요.\n내 방식이 빠르다 싶어도 한 번은 상대의 속도를 믿어요.",
    encyclopediaSummary: "ENTJ는 목표를 정하면 끝까지 밀어붙이는 추진력의 유형이다. 이 시기의 ENTJ는 목표와 권한을 동시에 주어 후배가 성장하게 만들고, 잘 굴러가면 회의 시간도 줄여 준다. 대신 중간 보고를 빼먹으면 어김없이 불려 간다.",
  },
  "ENTJ:mild": {
    quotes: ["\"일정표는 보냈어요. 이 정도는 기본 아닐까요?\"", "\"이번 주 안에 끝낼 수 있죠? 저는 가능하다고 보고요.\"", "\"조금만 더 앞당겨 보면 여유가 생길 것 같지 않아요?\""],
    howToDeal: ["가능한 일정과 어려운 부분을 숫자로 정리해 바로 답해요.", "보내 온 일정표에는 내가 실제로 쓸 시간을 표시해 회신해요."],
    escapeTip: "기본이라는 말이 상대에겐 부담이 될 수 있음을 기억하세요.\n일정을 정할 때 상대의 업무량도 함께 넣어 계산해 보세요.",
    encyclopediaSummary: "ENTJ가 은근꼰대가 되는 순간은 일정표와 함께 건네는 짧은 한마디에서 드러난다. 기대치가 높은 만큼 후배가 크게 성장한다는 점은 모두가 인정한다. 그래도 기본이라는 표현이 은근히 어깨를 무겁게 만드는 것은 착각이 아니다.",
  },
  "ENTJ:fact": {
    quotes: ["\"금요일이요? 그럼 목요일 저녁까지로 앞당기죠, 되잖아요?\"", "\"지금 회의에서 결론 안 내면 다음 주엔 더 늦어져요. 오늘 정해요.\"", "\"가능하다고 했으면 해내야죠. 도움이 필요하면 지금 말해요.\""],
    howToDeal: ["데드라인을 당기자고 하면 이 정도면 가능하다는 근거를 제시해요.", "필요한 지원을 미리 목록으로 만들어 요청하면 압박이 줄어요."],
    escapeTip: "일정을 앞당기기 전에 팀원의 업무량부터 확인해 주세요.\n왜 안 하냐고 묻기 전에, 무엇이 필요한지 먼저 물어요.",
    encyclopediaSummary: "ENTJ의 팩폭은 마감을 앞당기고도 해낼 수 있겠냐고 되묻는 데서 나온다. 처음에는 무리하다고 느끼지만 막상 끝내고 나면 스스로에 대한 믿음이 커진다. 그러다 보면 다음번에는 후배 쪽에서 먼저 일정을 당겨 제안하게 된다.",
  },
  "ENTJ:fossil": {
    quotes: ["\"내가 왜 말하는지 알죠? 그 한마디에 다들 엎드려요.\"", "\"이번 분기 방향은 내가 정해요. 이견이 있으면 나중에 받아요.\"", "\"회의실 들어가기 전에 다들 마음 단단히 먹어요. 오늘 길게 봐요.\""],
    howToDeal: ["방향이 정해지면 일단 받아들이고, 세부는 제가 맡아 조정하겠다고 해요.", "의견을 낼 때는 반대가 아니라 더 나은 실행안으로 제안해요."],
    escapeTip: "카리스마에 기대기보다, 팀원이 먼저 말할 수 있는 자리를 만들어 보세요.\n내 방향이 틀렸을 때를 떠올리고 다른 안을 들어 주세요.",
    encyclopediaSummary: "ENTJ의 꼰대력이 정점에 오르면 회의실 문을 여는 것만으로 공기가 바뀌는 카리스마 화석이 된다. 말 한 번에 팀의 방향이 정해지고, 틀린 적이 거의 없어 아무도 토를 달지 못한다. 후배들은 속으로 전설이라 부르지만 앞에서는 함부로 말하지 못한다.",
  },
};

/** 64개 카드 = 기존 카드 + v0.2 확장 필드. */
export const RESULT_CARDS: Record<ResultCardKey, ResultCard> = Object.fromEntries(
  (Object.keys(BASE_CARDS) as ResultCardKey[]).map((key) => [
    key,
    { ...BASE_CARDS[key], ...CARD_EXTENSIONS[key] },
  ]),
) as Record<ResultCardKey, ResultCard>;

/** 64개 카드 배열 (순회용). */
export const RESULT_CARD_LIST: readonly ResultCard[] = Object.values(RESULT_CARDS);

/** `${mbti}:${band}` 조회. 존재하지 않으면 undefined. */
export function getResultCard(mbti: MbtiType, band: BandId): ResultCard {
  return RESULT_CARDS[`${mbti}:${band}`];
}
