/**
 * 단톡방 다인 비교 서열표 로직 (SPEC §16.4 · §16.6).
 * 서버 저장 없이 URL `?g=` 파라미터와 브라우저 저장소만 쓴다.
 * 순수 함수, 런타임 의존성 0.
 */

import { BAND_MAP } from '../data/bands';
import type { BandId } from '../data/bands';
import { isMbtiType } from '../data/mbti';
import type { MbtiType } from '../data/mbti';
import { decodeResultCode } from './result';
import { getBand } from './score';
import { parseNickname } from './share';

export interface PartyEntry {
  mbti: MbtiType;
  score: number;
  nickname: string | null;
}

export interface PartyRankRow extends PartyEntry {
  /** 공동 순위(경쟁 순위: 1,1,3) */
  rank: number;
  /** rank === 1 (동점 1위 모두 true) */
  isFirst: boolean;
  /** rank === 최하위 공동 순위 (동점 꼴찌 모두 true) */
  isLast: boolean;
  /** 최고 점수 - 내 점수 (0~100) */
  gapFromFirst: number;
  /** getBand(score) */
  band: BandId;
  /** 1위 "단톡방 꼰대 대장" / 꼴찌 "단톡방 MZ 요정" / 그 외 BAND 라벨 */
  title: string;
  /** '👑' / '🐣' / BAND emoji */
  titleEmoji: string;
}

export const PARTY_MAX_ENTRIES = 20;

/** 기본 공유 주소. `buildPartyUrl(entries)` → https://kkondae.ustrust.stream/group?g=... */
export const PARTY_DEFAULT_BASE_URL = 'https://kkondae.ustrust.stream/group';

function normalizeEntry(entry: PartyEntry | null | undefined): PartyEntry | null {
  if (!entry || typeof entry !== 'object') {
    return null;
  }
  const mbti = entry.mbti;
  if (typeof mbti !== 'string' || !isMbtiType(mbti)) {
    return null;
  }
  const score = entry.score;
  if (typeof score !== 'number' || !Number.isInteger(score) || score < 0 || score > 100) {
    return null;
  }
  let nickname: string | null = null;
  if (typeof entry.nickname === 'string') {
    nickname = parseNickname(entry.nickname);
  }
  return { mbti, score, nickname };
}

function safeDecode(value: string): string | null {
  try {
    return decodeURIComponent(value);
  } catch {
    return null;
  }
}

function extractQueryValue(query: string, key: string): string | null {
  for (const segment of query.split('&')) {
    if (segment.length === 0) {
      continue;
    }
    const eq = segment.indexOf('=');
    const segmentKey = eq >= 0 ? segment.slice(0, eq) : segment;
    if (segmentKey === key) {
      return eq >= 0 ? segment.slice(eq + 1) : '';
    }
  }
  return null;
}

/** 점수 내림차순 → MBTI 코드 사전순 → 닉네임(없으면 빈 문자열) 사전순. 공동 순위 부여. */
export function sortPartyRanking(entries: PartyEntry[]): PartyRankRow[] {
  const list: PartyEntry[] = [];
  for (const entry of Array.isArray(entries) ? entries : []) {
    const normalized = normalizeEntry(entry);
    if (normalized) {
      list.push(normalized);
    }
  }
  if (list.length === 0) {
    return [];
  }

  list.sort((a, b) => {
    if (b.score !== a.score) {
      return b.score - a.score;
    }
    if (a.mbti !== b.mbti) {
      return a.mbti < b.mbti ? -1 : 1;
    }
    const na = a.nickname ?? '';
    const nb = b.nickname ?? '';
    return na < nb ? -1 : na > nb ? 1 : 0;
  });

  const ranks: number[] = [];
  for (let i = 0; i < list.length; i++) {
    if (i > 0 && list[i].score === list[i - 1].score) {
      ranks.push(ranks[i - 1]);
    } else {
      ranks.push(i + 1);
    }
  }

  const maxScore = list[0].score;
  const lastRank = ranks[ranks.length - 1];

  return list.map((entry, i) => {
    const rank = ranks[i];
    const isFirst = rank === 1;
    const isLast = rank === lastRank;
    const band = getBand(entry.score);
    const bandMeta = BAND_MAP[band];
    let title: string;
    let titleEmoji: string;
    if (isFirst) {
      title = '단톡방 꼰대 대장';
      titleEmoji = '👑';
    } else if (isLast) {
      title = '단톡방 MZ 요정';
      titleEmoji = '🐣';
    } else {
      title = bandMeta.label;
      titleEmoji = bandMeta.emoji;
    }
    return {
      ...entry,
      rank,
      isFirst,
      isLast,
      gapFromFirst: maxScore - entry.score,
      band,
      title,
      titleEmoji,
    };
  });
}

