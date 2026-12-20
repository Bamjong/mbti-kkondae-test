/**
 * 경량 라우터 — 외부 라이브러리 없이 location.pathname + 쿼리 파서로 처리한다 (SPEC §6, §12.1).
 * Cloudflare Pages 루트 배포(base '/')이므로 경로는 항상 도메인 루트 기준이다.
 */

import { useEffect, useState } from 'react';

export interface RouteState {
  path: string;
  search: string;
  query: URLSearchParams;
}

const NAV_EVENT = 'kkondae:navigate';

export function normalizePath(pathname: string): string {
  const trimmed = (pathname || '/').replace(/\/+$/, '');
  return trimmed === '' ? '/' : trimmed;
}

export function readRoute(): RouteState {
  const loc = window.location;
  const search = loc.search || '';
  return {
    path: normalizePath(loc.pathname),
    search,
    query: new URLSearchParams(search),
  };
}

/** SPA 내부 이동 (pushState/replaceState + 커스텀 이벤트). */
export function navigate(to: string, opts: { replace?: boolean } = {}): void {
  const url = new URL(to, window.location.origin);
  const next = `${url.pathname}${url.search}${url.hash}`;
  if (opts.replace) {
    window.history.replaceState({}, '', next);
  } else {
    window.history.pushState({}, '', next);
  }
  window.dispatchEvent(new Event(NAV_EVENT));
}

/**
 * 실제 문서 이동 (페이지 로드 발생).
 * `/analyzing`·`/saju` 진입은 AdSense 공식 전면(Vignette) 광고의 트리거 지점이라 실이동을 쓴다 (SPEC §15.3, §16.8).
 */
export function hardNavigate(to: string, opts: { replace?: boolean } = {}): void {
  if (opts.replace) {
    window.location.replace(to);
  } else {
    window.location.assign(to);
  }
}

export function useRoute(): RouteState {
  const [route, setRoute] = useState<RouteState>(() => readRoute());

  useEffect(() => {
    const update = () => setRoute(readRoute());
    window.addEventListener('popstate', update);
    window.addEventListener(NAV_EVENT, update);
    return () => {
      window.removeEventListener('popstate', update);
      window.removeEventListener(NAV_EVENT, update);
    };
  }, []);

  return route;
}

/** 테스트 헬퍼: 현재 location 을 바꾸고 popstate 를 발생시킨다. */
export function setTestLocation(to: string): void {
  const url = new URL(to, 'https://kkondae.ustrust.stream');
  window.history.pushState({}, '', `${url.pathname}${url.search}`);
  window.dispatchEvent(new Event('popstate'));
}

/** 쿼리에서 `?r=MBTI-score` 코드 꺼내기 (없으면 null). */
export function pickResultCode(query: URLSearchParams): string | null {
  const r = query.get('r');
  return r && r.trim().length > 0 ? r.trim() : null;
}
