/**
 * 결과 화면 `/result` (또는 `/?r=`) — SPEC §15.4 고정 순서.
 * 1. StickerCard 미리보기 → 2. 공유/대결 버튼 그룹 → 3. (대결 모드) 비교 카드/배너 →
 * 4. 점수·부캐 요약 카드 → 4-1. RankBadgeCard → 5. AdSlot(result) → 6. 상세 해설 →
 * 이어보기. SajuTeaserCard → 공통 푸터.
 */

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  BAND_MAP,
  MBTI_META,
  buildChallengeUrl,
  buildShareText,
  compareResults,
  encodePartyParam,
  getResultByCode,
  parseNickname,
} from '../engine';
import type { TestResult } from '../engine';
import { SITE_URL } from '../site';
import { navigate } from '../router';
import { getFriendResult, getOwnResult, updateOwnNickname } from '../storage';
import { vibrate } from '../hooks/useHaptics';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { AdSlot } from './AdSlot';
import { ChallengeBanner } from './ChallengeBanner';
import { CompareCard } from './CompareCard';
import { Footer } from './Footer';
import { RankBadgeCard } from './RankBadgeCard';
import { SajuTeaserCard } from './SajuTeaserCard';
import { ScoreGauge } from './ScoreGauge';
import { ShareButtons } from './ShareButtons';
import { STICKER_DIMS, StickerCard, StickerExportNode } from './StickerCard';
import type { StickerRatio } from './StickerCard';
import { ScoreCountUp } from './effects/ScoreCountUp';
import { StampSlam } from './effects/StampSlam';

export interface ResultScreenProps {
  result: TestResult;
  initialNickname: string | null;
  /** 내가 퀴즈를 완료해 저장한 결과인지 (false = `?r=` 공유 링크로 남의 결과를 여는 진입) */
  isOwn: boolean;
  /** 퀴즈를 직접 완료한 결과인지 — 랭킹 집계 기록 허용 조건 */
  fromQuiz?: boolean;
}

interface ToastState {
  id: number;
  text: string;
}

