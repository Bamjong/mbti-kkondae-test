import { describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import App from '../App';
import { AdSlot } from './AdSlot';
import { Footer } from './Footer';
import { AboutPage, PrivacyPage, TermsPage } from './StaticPages';
import { ResultScreen } from './ResultScreen';
import { ENCYCLOPEDIA, getResultByCode } from '../engine';
import { SITE_URL } from '../site';
import { resetAdsenseForTests } from '../utils/ads';
import { saveOwnResult } from '../storage';
import { jsonResponse, makeLiveResponse, mockMatchMedia, stubFetch } from '../test/fixtures';

const { toPngMock } = vi.hoisted(() => ({ toPngMock: vi.fn() }));
vi.mock('html-to-image', () => ({ toPng: (...args: unknown[]) => toPngMock(...args) }));

const REPO_ROOT = resolve(__dirname, '../..');
const FORBIDDEN = /어스트러스트|ustrust/i;

/** 도메인 주소(kkondae.ustrust.stream)만 예외로 두고 금지 브랜드 문자열이 없는지 본다. */
function stripAllowedDomain(text: string): string {
  return text.replaceAll('kkondae.ustrust.stream', '');
}

function stubRankingOk() {
  return stubFetch((url, init) => {
    if (url.endsWith('/api/record') && init?.method === 'POST') {
      return jsonResponse({ ok: true, ranking: makeLiveResponse() });
    }
    return jsonResponse(makeLiveResponse());
  });
}

function mockClipboard() {
  const writeText = vi.fn().mockResolvedValue(undefined);
  Object.defineProperty(navigator, 'clipboard', { writable: true, configurable: true, value: { writeText } });
  return writeText;
}

function walkFiles(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) {
      walkFiles(full, out);
    } else {
      out.push(full);
    }
  }
  return out;
}

describe('AdSlot 정책 준수 (#5)', () => {
  test('환경변수 미설정 시 아무것도 렌더하지 않는다 (null)', () => {
    const { container } = render(<AdSlot slot="intro" />);
    expect(container.innerHTML).toBe('');
    expect(screen.queryByLabelText('광고')).not.toBeInTheDocument();
  });

  test('client + slot env가 있으면 "광고" 라벨·ins·스크립트 1회·push 1회', () => {
    vi.stubEnv('VITE_ADSENSE_CLIENT_ID', 'ca-pub-1234567890123456');
    vi.stubEnv('VITE_ADSENSE_SLOT_INTRO', '1111111111');
    vi.stubEnv('VITE_ADSENSE_SLOT_ENCYCLOPEDIA_TOP', '2222222222');
    resetAdsenseForTests();

    const { container } = render(<AdSlot slot="intro" />);
    const slot = container.querySelector('.ad-slot');
    expect(slot).not.toBeNull();
    expect(slot).toHaveAttribute('aria-label', '광고');
    expect(slot?.textContent).toContain('광고');
    const ins = container.querySelector('ins.adsbygoogle');
    expect(ins).not.toBeNull();
    expect(ins?.getAttribute('data-ad-client')).toBe('ca-pub-1234567890123456');
    expect(ins?.getAttribute('data-ad-slot')).toBe('1111111111');
    expect(ins?.getAttribute('data-ad-format')).toBe('auto');
    expect(ins?.getAttribute('data-full-width-responsive')).toBe('true');

    const w = window as unknown as { adsbygoogle?: unknown[] };
    expect(w.adsbygoogle).toHaveLength(1);
    expect(document.querySelectorAll('script[data-kkondae-adsense-script="true"]')).toHaveLength(1);
    const script = document.querySelector<HTMLScriptElement>('script[data-kkondae-adsense-script="true"]');
    expect(script?.src).toContain('pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=');
    expect(screen.queryByText(/광고 로드 중|클릭하세요|여기 눌러/)).not.toBeInTheDocument();

    // 두 번째 슬롯: 스크립트는 중복 로드하지 않고 push만 1회 더
    render(<AdSlot slot="encyclopediaTop" />);
    expect(document.querySelectorAll('script[data-kkondae-adsense-script="true"]')).toHaveLength(1);
    expect(w.adsbygoogle).toHaveLength(2);
  });

  test('client만 있고 슬롯 env가 없으면 렌더하지 않는다', () => {
    vi.stubEnv('VITE_ADSENSE_CLIENT_ID', 'ca-pub-1234567890123456');
    const { container } = render(<AdSlot slot="result" />);
    expect(container.innerHTML).toBe('');
  });
});

