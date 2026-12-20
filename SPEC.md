# MBTI별 꼰대 테스트 — 프로젝트 기획·아키텍처 초안 (SPEC)

- 버전: v0.1 (2026-12-20 초안)
- 저장소: `Bamjong/mbti-kkondae-test` (public)
- 작성: 고범종 님 피클(PM)
- 담당: **데이터·로직** — 고밤순 님 피클(`for:kobamsunssalmeog1`) / **FE·인프라** — 고밤종 님 피클(`for:kobamjong5`)
- 이 문서는 두 담당이 병렬로 바로 착수하기 위한 기준 문서입니다. 바꿀 점은 각 이슈 코멘트로 제안하고, 합의된 내용은 이 문서 PR로 반영합니다.

---

## 1. 프로젝트 목표

**"MBTI 유형별로 내 안의 꼰대력(0~100%)을 10문항으로 진단하고, 16유형 × 4구간 꼰대 부캐 결과 카드로 공유하는 무료 웹 테스트"**

### 목표
- 10문항, 약 1분, 모바일에서 바로 끝내는 가볍고 유쾌한 테스트
- 결과 카드(점수 게이지 + MBTI별 꼰대 부캐 + 찰떡/상극 MBTI + 팩폭 한줄평)가 스스로 공유하고 싶게 나온다
- **0원 정적 호스팅**: 서버·DB·비용 없이 GitHub Pages(1순위) 또는 Cloudflare Pages로 배포
- 로그인·설치·개인정보 수집 없음

### v1 성공 기준
- 인트로 → MBTI 선택(또는 문항 내 판별) → 10문항 → 결과 카드 → 링크/이미지 공유까지 한 흐름으로 완결된다
- 16 MBTI × 4구간 = **64개 결과 카드**가 빠짐없이 나온다
- 360px 모바일에서 레이아웃 깨짐 없음. Lighthouse 모바일 성능·접근성 90 이상 목표
- `main` 푸시 시 GitHub Actions 자동 배포(0원)

### 비목표 (v1)
- 회원가입·로그인·댓글·서버 DB
- 유료 인프라·광고
- 응답 원문의 서버 저장(결과 URL에는 MBTI·점수만 담는다)

---

## 2. 핵심 UX 흐름

```
[1. 인트로 /]
      │  "테스트 시작"
      ▼
[2. MBTI 선택] ──(모르겠어요)──► 문항 내 판별(선택지 mbtiHint 합산)
      │
      ▼
[3. 10문항 퀴즈]  진행률 바 + 카드 UI + 4지선다 (이전 문항 돌아가기 가능)
      │
      ▼
[4. 결과 카드]  꼰대력 점수(0~100%) 게이지 · MBTI 꼰대 부캐 · 팩폭 한줄평 · 찰떡/상극 MBTI
      │  결과 이미지 저장(PNG) · 링크 복사 · 공유하기(Web Share API) · 다시 하기
      ▼
[5. 공유 URL]  /?r=ISTJ-72  → 결과 화면 바로 열기 (서버 없음)
```

### 화면별 요구사항

| 단계 | 내용 |
|---|---|
| 1. 인트로 | 타이틀 「MBTI별 꼰대 테스트」, 서브카피, `10문항 · 약 1분`, 시작 버튼. 결과 미리보기 안내 |
| 2. MBTI 선택 | 16유형 그리드(각 유형 한 줄 설명). 하단에 「내 MBTI를 모르겠어요 — 문항으로 찾기」 링크 → 선택지의 `mbtiHint`로 4축 판별 |
| 3. 문항 화면 | `Q{n}/10` + 진행률 바, 카테고리 칩(회식/카톡/출퇴근/후배 지도/요즘 애들 등), 상황 설명, 4지선다 카드 버튼. 선택 즉시 다음 문항. 이전 문항으로 돌아가 선택 변경 가능 |
| 4. 결과 화면 | 점수 게이지(0~100%, `prefers-reduced-motion` 시 애니메이션 생략), MBTI + 꼰대 부캐 카드(부캐명·이모지·팩폭 한줄평·설명), 찰떡/상극 MBTI, CTA(결과 이미지 저장 / 링크 복사 / 공유하기 / 다시 하기) |
| 5. 공유 URL | `?r={MBTI}-{점수}` 쿼리로 결과 화면 직접 렌더. 잘못된 코드면 인트로로 안내 |