export function ResultScreen({ result, initialNickname, isOwn, fromQuiz = false }: ResultScreenProps) {
  const reduced = useReducedMotion();
  const card = result.card;
  const band = BAND_MAP[result.band];
  const mbtiMeta = MBTI_META[result.mbti];

  const [nicknameInput, setNicknameInput] = useState(initialNickname ?? '');
  const [toast, setToast] = useState<ToastState | null>(null);
  const [exportRatio, setExportRatio] = useState<StickerRatio | null>(null);
  const exportNodeRef = useRef<HTMLDivElement | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const toastIdRef = useRef(0);

  const parsedNickname = parseNickname(nicknameInput);

  const showToast = (text: string) => {
    toastIdRef.current += 1;
    setToast({ id: toastIdRef.current, text });
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = setTimeout(() => {
      toastTimerRef.current = null;
      setToast(null);
    }, 1800);
  };

  useEffect(
    () => () => {
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
    },
    [],
  );

  // 결과 도장 임팩트 진동 1회 (미지원 기기 무해 스킵)
  useEffect(() => {
    if (!reduced) {
      vibrate([12, 40, 24]);
    }
    // 마운트 시 1회만
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 내 결과 닉네임 변경 → sessionStorage 내 결과에도 반영
  useEffect(() => {
    if (isOwn) {
      updateOwnNickname(parsedNickname);
    }
  }, [isOwn, parsedNickname]);

  const challengeUrl = useMemo(
    () => buildChallengeUrl(result.mbti, result.score, parsedNickname, SITE_URL),
    [result.mbti, result.score, parsedNickname],
  );
  const shareText = useMemo(() => buildShareText(result, challengeUrl), [result, challengeUrl]);
  const partyHref = useMemo(
    () =>
      `/group?g=${encodePartyParam([{ mbti: result.mbti, score: result.score, nickname: parsedNickname }])}`,
    [result.mbti, result.score, parsedNickname],
  );

  // 대결 모드 비교: 내 결과(퀴즈 완료 또는 저장된 내 결과) vs 친구 결과
  const { mine, friendResult, friendName, myNickname } = useMemo(() => {
    const ownStored = getOwnResult();
    const friendStored = getFriendResult();

    if (isOwn) {
      const friend = friendStored ? getResultByCode(friendStored.code, SITE_URL) : null;
      return {
        mine: result,
        friendResult: friend,
        friendName: friendStored?.nickname ?? null,
        myNickname: parseNickname(nicknameInput),
      };
    }

    const own = ownStored ? getResultByCode(ownStored.code, SITE_URL) : null;
    return {
      mine: own,
      friendResult: result,
      friendName: initialNickname,
      myNickname: ownStored?.nickname ?? null,
    };
    // 닉네임 입력 변화는 비교 카드 계산에 꼭 필요하지 않지만 내 이름 표시에 쓴다.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOwn, result, initialNickname, nicknameInput]);

  const comparison = mine && friendResult ? compareResults(mine, friendResult) : null;

  // PNG 저장 — 클릭 시에만 html-to-image 동적 import
  useEffect(() => {
    if (!exportRatio) {
      return undefined;
    }
    let cancelled = false;
    const node = exportNodeRef.current;
    if (!node) {
      setExportRatio(null);
      return undefined;
    }
    const dims = STICKER_DIMS[exportRatio];
    const run = async () => {
      try {
        const mod = await import('html-to-image');
        const dataUrl = await mod.toPng(node, {
          width: dims.width,
          height: dims.height,
          pixelRatio: 1,
          cacheBust: true,
        });
        if (cancelled) {
          return;
        }
        const link = document.createElement('a');
        link.href = dataUrl;
        link.download = `kkondae-${result.resultCode}-${exportRatio}.png`;
        document.body.appendChild(link);
        link.click();
        link.remove();
        showToast(`${dims.label} 이미지 저장 완료!`);
      } catch {
        if (!cancelled) {
          showToast('저장에 실패했어요 — 이미지를 길게 눌러 저장해 주세요');
        }
      } finally {
        if (!cancelled) {
          setExportRatio(null);
        }
      }
    };
    void run();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [exportRatio]);

  const handleSaveImage = (ratio: StickerRatio) => {
    showToast(ratio === 'story' ? '9:16 스토리 이미지를 만들고 있어요…' : '1:1 이미지를 만들고 있어요…');
    setExportRatio(ratio);
  };

  const handleNicknameChange = (value: string) => {
    setNicknameInput(Array.from(value).slice(0, 12).join(''));
  };

  return (
    <main className="screen result-screen">
      <header className="result-top">
        <a
          href="/"
          className="brand-mini"
          onClick={(event) => {
            event.preventDefault();
            navigate('/');
          }}
        >
          <span className="brand-mini-stamp" aria-hidden="true">
            꼰
          </span>
          꼰대력 감별소
        </a>
        {!isOwn ? <span className="result-mode-chip">친구의 감별서</span> : null}
      </header>

      {/* 1. 최상단 스티커 카드 미리보기 */}
      <StickerCard result={result} nickname={parsedNickname} />

      {/* 2. 친구 대결/공유 버튼 그룹 (최우선 CTA) */}
      <ShareButtons
        url={challengeUrl}
        shareTitle={`${card.title} · 꼰대력 ${result.score}%`}
        shareText={shareText}
        partyHref={partyHref}
        onSaveImage={handleSaveImage}
        onToast={showToast}
        onPartyNavigate={(href) => navigate(href)}
      />

      <div className="toast-host" role="status" aria-live="polite" data-testid="result-toast">
        {toast ? (
          <div key={toast.id} className="action-toast">
            {toast.text}
          </div>
        ) : null}
      </div>

      {/* 3. 대결 모드 비교 카드 또는 친구 결과 진입 배너 */}
      {comparison && mine && friendResult ? (
        <CompareCard mine={mine} friend={friendResult} friendNickname={friendName} myNickname={myNickname} />
      ) : !isOwn ? (
        <ChallengeBanner result={result} friendNickname={initialNickname} />
      ) : null}

      {/* 4. 점수·부캐 요약 카드 */}
      <section
        className="result-summary card-surface"
        aria-label="꼰대력 감별 결과"
        data-testid="result-summary"
        style={{ ['--accent' as string]: card.theme.accent }}
      >
        <div className="result-summary-top">
          <div className="result-score-big">
            <span className="result-score-label">내 꼰대력</span>
            <ScoreCountUp value={result.score} className="result-score-value" duration={900} />
          </div>
          <StampSlam label={band.label} sublabel="감별 완료" />
        </div>
        <ScoreGauge score={result.score} accent={card.theme.accent} />

        <div className="result-card-main">
          <span className="result-card-emoji" aria-hidden="true">
            {card.emoji}
          </span>
          <div className="result-card-titles">
            <p className="result-card-mbti">
              {mbtiMeta.emoji} {result.mbti} · {mbtiMeta.nickname}
              {result.mbtiSource === 'detected' ? ' · 문항으로 찾음' : ''}
            </p>
            <h1 className="result-card-title">{card.title}</h1>
          </div>
        </div>
        <p className="result-oneliner">{card.oneLiner}</p>
        <p className="result-desc">{card.description}</p>

        <div className="result-match-clash">
          <div className="match-box">
            <h2 className="match-title">💞 찰떡 MBTI</h2>
            <ul>
              {card.matchMbti.map((m) => (
                <li key={m}>
                  {MBTI_META[m].emoji} {m}
                </li>
              ))}
            </ul>
          </div>
          <div className="clash-box">
            <h2 className="match-title">💥 상극 MBTI</h2>
            <ul>
              {card.clashMbti.map((m) => (
                <li key={m}>
                  {MBTI_META[m].emoji} {m}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <ul className="result-hashtags" aria-label="해시태그">
          {card.hashtags.map((tag) => (
            <li key={tag}>{tag}</li>
          ))}
        </ul>
      </section>

      {/* 4-1. 전국 랭크 배지 — 본인 퀴즈 완료 결과만 1회 기록 */}
      <RankBadgeCard mbti={result.mbti} score={result.score} allowRecord={isOwn && fromQuiz} />

      {/* 5. 여백(≥24px) → 결과 AdSlot */}
      <div className="ad-gap">
        <AdSlot slot="result" />
      </div>

      {/* 6. 상세 해설 */}
      <section className="result-detail" aria-label="상세 해설" data-testid="result-detail">
        <h2 className="detail-heading">꼰대 어록 TOP 3</h2>
        <ol className="quote-list">
          {card.quotes.map((quote, i) => (
            <li key={i} className="quote-card anim-rise" style={{ ['--i' as string]: i }}>
              <span className="quote-rank" aria-hidden="true">
                {i + 1}
              </span>
              <p className="quote-text">{quote}</p>
            </li>
          ))}
        </ol>

        <h2 className="detail-heading">이 꼰대 대처법</h2>
        <ul className="deal-list">
          {card.howToDeal.map((line, i) => (
            <li key={i} className="deal-item">
              <span className="deal-check" aria-hidden="true">
                ✅
              </span>
              <span>{line}</span>
            </li>
          ))}
        </ul>

        <h2 className="detail-heading">꼰대 탈출 처방전</h2>
        <div className="escape-card">
          {card.escapeTip.split('\n').map((line, i) => (
            <p key={i} className="escape-line">
              {String(i + 1).padStart(2, '0')}. {line}
            </p>
          ))}
        </div>

        {isOwn ? (
          <div className="nickname-box">
            <label htmlFor="nickname-input" className="detail-heading">
              닉네임 (선택 · 최대 12자)
            </label>
            <input
              id="nickname-input"
              type="text"
              className="text-input"
              value={nicknameInput}
              onChange={(event) => handleNicknameChange(event.target.value)}
              placeholder="공유 링크에 표시할 닉네임"
              maxLength={24}
              autoComplete="off"
            />
            <p className="tiny-note">닉네임은 공유 링크 주소에만 담기고 서버에 저장되지 않아요.</p>
          </div>
        ) : null}

        <div className="result-actions">
          <button
            type="button"
            className="btn btn-primary pressable"
            onClick={() => navigate('/quiz')}
          >
            다시 감별하기
          </button>
          <button
            type="button"
            className="btn btn-ghost pressable"
            onClick={() => navigate('/')}
          >
            인트로로
          </button>
        </div>
      </section>

      {/* 이어보기: 사주 × MBTI 꼰대 팔자 풀이 (실이동, Vignette 해제 미부착) */}
      <SajuTeaserCard result={result} nickname={parsedNickname} />

      <Footer />

      {exportRatio ? (
        <div className="sticker-export-host" aria-hidden="true">
          <StickerExportNode ref={exportNodeRef} result={result} nickname={parsedNickname} ratio={exportRatio} />
        </div>
      ) : null}
    </main>
  );
}
