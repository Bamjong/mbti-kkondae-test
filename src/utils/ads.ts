/**
 * AdSense 환경변수·스크립트 로더 (SPEC §12.3.2, §15.3).
 * VITE_ADSENSE_CLIENT_ID 가 설정된 경우에만 스크립트를 1회 동적 로드한다(미설정 시 광고 스크립트·쿠키 0).
 */

export type AdSlotId =
  | 'intro'
  | 'mid'
  | 'analyzing'
  | 'result'
  | 'encyclopediaTop'
  | 'encyclopediaBottom'
  | 'saju';

export function getAdClientId(): string {
  return (import.meta.env.VITE_ADSENSE_CLIENT_ID ?? '').trim();
}

export function getAdSlotId(slot: AdSlotId): string {
  const env = import.meta.env;
  const table: Record<AdSlotId, string | undefined> = {
    intro: env.VITE_ADSENSE_SLOT_INTRO,
    mid: env.VITE_ADSENSE_SLOT_MID,
    analyzing: env.VITE_ADSENSE_SLOT_ANALYZING,
    result: env.VITE_ADSENSE_SLOT_RESULT,
    encyclopediaTop: env.VITE_ADSENSE_SLOT_ENCYCLOPEDIA_TOP,
    encyclopediaBottom: env.VITE_ADSENSE_SLOT_ENCYCLOPEDIA_BOTTOM,
    saju: env.VITE_ADSENSE_SLOT_SAJU,
  };
  return (table[slot] ?? '').trim();
}

const SCRIPT_ATTR = 'data-kkondae-adsense-script';

/** 사이트 코드(adsbygoogle.js)를 clientId 당 1회만 동적 로드한다. */
export function ensureAdSenseScript(clientId: string = getAdClientId()): boolean {
  const id = clientId.trim();
  if (!id || typeof document === 'undefined') {
    return false;
  }
  const existing = document.querySelector<HTMLScriptElement>(`script[${SCRIPT_ATTR}="true"]`);
  if (existing) {
    return true;
  }
  const script = document.createElement('script');
  script.async = true;
  script.setAttribute(SCRIPT_ATTR, 'true');
  script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(id)}`;
  script.crossOrigin = 'anonymous';
  document.head.appendChild(script);
  return true;
}

export function pushAdSlot(): void {
  if (typeof window === 'undefined') {
    return;
  }
  const w = window as unknown as { adsbygoogle?: unknown[] };
  w.adsbygoogle = w.adsbygoogle || [];
  try {
    w.adsbygoogle.push({});
  } catch {
    // 광고 스크립트 미로드 환경에서도 조용히 무시
  }
}

/** 테스트용 초기화. */
export function resetAdsenseForTests(): void {
  document.querySelectorAll(`script[${SCRIPT_ATTR}="true"]`).forEach((el) => el.remove());
  const w = window as unknown as { adsbygoogle?: unknown[] };
  delete w.adsbygoogle;
}
