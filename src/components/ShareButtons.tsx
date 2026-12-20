/**
 * 결과 화면 최상단 공유/대결 버튼 그룹 (SPEC §15.4).
 * 링크 복사 · 카톡/Web Share · 이미지 저장(9:16·1:1) · 친구에게 대결 신청 · 단톡방 서열표.
 * 모든 동작은 광고 상태와 무관하게 항상 동작하며 `data-google-vignette="false"` 로 Vignette 개입을 막는다.
 */

import { copyToClipboard, webShareOrCopy } from '../utils/share';
import type { StickerRatio } from './StickerCard';

export interface ShareButtonsProps {
  url: string;
  shareTitle: string;
  shareText: string;
  partyHref: string;
  onSaveImage: (ratio: StickerRatio) => void;
  onToast: (text: string) => void;
  onPartyNavigate: (href: string) => void;
}

export function ShareButtons({
  url,
  shareTitle,
  shareText,
  partyHref,
  onSaveImage,
  onToast,
  onPartyNavigate,
}: ShareButtonsProps) {
  const handleCopy = async () => {
    const ok = await copyToClipboard(url);
    onToast(ok ? '링크 복사됨!' : '복사에 실패했어요 — 길게 눌러 링크를 복사해 주세요');
  };

  const handleNativeShare = async () => {
    const outcome = await webShareOrCopy({ title: shareTitle, text: shareText, url });
    if (outcome === 'shared') {
      onToast('공유 완료!');
    } else if (outcome === 'copied') {
      onToast('공유 미지원 기기예요 — 링크를 복사했어요!');
    } else {
      onToast('공유에 실패했어요 — 링크를 길게 눌러 복사해 주세요');
    }
  };

  const handleChallenge = async () => {
    const ok = await copyToClipboard(url);
    onToast(ok ? '대결 링크 복사됨! 친구에게 보내 보세요' : '복사에 실패했어요 — 길게 눌러 복사해 주세요');
  };

  return (
    <section className="share-group" aria-label="친구 대결과 공유" data-testid="share-buttons">
      <div className="share-grid">
        <button type="button" className="btn btn-primary share-btn pressable" data-google-vignette="false" onClick={handleCopy}>
          🔗 링크 복사
        </button>
        <button type="button" className="btn btn-accent share-btn pressable" data-google-vignette="false" onClick={handleNativeShare}>
          💬 카톡/공유하기
        </button>
        <button type="button" className="btn btn-ghost share-btn pressable" data-google-vignette="false" onClick={handleChallenge}>
          ⚔️ 친구에게 대결 신청
        </button>
        <a
          href={partyHref}
          className="btn btn-ghost share-btn pressable"
          data-google-vignette="false"
          data-testid="party-link"
          onClick={(event) => {
            event.preventDefault();
            onPartyNavigate(partyHref);
          }}
        >
          👥 단톡방 서열표
        </a>
      </div>
      <div className="save-grid" aria-label="이미지 저장 비율 선택">
        <button
          type="button"
          className="btn btn-ghost save-btn pressable"
          data-google-vignette="false"
          onClick={() => onSaveImage('story')}
        >
          📲 9:16 스토리 저장
        </button>
        <button
          type="button"
          className="btn btn-ghost save-btn pressable"
          data-google-vignette="false"
          onClick={() => onSaveImage('square')}
        >
          🟨 1:1 피드 저장
        </button>
      </div>
    </section>
  );
}
