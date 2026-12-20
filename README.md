# 꼰대력 감별소 · MBTI 꼰대 테스트

10문항 · 약 1분! MBTI 16유형 × 4구간(64개 부캐)으로 내 꼰대력을 감별하는 무료 모바일 웹 테스트입니다.

- 배포: Cloudflare Pages → https://kkondae.ustrust.stream
- 브랜드: **꼰대력 감별소** (부제 `MBTI 꼰대 테스트`)
- 흐름: 인트로 → MBTI 선택/문항 내 판별 → 10문항 → `/analyzing` 감정 전환 → `/result` 결과 카드
- 확장: 16유형 도감(`/encyclopedia`), 전국 MBTI 꼰대 랭킹(`/ranking`), 단톡방 꼰대 서열표(`/group`), 사주 × MBTI 꼰대 팔자 풀이(`/saju`)

## 개발

```bash
npm install
npm run dev        # 로컬 개발
npm run typecheck  # npx tsc --noEmit
npm run test       # vitest
npm run build      # tsc --noEmit && vite build → dist/
```

## Cloudflare Pages 설정

- Git 연동, Production branch `main`, 빌드 명령 `npm run build`, 출력 디렉터리 `dist`, Node 20/22
- 환경변수(선택): `.env.example` 참고 (`VITE_ADSENSE_CLIENT_ID`, 슬롯 7개, `VITE_CONTACT_EMAIL`)
- SPA 딥링크 폴백: `public/_redirects` (`/* /index.html 200`)
- D1 랭킹 집계: `wrangler.toml`의 `[[d1_databases]] binding = "DB"` · `migrations/0001_init.sql`
