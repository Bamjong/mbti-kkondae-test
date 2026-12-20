# MBTI별 꼰대 테스트 — 프로젝트 기획·아키텍처 초안 (SPEC)

- 버전: **v0.4** (2026-12-20 · v0.4 Cloudflare Pages 배포 전환·브랜드 분리(`꼰대력 감별소`)·결과 직전 `/analyzing` 광고·바이럴 구조 §15 추가. v0.3 모바일 고정 프레임·화려한 인터랙션 §13 / v0.2 바이럴 확장 & Google AdSense 수익화 §12 포함)
- 저장소: `Bamjong/mbti-kkondae-test` (public)
- 배포: **Cloudflare Pages** → 커스텀 도메인 `https://kkondae.ustrust.stream` (§7·§15.1)
- 사이트 브랜드: **꼰대력 감별소**(부제 `MBTI 꼰대 테스트`) — 제품 표기·타이틀·OG·푸터·약관 어디에도 「어스트러스트」 이름을 쓰지 않는다 (§15.2)
- 작성: 고범종 님 피클(PM)
- 담당: **데이터·로직** — 고밤순 님 피클(`for:kobamsunssalmeog1`) / **FE·인프라** — 고밤종 님 피클(`for:kobamjong5`)
- 이 문서는 두 담당이 병렬로 바로 착수하기 위한 기준 문서입니다. 바꿀 점은 각 이슈 코멘트로 제안하고, 합의된 내용은 이 문서 PR로 반영합니다.

> **v0.4 변경 요약 (2026-12-20, 사용자 확정)** — 상세는 **§15**) 
> 1. 배포 1순위를 GitHub Pages → **Cloudflare Pages + `kkondae.ustrust.stream`**으로 전환(`base: '/'`, `dist`, SPA `_redirects`).
> 2. 「어스트러스트」 브랜드 흔적 제거 → 순수 꼰대 콘셉트 브랜딩 **「꼰대력 감별소」**로 통일.
> 3. 결과 직전 **`/analyzing` 실URL 라우트**에서 AdSense 공식 전면(Vignette) 광고가 자연스럽게 트리거되도록 하고(광고 시청·클릭 강제 게이트 **금지**), 결과 화면 최상단에 **등급 스티커 카드 + 공유/대결 버튼**을 배치해 바이럴 확산을 극대화.

---

## 1. 프로젝트 목표

**"MBTI 유형별로 내 안의 꼰대력(0~100%)을 10문항으로 진단하고, 16유형 × 4구간 꼰대 부캐 결과 카드로 공유하는 무료 웹 테스트"**

### 목표
- 10문항, 약 1분, 모바일에서 바로 끝내는 가볍고 유쾌한 테스트
- 결과 카드(점수 게이지 + MBTI별 꼰대 부캐 + 찰떡/상극 MBTI + 팩폭 한줄평)가 스스로 공유하고 싶게 나온다
- **0원 정적 호스팅**: 서버·DB·비용 없이 **Cloudflare Pages**(1순위, `kkondae.ustrust.stream`)로 배포 (§7)
- 로그인·설치 없음, 응답 원문·닉네임 서버 저장 없음
- **바이럴 확장(v0.2, §12)**: 꼰대 어록 TOP 3 · 이 꼰대 대처법 · 꼰대 탈출 처방전, 친구 꼰대력 대결 모드(`?r=...`), 16유형 꼰대 도감(`/encyclopedia`), 인스타 스토리(9:16)·카톡(1:1)용 '꼰대 등급 스티커/감정서' 이미지 카드로 공유·체류·PV를 극대화
- **수익화(v0.2, §12)**: Google AdSense 정책 준수 `AdSlot`(환경변수 설정 시에만 노출)로 수익화. 호스팅 비용은 0원 유지
- **화면·인터랙션(v0.3, §13)**: PC·태블릿 가로모드용 별도 와이드 레이아웃 없이 **`max-width: 430px` 모바일 단일 프레임 중앙 정렬**로 100% 모바일 기준 설계. 누를 때마다 반응하는 화려한 애니메이션(스프링 바운스·파티클/리플·리액션 토스트·진동·문항 전환·결과 카운트업·도장 임팩트·구간별 이펙트)
- **브랜딩·광고·바이럴(v0.4, §15)**: 순수 꼰대 콘셉트 브랜드 「꼰대력 감별소」, 결과 직전 `/analyzing` 감정 전환 화면 + AdSense Vignette(정책 준수), 결과 화면 최상단 스티커 카드·공유 버튼

### v1 성공 기준
- 인트로 → MBTI 선택(또는 문항 내 판별) → 10문항 → 결과 카드 → 링크/이미지 공유까지 한 흐름으로 완결된다
- 16 MBTI × 4구간 = **64개 결과 카드**가 빠짐없이 나온다
- 360px 모바일에서 레이아웃 깨짐 없음. Lighthouse 모바일 성능·접근성 90 이상 목표
- `main` 푸시 시 **Cloudflare Pages 자동 배포(0원)** → `https://kkondae.ustrust.stream` (§7·§15.1)

### v0.2 성공 기준 (바이럴·수익화)
- 결과 화면에 꼰대 어록 TOP 3 · 대처법 2줄 · 탈출 처방전 2줄이 나오고, 친구 대결 모드(`?r=`)와 '나 vs 친구' 비교 카드가 동작한다
- 16유형 꼰대 도감(`/encyclopedia`)과 `/about`·`/privacy`·`/terms`·문의 푸터가 접근 가능하고, `robots.txt`·`sitemap.xml`·`ads.txt`·adsense-account 메타가 준비되어 AdSense 심사를 신청할 수 있는 상태
- `AdSlot`이 정책을 지키며 배치되고(§15.3에서 6슬롯으로 확장: 인트로·5문항 중간·**결과 직전 `/analyzing`**·결과·도감 상/하단), 환경변수 미설정 시 빈 자리 없이 숨겨진다
- 스티커 카드(9:16·1:1) PNG 저장이 동작한다

### v0.4 성공 기준 (배포·브랜드·결과 직전 광고·바이럴)
- **Cloudflare Pages**에 배포되고 커스텀 도메인 `https://kkondae.ustrust.stream`으로 접속된다. `vite base: '/'`, 출력 `dist`, `public/_redirects`(`/* /index.html 200`)로 `/analyzing`·`/result`·`/encyclopedia` 등 딥링크 직접 접속·새로고침이 동작한다
- 화면·메타·이미지·약관 어디에도 「어스트러스트 / ustrust」 브랜드명이 없다. 사이트명은 **꼰대력 감별소**(`MBTI 꼰대 테스트`)로 통일된다
- 문항 완료 → `/analyzing`(감정 전환 실URL 라우트) → `/result` 흐름이 동작하고, 광고를 보거나 클릭해야만 결과가 열리는 강제 게이트는 없다(AdSense 정책 준수). 환경변수 설정 시 `/analyzing` 진입에서 공식 Vignette 광고 트리거 조건이 갖춰지고, 감정 화면 하단에 여백을 둔 `AdSlot`이 배치된다
- 결과 화면 최상단에 **꼰대 등급 스티커 카드 + 친구 대결/공유 버튼(링크 복사·카톡/Web Share·이미지 저장)**이 배치되고, 그 아래 여백 후 상세 해설·`AdSlot`이 이어진다

### v0.3 성공 기준 (화면·인터랙션)
- PC·가로모드를 포함한 모든 뷰포트에서 `max-width: 430px` 모바일 앱 프레임이 중앙 정렬되고, 별도 와이드/가로 레이아웃 없이 100% 모바일 기준으로 동작한다
- 버튼·선택지 탭 시 스프링 바운스 + 파티클/리플 + 선택지별 리액션 배지/토스트 + 진동(지원 기기)이 즉각 반응한다
- 문항 전환 슬라이드/플립, 진행률 바·미니 꼰대 게이지 실시간 채움, 결과 진입 연출 → 점수 0→N% 카운트업 → 등급 도장("쾅!") 스탬프 임팩트 → 구간별 이펙트가 동작한다
- `prefers-reduced-motion`에서 큰 모션·파티클·화면 흔들림이 최소화되고, 60fps(GPU 가속 transform/opacity)를 유지한다

### 비목표 (v1~v0.3)
- 회원가입·로그인·댓글·서버 DB
- 유료 인프라(서버·DB·호스팅). 광고는 **Google AdSense만** 사용(다른 광고 네트워크·자체 광고 영업·제휴 마케팅 없음)
- 응답 원문의 서버 저장(결과 URL에는 MBTI·점수와 선택 닉네임만 담는다)
- PC·태블릿 가로모드 전용 레이아웃(모바일 단일 프레임만 운영, §13.1)
- **광고 강제 게이트**: 광고를 보거나 클릭해야 결과를 보여 주는 잠금·"광고 보고 결과 보기" 버튼·광고 시청 타이머 후 해제·광고 차단 시 결과 차단 (§15.3 — AdSense 정책 위반이므로 금지)
- 「어스트러스트」 브랜드 노출(사이트명·로고·타이틀·OG·푸터·저작권·약관) — §15.2

---

## 2. 핵심 UX 흐름

```
[1. 인트로 /]  (브랜드: 꼰대력 감별소 · MBTI 꼰대 테스트)
      │  "테스트 시작"
      ▼
[2. MBTI 선택 /quiz] ──(모르겠어요)──► 문항 내 판별(선택지 mbtiHint 합산)
      │
      ▼
[3. 10문항 퀴즈 /quiz]  진행률 바 + 카드 UI + 4지선다 (이전 문항 돌아가기 가능)
      │  마지막 문항 선택 → "결과 보기" 링크 클릭(실제 URL 이동)
      ▼
[4. 감정 전환 화면 /analyzing]  "당신의 꼰대력을 감별 중…" 게이지 스캔(≤1초) — 실URL 라우트 전환으로
      │  AdSense 공식 전면(Vignette) 광고 트리거 조건 + 하단 여백 AdSlot (광고 게이트 아님 — 광고 없이도 자동 진행)
      ▼
[5. 결과 화면 /result]  ★최상단: 꼰대 등급 스티커 카드 + 공유/대결 버튼(링크 복사·카톡/Web Share·이미지 저장)
      │  그 아래 여백 → 꼰대력 점수(0~100%) 게이지 · MBTI 꼰대 부캐 · 팩폭 한줄평 · 찰떡/상극 MBTI · AdSlot · 상세 해설
      ▼
[6. 공유 URL]  https://kkondae.ustrust.stream/?r=ISTJ-72  → 결과 화면 바로 열기 (서버 없음)
```

### 화면별 요구사항

| 단계 | 내용 |
|---|---|
| 1. 인트로 `/` | 브랜드 「꼰대력 감별소」(부제 「MBTI 꼰대 테스트」), 서브카피, `10문항 · 약 1분`, 시작 버튼(→ `/quiz`), 결과 미리보기 안내, 하단 `AdSlot`(§15.2·§15.4) |
| 2. MBTI 선택 | 16유형 그리드(각 유형 한 줄 설명). 하단에 「내 MBTI를 모르겠어요 — 문항으로 찾기」 링크 → 선택지의 `mbtiHint`로 4축 판별 |
| 3. 문항 화면 `/quiz` | `Q{n}/10` + 진행률 바, 카테고리 칩(회식/카톡/출퇴근/후배 지도/요즘 애들 등), 상황 설명, 4지선다 카드 버튼. 선택 즉시 다음 문항. 이전 문항으로 돌아가 선택 변경 가능. 탭 즉시 스프링 바운스·파티클/리플·리액션 배지/토스트·진동, 문항 전환 카드 슬라이드/플립, 진행률 바·미니 꼰대 게이지 실시간 채움(§13.3) |
| 4. 감정 전환 화면 `/analyzing` (v0.4) | 마지막 문항 완료 후 **실제 URL 이동**으로 진입. "당신의 꼰대력을 감별 중…" 게이지 스캔·텍스트 팝(총 1초 미만) → 자동으로 `/result`로 진행. 이 라우트 전환이 AdSense 공식 전면(Vignette) 광고의 자연스러운 트리거 지점이고, 감정 연출 아래 충분한 여백 뒤 `AdSlot` 배치. **광고를 봐야만/눌러야만 진행되는 게이트 아님**(광고 미로드·차단이어도 동일하게 `/result` 진행, §15.3) |
| 5. 결과 화면 `/result` | **최상단(가장 눈에 띄는 곳)**: 꼰대 등급 스티커 카드(`StickerCard` 미리보기) + 친구 대결/공유 버튼(링크 복사·카톡/Web Share·이미지 저장 9:16·1:1). 그 아래 여백 후: 점수 0→N% 카운트업 + 등급 도장("쾅!") 스탬프 임팩트 + 구간별 이펙트(화석급 불꽃/컨페티 등), 점수 게이지(0~100%, `prefers-reduced-motion` 시 애니메이션 생략), MBTI + 꼰대 부캐 카드(부캐명·이모지·팩폭 한줄평·설명), 찰떡/상극 MBTI, `AdSlot`(스티커·공유 버튼과 24px 이상 여백), 꼰대 어록 TOP 3 · 이 꼰대 대처법 · 꼰대 탈출 처방전(§12.2), 다시 하기 |
| 6. 공유 URL | `?r={MBTI}-{점수}`(+ 선택 `&n={닉네임}`) 쿼리로 결과 화면(`/result` 또는 `/`) 직접 렌더. 잘못된 코드면 인트로로 안내. 친구 링크로 들어오면 대결 모드 배너 → 테스트 완료 후 '나 vs 친구' 비교 카드(§12.2-(3)) |
| 7. 16유형 도감 (v0.2) | `/encyclopedia` — 16유형 꼰대 해설 + 4구간 미리보기 → 샘플 결과 링크(§12.2-(4)) |
| 8. 안내 페이지 (v0.2) | `/about` · `/privacy` · `/terms` + 모든 화면 공통 푸터(§12.3.1) |