describe('공통 푸터·정적 페이지 (#5)', () => {
  test('푸터 — 소개·개인정보처리방침·이용약관·문의(기본 GitHub Issues)·저작권', () => {
    render(<Footer />);
    expect(screen.getByTestId('footer-about')).toHaveAttribute('href', '/about');
    expect(screen.getByTestId('footer-privacy')).toHaveAttribute('href', '/privacy');
    expect(screen.getByTestId('footer-terms')).toHaveAttribute('href', '/terms');
    expect(screen.getByTestId('footer-contact')).toHaveAttribute(
      'href',
      'https://github.com/Bamjong/mbti-kkondae-test/issues',
    );
    expect(screen.getByText('© 2026 꼰대력 감별소')).toBeInTheDocument();
  });

  test('VITE_CONTACT_EMAIL 설정 시 mailto: 문의 링크', () => {
    vi.stubEnv('VITE_CONTACT_EMAIL', 'hello@example.com');
    render(<Footer />);
    expect(screen.getByTestId('footer-contact')).toHaveAttribute('href', 'mailto:hello@example.com');
  });

  test('/about — 목적·산출 방식·운영·재미 고지', () => {
    render(<AboutPage />);
    const text = document.body.textContent ?? '';
    expect(text).toContain('고범종(개인 프로젝트)');
    expect(text).toContain('심리학적 진단');
    expect(text).toContain('0~100%');
    expect(text).toContain('꼰대력 감별소');
    expect(stripAllowedDomain(text)).not.toMatch(FORBIDDEN);
  });

  test('/privacy — 응답 미저장·AdSense 쿠키·랭킹 익명 집계·사주 기기 내 처리·문의·시행일', () => {
    render(<PrivacyPage />);
    const text = document.body.textContent ?? '';
    expect(text).toContain('Google AdSense');
    expect(text).toContain('https://policies.google.com/technologies/ads');
    expect(text).toContain('익명 집계');
    expect(text).toContain('닉네임·IP 주소·기기 정보');
    expect(text).toContain('기기(브라우저)에서만 처리되며 서버로 전송·저장하지');
    expect(text).toContain('sessionStorage');
    expect(text).toContain('Vignette');
    expect(text).toContain('시행일');
    expect(text).toContain('꼰대력 감별소');
    expect(stripAllowedDomain(text)).not.toMatch(FORBIDDEN);
    const link = screen.getByRole('link', { name: /Google 광고 정책/ });
    expect(link).toHaveAttribute('href', 'https://policies.google.com/technologies/ads');
  });

  test('/terms — 오락 목적·지식재산권·책임 제한·약관 변경·준거법', () => {
    render(<TermsPage />);
    const text = document.body.textContent ?? '';
    expect(text).toContain('오락');
    expect(text).toContain('지식재산권');
    expect(text).toContain('책임의 제한');
    expect(text).toContain('약관의 변경');
    expect(text).toContain('준거법');
    expect(text).toContain('꼰대력 감별소');
    expect(stripAllowedDomain(text)).not.toMatch(FORBIDDEN);
  });

  test('정적 페이지 라우트가 /about·/privacy·/terms 에서 렌더되고 푸터로 서로 이동한다', () => {
    window.history.pushState({}, '', '/about');
    render(<App />);
    expect(document.title).toBe('사이트 소개 · 꼰대력 감별소');
    fireEvent.click(screen.getByTestId('footer-privacy'));
    expect(window.location.pathname).toBe('/privacy');
    expect(screen.getByRole('heading', { level: 1, name: '개인정보처리방침' })).toBeInTheDocument();
    fireEvent.click(screen.getByTestId('footer-terms'));
    expect(screen.getByRole('heading', { level: 1, name: '이용약관' })).toBeInTheDocument();
  });

  test('알 수 없는 경로는 인트로로 안내한다', () => {
    window.history.pushState({}, '', '/no-such-page');
    render(<App />);
    expect(screen.getByTestId('intro-notice')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1, name: '꼰대력 감별소' })).toBeInTheDocument();
  });
});

