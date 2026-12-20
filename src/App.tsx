/**
 * 꼰대력 감별소 — 최상위 라우터 (SPEC §12.1, §15.3, §16).
 * 경량 라우터: location.pathname + 쿼리 파서. base 는 항상 '/'.
 */

import { useEffect } from 'react';
import {
  buildChallengeUrl,
  getResultByCode,
  parseNickname,
} from './engine';
import { SITE_URL, applyRouteMeta } from './site';
import { useRoute } from './router';
import { ensureAdSenseScript } from './utils/ads';
import { getOwnResult } from './storage';
import { TapFxProvider } from './components/effects/TapFx';
import { IntroScreen } from './components/IntroScreen';
import { QuizScreen } from './components/QuizScreen';
import { AnalyzingScreen } from './components/AnalyzingScreen';
import { ResultScreen } from './components/ResultScreen';
import { EncyclopediaScreen } from './components/EncyclopediaScreen';
import { AboutPage, PrivacyPage, TermsPage } from './components/StaticPages';
import { RankingScreen } from './components/RankingScreen';
import { PartyScreen } from './components/PartyScreen';
import { SajuScreen } from './components/SajuScreen';

function ResultRoute({ query }: { query: URLSearchParams }) {
  const r = query.get('r');

  if (r !== null) {
    // 공유 링크 진입 — 남의 결과 열람(집계 기록 절대 금지)
    const result = getResultByCode(r, SITE_URL);
    if (!result) {
      return <IntroScreen notice="잘못된 결과 코드예요. 공유 링크를 다시 확인해 주세요." />;
    }
    const nickname = parseNickname(query.get('n'));
    return <ResultScreen result={result} initialNickname={nickname} isOwn={false} />;
  }

  const own = getOwnResult();
  if (!own) {
    return <IntroScreen notice="아직 감별 결과가 없어요. 테스트를 먼저 시작해 주세요." />;
  }
  const result = getResultByCode(own.code, SITE_URL);
  if (!result) {
    return <IntroScreen notice="결과를 불러오지 못했어요. 테스트를 다시 시작해 주세요." />;
  }
  return <ResultScreen result={result} initialNickname={own.nickname} isOwn fromQuiz={own.fromQuiz} />;
}

export default function App() {
  const route = useRoute();

  useEffect(() => {
    applyRouteMeta(route.path);
  }, [route.path]);

  // AdSense 사이트 코드(adsbygoogle.js)는 VITE_ADSENSE_CLIENT_ID 가 설정된 경우에만 모든 페이지에 1회 로드
  useEffect(() => {
    ensureAdSenseScript();
  }, []);

  useEffect(() => {
    try {
      if (typeof window.scrollTo === 'function') {
        window.scrollTo(0, 0);
      }
    } catch {
      // jsdom 등에서 무해 스킵
    }
  }, [route.path, route.search]);

  let screen;
  switch (route.path) {
    case '/':
      screen = route.query.has('r') ? <ResultRoute query={route.query} /> : <IntroScreen />;
      break;
    case '/quiz':
      screen = <QuizScreen />;
      break;
    case '/analyzing':
      screen = <AnalyzingScreen />;
      break;
    case '/result':
      screen = <ResultRoute query={route.query} />;
      break;
    case '/encyclopedia':
      screen = <EncyclopediaScreen typeParam={route.query.get('type')} />;
      break;
    case '/about':
      screen = <AboutPage />;
      break;
    case '/privacy':
      screen = <PrivacyPage />;
      break;
    case '/terms':
      screen = <TermsPage />;
      break;
    case '/ranking':
      screen = <RankingScreen />;
      break;
    case '/group':
      screen = <PartyScreen gParam={route.query.get('g')} />;
      break;
    case '/saju':
      screen = <SajuScreen query={route.query} />;
      break;
    default:
      screen = <IntroScreen notice="알 수 없는 페이지예요. 인트로로 안내할게요." />;
  }

  return (
    <TapFxProvider>
      <div className="app-frame" data-testid="app-frame">
        {screen}
      </div>
    </TapFxProvider>
  );
}

/** 테스트·외부에서 도전 URL을 바로 만들 때 쓰는 헬퍼 (buildChallengeUrl 기본 base 를 사이트 도메인으로 고정). */
export function toChallengeUrl(mbti: Parameters<typeof buildChallengeUrl>[0], score: number, nickname: string | null): string {
  return buildChallengeUrl(mbti, score, nickname, SITE_URL);
}