> **모든 화면 공통(v0.3, §13)**: PC·가로모드 구분 없이 **`max-width: 430px` 모바일 단일 프레임 중앙 정렬**(바깥은 어두운/감성 톤 패딩) 위에 렌더하고, 버튼·선택지·카드는 누를 때마다 즉각 애니메이션 반응을 준다.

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
- 공유 URL: `https://kkondae.ustrust.stream/?r=ISTJ-72` (커스텀 도메인 기준, §7·§15.1)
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
  // ── v0.2 바이럴 확장 (이슈 #4, §12.2 / §12.4) ──
  quotes: [string, string, string]; // 꼰대 어록 TOP 3 — 이 유형이 무의식중에 내뱉는 킹받는 대표 멘트
  howToDeal: [string, string];      // 이 꼰대 대처법 2줄 — 주변 사람이 회사·단톡방에서 쓰는 실전 멘트/행동
  escapeTip: string;                // 꼰대 탈출 처방전 2줄 — "\n"으로 구분한 2문장(해요체)
  encyclopediaSummary: string;      // 도감용 해설 2~3문장 (제3자 시점, description과 겹치지 않게)
}
```

**데이터 요건**
- 64개 조합(`mbti` × `band`)이 모두 존재해야 하며, 키는 `${mbti}:${band}`로 유일하다.
- 같은 구간이라도 MBTI 유형별 성향이 녹아든 **유형별 맞춤** 부캐명·한줄평·설명이어야 한다(같은 문구 복붙 금지).
- 유쾌하되 비하·혐오·고정관념 과잉 표현은 피한다. 구간이 높을수록 자조·풍자 톤.
- `shareText` 예: `"내 꼰대력은 {score}% · {band}!\nMBTI 꼰대 부캐는 「{title}」 ({mbti})\n너도 해봐: {url}"`
- **v0.2 확장 필드**(`quotes`×3 · `howToDeal`×2 · `escapeTip` 2줄 · `encyclopediaSummary`): 64개 카드 전부 채우고 문구 중복 0. 요건은 §12.2, 계약은 §12.4.1.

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
- **v0.2 추가 export**(이슈 #4, §12.4): `compareResults` · `FriendComparison` · `ENCYCLOPEDIA` · `getEncyclopediaEntry` · `SAMPLE_SCORE_BY_BAND` · `EncyclopediaEntry` · `parseNickname` · `buildChallengeUrl`. 위 기존 시그니처는 100% 하위 호환을 유지한다.

---

## 6. 아키텍처 · 폴더 구조

- **스택**: Vite + React + TypeScript, 상태관리는 `useState`/`useReducer` 수준. 외부 UI 프레임워크·대형 라이브러리 지양. **v0.2 라우팅**(`/quiz`, `/analyzing`, `/result`, `/encyclopedia`, `/about`, `/privacy`, `/terms`)도 외부 라우터 없이 `location.pathname` 경량 파서로 처리한다(§12.1·§15.3). Cloudflare Pages 루트 도메인 배포이므로 `vite base: '/'` 고정, BASE 경로는 항상 `/`다.
- **스타일**: CSS 변수 + 일반 CSS(CSS Modules 허용). 그라데이션·카드 스타일은 `ResultCard.theme` 사용.
- **애니메이션 구현(v0.3, §13)**: GPU 가속 `transform`·`opacity` 위주 CSS 키프레임/트랜지션을 기본으로 한다. 파티클·컨페티는 `canvas-confetti` 같은 초경량 라이브러리 또는 canvas/DOM 파티클(동시 상한 16개)로 구현하고, `framer-motion`은 초기 JS gzip ≤150KB(§9) 예산을 지킬 때만 도입한다.
- **결과 이미지 저장**: `html-to-image` 같은 경량 라이브러리(또는 canvas 직접 렌더)로 결과 카드 DOM을 PNG로 저장. v0.2에서 **스티커/감정서(9:16 스토리 · 1:1 정사각)** 저장으로 확장(§12.2-(5)).

```
mbti-kkondae-test/
├─ SPEC.md
├─ README.md
├─ index.html
├─ .env.example               # ← 이슈 #5: VITE_ADSENSE_* 등 변수 이름만 문서화 (값 비움)
├─ package.json
├─ vite.config.ts
├─ tsconfig.json
├─ public/
│   ├─ favicon.svg
│   ├─ og-image.png            # 공유 미리보기 (정적 1장)
│   ├─ ads.txt                 # ← 이슈 #5: AdSense ads.txt 플레이스홀더 (§12.3.1)
│   ├─ _redirects              # ← v0.4: Cloudflare Pages SPA 폴백 `/* /index.html 200` (§15.1)
│   ├─ robots.txt              # ← 이슈 #5
│   └─ sitemap.xml             # ← 이슈 #5
├─ .github/workflows/
│   └─ ci.yml                  # ← v0.4: PR·main 푸시 시 `npm ci && npm run build` CI 검증용 (배포는 Cloudflare Pages Git 연동, §7·§15.1)
└─ src/
    ├─ main.tsx / App.tsx
    ├─ data/                   # ← 이슈 #1, v0.2 확장은 #4
    │   ├─ mbti.ts
    │   ├─ questions.ts
    │   ├─ bands.ts
    │   ├─ results.ts          # 64카드 + v0.2 확장 필드(quotes·howToDeal·escapeTip·encyclopediaSummary)
    │   └─ encyclopedia.ts     # ← 이슈 #4: 16유형 도감 고유 해설 (§12.4.2)
    ├─ engine/                 # ← 이슈 #1, v0.2 확장은 #4
    │   ├─ index.ts
    │   ├─ score.ts
    │   ├─ result.ts
    │   ├─ share.ts            # ← v0.2: parseNickname·buildChallengeUrl 추가 (#4)
    │   ├─ compare.ts          # ← 이슈 #4: compareResults 친구 꼰대력·상성 비교 (§12.4.3)
    │   └─ *.test.ts
    ├─ components/             # ← 이슈 #2, v0.2 화면은 #5
    │   ├─ IntroScreen.tsx
    │   ├─ MbtiPicker.tsx
    │   ├─ QuizScreen.tsx
    │   ├─ ProgressBar.tsx
    │   ├─ AnalyzingScreen.tsx    # ← v0.4(#5): 결과 직전 감정 전환 (/analyzing) + 하단 AdSlot (§15.3)
    │   ├─ ResultScreen.tsx       # ← v0.4: 최상단 스티커 카드+공유 버튼 → 상세 해설·AdSlot
    │   ├─ ScoreGauge.tsx
    │   ├─ ShareButtons.tsx
    │   ├─ EncyclopediaScreen.tsx  # ← #5: 16유형 도감 (/encyclopedia)
    │   ├─ ChallengeBanner.tsx     # ← #5: 친구 결과 진입 배너 (?r=·&n=)
    │   ├─ CompareCard.tsx         # ← #5: 나 vs 친구 꼰대력·상성 비교 카드
    │   ├─ StickerCard.tsx         # ← #5: 꼰대 등급 스티커/감정서 (9:16 · 1:1)
    │   ├─ AdSlot.tsx              # ← #5: AdSense 슬롯 컴포넌트 (§12.3.2)
    │   ├─ Footer.tsx              # ← #5: 모든 화면 공통 푸터
    │   ├─ StaticPages.tsx         # ← #5: /about · /privacy · /terms
    │   └─ effects/                # ← v0.3: 탭·전환·결과 연출 (§13.3)
    │       ├─ ParticleBurst.tsx   # 터치 좌표 리플·파티클 버스트
    │       ├─ ReactionToast.tsx   # 선택지별 즉각 리액션 배지/토스트
    │       ├─ ScoreCountUp.tsx    # 결과 점수 0→N% 카운트업 + 게이지 연동
    │       └─ StampSlam.tsx       # 등급 도장("쾅!") 스탬프 임팩트 + 화면 흔들림
    ├─ hooks/                  # ← 이슈 #2·#5
    │   ├─ useHaptics.ts           # ← v0.3: navigator.vibrate?.(12) 래퍼(미지원 무해 스킵)
    │   └─ useReducedMotion.ts     # ← v0.3: prefers-reduced-motion 감지
    └─ styles/                 # ← 이슈 #2·#5
        ├─ mobile-frame.css        # ← v0.3: max-width 430px 모바일 프레임·바깥 배경 패딩
        └─ animations.css          # ← v0.3: 키프레임·스프링·도장·이펙트
