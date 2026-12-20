import { describe, expect, test, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import App from '../App';
import { AnalysingProbe } from '../test/AnalyzingProbe';
import { saveOwnResult } from '../storage';
import { jsonResponse, makeLiveResponse, mockMatchMedia, stubFetch } from '../test/fixtures';

vi.mock('../router', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../router')>();
  return {
    ...actual,
    hardNavigate: vi.fn((to: string, opts?: { replace?: boolean }) => actual.navigate(to, opts)),
  };
});

function stubRankingOk() {
  return stubFetch((url, init) => {
    if (url.endsWith('/api/record') && init?.method === 'POST') {
      return jsonResponse({ ok: true, ranking: makeLiveResponse() });
    }
    return jsonResponse(makeLiveResponse());
  });
}

describe('/analyzing 결과 직전 감정 전환 (#5 v0.4)', () => {
  test('결과가 없으면 인트로 안내만 보여 준다 (자동 이동 없음)', () => {
    mockMatchMedia(true);
    window.history.pushState({}, '', '/analyzing');
    render(<App />);
    expect(screen.getByTestId('analyzing-empty')).toBeInTheDocument();
    expect(screen.getByText('감별할 결과가 없어요')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: '인트로로 가기' })).toHaveAttribute('href', '/');
    expect(window.location.pathname).toBe('/analyzing');
  });

  test('게이지 스캔 연출(≤1초) 후 광고 없이도 /result로 자동 이동한다', async () => {
    mockMatchMedia(true);
    stubRankingOk();
    saveOwnResult({ code: 'ISTJ-72', mbti: 'ISTJ', score: 72, nickname: null, mbtiSource: 'selected', fromQuiz: true });
    window.history.pushState({}, '', '/analyzing');
    render(<App />);

    expect(screen.getByRole('heading', { name: '당신의 꼰대력을 감별 중…' })).toBeInTheDocument();
    expect(screen.getByTestId('analyzing-gauge')).toBeInTheDocument();
    // 광고 강제 게이트·"광고 보고 결과 보기" 버튼·카운트다운·선택지 없음
    expect(document.body.textContent).not.toMatch(/광고 보고|광고를 봐야|카운트다운|광고 시청/);
    expect(screen.queryAllByRole('button')).toHaveLength(0);
    // env 미설정 → analyzing 광고 슬롯은 null
    expect(screen.queryByTestId('ad-slot-analyzing')).not.toBeInTheDocument();

    await waitFor(() => expect(window.location.pathname).toBe('/result'), { timeout: 1500 });
    expect(await screen.findByTestId('sticker-card')).toBeInTheDocument();
  });

  test('env 설정 시 감정 연출 아래 AdSlot(analyzing)이 렌더된다', () => {
    vi.stubEnv('VITE_ADSENSE_CLIENT_ID', 'ca-pub-1234567890123456');
    vi.stubEnv('VITE_ADSENSE_SLOT_ANALYZING', '111222333');
    mockMatchMedia(true);
    saveOwnResult({ code: 'ISTJ-72', mbti: 'ISTJ', score: 72, nickname: null, mbtiSource: 'selected', fromQuiz: true });
    window.history.pushState({}, '', '/analyzing');
    render(<AnalysingProbe />);

    const slot = screen.getByTestId('ad-slot-analyzing');
    expect(slot).toHaveAttribute('aria-label', '광고');
    expect(slot.querySelector('ins.adsbygoogle')).not.toBeNull();
    // 연출 카드 아래(문서상 뒤)에 위치
    const heading = screen.getByRole('heading', { name: '당신의 꼰대력을 감별 중…' });
    expect(heading.compareDocumentPosition(slot) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
});