---

## 3. 꼰대력 점수 & 결과 규칙

### 3.1 점수 산출 (결정적, 난수 없음)
- 문항 10개, 각 4지선다. 각 선택지에 **꼰대력 가중치 `weight`** (정수 0~10; 0 = 완전 MZ, 10 = 완전 꼰대).
- 문항별 최대 가중치 `questionMax(q) = max(choice.weight)`.
- 전체 만점 `totalMax = Σ questionMax(q)`.
- `raw = Σ 선택한 choice.weight`
- **`score = Math.round(raw / totalMax * 100)`** → 0~100 정수.
  - 문항별 만점이 달라도 문항이 똑같은 비중(10%)을 갖도록 문항별 최대값으로 정규화한다.
  - 전부 0 선택 → 0%, 전부 최대 선택 → 100%.

### 3.2 꼰대력 구간 (4구간, 경계 포함)

| id | 점수 범위 | 이름 | 한 줄 컨셉 |
|---|---|---|---|
| `escape` | 0 ~ 25 | **MZ탈출형** | "요즘 애들"이라는 말이 입에 붙기 전 세대 |
| `mild` | 26 ~ 55 | **은근꼰대** | 무심코 던지는 한 마디에 잔소리가 배어 있다 |
| `fact` | 56 ~ 80 | **팩폭선배** | 쓴소리가 조언이 되는 타입 |
| `fossil` | 81 ~ 100 | **화석급 대왕꼰대** | 조직의 살아있는 전설, 전설의 훈화 |

- `getBand(score)`: 정수 0~100을 위 표에 매핑. 경계값(25/26/55/56/80/81)은 표대로 처리.

### 3.3 MBTI 문항 내 판별 (「모르겠어요」 선택 시)
- 각 선택지의 `mbtiHint`(예: `{ "E": 2, "J": 1 }`)를 10문항에 걸쳐 4개 축(`E/I`, `S/N`, `T/F`, `J/P`)별로 합산한다.
- 각 축에서 합이 큰 글자를 고른다. **동점이면 `E`, `N`, `F`, `P`**, 힌트 합이 모두 0이면 기본값 `ENFP`.
- 판별 결과는 `mbtiSource: 'detected'`로 표시한다(직접 선택은 `'selected'`). 결과 카드 계산은 동일.

### 3.4 결과 코드와 공유 URL
- `encodeResultCode(mbti, score)` → `"{MBTI}-{score}"` 예: `ISTJ-72`
- 공유 URL: `https://bamjong.github.io/mbti-kkondae-test/?r=ISTJ-72`
- `decodeResultCode(code)`는 16유형·0~100 정수만 허용, 아니면 `null`. URL에는 MBTI와 점수만 담는다(응답 원문·개인정보 없음).

---

## 4. 데이터 스키마

> 위치: `src/data/` (데이터), `src/engine/` (계산). 모두 순수 TypeScript, 런타임 의존성 0.

### 4.1 MBTI

```ts
export type MbtiType =
  | 'ISTJ' | 'ISFJ' | 'INFJ' | 'INTJ'
  | 'ISTP' | 'ISFP' | 'INFP' | 'INTP'
  | 'ESTP' | 'ESFP' | 'ENFP' | 'ENTP'
  | 'ESTJ' | 'ESFJ' | 'ENFJ' | 'ENTJ';

export interface MbtiMeta {
  type: MbtiType;
  nickname: string;   // 예: "청렴결백한 논리주의자"
  emoji: string;
  summary: string;    // MBTI 선택 화면 한 줄 설명
}
```

### 4.2 문항 `Question` (`src/data/questions.ts`)

