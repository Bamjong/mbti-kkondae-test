/**
 * /group 단톡방 꼰대 서열표 (SPEC §16.4).
 * 서버 없음 — sessionStorage `kkondae.party.v1` + URL `?g=` 항목을 mergePartyEntries 로 합쳐 표시한다.
 */

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  BAND_MAP,
  buildPartyUrl,
  parseNickname,
} from '../engine';
import type { PartyEntry } from '../engine';
import { navigate } from '../router';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { usePartyBoard } from '../hooks/usePartyBoard';
import { getOwnResult } from '../storage';
import { copyToClipboard, webShareOrCopy } from '../utils/share';
import { Footer } from './Footer';

export interface PartyScreenProps {
  gParam: string | null;
}

function medallion(rank: number): string {
  if (rank === 1) {
    return '🥇';
  }
  if (rank === 2) {
    return '🥈';
  }
  if (rank === 3) {
    return '🥉';
  }
  return String(rank);
}

function entryKey(entry: { mbti: string; score: number; nickname: string | null }): string {
  return `${entry.mbti}-${entry.score}~${entry.nickname ?? ''}`;
}

export function PartyScreen({ gParam }: PartyScreenProps) {
  const reduced = useReducedMotion();
  const { entries, ranked, loaded, addEntries, addPastedInput } = usePartyBoard(gParam);
  const own = getOwnResult();

  const [ownNickname, setOwnNickname] = useState(own?.nickname ?? '');
  const [pasteInput, setPasteInput] = useState('');
  const [toast, setToast] = useState<{ id: number; text: string } | null>(null);
  const [myKeys, setMyKeys] = useState<string[]>(() => (own ? [entryKey({ mbti: own.mbti, score: own.score, nickname: own.nickname })] : []));
  const [celebrateId, setCelebrateId] = useState<number | null>(null);

  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const celebrateTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const toastIdRef = useRef(0);

  useEffect(
    () => () => {
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
      if (celebrateTimerRef.current) {
        clearTimeout(celebrateTimerRef.current);
      }
    },
    [],
  );

  const showToast = (text: string) => {
    toastIdRef.current += 1;
    setToast({ id: toastIdRef.current, text });
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = setTimeout(() => {
      toastTimerRef.current = null;
      setToast(null);
    }, 1900);
  };

  const triggerCelebrate = () => {
    if (reduced) {
      return;
    }
    setCelebrateId(Date.now());
    if (celebrateTimerRef.current) {
      clearTimeout(celebrateTimerRef.current);
    }
    celebrateTimerRef.current = setTimeout(() => {
      celebrateTimerRef.current = null;
      setCelebrateId(null);
    }, 1500);
  };

  const rankCounts = useMemo(() => {
    const counts = new Map<number, number>();
    for (const row of ranked) {
      counts.set(row.rank, (counts.get(row.rank) ?? 0) + 1);
    }
    return counts;
  }, [ranked]);

  const partyUrl = useMemo(() => buildPartyUrl(entries), [entries]);

  const handleAddOwn = () => {
    if (!own) {
      return;
    }
    const nickname = parseNickname(ownNickname);
    const entry: PartyEntry = { mbti: own.mbti, score: own.score, nickname };
    const result = addEntries([entry]);
    if (result.status === 'added') {
      setMyKeys((prev) => (prev.includes(entryKey(entry)) ? prev : [...prev, entryKey(entry)]));
      showToast(`${result.addedCount}명 서열표에 추가됐어요!`);
      triggerCelebrate();
    } else if (result.status === 'duplicate') {
      showToast('이미 서열표에 있어요');
    } else if (result.status === 'full') {
      showToast('최대 20명까지 넣을 수 있어요');
    } else {
      showToast('서열표 코드를 인식하지 못했어요');
    }
  };

  const handlePasteMerge = () => {
    const result = addPastedInput(pasteInput);
    if (result.status === 'added') {
      showToast(`${result.addedCount}명 서열표에 합쳤어요!`);
      setPasteInput('');
      triggerCelebrate();
    } else if (result.status === 'duplicate') {
      showToast('이미 서열표에 있어요');
    } else if (result.status === 'full') {
      showToast('최대 20명까지 넣을 수 있어요');
    } else {
      showToast('서열표 코드를 인식하지 못했어요');
    }
  };

  const handleCopyLink = async () => {
    const ok = await copyToClipboard(partyUrl);
    showToast(ok ? '서열표 링크 복사됨!' : '복사에 실패했어요 — 길게 눌러 링크를 복사해 주세요');
  };

  const handleShare = async () => {
    const outcome = await webShareOrCopy({
      title: '우리 단톡방 꼰대 서열표',
      text: '우리 단톡방 꼰대 서열표 확인하기',
      url: partyUrl,
    });
    if (outcome === 'shared') {
      showToast('공유 완료!');
    } else if (outcome === 'copied') {
      showToast('공유 미지원 기기예요 — 링크를 복사했어요!');
    } else {
      showToast('공유에 실패했어요 — 링크를 길게 눌러 복사해 주세요');
    }
  };

  return (
    <main className="screen party-screen">
      <div className="screen-top">
        <a
          href="/"
          className="link-back pressable"
          onClick={(e) => {
            e.preventDefault();
            navigate('/');
          }}
        >
          ← 처음으로
        </a>
      </div>

      <header className="party-head">
        <p className="ranking-kicker">👥 단톡방 서열 정리</p>
        <h1 className="section-title">우리 단톡방 꼰대 서열표</h1>
        <p className="party-count" data-testid="party-count">
          참여 <strong>{entries.length}명</strong>
        </p>
        <p className="tiny-note">링크를 받은 사람은 서열표와 닉네임을 볼 수 있어요.</p>
      </header>

      <div className="toast-host" role="status" aria-live="polite" data-testid="party-toast">
        {toast ? (
          <div key={toast.id} className="action-toast">
            {toast.text}
          </div>
        ) : null}
      </div>

      {loaded && ranked.length === 0 ? (
        <section className="card-surface party-empty pop-in" data-testid="party-empty">
          <p className="party-empty-emoji" aria-hidden="true">
            🫥
          </p>
          <p>아직 서열표가 비어 있어요 — 내 결과를 넣고 링크를 단톡방에 뿌려 보세요!</p>
          <a
            href="/quiz"
            className="btn btn-primary pressable"
            onClick={(e) => {
              e.preventDefault();
              navigate('/quiz');
            }}
          >
            꼰대 테스트 하러 가기
          </a>
        </section>
      ) : null}

      {ranked.length > 0 ? (
        <section aria-label="단톡방 꼰대 서열" data-testid="party-board">
          <ol className={`party-list${reduced ? ' is-reduced' : ''}`}>
            {ranked.map((row, i) => {
              const key = entryKey(row);
              const mine = myKeys.includes(key);
              const tied = (rankCounts.get(row.rank) ?? 0) > 1;
              const band = BAND_MAP[row.band];
              return (
                <li
                  key={`${key}-${i}`}
                  className={`party-row anim-rise party-row-enter${row.isFirst ? ' is-first' : ''}${row.isLast ? ' is-last' : ''}${mine ? ' is-mine' : ''}`}
                  style={{ ['--i' as string]: i }}
                  data-testid={`party-row-${i}`}
                >
                  <div className="party-row-head">
                    <span className="party-rank" aria-label={`${row.rank}위`}>
                      {medallion(row.rank)}
                    </span>
                    {tied ? <span className="party-tied">공동 {row.rank}위</span> : null}
                    <span className="party-nickname">
                      {row.nickname ?? `익명 ${row.mbti}`}
                      {mine ? <span className="my-chip">나</span> : null}
                    </span>
                    {row.isFirst && celebrateId !== null ? (
                      <span className="crown-drop" aria-hidden="true">
                        👑
                      </span>
                    ) : null}
                  </div>

                  <div className="party-row-meta">
                    <span className="party-mbti">
                      {row.mbti} · {band.emoji} {band.label}
                    </span>
                    <span className="party-title">
                      {row.titleEmoji} {row.title}
                    </span>
                  </div>

                  <div className="party-score-row">
                    <div className="party-bar" aria-hidden="true">
                      <div className="party-bar-fill" style={{ transform: `scaleX(${Math.max(0, Math.min(1, row.score / 100))})` }} />
                    </div>
                    <span className="party-score">{row.score}%</span>
                  </div>
                </li>
              );
            })}
          </ol>
          {celebrateId !== null && !reduced ? (
            <div className="party-confetti" aria-hidden="true" key={celebrateId}>
              {Array.from({ length: 8 }, (_, i) => (
                <span key={i} className={`party-confetti-bit party-confetti-bit-${i}`} />
              ))}
            </div>
          ) : null}
        </section>
      ) : null}

      <section className="card-surface party-add-card" aria-labelledby="party-add-title">
        <h2 id="party-add-title" className="detail-heading">
          내 결과 넣기
        </h2>
        {own ? (
          <div className="party-own-form">
            <p className="tiny-note">
              내 결과: {own.mbti} · {own.score}%
            </p>
            <label htmlFor="party-nickname" className="sr-only">
              닉네임 (선택 · 최대 12자)
            </label>
            <input
              id="party-nickname"
              type="text"
              className="text-input"
              value={ownNickname}
              onChange={(event) => setOwnNickname(Array.from(event.target.value).slice(0, 12).join(''))}
              placeholder="닉네임 (선택 · 최대 12자)"
              autoComplete="off"
            />
            <button type="button" className="btn btn-primary pressable" onClick={handleAddOwn} data-testid="add-own-result">
              내 결과 넣기
            </button>
          </div>
        ) : (
          <div className="party-own-form">
            <p className="tiny-note">아직 내 결과가 없어요. 테스트를 마치면 내 결과를 서열표에 넣을 수 있어요.</p>
            <a
              href="/quiz"
              className="btn btn-primary pressable"
              onClick={(e) => {
                e.preventDefault();
                navigate('/quiz');
              }}
            >
              꼰대 테스트 하고 참여하기
            </a>
          </div>
        )}

        <h2 className="detail-heading">친구 링크·코드 붙여넣기</h2>
        <div className="party-paste">
          <label htmlFor="party-paste-input" className="sr-only">
            친구 링크·코드 붙여넣기
          </label>
          <input
            id="party-paste-input"
            type="text"
            className="text-input"
            value={pasteInput}
            onChange={(event) => setPasteInput(event.target.value)}
            placeholder="ISTJ-72 또는 공유 링크를 붙여넣기"
            autoComplete="off"
          />
          <button type="button" className="btn btn-accent pressable" onClick={handlePasteMerge} data-testid="merge-paste">
            합치기
          </button>
        </div>
        <p className="tiny-note">
          예: ISTJ-72 · ISTJ-72~범종 · <code>…/?r=ISTJ-72&amp;n=범종</code> · <code>…/group?g=…</code> (최대 20명)
        </p>
      </section>

      <section className="party-share" aria-label="서열표 공유">
        <button
          type="button"
          className="btn btn-primary pressable"
          data-google-vignette="false"
          data-testid="party-copy"
          onClick={handleCopyLink}
        >
          🔗 서열표 링크 복사
        </button>
        <button
          type="button"
          className="btn btn-accent pressable"
          data-google-vignette="false"
          data-testid="party-share"
          onClick={handleShare}
        >
          💬 카톡/공유
        </button>
      </section>

      <Footer />
    </main>
  );
}