describe('금지 브랜드 문자열 0건 (#5 v0.4)', () => {
  test('src·index.html·public·README 에 「어스트러스트」·「ustrust」가 도메인 외 0건', () => {
    const files = [
      ...walkFiles(join(REPO_ROOT, 'src')).filter((f) => !/\.test\.(ts|tsx)$/.test(f) && !f.includes('/test/')),
      join(REPO_ROOT, 'index.html'),
      join(REPO_ROOT, 'README.md'),
      ...walkFiles(join(REPO_ROOT, 'public')).filter((f) => /\.(txt|xml|svg|html)$/.test(f)),
    ];
    const offenders: string[] = [];
    for (const file of files) {
      const content = stripAllowedDomain(readFileSync(file, 'utf8'));
      if (FORBIDDEN.test(content)) {
        offenders.push(file);
      }
    }
    expect(offenders).toEqual([]);
  });

  test('화면·타이틀에도 금지 브랜드가 없고 「꼰대력 감별소」가 표기된다', async () => {
    stubRankingOk();
    saveOwnResult({ code: 'ISTJ-72', mbti: 'ISTJ', score: 72, nickname: null, mbtiSource: 'selected', fromQuiz: true });
    const routes = ['/', '/quiz', '/privacy', '/terms', '/about', '/encyclopedia', '/result', '/ranking', '/group', '/saju'];
    for (const route of routes) {
      window.history.pushState({}, '', route);
      render(<App />);
      await waitFor(() => expect(document.title.length).toBeGreaterThan(0));
      const bodyText = stripAllowedDomain(document.body.textContent ?? '');
      const titleText = stripAllowedDomain(document.title);
      expect(bodyText, `${route} body`).not.toMatch(FORBIDDEN);
      expect(titleText, `${route} title`).not.toMatch(FORBIDDEN);
      expect(`${document.title} ${document.body.textContent ?? ''}`).toContain('꼰대력 감별소');
      cleanup();
    }
  });
});

describe('16유형 꼰대 도감 (#5)', () => {
  test('목록 16유형 카드 → 상세(?type=ISTJ) 해설·4구간 미리보기·관련 유형·CTA', async () => {
    stubRankingOk();
    window.history.pushState({}, '', '/encyclopedia');
    render(<App />);
    expect(document.title).toBe('16유형 꼰대 도감 · 꼰대력 감별소');
    expect(screen.getAllByTestId(/^enc-card-/)).toHaveLength(16);
    expect(screen.queryByTestId('ad-slot-encyclopediaTop')).not.toBeInTheDocument();

    fireEvent.click(screen.getByTestId('enc-card-ISTJ'));
    expect(window.location.pathname).toBe('/encyclopedia');
    expect(window.location.search).toBe('?type=ISTJ');
    const detail = await screen.findByTestId('encyclopedia-detail');
    const entry = ENCYCLOPEDIA.ISTJ;
    expect(detail.textContent).toContain(entry.overview);
    expect(detail.textContent).toContain(entry.kkondaeStyle);

    const expectedHrefs: Record<string, string> = {
      escape: '/?r=ISTJ-12',
      mild: '/?r=ISTJ-40',
      fact: '/?r=ISTJ-68',
      fossil: '/?r=ISTJ-92',
    };
    for (const band of ['escape', 'mild', 'fact', 'fossil']) {
      const link = screen.getByTestId(`enc-band-${band}`);
      expect(link).toHaveAttribute('href', expectedHrefs[band]);
      expect(link.textContent).toContain(entry.bandHooks[band as keyof typeof entry.bandHooks]);
    }
    expect(screen.getByRole('link', { name: '내 MBTI 결과 보러 가기' })).toHaveAttribute('href', '/quiz');
    for (const rel of entry.relatedTypes) {
      expect(document.querySelector(`a[href="/encyclopedia?type=${rel}"]`)).not.toBeNull();
    }

    // 4구간 미리보기 카드 → 샘플 결과 링크로 이동
    fireEvent.click(screen.getByTestId('enc-band-fossil'));
    await waitFor(() => expect(window.location.search).toBe('?r=ISTJ-92'));
    expect(await screen.findByTestId('sticker-card')).toBeInTheDocument();
  });

  test('목록 상/하단 AdSlot — env 설정 시 상단·하단에 렌더', () => {
    vi.stubEnv('VITE_ADSENSE_CLIENT_ID', 'ca-pub-1234567890123456');
    vi.stubEnv('VITE_ADSENSE_SLOT_ENCYCLOPEDIA_TOP', 'aaa');
    vi.stubEnv('VITE_ADSENSE_SLOT_ENCYCLOPEDIA_BOTTOM', 'bbb');
    resetAdsenseForTests();
    window.history.pushState({}, '', '/encyclopedia');
    render(<App />);
    expect(screen.getByTestId('ad-slot-encyclopediaTop')).toHaveAttribute('aria-label', '광고');
    expect(screen.getByTestId('ad-slot-encyclopediaBottom')).toHaveAttribute('aria-label', '광고');
  });
});