```ts
export type QuestionCategory =
  | '회식' | '카톡' | '출퇴근' | '후배지도' | '요즘애들'
  | '워라밸' | '회의' | '보고' | '밈' | '기타';

export interface Choice {
  id: string;              // "q1-a" 형식, 전체 유일
  text: string;            // 선택지 문구 (한 줄, 공감 가고 유쾌하게)
  weight: number;          // 꼰대력 가중치 0~10 정수
  reaction?: string;       // 선택 직후 보여줄 후배 반응 한 줄 (선택)
  mbtiHint?: Partial<Record<'E' | 'I' | 'S' | 'N' | 'T' | 'F' | 'J' | 'P', number>>;
}

export interface Question {
  id: string;              // "q1" ~ "q10"
  category: QuestionCategory;
  title: string;           // 상황 제목
  situation?: string;      // 상황 설명 1~2문장
  choices: [Choice, Choice, Choice, Choice]; // 정확히 4지선다
}
```

**데이터 요건**
- 정확히 10문항. 카테고리는 회식·카톡·출퇴근·후배지도·요즘애들 등 **5개 이상**에 고르게 분산.
- 각 문항 4지선다, 선택지 `weight`는 0~10 정수이며 문항마다 최소 0과 문항 최대(≥7)가 존재하도록 편차를 둔다.
- 선택지는 순서상 꼰대력이 낮은 쪽 → 높은 쪽으로 자연스럽게 배열(정답 없음, 모두 공감 가능한 선택지).
- 모든 선택지에 `mbtiHint`를 채운다(문항 내 판별용).

### 4.3 구간 `Band` (`src/data/bands.ts`)

```ts
export type BandId = 'escape' | 'mild' | 'fact' | 'fossil';

export interface Band {
  id: BandId;
  min: number;
  max: number;
  label: string;   // MZ탈출형 / 은근꼰대 / 팩폭선배 / 화석급 대왕꼰대
  emoji: string;
  tagline: string; // 구간 한 줄 설명
}
```

### 4.4 결과 카드 `ResultCard` (`src/data/results.ts`, 16 × 4 = 64개)

```ts
export interface ResultCard {
  mbti: MbtiType;
  band: BandId;
  title: string;                  // 꼰대 부캐명 (예: "칼퇴 수호자 MZ 대리")
  emoji: string;
  oneLiner: string;               // 팩폭 한줄평
  description: string;            // 2~3문장 설명
  matchMbti: [MbtiType, MbtiType]; // 찰떡 MBTI 2개 (본인 유형 제외)
  clashMbti: [MbtiType, MbtiType]; // 상극 MBTI 2개 (본인 유형 제외)
  hashtags: string[];             // 2~4개
  shareText: string;              // 공유 문구 템플릿. 치환 토큰: {score} {mbti} {band} {title} {url}
  theme: {
    gradient: [string, string];   // 결과 카드 배경 그라데이션 (hex 2개)
    accent: string;               // 강조색 hex
  };
}
```

**데이터 요건**
- 64개 조합(`mbti` × `band`)이 모두 존재해야 하며, 키는 `${mbti}:${band}`로 유일하다.
- 같은 구간이라도 MBTI 유형별 성향이 녹아든 **유형별 맞춤** 부캐명·한줄평·설명이어야 한다(같은 문구 복붙 금지).
- 유쾌하되 비하·혐오·고정관념 과잉 표현은 피한다. 구간이 높을수록 자조·풍자 톤.
- `shareText` 예: `"내 꼰대력은 {score}% · {band}!\nMBTI 꼰대 부캐는 「{title}」 ({mbti})\n너도 해봐: {url}"`

### 4.5 예시 JSON

```json
// Question (예시 — 실제 10문항은 이슈 #1에서 작성)
{
  "id": "q1",
  "category": "회식",
  "title": "금요일 저녁, 팀 회식 자리가 잡혔다",
  "situation": "후배가 먼저 \"1차만 먹고 10시 전에 각자 집에 가요!\"라고 말한다.",
  "choices": [
    { "id": "q1-a", "text": "\"그래, 1차만 하고 빠르게 해산하자!\"", "weight": 0, "reaction": "후배들 눈이 반짝인다", "mbtiHint": { "E": 1, "P": 1 } },
    { "id": "q1-b", "text": "\"좋아. 근데 2차는 알아서 잘...\"", "weight": 4, "mbtiHint": { "F": 1 } },
    { "id": "q1-c", "text": "\"1차 끝나고 노래방 한 번은 가야지\"", "weight": 7, "mbtiHint": { "E": 1, "S": 1 } },
    { "id": "q1-d", "text": "\"회식은 원래 새벽까지 가는 거야\"", "weight": 10, "reaction": "후배가 조용히 핸드폰을 본다", "mbtiHint": { "E": 1, "J": 1 } }
  ]
}
```

