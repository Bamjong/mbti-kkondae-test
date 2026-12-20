import { describe, expect, test, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import App from '../App';
import { SajuScreen } from './SajuScreen';
import { SajuResultCard } from './SajuResultCard';
import { ElementChart } from './ElementChart';
import { SajuTeaserCard } from './SajuTeaserCard';
import { buildSajuFate, calculateSaju, getResultByCode } from '../engine';
import type { SajuInput } from '../engine';
import { SITE_URL } from '../site';
import { readSession, STORAGE_KEYS, saveOwnResult } from '../storage';
import { mockMatchMedia } from '../test/fixtures';

const BIRTH: SajuInput = { year: 1998, month: 2, day: 2, calendar: 'solar', hour: null };

function buildSampleFate(now = new Date('2026-12-21T00:00:00Z')) {
  const result = getResultByCode('ISTJ-72', SITE_URL)!;
  return buildSajuFate({ mbti: result.mbti, score: result.score, saju: BIRTH }, now);
}

function mockClipboard() {
  const writeText = vi.fn().mockResolvedValue(undefined);
  Object.defineProperty(navigator, 'clipboard', { writable: true, configurable: true, value: { writeText } });
  return writeText;
}

function fillBirth(year: string, month: string, day: string) {
  fireEvent.change(screen.getByLabelText('출생 년도'), { target: { value: year } });
  fireEvent.change(screen.getByLabelText('출생 월'), { target: { value: month } });
  fireEvent.change(screen.getByLabelText('출생 일'), { target: { value: day } });
}

describe('/saju 입력 폼 (#10)', () => {
  test('결과(?r=·세션)가 없으면 안내와 퀴즈 CTA만 보여 준다', () => {
    render(<SajuScreen query={new URLSearchParams()} />);
    expect(screen.getByRole('heading', { name: '꼰대 테스트를 먼저 해 주세요' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: '꼰대 테스트 하러 가기' })).toHaveAttribute('href', '/quiz');
    expect(screen.queryByTestId('saju-submit')).not.toBeInTheDocument();
  });

  test('세션의 내 결과로도 진입할 수 있다', () => {
    saveOwnResult({ code: 'ENFP-40', mbti: 'ENFP', score: 40, nickname: null, mbtiSource: 'selected', fromQuiz: true });
    render(<SajuScreen query={new URLSearchParams()} />);
    expect(screen.getByTestId('saju-submit')).toBeInTheDocument();
    expect(screen.getByText(/ENFP/)).toBeInTheDocument();
  });

  test('입력 폼 — 숫자 키패드·양/음력 토글·음력 윤달 체크·태어난 시 모름/선택·개인정보 안내 상시', () => {
    render(<SajuScreen query={new URLSearchParams('r=ISTJ-72')} />);

    expect(screen.getByTestId('saju-privacy-note').textContent).toBe(
      '🔒 생년월일은 서버로 보내지 않아요. 이 브라우저에서만 계산돼요.',
    );
    for (const label of ['출생 년도', '출생 월', '출생 일']) {
      const input = screen.getByLabelText(label);
      expect(input).toHaveAttribute('inputmode', 'numeric');
      expect(input).toHaveAttribute('pattern', '[0-9]*');
    }
    expect(screen.getByText(/지원 범위: 1900~2100년/)).toBeInTheDocument();

    const solar = screen.getByRole('radio', { name: '양력' });
    const lunar = screen.getByRole('radio', { name: '음력' });
    expect(solar).toHaveAttribute('aria-checked', 'true');
    expect(lunar).toHaveAttribute('aria-checked', 'false');
    expect(screen.queryByTestId('lunar-leap-wrap')).not.toBeInTheDocument();

    fireEvent.click(lunar);
    expect(lunar).toHaveAttribute('aria-checked', 'true');
    expect(screen.getByTestId('lunar-leap-wrap')).toBeInTheDocument();
    expect(screen.getByTestId('lunar-leap')).not.toBeChecked();

    fireEvent.click(solar);
    expect(screen.queryByTestId('lunar-leap-wrap')).not.toBeInTheDocument();

    const hourSelect = screen.getByTestId('saju-hour-select');
    expect(hourSelect).toHaveValue('unknown');
    expect(hourSelect.querySelectorAll('option')).toHaveLength(25);
    expect(hourSelect.querySelector('option[value="0"]')?.textContent).toContain('0시');
    expect(hourSelect.querySelector('option[value="23"]')?.textContent).toContain('23시');
  });

  test('잘못된 날짜(2/30)는 인라인 오류 메시지를 보여 주고 계산하지 않는다', () => {
    render(<SajuScreen query={new URLSearchParams('r=ISTJ-72')} />);
    fillBirth('2024', '2', '30');
    fireEvent.click(screen.getByTestId('saju-submit'));

    const error = screen.getByRole('alert');
    expect(error.textContent).toContain('입력한 날짜를 확인해 주세요');
    expect(screen.queryByTestId('saju-result-card')).not.toBeInTheDocument();
    expect(readSession(STORAGE_KEYS.saju)).toBeNull();
  });

  test('빈 입력은 인라인 오류로 안내한다', () => {
    render(<SajuScreen query={new URLSearchParams('r=ISTJ-72')} />);
    fireEvent.click(screen.getByTestId('saju-submit'));
    expect(screen.getByRole('alert').textContent).toContain('생년월일(년·월·일)을 모두 입력해 주세요.');
  });

  test('정상 입력 → 「사주 원국 풀어보는 중…」 → 결과 카드 렌더, 입력값은 sessionStorage에만 보관', async () => {
    render(<SajuScreen query={new URLSearchParams('r=ISTJ-72')} />);
    fillBirth('1998', '2', '2');
    fireEvent.click(screen.getByTestId('saju-submit'));

    expect(screen.getByTestId('saju-calculating').textContent).toContain('사주 원국 풀어보는 중…');

    const card = await screen.findByTestId('saju-result-card', {}, { timeout: 2500 });
    expect(card).toBeInTheDocument();

    const stored = readSession<Record<string, unknown>>(STORAGE_KEYS.saju);
    expect(stored).toEqual({
      year: 1998,
      month: 2,
      day: 2,
      calendar: 'solar',
      lunarLeap: false,
      hour: null,
    });
    // 생년월일은 URL에 담지 않는다
    expect(window.location.search).not.toContain('1998');
    expect(window.location.search).not.toContain('saju');
  });

  test('태어난 시를 고르면 시주가 채워진다', async () => {
    render(<SajuScreen query={new URLSearchParams('r=ISTJ-72')} />);
    fillBirth('1998', '2', '2');
    fireEvent.change(screen.getByTestId('saju-hour-select'), { target: { value: '14' } });
    fireEvent.click(screen.getByTestId('saju-submit'));

    const card = await screen.findByTestId('saju-result-card', {}, { timeout: 2500 });
    expect(card.textContent).not.toContain('시 미상');
    expect(card.textContent).toContain('태어난 시 반영');
    expect(readSession<Record<string, unknown>>(STORAGE_KEYS.saju)?.hour).toBe(14);
  });

  test('음력 + 윤달 입력도 계산된다', async () => {
    render(<SajuScreen query={new URLSearchParams('r=ISTJ-72')} />);
    fireEvent.click(screen.getByTestId('calendar-lunar'));
    fireEvent.click(screen.getByTestId('lunar-leap'));
    fillBirth('2020', '4', '1');
    fireEvent.click(screen.getByTestId('saju-submit'));

    const card = await screen.findByTestId('saju-result-card', {}, { timeout: 2500 });
    expect(card.textContent).toContain('양력 2020.05.23');
    expect(readSession<Record<string, unknown>>(STORAGE_KEYS.saju)).toMatchObject({
      calendar: 'lunar',
      lunarLeap: true,
    });
  });

  test('/saju 라우트 타이틀·메타', () => {
    window.history.pushState({}, '', '/saju?r=ISTJ-72');
    render(<App />);
    expect(document.title).toBe('사주 × MBTI 꼰대 팔자 풀이 · 꼰대력 감별소');
    expect(document.head.querySelector('meta[name="description"]')?.getAttribute('content')).toContain('생년월일');
  });
});

describe('SajuResultCard·ElementChart (#10)', () => {
  test('섹션 순서: 헤더→원국 표→①오행→②시너지→③주의·처방→공유→유의 문구→광고(env 미설정 시 없음)', () => {
    const fate = buildSampleFate();
    render(<SajuResultCard fate={fate} mbti="ISTJ" score={72} nickname={null} />);

    const order = [
      'saju-header',
      'saju-pillars',
      'saju-element',
      'saju-synergy',
      'saju-caution',
      'saju-share',
      'saju-disclaimer',
    ];
    const nodes = order.map((id) => screen.getByTestId(id));
    for (let i = 0; i < nodes.length - 1; i++) {
      const rel = nodes[i].compareDocumentPosition(nodes[i + 1]);
      expect(rel & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    }
    // env 미설정 → 광고 슬롯은 아예 렌더되지 않는다
    expect(screen.queryByTestId('ad-slot-saju')).not.toBeInTheDocument();

    expect(screen.getByTestId('saju-header').textContent).toContain('꼰대력 감별소 · 사주 팔자 감정서');
    expect(screen.getByTestId('saju-header').textContent).toContain('팔자 감정 완료');

    expect(screen.getByTestId('saju-pillars').textContent).toContain('시 미상');
    expect(screen.getByTestId('saju-pillars').textContent).toContain('일간');
    expect(screen.getByTestId('saju-pillars').querySelector('td.is-daymaster')).not.toBeNull();

    expect(screen.getByTestId('saju-element').textContent).toContain('가장 강한 기운');
    expect(screen.getByTestId('saju-element').textContent).toContain(fate.elementSummary.text);

    expect(screen.getByTestId('saju-synergy').textContent.replace(/\s+/g, ' ')).toContain(fate.synergy.title);
    expect(screen.getByTestId('saju-synergy').textContent).toContain(fate.synergy.description);

    const caution = screen.getByTestId('saju-caution');
    expect(caution.textContent).toContain('올해');
    expect(caution.textContent).toContain('이달');
    expect(caution.textContent).toContain(fate.caution.headline);
    expect(caution.textContent).toContain(fate.caution.tip);
    for (const label of ['행운 아이템', '행운 컬러', '행운 장소', '대화 팁']) {
      expect(caution.textContent).toContain(label);
    }
    expect(caution.textContent).toContain(fate.remedy.luckyItem);
    expect(caution.textContent).toContain(fate.remedy.talkTip);

    expect(screen.getByTestId('saju-disclaimer').textContent).toBe(
      '재미로 보는 사주 풀이예요 — 실제 운세·의학·심리 진단이 아니에요.',
    );
    expect(document.body.textContent).not.toMatch(/광고 보고|광고를 봐야|광고 시청/);
  });

  test('ElementChart — 컬러 바 5개 + 오각형 레이더(role=img, aria-label 요약)', () => {
    render(<ElementChart percents={{ wood: 25, fire: 50, earth: 12.5, metal: 12.5, water: 0 }} />);
    const radar = screen.getByTestId('element-radar');
    expect(radar).toHaveAttribute('role', 'img');
    const label = radar.getAttribute('aria-label') ?? '';
    expect(label).toContain('오행 레이더 차트');
    expect(label).toContain('목(나무) 25%');
    expect(label).toContain('화(불) 50%');
    expect(label).toContain('수(물) 0%');
    expect(radar.querySelector('.radar-polygon')?.getAttribute('points')?.split(' ')).toHaveLength(5);
    expect(screen.getAllByTestId(/^element-bar-/)).toHaveLength(5);
    expect(screen.getByTestId('element-bar-fire').textContent).toContain('50%');
  });

  test('공유 — URL은 /saju?r=MBTI-score만, 생년월일 미포함 · Web Share 미지원 시 복사 폴백', async () => {
    const writeText = mockClipboard();
    Object.defineProperty(navigator, 'share', { writable: true, configurable: true, value: undefined });
    const fate = buildSampleFate();
    render(<SajuResultCard fate={fate} mbti="ISTJ" score={72} nickname="범종" />);

    const shareButtons = screen.getByTestId('saju-share').querySelectorAll('button');
    expect(shareButtons.length).toBeGreaterThanOrEqual(2);
    shareButtons.forEach((btn) => expect(btn).toHaveAttribute('data-google-vignette', 'false'));

    fireEvent.click(screen.getByRole('button', { name: /링크 복사/ }));
    await waitFor(() =>
      expect(writeText).toHaveBeenCalledWith('https://kkondae.ustrust.stream/saju?r=ISTJ-72'),
    );
    expect(screen.getByTestId('saju-toast').textContent).toContain('링크 복사됨!');

    fireEvent.click(screen.getByRole('button', { name: /팔자 공유하기/ }));
    await waitFor(() =>
      expect(screen.getByTestId('saju-toast').textContent).toContain('공유 미지원 기기예요 — 링크를 복사했어요!'),
    );
    const lastCall = writeText.mock.calls[writeText.mock.calls.length - 1][0] as string;
    expect(lastCall).toContain('https://kkondae.ustrust.stream/saju?r=ISTJ-72');
    expect(lastCall).toContain(fate.synergy.title);
    expect(lastCall).not.toContain('1998');
    expect(lastCall).not.toContain('생년월일');
  });

  test('Web Share 지원 시 navigator.share를 생년월일 없이 호출한다', async () => {
    const writeText = mockClipboard();
    const share = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'share', { writable: true, configurable: true, value: share });
    const fate = buildSampleFate();
    render(<SajuResultCard fate={fate} mbti="ISTJ" score={72} nickname={null} />);

    fireEvent.click(screen.getByRole('button', { name: /팔자 공유하기/ }));
    await waitFor(() => expect(share).toHaveBeenCalledTimes(1));
    const payload = share.mock.calls[0][0] as { title: string; text: string; url: string };
    expect(payload.url).toBe('https://kkondae.ustrust.stream/saju?r=ISTJ-72');
    expect(payload.text).toContain(fate.synergy.title);
    expect(payload.text).not.toContain('1998');
    expect(writeText).not.toHaveBeenCalled();
  });

  test('prefers-reduced-motion 이면 드로잉·스탬프 모션을 생략한다 (is-reduced)', async () => {
    mockMatchMedia(true);
    render(<SajuScreen query={new URLSearchParams('r=ISTJ-72')} />);
    fillBirth('1998', '2', '2');
    fireEvent.click(screen.getByTestId('saju-submit'));

    const card = await screen.findByTestId('saju-result-card', {}, { timeout: 2500 });
    expect(card).toHaveClass('is-reduced');
    expect(card).not.toHaveClass('drop-in');
    expect(screen.getByTestId('element-chart')).toHaveClass('is-reduced');
    expect(card.textContent).toContain('가장 강한 기운');
  });

  test('AdSlot slot="saju" — env 설정 시 광고 라벨·ins 1회 렌더와 push 1회', () => {
    vi.stubEnv('VITE_ADSENSE_CLIENT_ID', 'ca-pub-1234567890123456');
    vi.stubEnv('VITE_ADSENSE_SLOT_SAJU', '9876543210');
    const fate = buildSampleFate();
    render(<SajuResultCard fate={fate} mbti="ISTJ" score={72} nickname={null} />);

    const slot = screen.getByTestId('ad-slot-saju');
    expect(slot).toHaveAttribute('aria-label', '광고');
    expect(slot.textContent).toContain('광고');
    const ins = slot.querySelector('ins.adsbygoogle');
    expect(ins).not.toBeNull();
    expect(ins?.getAttribute('data-ad-client')).toBe('ca-pub-1234567890123456');
    expect(ins?.getAttribute('data-ad-slot')).toBe('9876543210');
    const w = window as unknown as { adsbygoogle?: unknown[] };
    expect(w.adsbygoogle).toHaveLength(1);
    // 유의 문구 → 광고 슬롯 순서
    const disclaimer = screen.getByTestId('saju-disclaimer');
    expect(disclaimer.compareDocumentPosition(slot) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
});

describe('SajuTeaserCard (#10)', () => {
  test('결과 화면 하단 진입 카드 — /saju?r= 실이동 링크(닉네임 포함), Vignette 해제 미부착', () => {
    const result = getResultByCode('ISTJ-72', SITE_URL)!;
    render(<SajuTeaserCard result={result} nickname="범종" />);
    expect(screen.getByRole('heading', { name: /🔮 내 사주랑 합치면 무슨 팔자일까\?/ })).toBeInTheDocument();
    const link = screen.getByTestId('saju-teaser-link');
    expect(link).toHaveAttribute('href', '/saju?r=ISTJ-72&n=%EB%B2%94%EC%A2%85');
    expect(link).not.toHaveAttribute('data-google-vignette');
  });
});
