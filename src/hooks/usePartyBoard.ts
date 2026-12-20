/**
 * 단톡방 꼰대 서열표 로컬 상태 훅 (SPEC §16.4).
 * 서버 저장 없음 — `sessionStorage` 키 `kkondae.party.v1` + URL `?g=` 항목을 합쳐 관리한다.
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  mergePartyEntries,
  parsePartyInput,
  parsePartyParam,
  PARTY_MAX_ENTRIES,
  sortPartyRanking,
} from '../engine';
import type { PartyEntry, PartyRankRow } from '../engine';
import { readSession, STORAGE_KEYS, writeSession } from '../storage';

export type PartyAddStatus = 'added' | 'duplicate' | 'invalid' | 'full';

export interface PartyAddResult {
  status: PartyAddStatus;
  addedCount: number;
}

export interface UsePartyBoardResult {
  entries: PartyEntry[];
  ranked: PartyRankRow[];
  loaded: boolean;
  addEntries: (incoming: PartyEntry[]) => PartyAddResult;
  addPastedInput: (raw: string) => PartyAddResult;
}

function readLocalParty(): PartyEntry[] {
  const raw = readSession<unknown>(STORAGE_KEYS.party);
  return Array.isArray(raw) ? (raw as PartyEntry[]) : [];
}

export function usePartyBoard(urlPartyParam: string | null): UsePartyBoardResult {
  const [entries, setEntries] = useState<PartyEntry[]>([]);
  const [loaded, setLoaded] = useState(false);
  const entriesRef = useRef<PartyEntry[]>([]);

  useEffect(() => {
    const local = mergePartyEntries([], readLocalParty());
    const fromUrl = parsePartyParam(urlPartyParam);
    const merged = mergePartyEntries(local, fromUrl);
    entriesRef.current = merged;
    setEntries(merged);
    writeSession(STORAGE_KEYS.party, merged);
    setLoaded(true);
  }, [urlPartyParam]);

  const addEntries = useCallback((incoming: PartyEntry[]): PartyAddResult => {
    const prev = entriesRef.current;
    const validIncoming = mergePartyEntries([], incoming);
    if (validIncoming.length === 0) {
      return { status: 'invalid', addedCount: 0 };
    }
    const merged = mergePartyEntries(prev, validIncoming);
    const addedCount = merged.length - prev.length;
    if (addedCount === 0) {
      if (merged.length >= PARTY_MAX_ENTRIES) {
        return { status: 'full', addedCount: 0 };
      }
      return { status: 'duplicate', addedCount: 0 };
    }
    entriesRef.current = merged;
    setEntries(merged);
    writeSession(STORAGE_KEYS.party, merged);
    const truncated = merged.length >= PARTY_MAX_ENTRIES && addedCount < validIncoming.length;
    return { status: truncated ? 'full' : 'added', addedCount };
  }, []);

  const addPastedInput = useCallback(
    (raw: string): PartyAddResult => {
      const parsed = parsePartyInput(raw);
      if (parsed.length === 0) {
        return { status: 'invalid', addedCount: 0 };
      }
      return addEntries(parsed);
    },
    [addEntries],
  );

  return {
    entries,
    ranked: sortPartyRanking(entries),
    loaded,
    addEntries,
    addPastedInput,
  };
}