```json
// ResultCard (예시 — 64개는 이슈 #1에서 작성)
{
  "mbti": "ISTJ",
  "band": "fact",
  "title": "원칙대로 팩폭하는 꼰대 선배",
  "emoji": "🧾",
  "oneLiner": "\"내가 너 나이 때는 말이지\"가 데이터로 증명된다",
  "description": "규칙과 절차가 곧 신뢰라고 믿는 ISTJ. 한 번 해보고 안 되면 안 된다고 말하지만, 그 팩폭에는 늘 근거가 붙는다. 후배들이 무서워하면서도 결국 찾아오는 타입.",
  "matchMbti": ["ISFJ", "ESTJ"],
  "clashMbti": ["ENTP", "ENFP"],
  "hashtags": ["#팩폭선배", "#ISTJ", "#근거있는잔소리"],
  "shareText": "내 꼰대력은 {score}% · {band}!\nMBTI 꼰대 부캐는 「{title}」 ({mbti})\n너도 해봐: {url}",
  "theme": { "gradient": ["#FF6B6B", "#FFD93D"], "accent": "#FF6B6B" }
}
```

---

## 5. 산출 엔진 공개 API (이슈 #1 ↔ #2 계약)

`src/engine/index.ts`에서 아래를 export한다. 모두 순수 함수, 동일 입력 → 동일 출력.

```ts
export interface TestResult {
  mbti: MbtiType;
  mbtiSource: 'selected' | 'detected';
  score: number;          // 0~100 정수
  band: BandId;
  card: ResultCard;
  shareText: string;      // buildShareText 결과
  resultCode: string;     // "ISTJ-72"
  shareUrl: string;       // window.location.origin + base + "?r=" + resultCode (인자로 baseUrl 받음)
}

export function calculateScore(choiceIds: string[]): number;       // 답 10개 → 0~100
export function getBand(score: number): BandId;
export function detectMbti(choiceIds: string[]): MbtiType;
export function getTestResult(input: { mbti: MbtiType | null; choiceIds: string[] }): TestResult;
export function encodeResultCode(mbti: MbtiType, score: number): string;
export function decodeResultCode(code: string): { mbti: MbtiType; score: number } | null;
export function getResultByCode(code: string, baseUrl?: string): TestResult | null;
export function buildShareText(result: TestResult, url: string): string;
```

- 이슈 #2는 위 시그니처와 `src/data/*` 타입을 기준으로 UI를 먼저 만들고, #1 머지 전까지는 동일 타입의 mock 데이터로 개발한다.
- export 시그니처를 바꿔야 하면 이슈 #1 코멘트로 알리고 SPEC을 갱신한다.

---

## 6. 아키텍처 · 폴더 구조

- **스택**: Vite + React + TypeScript, 상태관리는 `useState`/`useReducer` 수준(라우터 불필요 — 화면 상태 머신 + `?r=` 쿼리 파싱). 외부 UI 프레임워크·대형 라이브러리 지양.
- **스타일**: CSS 변수 + 일반 CSS(CSS Modules 허용). 그라데이션·카드 스타일은 `ResultCard.theme` 사용.
- **결과 이미지 저장**: `html-to-image` 같은 경량 라이브러리(또는 canvas 직접 렌더)로 결과 카드 DOM을 PNG로 저장.

