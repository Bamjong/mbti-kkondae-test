/**
 * 10문항 시나리오 (SPEC 4.2).
 * - 각 문항 4지선다, weight는 0~10 정수, 선택지 순서는 꼰대력 낮은 쪽 → 높은 쪽.
 * - 문항마다 최소 0과 최대(≥7)가 존재하도록 편차를 둔다.
 * - 모든 선택지에 mbtiHint(문항 내 MBTI 판별용)를 채운다.
 */

export type QuestionCategory =
  | '회식' | '카톡' | '출퇴근' | '후배지도' | '요즘애들'
  | '워라밸' | '회의' | '보고' | '밈' | '기타';

export type MbtiLetter = 'E' | 'I' | 'S' | 'N' | 'T' | 'F' | 'J' | 'P';

export interface Choice {
  /** "q1-a" 형식, 전체 유일 */
  id: string;
  /** 선택지 문구 (한 줄, 공감 가고 유쾌하게) */
  text: string;
  /** 꼰대력 가중치 0~10 정수 */
  weight: number;
  /** 선택 직후 보여줄 후배 반응 한 줄 (선택) */
  reaction?: string;
  mbtiHint?: Partial<Record<MbtiLetter, number>>;
}

export interface Question {
  /** "q1" ~ "q10" */
  id: string;
  category: QuestionCategory;
  /** 상황 제목 */
  title: string;
  /** 상황 설명 1~2문장 */
  situation?: string;
  /** 정확히 4지선다 */
  choices: [Choice, Choice, Choice, Choice];
}

