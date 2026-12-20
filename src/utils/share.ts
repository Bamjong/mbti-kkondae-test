/** 클립보드·Web Share 폴백 유틸 (SPEC §12.2, §15.4). */

interface ShareDataLike {
  title?: string;
  text?: string;
  url?: string;
}

interface NavigatorWithShare {
  share?: (data: ShareDataLike) => Promise<void>;
  clipboard?: { writeText?: (text: string) => Promise<void> };
}

function legacyCopy(text: string): boolean {
  if (typeof document === 'undefined') {
    return false;
  }
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.top = '-1000px';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    textarea.setSelectionRange(0, text.length);
    const ok = typeof document.execCommand === 'function' ? document.execCommand('copy') : false;
    textarea.remove();
    return ok;
  } catch {
    return false;
  }
}

/** 클립보드 API + textarea 폴백. */
export async function copyToClipboard(text: string): Promise<boolean> {
  const nav = typeof navigator !== 'undefined' ? (navigator as unknown as NavigatorWithShare) : null;
  try {
    if (nav?.clipboard && typeof nav.clipboard.writeText === 'function') {
      await nav.clipboard.writeText(text);
      return true;
    }
  } catch {
    // 폴백으로 진행
  }
  return legacyCopy(text);
}

export type ShareOutcome = 'shared' | 'copied' | 'failed';

/**
 * Web Share API 지원 시 공유, 미지원(또는 실패) 시 링크 복사로 폴백한다.
 * 사용자가 공유 시트를 닫은 경우(AbortError)는 성공으로 조용히 처리한다.
 */
export async function webShareOrCopy(data: { title: string; text: string; url: string }): Promise<ShareOutcome> {
  const nav = typeof navigator !== 'undefined' ? (navigator as unknown as NavigatorWithShare) : null;
  if (nav && typeof nav.share === 'function') {
    try {
      await nav.share(data);
      return 'shared';
    } catch (error) {
      const name = (error as { name?: string } | null)?.name;
      if (name === 'AbortError') {
        return 'shared';
      }
      // 그 외 오류는 복사 폴백으로 진행
    }
  }
  const payload = data.url ? `${data.text}\n${data.url}` : data.text;
  const ok = await copyToClipboard(payload);
  return ok ? 'copied' : 'failed';
}