/** ?g= 값 인코딩(닉네임 encodeURIComponent 후 ~→%7E), 최대 20명 */
export function encodePartyParam(entries: PartyEntry[]): string {
  const parts: string[] = [];
  for (const entry of Array.isArray(entries) ? entries : []) {
    if (parts.length >= PARTY_MAX_ENTRIES) {
      break;
    }
    const normalized = normalizeEntry(entry);
    if (!normalized) {
      continue;
    }
    let part = `${normalized.mbti}-${normalized.score}`;
    if (normalized.nickname !== null) {
      const encodedNickname = encodeURIComponent(normalized.nickname).replace(/~/g, '%7E');
      part += `~${encodedNickname}`;
    }
    parts.push(part);
  }
  return parts.join(',');
}

/** ?g= 값(또는 전체 쿼리/URL) 파싱: 형식 오류·잘못된 코드는 버림, 최대 20명 */
export function parsePartyParam(raw: string | null | undefined): PartyEntry[] {
  if (typeof raw !== 'string') {
    return [];
  }
  let input = raw.trim();
  if (input.length === 0) {
    return [];
  }
  const hashIndex = input.indexOf('#');
  if (hashIndex >= 0) {
    input = input.slice(0, hashIndex);
  }

  let value: string | null = null;
  const queryIndex = input.indexOf('?');
  if (queryIndex >= 0) {
    value = extractQueryValue(input.slice(queryIndex + 1), 'g');
    if (value === null) {
      return [];
    }
  } else if (input.startsWith('g=') || /(^|&)g=/.test(input)) {
    value = extractQueryValue(input, 'g');
    if (value === null) {
      return [];
    }
  } else {
    value = input;
  }

  if (!value) {
    return [];
  }

  const entries: PartyEntry[] = [];
  for (const item of value.split(',')) {
    if (entries.length >= PARTY_MAX_ENTRIES) {
      break;
    }
    if (item.length === 0) {
      continue;
    }
    // 각 항목의 첫 ~ 기준으로 코드와 닉네임을 나눈다.
    const tildeIndex = item.indexOf('~');
    const codePart = tildeIndex >= 0 ? item.slice(0, tildeIndex) : item;
    const nicknamePart = tildeIndex >= 0 ? item.slice(tildeIndex + 1) : null;

    const decodedCode = safeDecode(codePart);
    if (decodedCode === null) {
      continue;
    }
    const decoded = decodeResultCode(decodedCode);
    if (!decoded) {
      continue;
    }

    let nickname: string | null = null;
    if (nicknamePart !== null && nicknamePart.length > 0) {
      const decodedNickname = safeDecode(nicknamePart);
      if (decodedNickname === null) {
        continue;
      }
      nickname = parseNickname(decodedNickname);
    }

    entries.push({ mbti: decoded.mbti, score: decoded.score, nickname });
  }
  return entries;
}

/**
 * baseUrl(?g= 쿼리 병합 규칙은 buildShareUrl과 동일) + "g=..." → 그룹 링크.
 * 기본 baseUrl은 https://kkondae.ustrust.stream/group 으로 `/group?g=...`를 만든다.
 */
