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

export const RESULT_CARDS: Record<ResultCardKey, ResultCard> = {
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

/** 64개 카드 배열 (순회용). */
export const RESULT_CARD_LIST: readonly ResultCard[] = Object.values(RESULT_CARDS);

/** `${mbti}:${band}` 조회. 존재하지 않으면 undefined. */
export function getResultCard(mbti: MbtiType, band: BandId): ResultCard {
  return RESULT_CARDS[`${mbti}:${band}`];
}