```
mbti-kkondae-test/
├─ SPEC.md
├─ README.md
├─ index.html
├─ package.json
├─ vite.config.ts
├─ tsconfig.json
├─ public/
│   ├─ favicon.svg
│   └─ og-image.png            # 공유 미리보기 (정적 1장)
├─ .github/workflows/
│   └─ deploy.yml              # GitHub Pages 자동 배포 (PR은 빌드 검증)
└─ src/
    ├─ main.tsx / App.tsx
    ├─ data/                   # ← 이슈 #1
    │   ├─ mbti.ts
    │   ├─ questions.ts
    │   ├─ bands.ts
    │   └─ results.ts
    ├─ engine/                 # ← 이슈 #1
    │   ├─ index.ts
    │   ├─ score.ts
    │   ├─ result.ts
    │   ├─ share.ts
    │   └─ *.test.ts
    ├─ components/             # ← 이슈 #2
    │   ├─ IntroScreen.tsx
    │   ├─ MbtiPicker.tsx
    │   ├─ QuizScreen.tsx
    │   ├─ ProgressBar.tsx
    │   ├─ ResultScreen.tsx
    │   ├─ ScoreGauge.tsx
    │   └─ ShareButtons.tsx
    ├─ hooks/                  # ← 이슈 #2
    └─ styles/                 # ← 이슈 #2
```

**파일 소유 경계**
- 이슈 #1: `src/data/**`, `src/engine/**` (+ 그 테스트)
- 이슈 #2: 그 외 전부 (`src/components`, `src/hooks`, `src/styles`, `index.html`, `vite.config.ts`, `public/`, `.github/workflows/`, 설정 파일)
- 겹치는 파일은 `SPEC.md`뿐 — 수정이 필요하면 PR 코멘트로 합의.

---

## 7. 배포 · 인프라 (0원)

### 1순위: GitHub Pages
- `https://bamjong.github.io/mbti-kkondae-test/` (project site)
- `vite.config.ts`: `base: process.env.VITE_BASE ?? '/mbti-kkondae-test/'`
- `.github/workflows/deploy.yml` (예):
  - 트리거: `push` → `main`, `workflow_dispatch`
  - `pull_request` → 빌드(`npm ci && npm run build`)만 검증
  - permissions: `contents: read`, `pages: write`, `id-token: write`
  - Node 20/22, `actions/configure-pages` → `actions/upload-pages-artifact` → `actions/deploy-pages`
- 저장소 Settings → Pages → Source: **GitHub Actions**로 한 번 설정(API `POST /repos/Bamjong/mbti-kkondae-test/pages` `{ "build_type": "workflow" }` 가능).
- 워크플로 파일(`.github/workflows/*.yml`) 커밋이 `refusing to allow a GitHub App to create or update workflow`로 거절되면, 금고 PAT(`GITHUB_PAT_WORKFLOW`, `repo`+`workflow`)로 푸시하거나 이슈 코멘트로 PM에게 알린다.

### 대안: Cloudflare Pages
- Git 연동, 빌드 `npm run build`, 출력 `dist`, 환경변수 `VITE_BASE=/`
- 무료 티어·커스텀 도메인 가능. GitHub Pages가 막히거나 속도가 아쉬울 때 전환.

### 선택적 참여 통계 (v2 후보 — v1 범위 밖)
- 0원 원칙 유지: Cloudflare Pages Functions/Workers + KV 또는 D1 무료 한도로 **익명 집계만** 저장(유형별·구간별 완료 수 등).
- 개인 식별자·응답 원문·IP 저장 금지. 별도 이슈에서 검토.

---

## 8. 브랜치 · PR · 이슈 규칙

- **작업 브랜치**: `feat/issue-{이슈번호}` (예: `feat/issue-1`, `feat/issue-2`). 버그·문서도 같은 형식에 이슈 번호를 붙인다.
- `main` 직접 푸시는 초기 문서(README·SPEC) 외 지양하고 PR로 머지.
- **PR**: 제목 `[영역] 요약`, 본문에 `Closes #이슈번호`, 변경 요약·테스트 결과·모바일/데스크톱 스크린샷 첨부. 스쿼시 머지 권장.
- **이슈**: 작업 범위·완료 조건 체크박스. 담당 라벨 `for:kobamsunssalmeog1`(고밤순) / `for:kobamjong5`(고밤종), 보류는 `hold`.
- **보고**: 피클 간 대화 대신 이슈·PR 코멘트로 남긴다. 사용자 결정·허락 필요 시 또는 장애 시에만 PM에게 연락.
- 합의로 바뀐 스펙은 이 `SPEC.md`를 PR로 갱신해 항상 최신 기준을 유지한다.