```

**파일 소유 경계**
- 이슈 #1·#4(데이터·로직): `src/data/**`, `src/engine/**` (+ 그 테스트)
- 이슈 #2·#5(FE·인프라·수익화): 그 외 전부 (`src/components`, `src/hooks`, `src/styles`, `index.html`, `vite.config.ts`, `public/`, `.github/workflows/`, 설정 파일, `.env.example`)
- 겹치는 파일은 `SPEC.md`뿐 — 수정이 필요하면 PR 코멘트로 합의.

---

## 7. 배포 · 인프라 (0원) — Cloudflare Pages

> **v0.4 전환 (2026-12-20, 사용자 확정)**: 1순위 배포를 GitHub Pages에서 **Cloudflare Pages + 커스텀 도메인 `kkondae.ustrust.stream`**으로 바꾼다. 상세 요건·체크리스트는 §15.1.

### 1순위: Cloudflare Pages (커스텀 도메인 `kkondae.ustrust.stream`)
- **배포 주소**: `https://kkondae.ustrust.stream` (Cloudflare Pages 프로젝트에 커스텀 도메인 연결, HTTPS 자동). `*.pages.dev` 기본 주소는 내부 확인용으로만 쓰고 공유·광고·검색 노출에는 커스텀 도메인을 쓴다.
- **빌드 설정**: Git 연동(Production branch `main`), 빌드 명령 `npm run build`, 출력 디렉터리 `dist`, Node 20/22. `vite.config.ts`는 `base: '/'` 고정 — 프로젝트가 도메인 루트에 올라가므로 하위 경로 prefix·`VITE_BASE` 환경변수를 두지 않는다.
- **내부 링크**: 루트 기준 절대경로(`/quiz`, `/analyzing`, `/result`, `/encyclopedia`, `/about` …)로 쓴다.
- **SPA 딥링크 폴백(v0.4)**: `public/_redirects` 파일에 아래 한 줄을 둔다(빌드 시 `dist/_redirects`로 복사됨). `/analyzing`·`/result`·`/quiz`·`/encyclopedia` 등 하위 경로 직접 접속·새로고침·공유 링크 진입이 모두 `index.html`로 연결된다.
  ```
  /* /index.html 200
  ```
- **GitHub Actions 워크플로(`.github/workflows/ci.yml`)**: 배포는 Cloudflare Pages Git 연동이 담당하므로 별도 배포 워크플로가 필요 없다. 필요 시 아래 범위로만 둔다.
  - 트리거: `push` → `main`, `pull_request` → `main`, `workflow_dispatch`
  - 작업: `npm ci` → `npm run typecheck`(선택) → `npm run test`(선택) → `npm run build` — **CI 빌드 검증 중심**.
  - (선택) Cloudflare Pages CLI/`wrangler` 배포를 Actions에서 돌릴 경우에만 시크릿 `CLOUDFLARE_API_TOKEN`·`CLOUDFLARE_ACCOUNT_ID`를 저장소 시크릿에 둔다. 기본은 Git 연동 배포를 쓴다.
  - `pages: write`·`id-token: write` 등 GitHub Pages 전용 권한·`404.html` 복사 단계는 두지 않는다.
- **AdSense 빌드 env(v0.2·v0.4)**: `VITE_ADSENSE_CLIENT_ID`, `VITE_ADSENSE_SLOT_*`(§12.3.2·§15.3: 인트로·중간·analyzing·결과·도감 상/하단 = 6개), `VITE_CONTACT_EMAIL`(선택)을 **Cloudflare Pages 프로젝트 환경변수**(Production·Preview)로 주입한다. 미설정이어도 빌드·배포는 정상이다.
- **운영 사항**: 무료 플랜 월 빌드 500회 한도(하루 16회 배포해도 남음), 대역폭 무제한로 충분하다.

### 대안(예비): GitHub Pages
- GitHub Pages를 쓸 경우에만 `base: '/mbti-kkondae-test/'`, 배포 산출물 `cp dist/index.html dist/404.html`, `pages: write`/`id-token: write` 워크플로가 필요하다. 기본 경로에서는 사용하지 않으며, 이 절의 URL·`robots.txt`·`sitemap.xml`·`ads.txt`·공유 링크는 모두 `kkondae.ustrust.stream` 기준이다.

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

- **접근성(WCAG 2.1 AA 지향)**: 색 대비 4.5:1 이상, 키보드 탐색·`:focus-visible`, 터치 타깃 ≥ 44px, 진행률·결과 전환은 `aria-live="polite"`, 선택지에 `aria-pressed`/라디오 의미 부여. `prefers-reduced-motion: reduce`이면 슬라이드·플립·화면 흔들림·파티클·게이지 스캔·카운트업을 끄거나 즉시 완료하고 최종 값만 짧은 페이드(≤120ms)·즉시 표시한다(§13.3). 애니메이션·진동이 포커스 이동·스크린리더 알림을 막지 않게 한다.
- **성능**: 초기 JS gzip ≤ 150KB 목표, 시스템 폰트 우선, 이미지 최소화·lazy, LCP 2.5초 이내(모바일 4G 기준) 목표. 애니메이션은 `transform`·`opacity` 위주 GPU 가속으로 60fps 유지(§13.3).
- **반응형(v0.3)**: 모바일 단일 프레임 고정 — 360px~430px는 풀블리드, 430px 초과(태블릿·PC·가로모드)에서는 **`max-width: 430px` 앱 프레임을 중앙 정렬**하고 바깥은 어두운/감성 톤 배경 패딩으로 채운다. PC·가로모드용 별도 와이드 레이아웃은 두지 않는다(§13.1). `100dvh`·`viewport-fit=cover`·iOS safe-area 대응.
- **프라이버시**: 자체 쿠키·트래커·분석 도구 없음. 응답 원문은 브라우저 상태에만 존재하며 서버로 전송·저장하지 않는다. 결과 URL에는 MBTI·점수(와 선택 닉네임 `n`)만 담는다. **광고(v0.2·v0.4)**: Google AdSense만 사용하며 `VITE_ADSENSE_CLIENT_ID` 설정 시에만 로드된다. 미설정(개발·심사 전) 상태에서는 광고 스크립트·쿠키가 전혀 없다. AdSense 자동 광고의 전면(Vignette) 광고가 페이지 전환(`/analyzing`)에서 뜰 수 있으며, 광고 쿠키·제3자 처리 사실은 `/privacy`에 고지한다. **개인정보처리방침 내용은 「꼰대력 감별소」 명의로 쓰고, 「어스트러스트」 이름을 쓰지 않는다(§15.2).**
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
- **v0.2 추가 테스트** — 데이터·로직(#4) / UI(#5)
  - #4 데이터: 64카드 `quotes`(길이 3·빈 값 없음)·`howToDeal`(길이 2)·`escapeTip`(2줄)·`encyclopediaSummary`(비어 있지 않음) 검증, 카드 간·카드 내 문구 중복 0, `ENCYCLOPEDIA` 16유형 완비·`overview`≥200자·`kkondaeStyle`≥120자·`bandHooks` 4구간·`relatedTypes` 본인 제외 2개·`tagline` 유일, `SAMPLE_SCORE_BY_BAND` 4구간이 각 구간 범위 안에 속함
  - #4 로직: `compareResults` 결정성·`winner`(me/friend/tie)·`scoreDiff` 부호·`relation` 우선순위(clash→match→neutral)와 대칭성·`gapMent`/`summary` 경계(0·1·9·10·29·30), `parseNickname`(trim·제어문자 제거·12자 절단·빈 값 null), `buildChallengeUrl`(닉네임 없음/있음·인코딩·기존 쿼리 병합)
  - #5 UI: 친구 대결 배너(`?r=`·`&n=`) → 테스트 완료 후 비교 카드 자동 표시, 도감 라우트 진입·`?type=` 상세·미리보기 링크, `/about`·`/privacy`·`/terms` 렌더·푸터 링크, `AdSlot`(env 없음 → `null` / env 있음 → `ins.adsbygoogle` + push 1회), 스티커 저장 버튼(비율 선택)
  - #5 v0.3 UI·인터랙션: `navigator.vibrate` 모킹(지원 시 1회 호출·미지원/예외 시 무해 스킵), `prefers-reduced-motion`에서 큰 모션·파티클 비활성, `max-width: 430px` 모바일 프레임, 선택지 탭 리액션 토스트(weight 4구간), 진행률·미니 꼰대 게이지 갱신, 결과 카운트업·도장·구간별 이펙트 렌더
- **v0.4 추가 테스트** — 배포·브랜드·결과 직전 광고·바이럴(#5)
  - 라우트: 문항 완료 → `/analyzing`으로 URL(`location.pathname`) 전환 → `/result`로 자동 전환(광고 컴포넌트가 미로드·미표시여도 동일), `/analyzing` 직접 진입 시 인트로/안내, `?r=` 공유 링크 진입 시 결과 유지
  - 브랜드 분리: 렌더된 화면·`document.title`·OG 메타·푸터·저작권·`/privacy`·`/terms` 텍스트에 `어스트러스트`·`ustrust`(도메인 `kkondae.ustrust.stream` 제외) 문자열이 없고 「꼰대력 감별소」가 표기되는지 검증
  - 정책 준수: `/analyzing`에 "광고 보고 결과 보기" 같은 게이트 버튼·광고 대기 타이머·광고 클릭 유도 문구가 없는지, `AdSlot` 환경변수 미설정 시 `null`인지
  - 결과 화면 최상단 순서: 스티커 카드 + 공유/대결 버튼(링크 복사·공유·이미지 저장)이 상세 해설보다 먼저 렌더되는지 DOM 순서 검증
  - 정적 파일: `public/_redirects`에 `/* /index.html 200` 존재, `robots.txt`·`sitemap.xml`·`ads.txt` URL이 `https://kkondae.ustrust.stream` 기준인지 확인
- **빌드 검증**: `npx tsc --noEmit`, `npm run test`, `npm run build` 통과
- **배포 후 확인**: 모바일 360px에서 전체 흐름 1회, 공유 URL·스티커 저장·도감 딥링크 직접 접속·정적 페이지 접근 확인. 데스크톱(가로)에서 430px 단일 프레임 중앙 정렬과 전환·결과 연출 애니메이션 1회 확인

---

## 11. 초기 이슈 분배

| 이슈 | 담당(라벨) | 제목 | 핵심 산출물 |
|---|---|---|---|
| #1 | 고밤순 (`for:kobamsunssalmeog1`) | `[기획/로직] 10문항 시나리오·MBTI 16유형별 꼰대 부캐 결과 데이터 및 점수 산출 엔진 설계` | `src/data/**`, `src/engine/**`, 단위 테스트, API 필요성 검토 메모 |
| #2 | 고밤종 (`for:kobamjong5`) | `[FE/인프라] Vite+React+TS 모바일 퍼스트 퀴즈 UI·결과 카드·공유 기능 및 자동 배포(GitHub Pages/Cloudflare) 구축` | 퀴즈 UI·결과 카드·공유·이미지 저장, `vite.config.ts`(`base: '/'`), `public/_redirects`, `.github/workflows/ci.yml` (v0.4: Cloudflare Pages — §15.1) |

- 두 이슈는 **병렬 착수 가능**. 계약(섹션 4·5)을 기준으로 #2는 mock으로 시작하고, #1 머지 후 실제 모듈로 교체.
- 진행 상태·질문·완료는 각 이슈/PR 코멘트로.
- 참고(v0.4): #2 제목의 "(GitHub Pages/Cloudflare)" 문구는 이슈 생성 시점 제목. 실제 배포 대상은 **Cloudflare Pages + `kkondae.ustrust.stream`**으로 확정됐다(§7·§15.1). 제목은 굳이 바꾸지 않고 코멘트로 최신 기준을 공지한다.

### v0.2 추가 이슈 분배 (바이럴 · 애드센스 수익화)

| 이슈 | 담당(라벨) | 제목 | 핵심 산출물 |
|---|---|---|---|
| #4 | 고밤순 (`for:kobamsunssalmeog1`) | `[기획/데이터] 바이럴 콘텐츠 확장(꼰대 어록 TOP3·대처법·탈출 처방전·16유형 도감용 풍부한 해설 텍스트) 및 친구 궁합 비교 로직 추가` | `ResultCard` 확장 필드, `src/data/encyclopedia.ts`, `src/engine/compare.ts`, `share.ts` 확장, 단위 테스트 |
| #5 | 고밤종 (`for:kobamjong5`) | `[FE/수익화] 바이럴 UI(친구 대결 모드·16유형 도감·인스타용 등급 스티커 카드) 및 애드센스 대응 페이지·AdSlot 구현` | 대결 배너·비교 카드·도감·스티커 카드, `/about`·`/privacy`·`/terms`·푸터, `AdSlot`·`ads.txt`·`robots.txt`·`sitemap.xml`, 딥링크 폴백 |

- 이슈 번호 참고: PR #3(`feat/issue-1` → 머지)이 GitHub 번호 3을 사용해, v0.2 확장 이슈는 **#4(고밤순)·#5(고밤종)**로 발급됐다.
- #1·#2와 충돌하지 않는 **확장 이슈**다. #4는 #1의 데이터·엔진 파일 소유자(고밤순), #5는 #2의 FE 파일 소유자(고밤종)가 이어서 맡는다.
- #5는 #4 머지 전까지 §12.4의 타입과 같은 mock 데이터로 화면을 만들고, #4 머지 후 실제 모듈로 교체한다.

---

## 12. 바이럴 확장 · Google AdSense 수익화 스펙 (v0.2)

> **v0.2 보완 배경 (2026-12-20, 사용자 지시)**: "구글에서 유사 테스트를 레퍼런스로 조사해 보완하고, **구글 애드센스(Google AdSense)를 붙여 수익화**할 수 있도록 사람들이 더 환장할 만한 바이럴 요소까지 다 넣어서 만들 것."
> 담당: 데이터·로직(어록·대처법·처방전·도감 해설·비교 로직) → **이슈 #4** (고밤순) / 화면·수익화 페이지·AdSlot·스티커 → **이슈 #5** (고밤종).
> 기존 v1(1~11장)은 그대로 유효하며, 이 장은 그 위에 얹는 확장 스펙이다(기존 시그니처 100% 하위 호환).

### 12.0 레퍼런스에서 뽑은 핵심 원칙

| 레퍼런스 | 관찰 | 이 프로젝트 반영 |
|---|---|---|
| 르르르 KKDTI (꼰대 성향 검사, 누적 100만+ 참여) | 결과 유형을 SNS에 공유·친구와 비교하는 흐름이 확산의 핵심 | 친구 대결 모드(`?r=` 진입 배너 + '나 vs 친구' 비교 카드) |
| 케이테스트(K-test) 라벨 스티커 | 저장 가능한 예쁜 이미지 스티커가 자발적 공유를 부른다 | 인스타 스토리(9:16) / 카톡(1:1) 비율 '꼰대 등급 스티커/감정서' 이미지 카드 |
| SPTI 등 심리테스트 사이트 | 내 결과만 보지 않고 다른 유형을 눌러 보는 탐색 페이지가 체류시간·PV를 키운다 | 16유형 꼰대 도감(`/encyclopedia`) + 유형별 풍부한 해설 |
| Google AdSense 승인·정책 요건 | '가치 있는 콘텐츠 부족'·안내 페이지 누락·오클릭 유도 배치가 승인 탈락·계정 정지 사유 | 고유 콘텐츠(도감 해설) + `/about`·`/privacy`·`/terms`·문의 푸터 + `robots.txt`·`sitemap.xml`·`ads.txt` + 정책 준수 `AdSlot` 배치 |

### 12.1 화면·라우트 (v0.2 → v0.4 실URL 라우트)

공유 URL(`https://kkondae.ustrust.stream/?r=ISTJ-72`)은 서버 없이 기존과 동일하게 동작하고, 아래 딥링크를 둔다. 라우팅은 외부 라이브러리 없이 `location.pathname` + 쿼리 파서로 처리한다(Cloudflare Pages 루트 배포라 base prefix 없음, `vite base: '/'`).

**v0.4 필수 라우트 흐름**: 문항 완료(`/quiz`) → **`/analyzing`** (감정 전환 · 실URL 전환으로 AdSense Vignette 트리거) → **`/result`** (결과). 각 단계는 실제 URL을 가진 라우트로, 브라우저 뒤로가기·새로고침은 직전 단계(또는 결과)로 복원되고 `_redirects` 폴백으로 직접 접속도 동작한다(§15.3).

| 경로 (`https://kkondae.ustrust.stream` 기준) | 화면 | 담당 |
|---|---|---|
| `/` | 인트로(「꼰대력 감별소」) + `?r=` 진입 시 **친구 대결 모드 배너**, 시작 버튼 → `/quiz`, 인트로 하단 `AdSlot` | #5 |
| `/quiz` | MBTI 선택(또는 문항 내 판별) + 10문항 퀴즈. 5문항 완료 후 **중간 전환 화면**(+ `AdSlot`), 문항 화면에는 광고 없음. 마지막 문항 선택 후 **"결과 보기" 링크 클릭 → `/analyzing`으로 실제 이동** | #5 |
| `/analyzing` | **결과 직전 감정 전환 화면(v0.4)**: "당신의 꼰대력을 감별 중…" 게이지 스캔·텍스트 팝(총 1초 미만) → 자동으로 `/result` 진행. 이 라우트 이동이 AdSense 공식 전면(Vignette) 광고의 자연스러운 트리거 지점. 감정 연출 아래 충분한 여백 뒤 하단 `AdSlot`. **광고를 봐야만/눌러야만 결과가 열리는 게이트 금지** — 광고 미로드·차단·미승인이어도 동일하게 `/result`로 진행 (§15.3) | #5 |
| `/result` | **결과 화면**: 최상단에 **꼰대 등급 스티커 카드 + 친구 대결/공유 버튼(링크 복사·카톡/Web Share·이미지 저장)** → 그 아래 여백 후 점수·부캐 카드·꼰대 어록 TOP 3 · 이 꼰대 대처법 · 꼰대 탈출 처방전 + (대결 모드면) **나 vs 친구 비교 카드** + `AdSlot` (§15.4) | #5 |
| `/?r=ISTJ-72` (또는 `/result?r=ISTJ-72`) | 공유 링크 직접 진입 — 기존처럼 결과 화면 바로 렌더(같은 공유 URL 유지, 진입 시 결과 화면). 잘못된 코드면 인트로 안내 | #5 |
| `/encyclopedia` (+ `?type=ISTJ`) | **16유형 꼰대 도감** 목록/상세 (유형별 풍부한 해설 + 4구간 미리보기 링크 + 도감 상/하단 `AdSlot`) | #5 (+#4 데이터) |
| `/about` | 사이트 소개 (목적·문항·점수 산출 방식·운영·문의) — 「꼰대력 감별소」 명의 | #5 |
| `/privacy` | 개인정보처리방침 (수집 항목·광고 쿠키·Vignette 고지·문의) | #5 |
| `/terms` | 이용약관 (재미 목적·MBTI 진단 아님 등) | #5 |
| 공통 | **푸터**(소개·개인정보처리방침·이용약관·문의), 알 수 없는 경로 → 인트로 안내 | #5 |
| `/?r=ISTJ-72&n=범종` | 친구가 공유한 결과(선택 닉네임) — 진입 배너에 `범종님은 [ISTJ 대쪽꼰대 · 72%]!` 표시 | #5 |

- **SPA 딥링크 폴백(v0.4)**: Cloudflare Pages 루트 배포이므로 `public/_redirects`에 `/* /index.html 200`을 넣어 `/analyzing`·`/result`·`/encyclopedia` 등 하위 경로 직접 접속·새로고침을 앱으로 연결한다(§7·§15.1).
- 라우트별 `<title>`·`<meta name="description">`를 `document.title` 등으로 갱신해 크롤러·검색 노출·AdSense 심사에 유리하게 한다(별도 helmet 라이브러리 불필요). 기본 타이틀은 `꼰대력 감별소 · MBTI 꼰대 테스트`.
- 알 수 없는 경로는 인트로(또는 404 안내)로 보낸다.
- 모든 화면은 §13의 모바일 단일 프레임(`max-width: 430px`)·인터랙션 스펙을 따른다(v0.3).

### 12.2 바이럴 극대화 요소 ("환장 포인트")

#### (1) 꼰대 어록 TOP 3 — `ResultCard.quotes`
- 64개 결과 카드 각각에 **이 유형이 무의식중에 내뱉는 킹받는 대표 멘트 3개**를 새로 쓴다(총 192개, `quotes: [string, string, string]`).
- 조건:
  - 유형(MBTI) 성향과 구간(꼰대력) 톤이 함께 드러나야 한다. 같은 구간이라도 유형별로 다른 문구.
  - 1~2문장, 45자 이내, 실제 회사·카톡에서 들을 법한 구어체. 말한 사람의 대사이므로 따옴표로 감싼다.
  - 공감·뜨끔·단톡방 짤 유발 포인트. 단 **비하·혐오·차별·폭언·성적 표현 금지**(외모·성별·나이·출신 비하 금지). 풍자는 '태도·말투'에만.
  - 64카드 × 3개 문구 중복 금지(같은 문장 재사용 금지).
- 화면: 결과 화면 상세 해설 상단에 "꼰대 어록 TOP 3" 카드 3장(번호 배지). 공유 스티커에는 1번 어록(`quotes[0]`)만 사용.

#### (2) 이 꼰대 대처법 & 꼰대 탈출 처방전 — `ResultCard.howToDeal`, `ResultCard.escapeTip`
- `howToDeal: [string, string]` — **이 꼰대를 만난 주변 사람(후배·동료·친구)이 회사/단톡방에서 쓰는 실전 대처법 2줄**. 실제로 복사해 쓸 수 있는 멘트/행동. 한 줄 30~60자. 예: "회의에선 결론부터 말하고 근거는 슬라이드로 붙여라", "단톡방에선 'ㅇㅇ' 대신 '확인했습니다'로 받아쳐라".
- `escapeTip: string` — **이 유형 본인이 꼰대에서 탈출하는 처방전 2줄**. `"\n"`으로 구분한 2문장(해요체, 30~60자×2). 예: "상대 말이 끝나기 전에 '내가 너 나이 때는'이 튀어나오려 하면 숨을 세고 들어라.\n조언하기 전에 '내가 도와줄 게 뭐가 있을까?'를 먼저 물어봐라."
- 화면: "이 꼰대 대처법" 2줄 체크리스트 카드, "꼰대 탈출 처방전" 2줄(`\n` 줄바꿈 유지) 카드.

#### (3) 친구와 꼰대력 대결 모드 (`?r=ISTJ-72` 진입 시)
흐름:
1. 공유 링크(`/?r=ISTJ-72`, 선택 `&n=닉네임`)로 들어온 방문자에게 **친구 결과 요약 + 도전 배너**:
   - `{닉네임 또는 "친구"}님은 [{MBTI} {부캐명} · {점수}%]! 나도 테스트해서 꼰대력/궁합 비교하기`
   - 버튼: **나도 테스트하기**(테스트 시작, 친구 결과는 보관) · **친구 결과 자세히 보기**(기존 `?r=` 결과 화면).
   - 친구 결과 화면(=`?r=` 직접 진입)에도 "나도 테스트해서 꼰대력/궁합 비교하기" CTA 버튼을 둔다.
2. 방문자가 테스트를 마치면 → **나 vs 친구 꼰대력·상성 비교 카드 자동 표시**(결과 화면 상단, 결과 카드 바로 아래 또는 위):
   - 좌우 대결 바: 내 점수 vs 친구 점수(게이지·%·부캐명·MBTI) + 승자 표시("내가 12%p 더 꼰대" / "완벽 동점").
   - `gapMent`(점수 차이 멘트) + `relationLabel`·`relationEmoji`(상성 등급) + `summary`(종합 한줄평) — 모두 #4 `compareResults` 결과 사용.
   - "결과 링크 복사"로 내 도전 URL을 친구에게 되보내면 핑퐁 대결이 이어진다.
3. **닉네임(선택)**: 결과 화면의 닉네임 입력(최대 12자)을 넣으면 공유 URL에 `&n={encodeURIComponent(닉네임)}`으로 붙는다. 비우면 `n` 없음. 서버 저장 금지.
4. 친구 결과는 새로고침 후에도 비교 카드가 보이도록 `sessionStorage`에 내 결과 코드와 함께 임시 보관한다(탭 닫으면 사라짐). `?r=` 링크를 연 직후에는 아직 내 결과가 없으므로 배너만 보인다.

#### (4) 16유형 꼰대 도감 (`/encyclopedia`)
- 목적: 내 결과 하나만 보고 이탈하지 않고 **친구·동료·상사·연인 MBTI까지 전부 눌러보게** 만들어 체류시간·PV(광고 노출)를 키운다.
- 목록 화면(`/encyclopedia`):
  - 16유형 그리드(이모지·MBTI·닉네임·도감 한 줄 `tagline`), 한눈에 16개(검색·필터 없음).
  - 상/하단에 도감 전용 `AdSlot`(§12.3.2).
- 상세 화면(`/encyclopedia?type=ISTJ` 권장 — 딥링크 공유 가능, `type` 없으면 목록):
  - 유형 해설 `overview`(3~5문장, ≥200자), `kkondaeStyle`("이 유형이 꼰대가 되는 순간", 2~3문장, ≥120자).
  - **4구간 미리보기 카드 4개**: 구간 이모지·라벨 + `bandHooks[band]` 한 줄 + `ResultCard.encyclopediaSummary`. 각 카드를 누르면 해당 유형·구간의 샘플 결과(`/?r={MBTI}-{SAMPLE_SCORE_BY_BAND[band]}`)로 이동 → 자연스럽게 테스트·공유로 이어진다.
  - "내 MBTI 결과 보러 가기" CTA(루트로), 함께 보면 좋은 유형 링크 2개(`relatedTypes`).
- 콘텐츠 요건(AdSense '가치 있는 콘텐츠 부족' 방지 핵심):
  - 16유형 모두 **고유 해설**(복붙 금지, 유형 간 문장 유사도 낮게), 도감 전체 분량 ≥ 6,000자.
  - 기존 `ResultCard.description`을 재사용하지 말고 도감용 텍스트를 새로 쓴다.

#### (5) 한 장 공유용 '꼰대 등급 스티커/감정서' 이미지 카드
- 결과 화면의 저장 버튼을 **스티커/감정서 저장**으로 확장한다.
  - **인스타 스토리 비율 9:16 (1080×1920)**
  - **카톡·피드 정사각 1:1 (1080×1080)**
  - 비율 선택 UI(두 버튼) → PNG 저장(`StickerCard` DOM을 html-to-image 또는 canvas 직접 렌더). 서버 렌더 없음.
- 스티커 구성(필수): 꼰대 등급(구간 라벨·이모지) · 부캐명 · 꼰대력% 게이지 · **대표 어록 1줄**(`quotes[0]`) · MBTI · (입력했다면) 닉네임 · 하단 워터마크 `꼰대력 감별소 · kkondae.ustrust.stream` (v0.4: 브랜드명은 「꼰대력 감별소」, 주소만 커스텀 도메인 표기 — 「어스트러스트」 텍스트 금지, §15.2).
- 시각 톤: `ResultCard.theme.gradient`/`accent` 사용. 폰트는 시스템 폰트, 어록이 잘리지 않도록 2줄 초과 시 자동 축소·말줄임.
- 스티커는 버튼을 누를 때만 렌더(초기 로드 비용 없음). 저장 실패 시 "길게 눌러 이미지 저장" 안내 폴백.

### 12.3 Google AdSense 승인·수익화 구조

#### 12.3.1 승인 탈락('가치 있는 콘텐츠 부족') 방지용 페이지·고유 콘텐츠

모든 화면 공통 **푸터**에 사이트 소개(`/about`) · 개인정보처리방침(`/privacy`) · 이용약관(`/terms`) · 문의를 넣는다. AdSense 심사 시 크롤러가 바로 찾을 수 있어야 한다.

| 페이지/파일 | 필수 내용 |
|---|---|
| `/encyclopedia` (+ `?type=`) | 16유형 고유 해설(§12.2-(4)). **고유 콘텐츠의 핵심** — 최소 6,000자 |
| `/about` | 사이트 목적, 10문항·약 1분 테스트 소개, 점수(0~100%)·4구간·MBTI 16유형 산출 방식 요약, 운영자(고범종 / 개인 프로젝트 — 「어스트러스트」 미표기), 문의, "재미용 테스트이며 심리학적 진단이 아님" 고지 |
| `/privacy` | 개인정보처리방침: (1) 수집·저장: 회원가입 없음, 응답 원문·닉네임을 서버에 저장하지 않음(URL 쿼리·브라우저 저장만) (2) Google AdSense 광고 쿠키·제3자 광고 사업자 고지 + Google 광고 정책(https://policies.google.com/technologies/ads) 링크 (3) 문의처·시행일. AdSense 정책상 필수. **사이트명은 「꼰대력 감별소」** |
| `/terms` | 이용약관: 서비스 목적(오락), 지식재산권, 책임 제한, 약관 변경, 준거법 — 사이트명 「꼰대력 감별소」 |
| 문의 | 푸터에 문의 링크. `VITE_CONTACT_EMAIL` 설정 시 이메일, 미설정 시 저장소 Issues(`https://github.com/Bamjong/mbti-kkondae-test/issues`) 링크. 별도 폼·서버 불필요 |
| `public/robots.txt` | `User-agent: *` / `Allow: /` / `Sitemap: https://kkondae.ustrust.stream/sitemap.xml` |
| `public/sitemap.xml` | `https://kkondae.ustrust.stream/`, `.../encyclopedia`, `.../about`, `.../privacy`, `.../terms` |
| `index.html` | `<title>꼰대력 감별소 · MBTI 꼰대 테스트</title>`, OG/Twitter 메타(사이트명 「꼰대력 감별소」) + `<meta name="google-adsense-account" content="ca-pub-XXXXXXXXXXXXXXXX">` 플레이스홀더. `VITE_ADSENSE_CLIENT_ID`가 있으면 빌드 시 실제 값으로 치환 |
| `public/ads.txt` | 플레이스홀더 `google.com, pub-XXXXXXXXXXXXXXXX, DIRECT, f08c47fec0942fa0`. `VITE_ADSENSE_CLIENT_ID`(예: `ca-pub-1234…`)의 `pub-` 부분으로 빌드 시 치환. 배포 후 `https://kkondae.ustrust.stream/ads.txt`로 접근 가능해야 함 |

- 커스텀 도메인 루트 배포라(v0.4) `robots.txt`·`sitemap.xml`·`ads.txt`가 origin 루트(`https://kkondae.ustrust.stream/…`)에 그대로 놓인다. Search Console에 `https://kkondae.ustrust.stream/sitemap.xml`을 제출한다.
- **브랜드 문구(v0.4)**: `/about`·`/privacy`·`/terms`·푸터·저작권 표기·이미지 대체텍스트·OG 메타 어디에도 `어스트러스트`를 쓰지 않는다. 주소가 필요한 자리에는 도메인 `kkondae.ustrust.stream`만 URL로 쓰고, 이를 브랜드명처럼 본문에 쓰지 않는다(§15.2).
- `VITE_ADSENSE_CLIENT_ID`·슬롯 env는 `import.meta.env.VITE_*` (Vite 빌드 타임 주입). `.env.example`에 변수 이름·설명(값은 비움)을 문서화한다.

#### 12.3.2 정책 준수 `AdSlot` 배치

원칙:
- **오클릭 유도 금지**: 광고 위에 "클릭하세요", "여기 눌러보세요" 등 유도 문구·화살표·가짜 버튼·가짜 메뉴 금지. 광고는 콘텐츠와 시각적으로 구분하고 작게 **"광고"** 라벨 표시.
- **선택지·버튼과 최소 24px 이상 여백**: 문항 선택지·CTA 버튼·링크 바로 옆/위에 광고를 붙이지 않는다.
- **자체 팝업·인터스티셜·자동 새로고침·강제 리다이렉트 금지**. 단, **구글 애드센스 자동 광고의 공식 전면(Vignette) 광고**는 정책상 허용되는 공식 포맷이며 `/analyzing` 라우트 전환에서 자연스럽게 뜨도록 둔다(§15.3).
- **광고 강제 게이트 금지**: 광고를 보거나 클릭해야 결과가 열리는 잠금·"광고 보고 결과 보기" 버튼·광고 대기 타이머 금지(AdSense 정책 위반). 결과는 광고 상태와 무관하게 항상 열린다(§15.3).
- **문항 화면(4지선다 선택지 근처)에는 광고를 넣지 않는다.**
- 한 화면에 인페이지 광고는 원칙적으로 1개(도감 목록은 목록을 사이에 두고 상/하단 2개 허용). Vignette는 구글 자동 광고의 전면 오버레이 포맷으로 별도 설정이다.

배치 5곳(슬롯 6개 — v0.4에서 `/analyzing` 슬롯 추가):

| # | 위치 | 환경변수 | 설명 |
|---|---|---|---|
| 1 | 인트로 하단 배너 | `VITE_ADSENSE_SLOT_INTRO` | 시작 버튼·결과 미리보기와 24px 이상 아래 |
| 2 | 5문항 완료 후 중간 전환 | `VITE_ADSENSE_SLOT_MID` | 5문항 답한 뒤 "절반 왔어요! 5문항 남았어요 →" 전환 화면 하단. 문항 버튼이 없는 화면이라 정책에 안전 |
| 3 | **결과 직전 `/analyzing` 감정 전환 화면 하단 (v0.4)** | `VITE_ADSENSE_SLOT_ANALYZING` | 감정 연출 카드·"감별 중…" 애니메이션 아래 **충분한 여백(≥ 48px, 화면 절반 이상 내려간 위치 권장)** 뒤, 푸터 위. 이 화면에는 선택지·"결과 보기" 버튼이 없다(자동 진행). Vignette와 겹쳐 보이지 않도록 첫 화면에 걸치지 않게 배치 |
| 4 | 결과 요약과 상세 해설 사이 | `VITE_ADSENSE_SLOT_RESULT` | 최상단 스티커 카드·공유 버튼 → 점수·부캐 요약 아래, 상세 해설(어록·대처법·처방전) 위. 공유 버튼·링크와도 24px 이상 여백 (§15.4) |
| 5a | 16유형 도감 목록 상단 | `VITE_ADSENSE_SLOT_ENCYCLOPEDIA_TOP` | 도감 타이틀/안내 아래, 그리드 위 |
| 5b | 16유형 도감 목록 하단 | `VITE_ADSENSE_SLOT_ENCYCLOPEDIA_BOTTOM` | 그리드 아래, 푸터 위 |

`AdSlot` 컴포넌트 계약 (`src/components/AdSlot.tsx`, #5):
- props: `{ slot: 'intro' | 'mid' | 'analyzing' | 'result' | 'encyclopediaTop' | 'encyclopediaBottom'; className?: string }` (v0.4: `'analyzing'` 추가)
- **환경변수 미설정 시 아무것도 렌더하지 않는다**(`return null` — 빈 자리·회색 박스·"광고 로드 중" 같은 자리표시 금지, 여백도 차지하지 않음). 개발·심사 전·광고 차단 환경에서 레이아웃이 깨지지 않게.
- `VITE_ADSENSE_CLIENT_ID`와 해당 슬롯 env가 **둘 다 있을 때만** 렌더:
  - 광고 스크립트(`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=...`)를 한 번만 동적 로드(중복 방지).
  - `<div aria-label="광고"><span>광고</span><ins class="adsbygoogle" style="display:block" data-ad-client="..." data-ad-slot="..." data-ad-format="auto" data-full-width-responsive="true"></ins></div>` + `(adsbygoogle = window.adsbygoogle || []).push({})` (마운트 시 1회).
  - 최소 높이 예약(`min-height`)으로 CLS 최소화.
- 심사·테스트 팁: AdSense 미승인 상태의 광고 코드는 에러 없이 빈 응답이므로 레이아웃에 영향이 없어야 한다.

#### 12.3.3 승인 후 운영 체크리스트 (운영자·PM 몫 — 코드 범위 밖 참고)

1. Cloudflare Pages에 저장소를 연결하고 커스텀 도메인 `kkondae.ustrust.stream`을 붙인 뒤(`*.pages.dev`는 심사 제출 안 함) Google AdSense에 `kkondae.ustrust.stream`을 사이트로 추가 → `ca-pub-…` 발급.
2. Cloudflare Pages 프로젝트 환경변수(Production·Preview)에 `VITE_ADSENSE_CLIENT_ID`·슬롯 6개 ID(`…_INTRO`·`…_MID`·`…_ANALYZING`·`…_RESULT`·`…_ENCYCLOPEDIA_TOP`·`…_ENCYCLOPEDIA_BOTTOM`) 설정 → 재배포.
3. **AdSense 자동 광고(Auto ads) 설정**: 스크린샷의 Ads → 사이트 → Edit에서 Auto ads 켜기 → **Overlay formats → Vignette ads 체크** → 빈도(frequency) 설정 → Apply to site. 사이트 코드가 모든 페이지에 있는지 확인(최대 1시간 반영). Vignette가 `results`로 넘어가기 직전 `/analyzing` 페이지 전환에서 뜨게 된다(§15.3).
4. `ads.txt`의 pub ID 치환 확인(`https://kkondae.ustrust.stream/ads.txt`), Search Console에 `https://kkondae.ustrust.stream/sitemap.xml` 제출.
5. `ads.txt` 승인·사이트 심사 통과 후 광고 게재 시작. EEA/UK 방문자 동의는 Google 표준 동의 메시지(CMP)로 설정.
6. 승인 후 `/analyzing`에서 Vignette 노출·닫기(건너뛰기) 동작과, Vignette가 안 뜨거나 광고 차단 시에도 `/result`가 정상 열리는지 실제 기기에서 확인한다.

### 12.4 데이터·엔진 계약 확장 (#4 → #5)

#### 12.4.1 `ResultCard` 확장 필드 (`src/data/results.ts`)
기존 64개 카드에 아래 4개 필드를 추가한다(요건은 §12.2).

```ts
export interface ResultCard {
  // ...기존 필드 유지...
  /** 꼰대 어록 TOP 3 — 이 유형이 무의식중에 내뱉는 킹받는 대표 멘트 */
  quotes: [string, string, string];
  /** 이 꼰대 대처법 2줄 — 주변 사람이 회사·단톡방에서 쓰는 실전 멘트/행동 */
  howToDeal: [string, string];
  /** 꼰대 탈출 처방전 2줄 — "\n"으로 구분한 2문장(해요체) */
  escapeTip: string;
  /** 도감용 해설 2~3문장 (제3자 시점, description과 겹치지 않게) */
  encyclopediaSummary: string;
}
```

#### 12.4.2 도감 데이터 (`src/data/encyclopedia.ts`, 신규)
```ts
export interface EncyclopediaEntry {
  mbti: MbtiType;
  tagline: string;        // 도감 카드 한 줄 (예: "규칙과 근거로 조지는 대쪽꼰대") — 유형별 고유
  overview: string;       // 유형 해설 3~5문장 (≥200자, 고유 문장)
  kkondaeStyle: string;   // "이 유형이 꼰대가 되는 순간" 2~3문장 (≥120자)
  bandHooks: Record<BandId, string>; // 4구간 도감 미리보기 한 줄 × 64 (구간별 톤, 중복 금지)
  relatedTypes: [MbtiType, MbtiType]; // 함께 보면 좋은 유형 2개 (본인 제외)
}
export const ENCYCLOPEDIA: Record<MbtiType, EncyclopediaEntry>;
export function getEncyclopediaEntry(mbti: MbtiType): EncyclopediaEntry;
/** 4구간 대표 샘플 점수: escape 12 / mild 40 / fact 68 / fossil 92 — `/?r={MBTI}-{점수}` 미리보기 링크용 */
export const SAMPLE_SCORE_BY_BAND: Record<BandId, number>;
```

#### 12.4.3 친구 비교 로직 (`src/engine/compare.ts`, 신규) — `src/engine/index.ts`에서 export
```ts
export interface FriendComparison {
  myScore: number;
  friendScore: number;
  /** myScore - friendScore (-100 ~ 100) */
  scoreDiff: number;
  winner: 'me' | 'friend' | 'tie';
  /** 점수 차이 한 줄 멘트 (예: |차|≥30 "내가 압도적 꼰대…", 0 "완벽 동점") */
  gapMent: string;
  /** 두 유형의 상성: clash 우선 → match → neutral */
  relation: 'match' | 'clash' | 'neutral';
  relationLabel: string;  // 예: "찰떡 케미" / "상극 케미" / "무난 케미"
  relationEmoji: string;
  /** 종합 한 줄평 (점수 차이 + 상성 반영, 결정적) */
  summary: string;
}
export function compareResults(mine: TestResult, friend: TestResult): FriendComparison;
```
- 규칙(순수 함수·결정적·난수 없음):
  - `winner`: `myScore > friendScore` → `'me'`, `<` → `'friend'`, 같으면 `'tie'`.
  - `relation`: ① `mine.card.clashMbti.includes(friend.mbti)` 또는 `friend.card.clashMbti.includes(mine.mbti)` → `'clash'` ② 아니면 `mine.card.matchMbti.includes(friend.mbti)` 또는 `friend.card.matchMbti.includes(mine.mbti)` → `'match'` ③ 그 외(같은 유형 포함) → `'neutral'`.
  - `gapMent`: `|scoreDiff|` 구간(≥30 / 10~29 / 1~9 / 0) × winner로 결정. 같은 입력엔 항상 같은 문구.
  - `relationLabel`·`relationEmoji`: relation 값별 고정 매핑. `summary`: relation × winner(또는 |diff| 구간) 조합으로 결정적 문구.
  - `mine`·`friend` 순서를 바꾸면 `winner`·`scoreDiff` 부호가 반전되고 `relation`은 대칭이어야 한다(테스트).
- 닉네임·도전 URL 도우미 (`src/engine/share.ts` 확장):
```ts
/** 닉네임 다듬기: trim, 연속 공백 1칸, 제어문자 제거, 최대 12자(코드포인트), 빈 값이면 null */
export function parseNickname(raw: string | null | undefined): string | null;
/** 도전 URL: baseUrl + "?r={code}" (+ 닉네임이 있으면 "&n={encodeURIComponent}") */
export function buildChallengeUrl(mbti: MbtiType, score: number, nickname?: string | null, baseUrl?: string): string;
```
  - `buildShareUrl`은 기존 그대로 유지(하위 호환). `buildChallengeUrl`은 같은 base 처리 규칙(끝 슬래시·index.html·기존 쿼리)을 따른다.
  - `ResultCard.shareText` 토큰은 기존 5개 유지. `{quote}` 토큰 추가는 선택(추가 시 `buildShareText`에서 `quotes[0]` 치환 + SPEC 갱신).

#### 12.4.4 `src/engine/index.ts` 추가 export (요약)
`compareResults`, `FriendComparison`, `ENCYCLOPEDIA`, `getEncyclopediaEntry`, `SAMPLE_SCORE_BY_BAND`, `EncyclopediaEntry`, `parseNickname`, `buildChallengeUrl` + `ResultCard` 확장 필드(타입 자동 반영).

### 12.5 완료 조건 (v0.2 + v0.3)

**#4 (데이터·로직)**
- [ ] 64개 카드에 `quotes`(3)·`howToDeal`(2)·`escapeTip`(2줄)·`encyclopediaSummary` 채움 — 전부 고유 문구(카드 간·카드 내 중복 0)
- [ ] `src/data/encyclopedia.ts` 16유형 고유 해설(`overview` ≥200자, `kkondaeStyle` ≥120자, `bandHooks` 64개, `relatedTypes` 본인 제외 2개, 도감 전체 ≥6,000자)
- [ ] `compareResults` 구현 + `parseNickname`·`buildChallengeUrl` 추가 + `src/engine/index.ts` export
- [ ] vitest: 기존 61개 통과 유지 + 신규 테스트(확장 필드 검증·문구 중복 0·도감 필드·길이, `compareResults` 결정성·경계(동점/30·10·1)·relation 우선순위·대칭성, `parseNickname` 정제·12자 절단, `buildChallengeUrl` 인코딩·쿼리 병합)
- [ ] `npm run test`, `npm run typecheck` 통과

**#5 (FE·수익화)**
- [ ] 친구 대결 모드: `?r=` 진입 배너(`OOO님은 [MBTI 부캐 · N%]! 나도 테스트해서 꼰대력/궁합 비교하기`), `&n=` 닉네임 표시, 테스트 완료 후 '나 vs 친구' 비교 카드 자동 표시
- [ ] 결과 화면: 꼰대 어록 TOP 3 · 이 꼰대 대처법 2줄 · 꼰대 탈출 처방전 2줄
- [ ] 닉네임(선택) 입력 + 공유 URL에 `&n=` 반영 (`buildChallengeUrl` 사용)
- [ ] 16유형 도감 `/encyclopedia`(목록·`?type=` 상세, 4구간 미리보기 → `/?r=` 샘플 결과) + `/about`·`/privacy`·`/terms` + 모든 화면 푸터
- [ ] 스티커/감정서 저장: 인스타 스토리(9:16, 1080×1920)·카톡(1:1, 1080×1080) PNG 저장
- [ ] `AdSlot` + 6개 슬롯 배치(인트로·중간 전환·**`/analyzing`**·결과·도감 상/하단), env 미설정 시 미노출, 버튼·선택지와 24px 이상 여백, "광고" 라벨 (§15.3)
- [ ] `public/ads.txt`·`robots.txt`·`sitemap.xml`·`_redirects`(SPA 폴백 `/* /index.html 200`), `index.html` adsense-account 메타·OG 메타 플레이스홀더, `.env.example` — 모든 URL은 `https://kkondae.ustrust.stream` 기준 (§15.1)
- [ ] **v0.4 Cloudflare Pages 배포**: `vite base: '/'`, `dist` 출력, 커스텀 도메인 `kkondae.ustrust.stream` 연결, CI는 `npm run build` 검증 중심(`.github/workflows/ci.yml` — GitHub Pages 전용 배포 워크플로·`404.html` 복사 제거) + 라우트별 title/description (§15.1)
- [ ] RTL/단위 테스트: 대결 배너·비교 카드, 도감 라우트, 정적 페이지, `AdSlot`(env 없음 → null / 있음 → ins+push 1회)
- [ ] **v0.3 모바일 고정 프레임(§13.1)**: PC·태블릿 가로모드 별도 와이드 레이아웃 없이 `max-width: 430px` 모바일 앱 프레임 중앙 정렬, 바깥은 어두운/감성 톤 패딩, iOS safe-area 대응
- [ ] **v0.3 탭 인터랙션(§13.2)**: 버튼·선택지 탭 시 즉각 스프링 바운스(`active:scale-95` + 반동) + 파티클/리플 + 선택지별 즉각 리액션 배지/토스트 + `navigator.vibrate?.(12)`(미지원 무해 스킵)
- [ ] **v0.3 문항 전환(§13.3)**: 카드 슬라이드/플립 인·아웃 + 상단 진행률 바·미니 꼰대 게이지 실시간 채움
- [ ] **v0.3 결과 연출(§13.3)**: 진입 전 짧은 감정 연출(게이지 스캔) → 점수 0→N% 카운트업 + 등급 도장("쾅!") 스탬프 임팩트 + 구간별 이펙트(화석급 불꽃/컨페티 등)
- [ ] **v0.3 폴리시**: 도감/탭 카드 호버·프레스 모션, `prefers-reduced-motion` 최소 배려, 60fps 유지(GPU 가속 transform/opacity 위주), 파티클/타이머 클린업
- [ ] **v0.4 브랜딩 분리(§15.2)**: 사이트명 「꼰대력 감별소」·부제 `MBTI 꼰대 테스트`로 타이틀·로고·OG·푸터·저작권·`/about`·`/privacy`·`/terms`·스티커 워터마크 통일. 「어스트러스트/ustrust」 브랜드명 노출 0건(도메인 URL만 예외)
- [ ] **v0.4 결과 직전 광고·바이럴(§15.3·§15.4)**: `/quiz` → `/analyzing` → `/result` 실URL 라우트 전환, `/analyzing` 감정 전환(≤1초)·하단 여백 `AdSlot`·자동 진행(광고 게이트 없음), 결과 화면 최상단 스티커 카드 + 공유/대결 버튼(링크 복사·카톡/Web Share·이미지 저장) → 여백 → 상세 해설·`AdSlot`
- [ ] `npx tsc --noEmit`, `npm run test`, `npm run build` 통과

### 12.6 이슈 분담 (v0.2)

| 이슈 | 담당(라벨) | 제목 | 핵심 산출물 |
|---|---|---|---|
| #4 | 고밤순 (`for:kobamsunssalmeog1`) | `[기획/데이터] 바이럴 콘텐츠 확장(꼰대 어록 TOP3·대처법·탈출 처방전·16유형 도감용 풍부한 해설 텍스트) 및 친구 궁합 비교 로직 추가` | `ResultCard` 확장, `src/data/encyclopedia.ts`, `src/engine/compare.ts`, `share.ts` 확장, 단위 테스트 |
| #5 | 고밤종 (`for:kobamjong5`) | `[FE/수익화] 바이럴 UI(친구 대결 모드·16유형 도감·인스타용 등급 스티커 카드) 및 애드센스 대응 페이지·AdSlot 구현` | 대결 배너·비교 카드·도감·스티커 카드, `/about`·`/privacy`·`/terms`·푸터, `AdSlot`, `ads.txt`·`robots.txt`·`sitemap.xml`, 딥링크 폴백 |

- **v0.3 화면·인터랙션(§13)**은 #5의 후속 범위로 **고밤종(`for:kobamjong5`)**이 #2·#5에서 이어서 구현한다(데이터·엔진 계약 변경 없음 → #4 영향 없음).

---

## 13. 화면·인터랙션 방향 (v0.3 — 모바일 고정 프레임 · 화려한 애니메이션)

> **v0.3 추가 배경 (2026-12-20, 사용자 지시)**: "화면쪽은 가로모드인 피시모드는 신경쓰지말고 모바일 기준으로 대응 해버리고 최대한 애니메이션 화려하게 재미있게 누르면 반응이 있더럭 구상해줘."
> 담당: 화면·인터랙션 전부 **이슈 #5 (고밤종, `for:kobamjong5`)**. 데이터 스키마·엔진 계약(§4·§5·§12.4)은 바꾸지 않는다.

### 13.1 모바일 단일 프레임 고정 (100% 모바일 기준)

- PC·태블릿 가로모드용 **별도 와이드/가로 레이아웃을 만들지 않는다.** 미디어쿼리로 데스크톱 배치를 바꾸지 않고, 모든 뷰포트에서 똑같은 모바일 화면을 그대로 쓴다.
- 앱 루트 프레임: **`width: 100%; max-width: 430px; margin: 0 auto; min-height: 100dvh;`** — 430px 이하(360~430px)는 풀블리드, 430px 초과(태블릿·PC·가로모드)에서는 프레임을 가운데 정렬하고 **바깥 배경은 어두운/감성 톤(예: 짙은 남보라~먹색 그라데이션, `ResultCard.theme`와 어울리는 톤) 패딩**으로 채운다.
- 프레임에는 배경(`ResultCard.theme.gradient` 등)·라운드/그림자(넓은 화면에서 앱 화면처럼 보이게, 선택)를 적용하고, **고정 하단 CTA·푸터는 프레임 폭 안에서만** 붙는다(`position: sticky/fixed`를 쓸 때도 `max-width: 430px` 컨테이너 안에 둔다).
- 세로 스크롤은 자연스럽게, `100dvh`(iOS 주소창 변화 대응) + `viewport-fit=cover` + `env(safe-area-inset-top/bottom/left/right)`로 노치·홈 인디케이터를 피한다. 가로 스크롤·가로모드 전용 회전 레이아웃 없음.
- 터치 최적화: `-webkit-tap-highlight-color: transparent` + 자체 탭 피드백(§13.2)으로 대체, `touch-action: manipulation`, 터치 타깃 ≥44px 유지, 입력창 포커스 시 자동 확대 방지(`font-size ≥ 16px`).
- 콘텐츠(카드·문항·도감 등)는 프레임 폭 기준 단일 컬럼으로만 배치한다(와이드 그리드·사이드바 없음).

### 13.2 탭/프레스 공통 피드백 ("누르면 반응이 있다")

모든 누를 수 있는 요소(버튼·선택지·MBTI 카드·도감 카드·CTA)에 공통 적용한다.

- **즉각 스프링 바운스**: `active:scale-95`(누르는 동안 0.95~0.97로 축소) → 손을 떼면 스프링 반동(`transform` 180~260ms, `cubic-bezier(0.34, 1.56, 0.64, 1)` 등 overshoot). `transition`은 `transform`·`background-color`·`box-shadow`만.
- **파티클/리플**: 탭 지점(`clientX/clientY` → 버튼 내부 좌표)에서 원형 리플 1개(250~400ms 확산·소멸) + 작은 파티클 6~10개(원·스파크·이모지) radial 버스트. 파티클은 `pointer-events: none`, 애니메이션 종료 후 DOM 정리(누적 금지).
- **선택지별 즉각 리액션 배지/토스트**: 문항 선택지를 누르면 그 자리(또는 화면 상단/하단 토스트)에 0.6~1.0초 팝업. 문구는 **`choice.weight` 구간으로 결정적 매핑**(#4 데이터 의존 없음 — 기본값, 필요 시 선택지 문구와 조화롭게 조정):
  - `weight 0~2` → "오, 완전 MZ 감성!" (밝은 초록/파랑 톤)
  - `weight 3~5` → "음… 슬슬 어른 냄새?" (노랑 톤)
  - `weight 6~8` → "으음, 꼰대 냄새 솔솔~" (주황 톤)
  - `weight 9~10` → "꼰대력 100% 발동!" (빨강/불꽃 톤)
  - 토스트는 `role="status"`/`aria-live="polite"`로 읽히되 연속 탭 시 이전 토스트는 즉시 교체(스택·대기 없음).
- **모바일 진동(햅틱)**: 누른 순간 `navigator.vibrate?.(12)`(12ms). `navigator.vibrate` 미지원(iOS Safari 등)·예외·권한 거부 시 **조용히 스킵**(오류·로그 없음). 반드시 사용자 제스처 핸들러 안에서 호출한다. 결과 도장 임팩트 같은 강한 순간은 `navigator.vibrate?.([12, 40, 24])` 같은 짧은 패턴 허용(과도한 연속 진동 금지).
- 버튼 동작(링크 복사·공유·저장 등)도 같은 프레스 모션 + 결과 토스트(예: "링크 복사됨!")를 붙인다.

### 13.3 화면·단계별 애니메이션 스펙

| 단계 | 연출 |
|---|---|
| 인트로 | 타이틀·서브카피 순차 등장(stagger fade-up), 시작 버튼 은은한 펄스/기울기. MBTI 선택·도감 진입 버튼은 호버·프레스 모션 |
| MBTI 선택 | 16유형 카드 stagger 등장, 탭 시 스프링 바운스 + 선택 카드 강조(테두리·글로우·체크 팝) + 파티클 |
| 문항 화면 | 문항 전환 시 카드 **슬라이드/플립 인·아웃**(앞으로 가기 = 왼쪽으로 밀려 나가고 새 카드가 오른쪽에서, 뒤로 가기 = 반대 방향, 220~320ms). 선택지 4개는 순차 stagger 등장(`animation-delay` 30~50ms). 선택지 탭 시 §13.2 피드백 + 선택 카드 강조 → 짧은 딜레이(≈180~260ms, 피드백을 보여준 뒤) 후 다음 문항 |
| 진행률·게이지 | 상단 진행률 바(`Q{n}/10`)는 문항이 넘어갈 때 `transform: scaleX` 트랜지션(350~500ms)으로 채워지고, **미니 꼰대 게이지**는 지금까지 고른 `choice.weight` 합을 전체 `totalMax`로 정규화한 임시 꼰대력(0~100% 환산)을 실시간 반영해 함께 부풀어 오른다(예: 상단 바 옆 작은 배지·바, 마지막 문항에서 최종 점수와 일치). `Q{n}/10` 숫자는 바뀔 때 팝(pop) |
| 5문항 중간 전환 | "절반 왔어요!" 전환 화면도 게이지 스캔·카드 팝 연출을 넣어 지루하지 않게(광고는 §12.3.2 배치·여백 규칙 유지) |
| 결과 진입 전 `/analyzing` (v0.4) | 짧은 감정 연출(약 500~999ms, 총 1초 미만): 게이지가 0→100%를 빠르게 스캔했다가 멈추며 긴장감 조성 → "당신의 꼰대력을 감별 중…" 텍스트 팝 → `/result`로 자동 이동(실제 URL 전환). 기다리게 만들지 않는다(총 1초 이내). 이 동안 AdSense 공식 전면(Vignette) 광고가 라우트 전환에 따라 뜰 수 있고, 감정 연출 아래 여백 후 `AdSlot`이 있다(§15.3) |
| 결과 카드 `/result` | **최상단 꼰대 등급 스티커 카드(`StickerCard` 미리보기) + 공유/대결 버튼**(링크 복사·카톡/Web Share·이미지 저장)이 가장 먼저 팝 등장 (§15.4). 그 아래 카드 스프링 팝 등장 + **점수 0→N% 카운트업**(`requestAnimationFrame` 이징 800~1200ms, 게이지 채움과 동기) → **등급 도장("쾅!") 스탬프 임팩트**: 도장 배지가 크게(≈2.2배)에서 `scale(1)` + 살짝 회전으로 내리찍히고, 짧은 화면 흔들림(±4~6px, 200~350ms) + 먼지/링 버스트 + 진동 패턴 |
| 구간별 이펙트 | `escape`(MZ탈출형): 부드러운 버블/반짝이·잎사귀 파티클, `mild`(은근꼰대): 작은 스파클·잔잔한 컨페티, `fact`(팩폭선배): 날카로운 스피드라인·샤프 버스트, `fossil`(화석급 대왕꼰대): **불꽃(flame) + 폭발적 컨페티/폭죽** — 결과 화면에서 1회 재생(반복 폭주 금지, 총 1.5초 이내) |
| 도감·탭 카드 | 유형 카드·4구간 미리보기 카드 호버 시 살짝 떠오름(translateY/-scale·그림자), 프레스 시 `active:scale-95` + 리플. 상세 전환 시 슬라이드 인 |
| 친구 비교 카드 | 내 점수 vs 친구 점수 바가 좌우에서 동시에 자라며 채워지고, 승자 쪽 강조 + 폭죽/스탬프 1회 |

- 모든 연출은 **입력 반응을 막지 않는다**: 전환 애니메이션 동안에도 다음 탭을 큐잉·수용하고, 애니메이션 때문에 클릭이 씹히지 않게 한다.
- **`prefers-reduced-motion: reduce`**: 큰 모션(슬라이드/플립·화면 흔들림·파티클·스캔 연출)은 끄거나 즉시 완료하고, 값·상태는 짧은 페이드(≤120ms) 또는 즉시 표시. 카운트업·도장은 최종 값으로 바로 표시(또는 페이드만), 진동은 유지 가능.
- **성능(60fps)**: `transform`·`opacity`만 애니메이션(레이아웃 유발 `width/height/top/left` 애니메이션 금지, 진행률은 `scaleX`). `will-change`는 애니메이션 중에만 한정, 파티클 상한(동시 ≤16개 또는 canvas 1개), `requestAnimationFrame` 정리·타이머 클린업 필수. 초기 JS gzip ≤150KB 예산 유지(§9), 광고/스크립트 로드에도 애니메이션이 끊기지 않게.

### 13.4 완료 조건 · 검증 (v0.3 — #5)

- [ ] §13.1 모바일 단일 프레임: 모든 경로에서 `max-width: 430px` 중앙 정렬, PC·가로모드 별도 와이드 레이아웃 없음, 바깥 배경 어두운/감성 톤 패딩, safe-area 대응
- [ ] §13.2 공통 탭 피드백: 스프링 바운스 + 리플/파티클 + 선택지별 리액션 배지/토스트(weight 4구간 매핑) + `navigator.vibrate?.(12)`(미지원 무해 스킵)
- [ ] §13.3 문항 전환(슬라이드/플립) + 진행률 바·미니 꼰대 게이지 실시간 채움
- [ ] §13.3 결과 진입 연출(게이지 스캔) → 점수 0→N% 카운트업 → 등급 도장("쾅!") 스탬프 임팩트 → 구간별 이펙트(화석급 불꽃/컨페티 등)
- [ ] 도감·탭 카드 호버/프레스 모션, 친구 비교 카드 애니메이션
- [ ] `prefers-reduced-motion` 최소 배려, 60fps(GPU 가속 transform/opacity), 입력 차단 없음, 파티클/타이머 클린업
- [ ] 테스트: 진동 모킹(지원/미지원), reduced-motion 시 큰 모션 비활성, 프레임 폭·리액션 토스트·진행률/게이지·결과 연출 렌더, `npx tsc --noEmit`·`npm run test`·`npm run build` 통과
- [ ] 배포 후 360px 모바일 + 데스크톱(가로)에서 430px 프레임 중앙 정렬·전환·결과 연출 1회 확인

---

## 14. v2 확장 후보 (v0.3 이후)

- 익명 참여 통계(유형별·구간별 완료 카운트) — Cloudflare 무료 티어 검토
- 결과 카드 일러스트/테마 확장, OG 이미지 동적 생성
- 문항 업데이트·계절별 시나리오 추가, 밈/신조어 반영
- 카카오톡·인스타그램 공유 최적화(공유 썸네일, 이미지 템플릿)
- AdSense 외 수익화(제휴·스폰서)는 별도 검토(현재 비목표)

---

## 15. v0.4 — Cloudflare Pages · 꼰대 브랜딩 · 결과 직전 광고·바이럴 구조

> **v0.4 배경 (2026-12-20, 사용자 최종 확정 지시)**: "ㅇㅋ 그럼 그렇게 적용해주고 이거는 어스트러스트 이름은 빼고 꼰대 느낌으로 한다음 구글 애드 달아버리고 진행해보자 마지막에 결과 보려면 광고 띄워주는걸로 하고 결과가 나오면 남들에게 공유해서 바이럴되도록 만들어줘"
> 담당: 인프라·FE·광고·브랜딩 전부 **고밤종 (`for:kobamjong5`)** — 이슈 **#2**(배포·인프라)와 **#5**(브랜딩·광고·바이럴 UI). 데이터 스키마·엔진 계약(§4·§5·§12.4)은 바꾸지 않으므로 #4(고밤순) 영향 없음.

### 15.1 배포 전환: GitHub Pages → Cloudflare Pages + `kkondae.ustrust.stream`

| 항목 | v0.4 확정 값 |
|---|---|
| 호스팅 | **Cloudflare Pages** (Git 연동, Production branch `main`) |
| 커스텀 도메인 | **`https://kkondae.ustrust.stream`** — Cloudflare Pages 프로젝트 → Custom domains에 연결(DNS `kkondae` 서브도메인, HTTPS 자동). `*.pages.dev`는 확인용으로만 |
| 빌드 명령 / 출력 | `npm run build` / `dist` (Node 20 또는 22) |
| Vite base | **`base: '/'`** 고정 (`vite.config.ts`). `VITE_BASE` 분기·`/mbti-kkondae-test/` prefix 제거 |
| SPA 폴백 | `public/_redirects` 파일에 `/* /index.html 200` 한 줄 → 빌드 시 `dist/_redirects`로 포함. `/quiz`·`/analyzing`·`/result`·`/encyclopedia`·`/about` 등 직접 접속·새로고침·공유 링크가 모두 `index.html`로 연결 |
| 내부 링크 | 도메인 루트 기준 절대경로(`/`, `/quiz`, `/analyzing`, `/result`, `/encyclopedia`, `/about`, `/privacy`, `/terms`) |
| 환경변수 | Cloudflare Pages 프로젝트 환경변수(Production·Preview): `VITE_ADSENSE_CLIENT_ID`, `VITE_ADSENSE_SLOT_INTRO`·`_MID`·`_ANALYZING`·`_RESULT`·`_ENCYCLOPEDIA_TOP`·`_ENCYCLOPEDIA_BOTTOM`, `VITE_CONTACT_EMAIL`(선택). 미설정이어도 빌드·배포 정상 |
| GitHub Actions | 배포는 Cloudflare Pages Git 연동이 담당. `.github/workflows/ci.yml`은 **PR·main 푸시 시 `npm ci && npm run typecheck && npm run test && npm run build` CI 검증 중심**으로만 둔다. GitHub Pages 전용 워크플로(`deploy.yml`, `actions/configure-pages`·`upload-pages-artifact`·`deploy-pages`, `pages: write`/`id-token: write`, `404.html` 복사)는 제거한다. (선택) Actions에서 `wrangler pages deploy dist`를 직접 돌릴 때만 `CLOUDFLARE_API_TOKEN`·`CLOUDFLARE_ACCOUNT_ID` 시크릿을 쓴다 |
| 정적 파일 URL | `robots.txt`(`Sitemap: https://kkondae.ustrust.stream/sitemap.xml`), `sitemap.xml`(도메인 루트 5개 URL), `ads.txt`, `og-image.png`, `favicon.svg` 모두 `https://kkondae.ustrust.stream/…` 기준. 공유 URL·`buildShareUrl`/`buildChallengeUrl` 기본 base도 이 도메인 |

- **운영자 몫(코드 범위 밖)**: Cloudflare 계정에서 저장소 연결·프로젝트 생성·`kkondae` 서브도메인 연결·환경변수 입력은 운영자/PM이 한다. 개발자는 저장소 설정(`base: '/'`, `_redirects`, `ci.yml`, 정적 파일 URL)을 위 표에 맞춘다.
- 워크플로 파일 커밋이 `refusing to allow a GitHub App to create or update workflow`로 거절되면, 금고 PAT(`GITHUB_PAT_WORKFLOW`, `repo`+`workflow`)로 푸시하거나 이슈 코멘트로 PM에게 알린다.
- **완료 확인**: `https://kkondae.ustrust.stream/`·`/analyzing`·`/result?r=ISTJ-72`·`/encyclopedia` 직접 접속·새로고침 200, `ads.txt`·`robots.txt`·`sitemap.xml` 접근 가능, 배포 후 스티커 워터마크·공유 링크가 새 도메인으로 나오는지 확인.

### 15.2 브랜딩 분리: 「꼰대력 감별소」 (어스트러스트 이름 제거)

- **사이트명**: `꼰대력 감별소` — 부제/병기 `MBTI 꼰대 테스트`. 타이틀 형식은 `꼰대력 감별소 · MBTI 꼰대 테스트` (라우트별 title은 `… · 꼰대력 감별소` 등).
- **콘셉트·톤**: 킹받는 도장·감정서(판정서) 톤. 예: "꼰대력 감별소", "당신의 꼰대력을 감별 중…", "감별 완료", "판정 결과: 팩폭선배 72%", 도장 "쾅!", "꼰대 감별서 발급". 로고는 도장 모양 배지 + 워드마크 「꼰대력 감별소」(`favicon.svg`·OG 이미지 동일 톤).
- **금지(노출 0건)**: 사이트명·로고·`<title>`·OG/Twitter 메타·인트로·푸터·저작권(`© 2026 꼰대력 감별소`)·`/about`·`/privacy`·`/terms`·문의·스티커 워터마크·공유 텍스트·이미지 alt·`README.md` 등 사용자에게 보이는 모든 문구에서 **`어스트러스트`·`ustrust`를 브랜드명·서비스명으로 쓰지 않는다.** ("어스트러스트 시세판/월드" 등 연결 문구도 금지.)
- **유일한 예외**: 기능상 주소가 필요한 자리 — 도메인 `kkondae.ustrust.stream`(공유 URL·워터마크·canonical·sitemap·robots·ads.txt)은 URL로만 표기한다. 이를 브랜드명처럼 "어스트러스트 테스트"·"어스트러스트에서 운영" 같은 문장으로 쓰지 않고, 운영 표기는 "운영: 고범종(개인 프로젝트)"로 한다. 문의 링크의 저장소 Issues URL(`github.com/Bamjong/mbti-kkondae-test/issues`)은 저장소 이름만 쓰므로 그대로 둔다.
- **v0.2 문구에서 바뀌는 것**:
  - 인트로 타이틀: 「MBTI별 꼰대 테스트」 → **「꼰대력 감별소」** + 부제 「MBTI 꼰대 테스트」
  - 스티커 워터마크: `bamjong.github.io/mbti-kkondae-test` → `꼰대력 감별소 · kkondae.ustrust.stream`
  - 공유 텍스트·OG 메타·`/about`·`/privacy`·`/terms`·푸터 사이트명: `꼰대력 감별소`
  - 저작권: `© 2026 꼰대력 감별소`
- **검증**: `grep -R "어스트러스트\|ustrust" src index.html public README.md` 결과는 `kkondae.ustrust.stream` 도메인 표기 외 0건.

### 15.3 결과 직전 광고 노출 구조 (애드센스 정책 준수)

**① 원칙 — 광고는 결과 열람 조건이 아니다**
- **금지(애드센스 계정 정지 사유)**: 광고를 보거나 클릭해야 결과가 열리는 잠금, "광고 보고 결과 보기" 버튼, 광고 시청 타이머·카운트다운, 광고 차단·미로드 시 결과 차단, 자체 제작 팝업·인터스티셜, 광고 클릭 유도 문구·가짜 버튼, 정해진 시간 동안 광고를 보여주고 콘텐츠를 막는 pre-roll.
- **허용·채택**: **구글 애드센스 공식 전면 광고(Vignette ads)** — 페이지 로드 사이에 뜨는 공식 오버레이로 사용자가 즉시 닫기·건너뛰기할 수 있다. AdSense 계정의 **Auto ads → Overlay formats → Vignette ads** 설정으로 켜며, 사이트 코드(`adsbygoogle.js`)가 모든 페이지에 로드되어 있어야 한다. (참고: Google AdSense 고객센터 "About vignette ads" — full-screen ads that appear between page loads and can be skipped by users at any time, 기본은 사이트 내 링크 클릭 시 발생. 특정 링크는 `data-google-vignette="false"`로 Vignette를 막을 수 있다.)

**② 실URL 라우트 전환 `/quiz` → `/analyzing` → `/result`**
1. `/quiz` 마지막 문항 선택 → 결과 계산(기존 엔진) → `sessionStorage`에 내 결과 코드·필요 상태 임시 저장(v0.2 대결 모드 저장소 규칙 재사용, 서버 저장 금지) → **"결과 보기" 링크**(`<a href="/analyzing">`) 클릭.
2. **`/analyzing` 진입은 실제 문서 이동(링크 기본 동작 또는 `location.assign('/analyzing')`)으로 한다** — SPA 내부 `pushState`만으로는 AdSense Vignette가 페이지 전환으로 인식하지 않을 수 있으므로, 페이지 로드가 일어나는 실이동으로 Vignette 트리거 조건을 만든다. Cloudflare `_redirects` 폴백으로 `/analyzing`도 같은 앱이 뜬다. "결과 보기" 링크에는 `data-google-vignette` 해제를 붙이지 않는다(이 전환이 Vignette 트리거 지점).
3. `/analyzing` 화면(`AnalyzingScreen.tsx`): 브랜드 톤 감정 전환 — "당신의 꼰대력을 감별 중…" 게이지 스캔·텍스트 팝(§13.3, 총 1초 미만). 연출 아래 **충분한 여백(≥48px, 가능하면 첫 뷰포트 아래)** 뒤 `AdSlot slot="analyzing"`.
4. 연출이 끝나면 **광고 상태와 무관하게** 자동으로 `/result`로 이동(`location.replace('/result')` — 기록을 대체해 뒤로가기로 감정 화면이 반복되지 않게). 광고 로드·노출·닫기·차단 여부를 기다리거나 조건으로 삼지 않는다.
5. `/analyzing` 직접 진입·새로고침 시 `sessionStorage`에 결과가 없으면 인트로(또는 `?r=` 결과)로 보낸다. `sessionStorage`를 못 쓰는 환경이면 연출 없이 인트로로.
6. `/analyzing`에는 선택지·"다음" 버튼·광고 안내 문구를 두지 않는다(자동 진행만). Vignette가 화면을 덮어도 닫기·뒤로가기 후 연출이 이어지고 결과가 열린다.
7. Vignette 빈도·데스크톱 허용은 AdSense 대시보드 설정(§12.3.3)에 맡기고 코드로 강제하지 않는다. 결과 화면의 링크 복사·공유·이미지 저장 버튼에는 Vignette가 끼어들지 않도록 필요 시 `data-google-vignette="false"`를 붙인다.

**③ AdSlot 배치 (v0.4)**
- `/analyzing` 하단: `VITE_ADSENSE_SLOT_ANALYZING` — 환경변수 미설정 시 `null`(빈 자리 없음), "광고" 라벨, 선택지·버튼 없음, 첫 화면(뷰포트)에 걸치지 않게 여백 확보.
- `/result`: `VITE_ADSENSE_SLOT_RESULT`는 최상단 공유 버튼 그룹·점수 요약 아래, 상세 해설 위(공유 버튼과 ≥24px 여백).
- 그 외 인트로·5문항 중간·도감 상/하단은 §12.3.2 그대로(총 6슬롯).

### 15.4 결과 화면 최상단 바이럴 배치

**위 → 아래 순서 (고정)**
1. **꼰대 등급 스티커 카드(`StickerCard` 미리보기)** — 가장 먼저 눈에 들어오는 상단. 꼰대 등급(구간 라벨·이모지) + 부캐명 + 꼰대력% + 대표 어록 1줄(`quotes[0]`) + MBTI (+ 입력했다면 닉네임). 9:16 스티커 비율을 축소한 미리보기 또는 1:1 요약 카드. 미리보기는 CSS/DOM 경량 렌더로 항상 그리고, html-to-image 등 PNG 렌더 라이브러리는 저장 클릭 시에만 동적 import(초기 JS 예산 유지).
2. **친구 대결/공유 버튼 그룹(최우선 CTA, 크고 눈에 띄게)** — 한 줄 또는 2×2 큰 버튼:
   - **링크 복사** — 내 결과 URL(`buildChallengeUrl`, `https://kkondae.ustrust.stream/?r=…&n=…`) 클립보드 복사 + 토스트 "링크 복사됨!"(실패 시 textarea 폴백).
   - **카톡/공유하기** — Web Share API(`navigator.share({ title, text, url })`)로 카카오톡·문자·SNS 바로 공유. 미지원 브라우저는 링크 복사로 폴백하고 안내 토스트(외부 SDK 스크립트 추가 없음).
   - **이미지 저장** — 9:16(인스타 스토리)·1:1(카톡·피드) PNG 저장(§12.2-(5)). 실패 시 "길게 눌러 저장" 안내.
   - **친구에게 대결 신청** — 링크 복사·공유와 같은 URL(`?r=…&n=…`); 받은 친구는 진입 배너 → 테스트 → '나 vs 친구' 비교 카드 → 되보내기 핑퐁(§12.2-(3)).
3. (대결 모드로 진입한 경우) **나 vs 친구 비교 카드** — 공유 버튼 바로 아래(≥24px)에 자동 표시(§12.2-(3)). 최상단 스티커·공유 버튼을 가리지 않는다.
4. **점수·부캐 요약 카드** — 꼰대력 게이지(0→N% 카운트업), 등급 도장("쾅!"), MBTI 꼰대 부캐(부캐명·이모지·팩폭 한줄평·설명), 찰떡/상극 MBTI.
5. **여백(≥24px) → `AdSlot slot="result"`** — 공유 버튼·링크와 24px 이상 떨어뜨린다.
6. **결과 상세 해설** — 꼰대 어록 TOP 3, 이 꼰대 대처법 2줄, 꼰대 탈출 처방전 2줄, 닉네임(선택) 입력, 다시 하기.

- 애니메이션: 최상단 스티커 카드·공유 버튼이 결과 진입 첫 팝으로 가장 먼저 등장 → 그 아래 요약 카드에서 점수 카운트업·도장("쾅!") 임팩트·구간별 이펙트(§13.3). 스티커 카드 탭·공유 버튼도 §13.2 프레스 피드백(스프링 바운스·리플·진동)을 따른다.
- 공유 URL은 기존 `/?r=…` 형식 그대로 두고(친구가 열었을 때 결과 화면 유지) `/result?r=…`도 같은 결과 화면을 렌더해 되보내기·대결 모드와 호환한다.
- 결과 화면의 모든 공유·저장 동작은 광고 상태와 무관하게 항상 동작한다(광고 미로드·차단 환경 포함).

### 15.5 완료 조건·검증 (v0.4 — #2·#5)

- [ ] **#2 배포**: `vite base: '/'`, `public/_redirects`(`/* /index.html 200`), `.github/workflows/ci.yml`(빌드 검증 중심 — GitHub Pages 전용 배포 워크플로·`404.html` 복사 제거), Cloudflare Pages 빌드 설정(`npm run build`/`dist`/Node 20·22), 정적 파일·공유 URL 기본 base가 `https://kkondae.ustrust.stream` 기준
- [ ] **#2 도메인 확인(운영자/PM 공동)**: 커스텀 도메인 연결 후 `https://kkondae.ustrust.stream/`·`/analyzing`·`/result?r=ISTJ-72`·`/encyclopedia` 직접 접속·새로고침 200, `ads.txt`·`robots.txt`·`sitemap.xml` 접근 가능
- [ ] **#5 브랜드**: 「꼰대력 감별소」 — 타이틀·로고·OG·인트로·푸터·저작권·`/about`·`/privacy`·`/terms`·스티커 워터마크·공유 텍스트·`README.md`에 `어스트러스트`/`ustrust` 0건(도메인 URL만 예외)
- [ ] **#5 결과 직전 라우트**: `/quiz` 마지막 문항 → "결과 보기" 링크 → `/analyzing` 실이동(문서 이동) → 감정 연출(≤1초) → `/result` 자동 이동. 광고 미로드·차단·환경변수 미설정에서도 동일하게 결과 도달, `/analyzing` 직접 진입 시 인트로 안내
- [ ] **#5 정책 준수**: `/analyzing`에 광고 강제 게이트·"광고 보고 결과 보기" 버튼·카운트다운·선택지 없음. 감정 연출 아래 ≥48px 여백 뒤 `AdSlot slot="analyzing"`("광고" 라벨, env 미설정 시 null)
- [ ] **#5 결과 화면 순서**: 최상단 `StickerCard` 미리보기 + 공유/대결 버튼(링크 복사·카톡/Web Share·이미지 저장 9:16·1:1) → (대결 모드면 비교 카드) → 점수·부캐 요약 → ≥24px 여백 → `AdSlot slot="result"` → 상세 해설
- [ ] **#5 폴백**: Web Share 미지원 → 링크 복사 폴백, 클립보드 실패 → textarea 폴백, 이미지 저장 실패 → 안내 토스트, 공유 버튼은 광고 상태와 무관하게 항상 동작
- [ ] **#5 테스트**: `/analyzing` 라우트 전환·직접 진입·광고 env 미설정 동작, 금지 브랜드 문자열 검사, 최상단 DOM 순서, `_redirects`·정적 URL 검사, `npx tsc --noEmit`·`npm run test`·`npm run build` 통과
- [ ] **#5 승인 후 실기기 확인**: `/analyzing`에서 AdSense Vignette 노출·건너뛰기 → `/result` 정상, Vignette 미노출 시에도 정상(§12.3.3)

### 15.6 이슈 반영 (#2·#5, 고밤종 `for:kobamjong5`)

- **#2(인프라)**: 15.1 Cloudflare Pages 전환·`_redirects`·CI·정적 파일 URL·커스텀 도메인.
- **#5(FE·광고·브랜딩)**: 15.2 브랜딩 분리 · 15.3 `/analyzing` 광고 구조 · 15.4 결과 화면 바이럴 배치.
- v0.2/v0.3 기존 완료 조건 중 GitHub Pages(`404.html`, `base '/mbti-kkondae-test/'`, `bamjong.github.io` URL, Actions Pages 배포) 전제는 15.1이 대체한다.