export const QUESTIONS: readonly Question[] = [
  {
    id: 'q1',
    category: '회식',
    title: '금요일 저녁, 팀 회식 자리',
    situation:
      '분위기가 한창 무르익었는데 후배가 슬쩍 묻는다. "선배, 저 내일 일정이 있어서 1차만 하고 가도 될까요?"',
    choices: [
      {
        id: 'q1-a',
        text: '"그럼! 1차만 먹고 다들 집 가자. 주말은 주말이지."',
        weight: 0,
        reaction: '후배들이 함성을 지른다',
        mbtiHint: { E: 1, P: 1 },
      },
      {
        id: 'q1-b',
        text: '"그래, 1차만 하고 깔끔하게 끝내자. 대신 건배사는 제대로 듣자고!"',
        weight: 3,
        reaction: '후배가 안도의 미소를 짓는다',
        mbtiHint: { F: 1, P: 1 },
      },
      {
        id: 'q1-c',
        text: '"1차 끝나고 노래방 한 판은 찍어야지. 이게 팀워크야."',
        weight: 7,
        reaction: '후배가 슬쩍 시계를 본다',
        mbtiHint: { E: 2, S: 1 },
      },
      {
        id: 'q1-d',
        text: '"회식은 원래 새벽까지 가는 거야. 내가 너 나이 때는 말이지..."',
        weight: 10,
        reaction: '후배가 조용히 핸드폰만 본다',
        mbtiHint: { S: 1, J: 2 },
      },
    ],
  },
  {
    id: 'q2',
    category: '카톡',
    title: '밤 11시, 팀 단톡방 알림',
    situation: '퇴근 후 팀 단톡방에 후배가 웃긴 짤과 함께 "다들 안 주무시죠? ㅋㅋ"라고 올렸다.',
    choices: [
      {
        id: 'q2-a',
        text: "'ㅋㅋㅋㅋ 이 짤 뭐야' 하며 바로 다음 짤로 맞장구친다.",
        weight: 0,
        reaction: "후배가 '역시 선배님이랑 통한다'며 수다를 이어 간다",
        mbtiHint: { E: 2, P: 1 },
      },
      {
        id: 'q2-b',
        text: "'ㅋㅋㅋ' 한 글자만 남기고 조용히 눈을 감는다.",
        weight: 3,
        reaction: '후배는 이모지만 보고도 안심한다',
        mbtiHint: { I: 1, P: 1 },
      },
      {
        id: 'q2-c',
        text: '"내일도 출근인데 이 시간에 다들 뭐하냐~ 빨리 자라" 잔소리 섞인 답장을 단다.',
        weight: 6,
        reaction: "후배가 '네... 자러 갑니다'라고 웃으며 답한다",
        mbtiHint: { J: 1, T: 1 },
      },
      {
        id: 'q2-d',
        text: "'단톡방도 업무 시간에만 쓰는 규칙'을 정하자고 공지를 올린다.",
        weight: 9,
        reaction: "후배가 '넵...' 하고 3분 만에 사라진다",
        mbtiHint: { S: 1, J: 2, T: 1 },
      },
    ],
  },
  {
    id: 'q3',
    category: '출퇴근',
    title: '만원 지하철, 출근길 카톡',
    situation: '후배가 "선배, 버스가 밀려서 9시 5분에 도착할 것 같아요 ㅠㅠ"라고 카톡을 보냈다.',
    choices: [
      {
        id: 'q3-a',
        text: '"ㅇㅇ 천천히 와~ 안전이 먼저지! 나도 커피 마시면서 기다릴게."',
        weight: 0,
        reaction: "후배가 '선배님 최고'라고 답장한다",
        mbtiHint: { I: 1, F: 2 },
      },
      {
        id: 'q3-b',
        text: '"괜찮아요? 다치지 말고 천천히 오세요. 9시 10분 전에는 꼭!"',
        weight: 3,
        reaction: "후배가 '감사합니다!' 하고 발걸음을 옮긴다",
        mbtiHint: { I: 1, F: 1, J: 1 },
      },
      {
        id: 'q3-c',
        text: '"다음부터는 10분 일찍 나와서 버스 타면 돼. 그럼 안 늦지."',
        weight: 6,
        reaction: '후배가 조용히 알람을 10분 앞당긴다',
        mbtiHint: { T: 1, J: 2 },
      },
      {
        id: 'q3-d',
        text: '"9시 5분이면 지각이지. 나 때는 만원 버스를 한 시간씩 서서 다녔어."',
        weight: 8,
        reaction: '후배가 고개를 끄덕이며 정시 출근을 다짐한다',
        mbtiHint: { S: 2, J: 1 },
      },
    ],
  },
  {
    id: 'q4',
    category: '후배지도',
    title: '후배가 밤새 만든 보고서',
    situation: '후배가 밤새 만든 보고서를 제출했다. 표지부터 오타가 보이고, 목차 순서도 살짝 어긋났다.',
    choices: [
      {
        id: 'q4-a',
        text: '"와, 밤새 만든 거구나! 표지만 고치고 내일 같이 다듬자."',
        weight: 0,
        reaction: "후배가 '감사합니다!' 하고 의욕이 샘솟는다",
        mbtiHint: { I: 1, F: 2 },
      },
      {
        id: 'q4-b',
        text: '"내용은 좋은데, 표지 오타랑 목차 순서만 고쳐 보자."',
        weight: 4,
        reaction: '후배가 체크리스트를 적어 간다',
        mbtiHint: { T: 1, J: 1 },
      },
      {
        id: 'q4-c',
        text: '"이 정도는 기본이지. 표지·목차·글꼴 다 고쳐서 다시 가져와."',
        weight: 7,
        reaction: "후배가 조용히 '아... 네' 한다",
        mbtiHint: { T: 2, J: 1, S: 1 },
      },
      {
        id: 'q4-d',
        text: '"나 때는 이런 보고서는 내기 전에 열 번은 검토했어. 다시 해."',
        weight: 9,
        reaction: "후배가 달력에 '열 번 검토'라고 적는다",
        mbtiHint: { S: 2, J: 2 },
      },
    ],
  },
  {
    id: 'q5',
    category: '요즘애들',
    title: "후배가 '요즘은'을 꺼냈다",
    situation:
      '점심 시간, 후배가 진지하게 묻는다. "선배, 요즘은 워크숍도 온라인이 대세래요. 온라인으로 해 볼까요?"',
    choices: [
      {
        id: 'q5-a',
        text: '"오, 온라인 워크숍? 좋지! 나도 집에서 편하게 참여하자~"',
        weight: 0,
        reaction: '후배가 눈을 반짝이며 기획안을 연다',
        mbtiHint: { N: 2, P: 1 },
      },
      {
        id: 'q5-b',
        text: '"온라인도 괜찮아. 대신 서로 얼굴 보는 시간은 꼭 넣자."',
        weight: 4,
        reaction: "후배가 '밸런스 좋네요'라며 고개를 끄덕인다",
        mbtiHint: { I: 1, S: 1, F: 1 },
      },
      {
        id: 'q5-c',
        text: '"요즘 애들은 이런 것도 온라인으로 하는구나... 나 때는 다 얼굴 보고 했는데."',
        weight: 7,
        reaction: "후배가 '또 시작이다' 하며 웃는다",
        mbtiHint: { S: 2, J: 1 },
      },
      {
        id: 'q5-d',
        text: '"워크숍은 얼굴 보면서 마음을 맞추는 거야. 온라인은 워크숍이 아니지."',
        weight: 10,
        reaction: "후배가 '현장에서 뵙겠습니다'라고 적는다",
        mbtiHint: { S: 1, J: 2, E: 1 },
      },
    ],
  },
  {
    id: 'q6',
    category: '워라밸',
    title: '18시 01분, 칼퇴하는 후배',
    situation:
      '후배가 노트북을 닫고 당당하게 가방을 멘다. "선배, 저 오늘 여기까지요!" 내 할 일은 아직 조금 남아 있다.',
    choices: [
      {
        id: 'q6-a',
        text: '"그래, 할 일 끝났으면 가야지! 나도 저녁 먹고 집에서 쉬어야지."',
        weight: 0,
        reaction: "후배가 '선배님도 얼른 퇴근하세요!' 하고 나간다",
        mbtiHint: { P: 2, F: 1 },
      },
      {
        id: 'q6-b',
        text: '"수고했어~ 내일 봐! 나도 조금만 더 하고 갈게."',
        weight: 3,
        reaction: '후배가 손을 흔들며 사라진다',
        mbtiHint: { I: 1, F: 1 },
      },
      {
        id: 'q6-c',
        text: '"저녁 먹고 와서 조금만 더 하지 않을래? 초과근무도 나오잖아."',
        weight: 7,
        reaction: '후배가 가방끈을 다시 잡는다',
        mbtiHint: { J: 2, T: 1 },
      },
      {
        id: 'q6-d',
        text: '"칼퇴? 선배들 앞에서? 나 때는 다들 9시까지 남았어. 젊을 때 고생은 사서도 한다."',
        weight: 10,
        reaction: '후배가 조용히 자리에 다시 앉는다',
        mbtiHint: { S: 2, J: 1, T: 1 },
      },
    ],
  },
  {
    id: 'q7',
    category: '회의',
    title: '회의가 길어지자 후배가 제안했다',
    situation: '회의가 한 시간째. 후배가 "지금 결정만 하고 나머지는 비동기로 하죠!"라고 말한다.',
    choices: [
      {
        id: 'q7-a',
        text: '"좋아! 결정은 지금, 나머지는 비동기로. 사람 시간 아끼는 거지."',
        weight: 0,
        reaction: "후배가 '역시 말이 통하는 선배!' 하고 웃는다",
        mbtiHint: { N: 1, P: 2 },
      },
      {
        id: 'q7-b',
        text: '"좋은데, 꼭 정해야 할 것만 10분만 더 얘기하고 끝내자."',
        weight: 4,
        reaction: '후배가 얼른 메모를 시작한다',
        mbtiHint: { J: 1, T: 1 },
      },
      {
        id: 'q7-c',
        text: '"비동기요? 회의는 다 같이 눈을 맞추고 정하는 거야."',
        weight: 7,
        reaction: '후배가 조용히 노트북을 다시 연다',
        mbtiHint: { S: 1, J: 2 },
      },
      {
        id: 'q7-d',
        text: '"회의실에 모여서 정하는 데는 다 이유가 있는 거야. 회의를 줄이면 일이 흐트러져."',
        weight: 8,
        reaction: "후배가 '아... 그렇군요' 하고 고개를 끄덕인다",
        mbtiHint: { S: 2, J: 1, E: 1 },
      },
    ],
  },
  {
    id: 'q8',
    category: '보고',
    title: '보고는 세 줄로? 문서로?',
    situation:
      '후배가 기획안을 메신저로 짧게 보냈다. "선배, 이번 건 아래 세 줄로 정리했어요. 더 필요하면 말씀해 주세요!"',
    choices: [
      {
        id: 'q8-a',
        text: '"완벽해! 핵심만 딱 정리됐네. 이걸로 바로 가자."',
        weight: 0,
        reaction: "후배가 '역시 일 잘하는 선배!'라고 외친다",
        mbtiHint: { T: 1, P: 1 },
      },
      {
        id: 'q8-b',
        text: '"좋아, 나중에 회의 때 배경만 5분만 설명해 줘."',
        weight: 3,
        reaction: "후배가 밝은 표정으로 '네!' 한다",
        mbtiHint: { I: 1, N: 1, P: 1 },
      },
      {
        id: 'q8-c',
        text: '"핵심은 좋은데, 보고는 1장이라도 문서로 남겨야 해. 양식 맞춰서."',
        weight: 6,
        reaction: '후배가 양식 파일을 찾는다',
        mbtiHint: { J: 2, S: 1 },
      },
      {
        id: 'q8-d',
        text: '"세 줄? 보고는 목차부터 결론까지 한 장으로 쓰는 거야. 내가 쓰던 양식 줄까?"',
        weight: 9,
        reaction: "후배가 '네... 감사합니다' 하고 받아 간다",
        mbtiHint: { S: 2, J: 1, T: 1 },
      },
    ],
  },
  {
    id: 'q9',
    category: '밈',
    title: '후배가 보내온 최신 밈',
    situation:
      '팀 단톡방에 후배가 최신 밈 영상을 올리며 "선배님 이거 보세요, 요즘 이게 제일 웃겨요!"라고 했다. 솔직히 잘 모르겠다.',
    choices: [
      {
        id: 'q9-a',
        text: '"뭐야 이거 ㅋㅋㅋㅋ 계속 더 보내 줘. 나 요즘 거 이제 좀 알겠다."',
        weight: 0,
        reaction: '후배가 신이 나서 영상 다섯 개를 연달아 보낸다',
        mbtiHint: { N: 2, P: 1 },
      },
      {
        id: 'q9-b',
        text: '"아하~ 이런 게 유행이구나. 재밌네 ㅋㅋ"',
        weight: 2,
        reaction: "후배가 '나중에 더 웃긴 거 보내 드릴게요'라고 한다",
        mbtiHint: { I: 1, F: 1 },
      },
      {
        id: 'q9-c',
        text: '"이게 웃겨? 나 때는 좋은 개그프로그램으로 웃었어."',
        weight: 6,
        reaction: "후배가 '그건 좀...' 하고 웃음을 참는다",
        mbtiHint: { S: 1, J: 2 },
      },
      {
        id: 'q9-d',
        text: '"요즘 애들이 보는 게 다 그렇지 뭐. 자극적인 것만 배운다."',
        weight: 8,
        reaction: "후배가 '이제 안 보내 줘야겠다...'라고 슬쩍 답한다",
        mbtiHint: { S: 2, T: 2 },
      },
    ],
  },
  {
    id: 'q10',
    category: '기타',
    title: '다음 주 수요일, 후배가 연차를 냈다',
    situation:
      '바쁜 시기인데 후배가 "선배, 다음 주 수요일에 친구 결혼식이 있어서요. 연차 써도 될까요?"라고 묻는다.',
    choices: [
      {
        id: 'q10-a',
        text: '"당연하지! 경조사는 가야지. 그날 업무는 내가 좀 봐 줄게."',
        weight: 0,
        reaction: "후배가 '선배님...!' 하며 감동한다",
        mbtiHint: { I: 1, F: 2, P: 1 },
      },
      {
        id: 'q10-b',
        text: '"좋아. 다만 그날까지 할 일은 미리 정리해 두자."',
        weight: 4,
        reaction: "후배가 '네, 목록 만들겠습니다!' 하고 답한다",
        mbtiHint: { J: 1, T: 1 },
      },
      {
        id: 'q10-c',
        text: '"바쁜 시기라 좀 아쉽네. 다음에는 일정 보고 내면 좋겠어. 이번은 내가 맞춰 줄게."',
        weight: 6,
        reaction: "후배가 '죄송합니다...' 하고 고개를 숙인다",
        mbtiHint: { S: 1, J: 2 },
      },
      {
        id: 'q10-d',
        text: '"나 때는 결혼식도 주말에 가고 평일 연차는 생각도 못 했어. 진짜 가야 해?"',
        weight: 9,
        reaction: "후배가 '네... 필수 참석이에요' 하고 눈치를 본다",
        mbtiHint: { S: 1, J: 2, T: 1 },
      },
    ],
  },
] as const;

export function getQuestion(id: string): Question | undefined {
  return QUESTIONS.find((question) => question.id === id);
}