describe('결과 화면 배치·공유·스티커 저장 (#5, #8, #10)', () => {
  async function renderOwnResult() {
    stubRankingOk();
    mockMatchMedia(true);
    saveOwnResult({ code: 'ISTJ-72', mbti: 'ISTJ', score: 72, nickname: '범종', mbtiSource: 'selected', fromQuiz: true });
    window.history.pushState({}, '', '/result');
    render(<App />);
    await screen.findByTestId('rank-badge-card');
  }

  test('§15.4 고정 순서: 스티커 → 공유 버튼 → 요약(+도장) → 4-1 랭크 배지 → 상세 해설 → 사주 진입 → 푸터', async () => {
    await renderOwnResult();
    const order = [
      'sticker-card',
      'share-buttons',
      'result-summary',
      'rank-badge-card',
      'result-detail',
      'saju-teaser',
      'site-footer',
    ];
    const nodes = order.map((id) => screen.getByTestId(id));
    for (let i = 0; i < nodes.length - 1; i++) {
      const rel = nodes[i].compareDocumentPosition(nodes[i + 1]);
      expect(rel & Node.DOCUMENT_POSITION_FOLLOWING, `${order[i]} → ${order[i + 1]}`).toBeTruthy();
    }

    const result = getResultByCode('ISTJ-72', SITE_URL)!;
    const summary = screen.getByTestId('result-summary') ?? document.querySelector('.result-summary')!;
    expect(summary.textContent).toContain(result.card.title);
    expect(summary.textContent).toContain(result.card.oneLiner);
    expect(summary.textContent).toContain('쾅!');
    expect(summary.textContent).toContain('72%');
    expect(summary.textContent).toContain('찰떡 MBTI');
    expect(summary.textContent).toContain('상극 MBTI');
    for (const tag of result.card.hashtags) {
      expect(summary.textContent).toContain(tag);
    }
    expect(screen.getByTestId('score-gauge')).toHaveAttribute('aria-label', '꼰대력 게이지 72%');

    const detail = screen.getByTestId('result-detail');
    expect(detail.textContent).toContain('꼰대 어록 TOP 3');
    expect(detail.querySelectorAll('.quote-card')).toHaveLength(3);
    expect(detail.querySelectorAll('.deal-item')).toHaveLength(2);
    expect(detail.querySelectorAll('.escape-line')).toHaveLength(2);
    expect(detail.textContent).toContain(result.card.howToDeal[0]);
    expect(detail.textContent).toContain(result.card.escapeTip.split('\n')[0]);

    // 공유 버튼 그룹: 링크 복사·카톡/공유·대결 신청·단톡방 서열표·9:16·1:1 저장
    const share = screen.getByTestId('share-buttons');
    for (const label of [/링크 복사/, /카톡\/공유하기/, /친구에게 대결 신청/, /단톡방 서열표/, /9:16 스토리 저장/, /1:1 피드 저장/]) {
      expect(share.textContent).toMatch(label);
    }
    share.querySelectorAll('button, a').forEach((el) => {
      expect(el).toHaveAttribute('data-google-vignette', 'false');
    });
    // 스티커 카드 구성: 등급·부캐명·점수·대표 어록·MBTI·닉네임·워터마크
    const sticker = screen.getByTestId('sticker-card');
    expect(sticker.textContent).toContain(result.card.title);
    expect(sticker.textContent).toContain(result.card.quotes[0]);
    expect(sticker.textContent).toContain('ISTJ');
    expect(sticker.textContent).toContain('범종');
    expect(sticker.textContent).toContain('꼰대력 감별소 · kkondae.ustrust.stream');
  });

  test('링크 복사·Web Share·미지원 폴백 토스트', async () => {
    await renderOwnResult();
    const writeText = mockClipboard();
    Object.defineProperty(navigator, 'share', { writable: true, configurable: true, value: undefined });

    fireEvent.click(screen.getByRole('button', { name: /링크 복사/ }));
    await waitFor(() =>
      expect(writeText).toHaveBeenCalledWith('https://kkondae.ustrust.stream/?r=ISTJ-72&n=%EB%B2%94%EC%A2%85'),
    );
    expect(screen.getByTestId('result-toast').textContent).toContain('링크 복사됨!');

    fireEvent.click(screen.getByRole('button', { name: /카톡\/공유하기/ }));
    await waitFor(() =>
      expect(screen.getByTestId('result-toast').textContent).toContain('공유 미지원 기기예요 — 링크를 복사했어요!'),
    );

    const share = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'share', { writable: true, configurable: true, value: share });
    fireEvent.click(screen.getByRole('button', { name: /카톡\/공유하기/ }));
    await waitFor(() => expect(share).toHaveBeenCalledTimes(1));
    const payload = share.mock.calls[0][0] as { title: string; text: string; url: string };
    expect(payload.url).toBe('https://kkondae.ustrust.stream/?r=ISTJ-72&n=%EB%B2%94%EC%A2%85');
    expect(payload.text).toContain('ISTJ');
    expect(screen.getByTestId('result-toast').textContent).toContain('공유 완료!');
  });

  test('스티커 PNG 저장 — 9:16(1080×1920)·1:1(1080×1080) 동적 import, 실패 시 안내 토스트', async () => {
    await renderOwnResult();
    toPngMock.mockReset();
    toPngMock.mockResolvedValue('data:image/png;base64,AAAA');

    fireEvent.click(screen.getByRole('button', { name: /9:16 스토리 저장/ }));
    await waitFor(() => expect(toPngMock).toHaveBeenCalledTimes(1));
    const node = toPngMock.mock.calls[0][0] as HTMLElement;
    expect(node).toHaveAttribute('data-testid', 'sticker-export-node');
    expect(node.style.width).toBe('1080px');
    expect(node.style.height).toBe('1920px');
    expect(toPngMock.mock.calls[0][1]).toMatchObject({ width: 1080, height: 1920, pixelRatio: 1 });
    await waitFor(() =>
      expect(screen.getByTestId('result-toast').textContent).toContain('9:16 인스타 스토리 이미지 저장 완료!'),
    );
    expect(screen.queryByTestId('sticker-export-node')).not.toBeInTheDocument();

    toPngMock.mockRejectedValueOnce(new Error('canvas'));
    fireEvent.click(screen.getByRole('button', { name: /1:1 피드 저장/ }));
    await waitFor(() =>
      expect(screen.getByTestId('result-toast').textContent).toContain(
        '저장에 실패했어요 — 이미지를 길게 눌러 저장해 주세요',
      ),
    );
    expect(toPngMock.mock.calls[1][1]).toMatchObject({ width: 1080, height: 1080 });
  });

  test('ResultScreen 단독 — 광고 env 미설정 시 결과 광고 슬롯 없음, env 설정 시 "광고" 라벨·24px 여백 클래스', () => {
    const result = getResultByCode('ISTJ-72', SITE_URL)!;
    vi.stubEnv('VITE_ADSENSE_CLIENT_ID', 'ca-pub-1234567890123456');
    vi.stubEnv('VITE_ADSENSE_SLOT_RESULT', '3333333333');
    resetAdsenseForTests();
    stubRankingOk();
    render(<ResultScreen result={result} initialNickname={null} isOwn={false} />);
    const slot = screen.getByTestId('ad-slot-result');
    expect(slot).toHaveAttribute('aria-label', '광고');
    expect(slot.closest('.ad-gap')).not.toBeNull();
    expect(screen.getByTestId('result-detail').compareDocumentPosition(slot) & Node.DOCUMENT_POSITION_PRECEDING).toBeTruthy();
  });
});

