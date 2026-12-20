import { afterEach, beforeEach, vi } from 'vitest';
import { cleanup } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import { resetRankingCache } from '../hooks/useRankingStats';
import { resetAdsenseForTests } from '../utils/ads';
import { mockMatchMedia } from './fixtures';

beforeEach(() => {
  mockMatchMedia(false);
  try {
    window.sessionStorage.clear();
  } catch {
    // ignore
  }
  resetRankingCache();
  resetAdsenseForTests();
  Object.defineProperty(window, 'scrollTo', { writable: true, configurable: true, value: () => undefined });
  // 탭 햅틱 기본 미지원 — 필요한 테스트에서 직접 모킹한다.
  Object.defineProperty(navigator, 'vibrate', {
    writable: true,
    configurable: true,
    value: undefined,
  });
});

afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  document.head.querySelectorAll('meta[name="robots"]').forEach((el) => el.remove());
});