export function buildPartyUrl(entries: PartyEntry[], baseUrl?: string): string {
  const encoded = encodePartyParam(entries);
  const raw = typeof baseUrl === 'string' ? baseUrl.trim() : '';

  if (raw.length === 0 || raw === PARTY_DEFAULT_BASE_URL || raw === `${PARTY_DEFAULT_BASE_URL}/`) {
    return `${PARTY_DEFAULT_BASE_URL}?g=${encoded}`;
  }

  const [beforeHash] = raw.split('#');
  if (beforeHash.includes('?')) {
    const base = beforeHash.replace(/[?&]+$/, '');
    const separator = base.includes('?') ? '&' : '?';
    return `${base}${separator}g=${encoded}`;
  }

  const base = beforeHash.replace(/\/+$/, '');
  const separator = base.endsWith('.html') ? '?' : '/?';
  return `${base}${separator}g=${encoded}`;
}

/** 붙여넣기 입력 하나에서 항목 추출: 'ISTJ-72', 'ISTJ-72~범종', ?r= 공유 링크, ?g= 그룹 링크 */
export function parsePartyInput(raw: string | null | undefined): PartyEntry[] {
  if (typeof raw !== 'string') {
    return [];
  }
  const input = raw.trim();
  if (input.length === 0) {
    return [];
  }

  const hashless = input.split('#')[0];
  const queryIndex = hashless.indexOf('?');
  let query: string | null = null;
  if (queryIndex >= 0) {
    query = hashless.slice(queryIndex + 1);
  } else if (/^(?:r|g|n)=/.test(hashless) || /(?:^|&)(?:r|g|n)=/.test(hashless)) {
    query = hashless;
  }

  if (query !== null) {
    const gValue = extractQueryValue(query, 'g');
    if (gValue !== null) {
      return parsePartyParam(query);
    }
    const rValue = extractQueryValue(query, 'r');
    if (rValue === null) {
      return [];
    }
    const decodedR = safeDecode(rValue);
    if (decodedR === null) {
      return [];
    }
    const decoded = decodeResultCode(decodedR);
    if (!decoded) {
      return [];
    }
    const nValue = extractQueryValue(query, 'n');
    let nickname: string | null = null;
    if (nValue !== null && nValue.length > 0) {
      const decodedNickname = safeDecode(nValue);
      if (decodedNickname === null) {
        return [];
      }
      nickname = parseNickname(decodedNickname);
    }
    return [{ mbti: decoded.mbti, score: decoded.score, nickname }];
  }

  if (input.includes(',')) {
    return parsePartyParam(input);
  }

  const tildeIndex = input.indexOf('~');
  const codePart = tildeIndex >= 0 ? input.slice(0, tildeIndex) : input;
  const nicknamePart = tildeIndex >= 0 ? input.slice(tildeIndex + 1) : null;

  const decodedCode = safeDecode(codePart);
  if (decodedCode === null) {
    return [];
  }
  const decoded = decodeResultCode(decodedCode);
  if (!decoded) {
    return [];
  }

  let nickname: string | null = null;
  if (nicknamePart !== null && nicknamePart.length > 0) {
    const decodedNickname = safeDecode(nicknamePart);
    if (decodedNickname === null) {
      return [];
    }
    nickname = parseNickname(decodedNickname);
  }
  return [{ mbti: decoded.mbti, score: decoded.score, nickname }];
}

/** 기존 목록 + 새 항목: (mbti, score, nickname) 완전 중복 제거 후 최대 20명 유지 */
export function mergePartyEntries(existing: PartyEntry[], incoming: PartyEntry[]): PartyEntry[] {
  const result: PartyEntry[] = [];
  const seen = new Set<string>();

  const push = (entry: PartyEntry) => {
    if (result.length >= PARTY_MAX_ENTRIES) {
      return;
    }
    const normalized = normalizeEntry(entry);
    if (!normalized) {
      return;
    }
    const key = `${normalized.mbti}-${normalized.score}~${normalized.nickname ?? ''}`;
    if (seen.has(key)) {
      return;
    }
    seen.add(key);
    result.push(normalized);
  };

  for (const entry of Array.isArray(existing) ? existing : []) {
    if (result.length >= PARTY_MAX_ENTRIES) {
      break;
    }
    push(entry);
  }
  for (const entry of Array.isArray(incoming) ? incoming : []) {
    if (result.length >= PARTY_MAX_ENTRIES) {
      break;
    }
    push(entry);
  }
  return result;
}