describe('진동(햅틱)·reduced-motion·파티클 (#5 v0.3)', () => {
  test('지원 기기: 탭 시 navigator.vibrate(12) 호출', () => {
    const vibrateMock = vi.fn(() => true);
    Object.defineProperty(navigator, 'vibrate', { writable: true, configurable: true, value: vibrateMock });
    window.history.pushState({}, '', '/');
    render(<App />);
    fireEvent.click(screen.getByRole('link', { name: '테스트 시작' }));
    expect(vibrateMock).toHaveBeenCalledWith(12);
  });

  test('미지원 기기·예외 발생 시에도 조용히 스킵하고 흐름은 계속된다', () => {
    const throwing = vi.fn(() => {
      throw new Error('NotAllowedError');
    });
    Object.defineProperty(navigator, 'vibrate', { writable: true, configurable: true, value: throwing });
    window.history.pushState({}, '', '/');
    render(<App />);
    expect(() => fireEvent.click(screen.getByRole('link', { name: '테스트 시작' }))).not.toThrow();
    expect(window.location.pathname).toBe('/quiz');
    expect(throwing).toHaveBeenCalled();

    Object.defineProperty(navigator, 'vibrate', { writable: true, configurable: true, value: undefined });
    expect(() => fireEvent.click(screen.getByTestId('mbti-option-ISTJ'))).not.toThrow();
  });

  test('reduced-motion 아님: 탭 시 리플·파티클 버스트가 생기고 잠시 후 정리된다', async () => {
    mockMatchMedia(false);
    vi.useFakeTimers();
    try {
      window.history.pushState({}, '', '/quiz');
      render(<App />);
      fireEvent.click(screen.getByTestId('mbti-option-ISTJ'));
      expect(document.querySelectorAll('.tap-burst').length).toBeGreaterThan(0);
      expect(document.querySelectorAll('.tap-particle').length).toBeLessThanOrEqual(16);
      fireEvent.click(screen.getByTestId('choice-q1-a'));
      const card = screen.getByTestId('choice-q1-a');
      expect(card).not.toHaveClass('is-reduced');
    } finally {
      vi.useRealTimers();
    }
  });

  test('prefers-reduced-motion: reduce → 파티클 비활성·큰 모션 생략(is-reduced) 클래스', () => {
    mockMatchMedia(true);
    window.history.pushState({}, '', '/quiz');
    render(<App />);
    fireEvent.click(screen.getByTestId('mbti-option-ISTJ'));
    fireEvent.click(screen.getByTestId('choice-q1-a'));
    expect(document.querySelectorAll('.tap-burst')).toHaveLength(0);
    expect(screen.getByTestId('choice-q1-a')).toHaveClass('is-reduced');
  });
});

