import { describe, expect, test } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import App from '../App';
import { RankBadgeCard } from './RankBadgeCard';
import { computeRankBadge, resolveRankingStats } from '../engine';
import { getRecordedCode, saveOwnResult } from '../storage';
import { fetchCalls, jsonResponse, makeLiveResponse, makeRecordResponse, mockMatchMedia, stubFetch } from '../test/fixtures';

function renderBadge(allowRecord: boolean) {
  return render(<RankBadgeCard mbti="ISTJ" score={72} allowRecord={allowRecord} />);
}

describe('RankBadgeCard (#8)', () => {
  test('로딩 스켈레톤 → 데이터 도착 시 배지·순위·유형 평균 대비·CTA 표시', async () => {
    mockMatchMedia(true);
    let resolve!: (value: unknown) => void;
    const pending = new Promise((res) => {
      resolve = res;
    });
    const fetchMock = stubFetch(() => pending);
    renderBadge(true);

    expect(screen.getByTestId('rank-badge-skeleton')).toBeInTheDocument();
    expect(screen.getByTestId('rank-badge-skeleton')).toHaveAttribute('aria-busy', 'true');

    await act(async () => {
      resolve(jsonResponse(makeRecordResponse()));
      await pending;
    });

    const card = await screen.findByTestId('rank-badge-card');
    expect(card.textContent).toContain('꼰대 골드');
    expect(card.textContent).toContain('전국 상위 18%');
    expect(screen.getByTestId('rank-position').textContent).toBe('전체 120명 중 21위');
    expect(screen.getByTestId('rank-type-compare').textContent).toBe('내 유형 ISTJ 평균 62% 대비 +10%p 높음');
    expect(card.textContent).toContain('16유형 중 내 유형은 1위');
    expect(screen.queryByTestId('rank-seed-caption')).not.toBeInTheDocument();
    const cta = screen.getByRole('link', { name: '전체 MBTI 순위 보러가기' });
    expect(cta).toHaveAttribute('href', '/ranking');
    expect(cta).toHaveAttribute('data-google-vignette', 'false');

    const calls = fetchCalls(fetchMock);
    const post = calls.find((c) => c.method === 'POST');
    expect(post?.url).toMatch(/\/api\/record$/);
    expect(JSON.parse(post?.body ?? '{}')).toEqual({ mbti: 'ISTJ', score: 72 });
    expect(getRecordedCode()).toBe('ISTJ-72');
  });

  test('API 실패 시 기록 재시도 후 시드 폴백 — 오류 UI 없이 값 표시', async () => {
    mockMatchMedia(true);
    const fetchMock = stubFetch(() => Promise.reject(new Error('network')));
    renderBadge(true);

    const card = await screen.findByTestId('rank-badge-card');
    const calls = fetchCalls(fetchMock);
    expect(calls.filter((c) => c.method === 'POST')).toHaveLength(1);
    expect(calls.filter((c) => c.method === 'GET')).toHaveLength(1);

    const seed = computeRankBadge('ISTJ', 72, resolveRankingStats(null));
    expect(screen.getByTestId('rank-position').textContent).toBe(
      `전체 ${seed.total.toLocaleString('ko-KR')}명 중 ${seed.rank}위`,
    );
    expect(card.textContent).toContain(`전국 상위 ${seed.topPercent}%`);
    expect(screen.getByTestId('rank-seed-caption')).toHaveTextContent('표본 보정 중 — 기준 분포로 계산했어요');
    expect(card.textContent).not.toMatch(/오류|에러|실패/);
  });

  test('같은 결과 코드로 다시 들어오면 재전송 없이 조회만 한다', async () => {
    mockMatchMedia(true);
    const fetchMock = stubFetch((url, init) => {
      if (url.endsWith('/api/record') && init?.method === 'POST') {
        return jsonResponse(makeRecordResponse());
      }
      return jsonResponse(makeLiveResponse());
    });

    renderBadge(true);
    await screen.findByTestId('rank-badge-card');
    expect(fetchCalls(fetchMock).filter((c) => c.method === 'POST')).toHaveLength(1);
    expect(getRecordedCode()).toBe('ISTJ-72');

    cleanup();
    fetchMock.mockClear();
    renderBadge(true);
    await screen.findByTestId('rank-badge-card');

    const calls = fetchCalls(fetchMock);
    expect(calls.filter((c) => c.method === 'POST')).toHaveLength(0);
    expect(calls.some((c) => c.method === 'GET' && c.url.includes('/api/ranking'))).toBe(true);
  });

  test('공유 링크(?r=)로 남의 결과를 여는 진입에서는 절대 기록하지 않는다', async () => {
    mockMatchMedia(true);
    const fetchMock = stubFetch(() => jsonResponse(makeLiveResponse()));
    window.history.pushState({}, '', '/?r=ISTJ-72');
    render(<App />);

    await screen.findByTestId('rank-badge-card');
    const calls = fetchCalls(fetchMock);
    expect(calls.some((c) => c.method === 'POST' || c.url.includes('/api/record'))).toBe(false);
    expect(calls.some((c) => c.method === 'GET' && c.url.includes('/api/ranking'))).toBe(true);
  });

  test('실측 표본 100명 미만이면 시드 보정 캡션이 작게 붙는다', async () => {
    mockMatchMedia(true);
    stubFetch(() => jsonResponse({ ok: true, ranking: makeLiveResponse({ total: 3, todayTotal: 1 }) }));
    renderBadge(true);
    await screen.findByTestId('rank-badge-card');
    expect(screen.getByTestId('rank-seed-caption')).toBeInTheDocument();
  });
});

