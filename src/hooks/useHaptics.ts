import { useCallback } from 'react';

type VibrateFn = (pattern: number | number[]) => boolean;

interface NavigatorWithVibrate {
  vibrate?: VibrateFn;
}

/**
 * 모바일 진동(햅틱) — navigator.vibrate 래퍼 (SPEC §13.2).
 * 미지원(iOS Safari 등)·예외·권한 거부 시 조용히 스킵한다(오류·로그 없음).
 */
export function vibrate(pattern: number | number[] = 12): boolean {
  if (typeof navigator === 'undefined') {
    return false;
  }
  const nav = navigator as unknown as NavigatorWithVibrate;
  if (typeof nav.vibrate !== 'function') {
    return false;
  }
  try {
    return Boolean(nav.vibrate.call(navigator, pattern));
  } catch {
    return false;
  }
}

export function useHaptics(): (pattern?: number | number[]) => boolean {
  return useCallback((pattern: number | number[] = 12) => vibrate(pattern), []);
}