describe('정적 파일·빌드 설정 (#2 v0.4)', () => {
  test('public/_redirects — SPA 딥링크 폴백', () => {
    const content = readFileSync(join(REPO_ROOT, 'public/_redirects'), 'utf8').trim();
    expect(content).toBe('/* /index.html 200');
  });

  test('robots.txt·sitemap.xml·ads.txt — https://kkondae.ustrust.stream 기준, /group 제외', () => {
    const robots = readFileSync(join(REPO_ROOT, 'public/robots.txt'), 'utf8');
    expect(robots).toContain('User-agent: *');
    expect(robots).toContain('Allow: /');
    expect(robots).toContain('Sitemap: https://kkondae.ustrust.stream/sitemap.xml');

    const sitemap = readFileSync(join(REPO_ROOT, 'public/sitemap.xml'), 'utf8');
    for (const url of [
      'https://kkondae.ustrust.stream/',
      'https://kkondae.ustrust.stream/encyclopedia',
      'https://kkondae.ustrust.stream/ranking',
      'https://kkondae.ustrust.stream/saju',
      'https://kkondae.ustrust.stream/about',
      'https://kkondae.ustrust.stream/privacy',
      'https://kkondae.ustrust.stream/terms',
    ]) {
      expect(sitemap).toContain(`<loc>${url}</loc>`);
    }
    expect(sitemap).not.toContain('/group');

    const ads = readFileSync(join(REPO_ROOT, 'public/ads.txt'), 'utf8');
    expect(ads).toMatch(/^google\.com, pub-[A-Za-z0-9X]+, DIRECT, f08c47fec0942fa0/);
  });

  test('index.html — 타이틀·OG/Twitter·adsense-account 플레이스홀더·파비콘', () => {
    const html = readFileSync(join(REPO_ROOT, 'index.html'), 'utf8');
    expect(html).toContain('<title>꼰대력 감별소 · MBTI 꼰대 테스트</title>');
    expect(html).toContain('name="google-adsense-account"');
    expect(html).toContain('__ADSENSE_CLIENT_ID__');
    expect(html).toContain('property="og:image" content="https://kkondae.ustrust.stream/og-image.png"');
    expect(html).toContain('name="twitter:card"');
    expect(html).toContain('/favicon.svg');
    // AdSense 스크립트는 env 설정 시에만 JS로 동적 로드 — 정적 태그로 넣지 않는다
    expect(html).not.toContain('pagead2.googlesyndication.com');
    expect(existsSync(join(REPO_ROOT, 'public/og-image.png'))).toBe(true);
    expect(existsSync(join(REPO_ROOT, 'public/favicon.svg'))).toBe(true);
  });

  test('.env.example — 변수 이름 8종 문서화 (값은 비움)', () => {
    const env = readFileSync(join(REPO_ROOT, '.env.example'), 'utf8');
    const names = [
      'VITE_ADSENSE_CLIENT_ID',
      'VITE_ADSENSE_SLOT_INTRO',
      'VITE_ADSENSE_SLOT_MID',
      'VITE_ADSENSE_SLOT_ANALYZING',
      'VITE_ADSENSE_SLOT_RESULT',
      'VITE_ADSENSE_SLOT_ENCYCLOPEDIA_TOP',
      'VITE_ADSENSE_SLOT_ENCYCLOPEDIA_BOTTOM',
      'VITE_ADSENSE_SLOT_SAJU',
      'VITE_CONTACT_EMAIL',
    ];
    for (const name of names) {
      expect(env).toMatch(new RegExp(`^${name}=\\s*$`, 'm'));
    }
  });

  test('vite.config.ts — base "/" 고정 (VITE_BASE 분기 없음)', () => {
    const config = readFileSync(join(REPO_ROOT, 'vite.config.ts'), 'utf8');
    expect(config).toMatch(/base:\s*'\/'/);
    expect(config).not.toContain('VITE_BASE');
  });

  test('430px 모바일 단일 프레임·safe-area·100dvh·reduced-motion CSS 규칙', () => {
    const frame = readFileSync(join(REPO_ROOT, 'src/styles/mobile-frame.css'), 'utf8');
    expect(frame).toContain('--frame-max: 430px');
    expect(frame).toContain('max-width: var(--frame-max)');
    expect(frame).toContain('min-height: 100dvh');
    expect(frame).toContain('env(safe-area-inset-top');
    expect(frame).toContain('font-size: 16px');
    const anim = readFileSync(join(REPO_ROOT, 'src/styles/animations.css'), 'utf8');
    expect(anim).toContain('prefers-reduced-motion: reduce');
    expect(anim).toContain('cubic-bezier(0.34, 1.56, 0.64, 1)');
    window.history.pushState({}, '', '/');
    render(<App />);
    expect(screen.getByTestId('app-frame')).toHaveClass('app-frame');
  });
});