describe('/ranking 전국 MBTI 꼰대 랭킹 (#8)', () => {
  test('로딩 스켈레톤 → 도착 시 16유형 순위표·내 유형 하이라이트·분포·CTA 렌더', async () => {
    mockMatchMedia(true);
    saveOwnResult({ code: 'ISTJ-72', mbti: 'ISTJ', score: 72, nickname: null, mbtiSource: 'selected', fromQuiz: true });
    let resolve!: (value: unknown) => void;
    const pending = new Promise((res) => {
      resolve = res;
    });
    stubFetch(() => pending);

    window.history.pushState({}, '', '/ranking');
    render(<App />);
    expect(screen.getByTestId('ranking-skeleton')).toBeInTheDocument();
    expect(document.title).toBe('전국 MBTI 꼰대 랭킹 · 꼰대력 감별소');
    expect(document.head.querySelector('meta[name="description"]')?.getAttribute('content')).toBe(
      'MBTI 16유형 평균 꼰대력 순위와 전체 참여 분포',
    );

    await act(async () => {
      resolve(jsonResponse(makeLiveResponse()));
      await pending;
    });

    const list = await screen.findByTestId('type-ranking-list');
    expect(list.tagName).toBe('OL');
    expect(list).toHaveAttribute('aria-label', 'MBTI 유형별 꼰대력 순위');
    expect(screen.getAllByTestId(/^ranking-item-/)).toHaveLength(16);

    expect(screen.getByTestId('ranking-status-live').textContent).toContain('지금까지 120명 참여 · 실시간 집계');
    expect(screen.getByTestId('ranking-status-live').textContent).toContain('오늘 3명 참여, 오늘의 인기 유형 🧾 ISTJ');

    const istjItem = screen.getByTestId('ranking-item-ISTJ');
    expect(istjItem.textContent).toContain('👑');
    expect(istjItem.textContent).toContain('꼰대 화석 왕좌');
    expect(istjItem.textContent).toContain('MY');
    expect(screen.getByTestId('my-type-chip')).toBeInTheDocument();
    expect(screen.getByTestId('ranking-avg-ISTJ')).toHaveTextContent('평균 62.0%');
    expect(istjItem.textContent).toContain('참여자 10명');

    const last = screen.getByTestId('ranking-item-ISTP');
    expect(last.textContent).toContain('🐣');
    expect(last.textContent).toContain('단톡방 막내');

    expect(screen.getByTestId('ranking-row-ISTJ')).toHaveAttribute('href', '/encyclopedia?type=ISTJ');
    expect(screen.getAllByText(/실시간 순위를 불러왔어요/).length).toBeGreaterThan(0);

    // 전체 분포 11구간 + 내 위치
    expect(screen.getByTestId('histogram-card').textContent).toContain('남들은 몇 점 나왔지?');
    expect(screen.getByTestId('histogram-my').textContent).toBe('내 점수 72%는 상위 18% · 🏅 꼰대 골드');
    expect(document.querySelectorAll('.histogram-col')).toHaveLength(11);

    expect(screen.getByRole('link', { name: '내 꼰대력 순위 확인하기' })).toHaveAttribute('href', '/quiz');
    expect(screen.getByRole('link', { name: /단톡방 꼰대 서열표 만들기/ })).toHaveAttribute('href', '/group');
    expect(screen.getByTestId('site-footer')).toBeInTheDocument();
  });

  test('오늘의 인기 유형이 없으면 오늘 문구는 생략된다', async () => {
    mockMatchMedia(true);
    stubFetch(() => jsonResponse(makeLiveResponse({ todayTotal: 0, todayTop: null })));
    window.history.pushState({}, '', '/ranking');
    render(<App />);
    await screen.findByTestId('ranking-status-live');
    expect(screen.getByTestId('ranking-status-live').textContent).toContain('지금까지 120명 참여 · 실시간 집계');
    expect(screen.queryByText(/오늘의 인기 유형/)).not.toBeInTheDocument();
  });

  test('API 실패 시 오류 UI 없이 시드 폴백으로 즉시 렌더', async () => {
    mockMatchMedia(true);
    stubFetch(() => Promise.reject(new Error('down')));
    window.history.pushState({}, '', '/ranking');
    render(<App />);

    const list = await screen.findByTestId('type-ranking-list');
    expect(list).toBeInTheDocument();
    expect(screen.getByTestId('ranking-status-seed').textContent).toBe(
      '표본 보정 중 · 실측 0명(기준 분포로 계산)',
    );
    expect(screen.getAllByTestId(/^ranking-item-/)).toHaveLength(16);
    expect(document.body.textContent).not.toMatch(/불러오지 못|오류가 발생/);
  });

  test('순위 행을 탭하면 도감 상세로 이동한다', async () => {
    mockMatchMedia(true);
    stubFetch(() => jsonResponse(makeLiveResponse()));
    window.history.pushState({}, '', '/ranking');
    render(<App />);
    const row = await screen.findByTestId('ranking-row-ISTJ');
    fireEvent.click(row);
    await waitFor(() => expect(window.location.pathname).toBe('/encyclopedia'));
    expect(window.location.search).toBe('?type=ISTJ');
    expect(await screen.findByTestId('encyclopedia-detail')).toBeInTheDocument();
  });
});
