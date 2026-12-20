/**
 * sessionStorage 보관함 (SPEC §9, §16.3, §16.4, §16.8).
 * - 서버 전송 없음. 탭을 닫으면 사라진다.
 * - `kkondae.result.v1` 내 결과, `kkondae.friend.v1` 친구 대결 결과,
 *   `kkondae.recorded.v1` 마지막 랭킹 기록 코드, `kkondae.party.v1` 서열표, `kkondae.saju.v1` 사주 입력.
 */

import type { MbtiType } from './data/mbti';
import { isMbtiType } from './data/mbti';
import { decodeResultCode } from './engine';

export const STORAGE_KEYS = {
  ownResult: 'kkondae.result.v1',
  friendResult: 'kkondae.friend.v1',
  recorded: 'kkondae.recorded.v1',
  party: 'kkondae.party.v1',
  saju: 'kkondae.saju.v1',
} as const;

export interface StoredResult {
  code: string;
  mbti: MbtiType;
  score: number;
  nickname: string | null;
  mbtiSource: 'selected' | 'detected';
  /** 퀴즈를 직접 완료해 저장된 결과인지 (랭킹 기록 대상) */
  fromQuiz: boolean;
}

export interface StoredFriend {
  code: string;
  nickname: string | null;
}

export function readSession<T>(key: string): T | null {
  try {
    const raw = window.sessionStorage.getItem(key);
    if (!raw) {
      return null;
    }
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export function writeSession(key: string, value: unknown): boolean {
  try {
    window.sessionStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function removeSession(key: string): void {
  try {
    window.sessionStorage.removeItem(key);
  } catch {
    // 저장소를 쓸 수 없으면 조용히 무시한다.
  }
}

function isStoredResult(value: unknown): value is StoredResult {
  if (!value || typeof value !== 'object') {
    return false;
  }
  const v = value as Partial<StoredResult>;
  if (typeof v.code !== 'string') {
    return false;
  }
  const decoded = decodeResultCode(v.code);
  if (!decoded) {
    return false;
  }
  return (
    v.mbti === decoded.mbti &&
    v.score === decoded.score &&
    (v.nickname === null || typeof v.nickname === 'string') &&
    (v.mbtiSource === 'selected' || v.mbtiSource === 'detected')
  );
}

export function getOwnResult(): StoredResult | null {
  const raw = readSession<unknown>(STORAGE_KEYS.ownResult);
  return isStoredResult(raw) ? raw : null;
}

export function saveOwnResult(input: {
  code: string;
  mbti: MbtiType;
  score: number;
  nickname?: string | null;
  mbtiSource?: 'selected' | 'detected';
  fromQuiz?: boolean;
}): StoredResult {
  const existing = getOwnResult();
  const next: StoredResult = {
    code: input.code,
    mbti: input.mbti,
    score: input.score,
    nickname: input.nickname ?? (existing?.code === input.code ? existing.nickname : null),
    mbtiSource: input.mbtiSource ?? 'selected',
    fromQuiz: input.fromQuiz ?? false,
  };
  writeSession(STORAGE_KEYS.ownResult, next);
  return next;
}

export function updateOwnNickname(nickname: string | null): void {
  const own = getOwnResult();
  if (!own) {
    return;
  }
  writeSession(STORAGE_KEYS.ownResult, { ...own, nickname });
}

export function clearOwnResult(): void {
  removeSession(STORAGE_KEYS.ownResult);
}

export function getFriendResult(): StoredFriend | null {
  const raw = readSession<unknown>(STORAGE_KEYS.friendResult);
  if (!raw || typeof raw !== 'object') {
    return null;
  }
  const v = raw as Partial<StoredFriend>;
  if (typeof v.code !== 'string' || !decodeResultCode(v.code)) {
    return null;
  }
  return {
    code: v.code,
    nickname: typeof v.nickname === 'string' ? v.nickname : null,
  };
}

export function saveFriendResult(friend: StoredFriend): void {
  writeSession(STORAGE_KEYS.friendResult, friend);
}

export function getRecordedCode(): string | null {
  try {
    return window.sessionStorage.getItem(STORAGE_KEYS.recorded);
  } catch {
    return null;
  }
}

export function setRecordedCode(code: string): void {
  try {
    window.sessionStorage.setItem(STORAGE_KEYS.recorded, code);
  } catch {
    // 무시
  }
}

export interface StoredSajuInput {
  year: number;
  month: number;
  day: number;
  calendar: 'solar' | 'lunar';
  lunarLeap: boolean;
  hour: number | null;
}

function isSajuInput(value: unknown): value is StoredSajuInput {
  if (!value || typeof value !== 'object') {
    return false;
  }
  const v = value as Partial<StoredSajuInput>;
  return (
    typeof v.year === 'number' &&
    typeof v.month === 'number' &&
    typeof v.day === 'number' &&
    (v.calendar === 'solar' || v.calendar === 'lunar') &&
    typeof v.lunarLeap === 'boolean' &&
    (v.hour === null || typeof v.hour === 'number')
  );
}

export function getSajuInput(): StoredSajuInput | null {
  const raw = readSession<unknown>(STORAGE_KEYS.saju);
  return isSajuInput(raw) ? raw : null;
}

export function saveSajuInput(input: StoredSajuInput): void {
  writeSession(STORAGE_KEYS.saju, input);
}

/** 내 결과 코드가 16유형·0~100 정수인지 확인용 재노출. */
export function isValidCode(code: string): boolean {
  return decodeResultCode(code) !== null;
}

export function isMbtiValue(v: unknown): v is MbtiType {
  return typeof v === 'string' && isMbtiType(v);
}