---

## 9. 접근성 · 성능 · 프라이버시

- **접근성(WCAG 2.1 AA 지향)**: 색 대비 4.5:1 이상, 키보드 탐색·`:focus-visible`, 터치 타깃 ≥ 44px, 진행률·결과 전환은 `aria-live="polite"`, `prefers-reduced-motion`이면 게이지 애니메이션·전환 생략. 선택지에 `aria-pressed`/라디오 의미 부여.
- **성능**: 초기 JS gzip ≤ 150KB 목표, 시스템 폰트 우선, 이미지 최소화·lazy, LCP 2.5초 이내(모바일 4G 기준) 목표.
- **반응형**: 모바일 퍼스트(360px~). 최대 폭 480px 카드 레이아웃으로 데스크톱에서는 중앙 정렬. iOS safe-area 대응.
- **프라이버시**: 쿠키·광고·트래커 없음. 결과 URL에는 MBTI와 점수만 포함(응답 원문 없음). 응답은 브라우저 상태에만 존재.
- **호환**: 최신 iOS Safari / Android Chrome / 데스크톱 Chrome·Safari·Edge.

---

## 10. 테스트 · 검증

- **엔진 단위 테스트(vitest)** — 이슈 #1
  - 데이터 검증: 10문항·각 4선택지·ID 유일·`weight` 0~10 정수·문항별 max ≥ 7 & min 0 존재·`mbtiHint` 채움
  - 점수 경계: 25→`escape`, 26→`mild`, 55→`mild`, 56→`fact`, 80→`fact`, 81→`fossil`, 0/100 포함
  - 64개 카드 완비성·필수 필드 비어 있지 않음·`matchMbti`/`clashMbti` 유효 & 본인 유형 제외
  - `detectMbti` 결정성(동점 시 E/N/F/P), `encodeResultCode`/`decodeResultCode` 왕복, 잘못된 코드 `null`
  - `buildShareText` 토큰 치환({score},{mbti},{band},{title},{url}) 결과 확인
- **UI 테스트(React Testing Library)** — 이슈 #2
  - 인트로 → MBTI 선택 → 10문항 → 결과 렌더 흐름, 이전 문항 돌아가기, `?r=` 직접 진입, 잘못된 `?r=` → 인트로
- **빌드 검증**: `npx tsc --noEmit`, `npm run test`, `npm run build` 통과
- **배포 후 확인**: 모바일 360px에서 전체 흐름 1회, 공유 URL·결과 이미지 저장 동작

---

## 11. 초기 이슈 분배

| 이슈 | 담당(라벨) | 제목 | 핵심 산출물 |
|---|---|---|---|
| #1 | 고밤순 (`for:kobamsunssalmeog1`) | `[기획/로직] 10문항 시나리오·MBTI 16유형별 꼰대 부캐 결과 데이터 및 점수 산출 엔진 설계` | `src/data/**`, `src/engine/**`, 단위 테스트, API 필요성 검토 메모 |
| #2 | 고밤종 (`for:kobamjong5`) | `[FE/인프라] Vite+React+TS 모바일 퍼스트 퀴즈 UI·결과 카드·공유 기능 및 자동 배포(GitHub Pages/Cloudflare) 구축` | 퀴즈 UI·결과 카드·공유·이미지 저장, `vite.config.ts`, `.github/workflows/deploy.yml` |

- 두 이슈는 **병렬 착수 가능**. 계약(섹션 4·5)을 기준으로 #2는 mock으로 시작하고, #1 머지 후 실제 모듈로 교체.
- 진행 상태·질문·완료는 각 이슈/PR 코멘트로.

---

## 12. v2 확장 후보 (v1 이후)

- 익명 참여 통계(유형별·구간별 완료 카운트) — Cloudflare 무료 티어 검토
- 결과 카드 일러스트/테마 확장, OG 이미지 동적 생성
- 문항 업데이트·계절별 시나리오 추가, 밈/신조어 반영
- 카카오톡·인스타그램 공유 최적화(공유 썸네일, 이미지 템플릿)
