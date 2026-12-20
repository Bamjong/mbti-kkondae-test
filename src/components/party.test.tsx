import { describe, expect, test, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import App from '../App';
import { PartyScreen } from './PartyScreen';
import { encodePartyParam } from '../engine';
import { readSession, STORAGE_KEYS, saveOwnResult } from '../storage';
import { jsonResponse, makeLiveResponse, mockMatchMedia, stubFetch } from '../test/fixtures';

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

describe('/group 단톡방 꼰대 서열표 (#8)', () => {
  test('`?g=` 직접 진입 → 서열표 1등~꼴찌·공동 순위·타이틀·noindex 메타', async () => {
    const g = encodePartyParam([
      { mbti: 'ISTJ', score: 72, nickname: '범종' },
      { mbti: 'ENFP', score: 40, nickname: null },
    ]);
    window.history.pushState({}, '', `/group?g=${g}`);
    render(<App />);

    expect(screen.getByRole('heading', { level: 1, name: '우리 단톡방 꼰대 서열표' })).toBeInTheDocument();
    expect(screen.getByTestId('party-count').textContent).toContain('참여 2명');
    expect(screen.getByText('링크를 받은 사람은 서열표와 닉네임을 볼 수 있어요.')).toBeInTheDocument();

    const rows = screen.getAllByTestId(/^party-row-/);
    expect(rows).toHaveLength(2);
    expect(rows[0].textContent).toContain('🥇');
    expect(rows[0].textContent).toContain('범종');
    expect(rows[0].textContent).toContain('단톡방 꼰대 대장');
    expect(rows[0].textContent).toContain('👑');
    expect(rows[0].textContent).toContain('72%');
    expect(rows[1].textContent).toContain('익명 ENFP');
    expect(rows[1].textContent).toContain('단톡방 MZ 요정');
    expect(rows[1].textContent).toContain('40%');

    // noindex 메타 + 타이틀
    expect(document.title).toBe('우리 단톡방 꼰대 서열표 · 꼰대력 감별소');
    expect(document.head.querySelector('meta[name="robots"]')?.getAttribute('content')).toBe('noindex');

    // 열었을 때 로컬에 합쳐 유지
    const stored = readSession<unknown[]>(STORAGE_KEYS.party);
    expect(Array.isArray(stored)).toBe(true);
    expect(stored).toHaveLength(2);
  });

  test('동점은 공동 순위 배지와 함께 공동 타이틀을 받는다', () => {
    const g = encodePartyParam([
      { mbti: 'ISTJ', score: 72, nickname: 'A' },
      { mbti: 'ENTJ', score: 72, nickname: 'B' },
      { mbti: 'INFP', score: 10, nickname: 'C' },
    ]);
    render(<PartyScreen gParam={g} />);
    const rows = screen.getAllByTestId(/^party-row-/);
    expect(rows[0].textContent).toContain('공동 1위');
    expect(rows[1].textContent).toContain('공동 1위');
    expect(rows[0].textContent).toContain('단톡방 꼰대 대장');
    expect(rows[1].textContent).toContain('단톡방 꼰대 대장');
    expect(rows[2].querySelector('.party-rank')).toHaveAttribute('aria-label', '3위');
    expect(rows[2].textContent).toContain('🥉');
    expect(rows[2].textContent).toContain('단톡방 MZ 요정');
  });

  test('빈 상태 — 가짜 예시 없이 안내와 퀴즈 CTA만 표시', () => {
    render(<PartyScreen gParam={null} />);
    const empty = screen.getByTestId('party-empty');
    expect(empty.textContent).toContain('아직 서열표가 비어 있어요 — 내 결과를 넣고 링크를 단톡방에 뿌려 보세요!');
    expect(screen.getByRole('link', { name: '꼰대 테스트 하러 가기' })).toHaveAttribute('href', '/quiz');
    expect(screen.queryByTestId('party-board')).not.toBeInTheDocument();
  });

  test('내 결과 넣기 — 세션의 내 결과와 닉네임으로 추가', () => {
    mockMatchMedia(true);
    saveOwnResult({ code: 'ISTJ-72', mbti: 'ISTJ', score: 72, nickname: null, mbtiSource: 'selected', fromQuiz: true });
    render(<PartyScreen gParam={null} />);
    fireEvent.change(screen.getByLabelText('닉네임 (선택 · 최대 12자)'), { target: { value: '범종' } });
    fireEvent.click(screen.getByTestId('add-own-result'));

    expect(screen.getByTestId('party-toast').textContent).toContain('1명 서열표에 추가됐어요!');
    expect(screen.getByTestId('party-count').textContent).toContain('참여 1명');
    const row = screen.getByTestId('party-row-0');
    expect(row.textContent).toContain('범종');
    expect(row.textContent).toContain('나');
    expect(row.textContent).toContain('ISTJ');

    // 같은 결과를 다시 넣으면 중복 안내
    fireEvent.click(screen.getByTestId('add-own-result'));
    expect(screen.getByTestId('party-toast').textContent).toContain('이미 서열표에 있어요');
    expect(screen.getAllByTestId(/^party-row-/)).toHaveLength(1);
  });

  test('내 결과가 없으면 테스트 참여 CTA를 보여 준다', () => {
    render(<PartyScreen gParam={null} />);
    expect(screen.getByRole('link', { name: '꼰대 테스트 하고 참여하기' })).toHaveAttribute('href', '/quiz');
  });

  test('친구 링크·코드 붙여넣기 합치기 — 성공·중복·잘못된 입력 토스트', () => {
    render(<PartyScreen gParam={null} />);
    const input = screen.getByLabelText('친구 링크·코드 붙여넣기');
    const merge = screen.getByTestId('merge-paste');

    // 코드 직접
    fireEvent.change(input, { target: { value: 'ENFP-40~철수' } });
    fireEvent.click(merge);
    expect(screen.getByTestId('party-toast').textContent).toContain('1명 서열표에 합쳤어요!');
    expect(screen.getAllByTestId(/^party-row-/)).toHaveLength(1);

    // ?r= 공유 링크
    fireEvent.change(input, { target: { value: 'https://kkondae.ustrust.stream/?r=ISTJ-72&n=%EB%B2%94%EC%A2%85' } });
    fireEvent.click(merge);
    expect(screen.getByTestId('party-toast').textContent).toContain('1명 서열표에 합쳤어요!');
    expect(screen.getAllByTestId(/^party-row-/)).toHaveLength(2);

    // ?g= 그룹 링크 (이미 있는 항목은 중복 제거) + 새 항목
    const groupLink = `https://kkondae.ustrust.stream/group?g=${encodePartyParam([
      { mbti: 'ENFP', score: 40, nickname: '철수' },
      { mbti: 'INFJ', score: 60, nickname: '영희' },
    ])}`;
    fireEvent.change(input, { target: { value: groupLink } });
    fireEvent.click(merge);
    expect(screen.getByTestId('party-toast').textContent).toContain('1명 서열표에 합쳤어요!');
    expect(screen.getAllByTestId(/^party-row-/)).toHaveLength(3);

    // 잘못된 입력
    fireEvent.change(input, { target: { value: '아무말 대잔치' } });
    fireEvent.click(merge);
    expect(screen.getByTestId('party-toast').textContent).toContain('서열표 코드를 인식하지 못했어요');
    expect(screen.getAllByTestId(/^party-row-/)).toHaveLength(3);
  });

  test('최대 20명 제한 — 초과 시 안내 토스트', () => {
    const twenty = Array.from({ length: 20 }, (_, i) => ({
      mbti: 'ISTJ' as const,
      score: i + 10,
      nickname: `친구${i + 1}`,
    }));
    render(<PartyScreen gParam={encodePartyParam(twenty)} />);
    expect(screen.getAllByTestId(/^party-row-/)).toHaveLength(20);

    fireEvent.change(screen.getByLabelText('친구 링크·코드 붙여넣기'), { target: { value: 'ENFP-99~새친구' } });
    fireEvent.click(screen.getByTestId('merge-paste'));
    expect(screen.getByTestId('party-toast').textContent).toContain('최대 20명까지 넣을 수 있어요');
    expect(screen.getAllByTestId(/^party-row-/)).toHaveLength(20);
  });

  test('서열표 링크 복사 — buildPartyUrl 결과를 클립보드로 복사하고 Vignette 해제 속성', async () => {
    const writeText = mockClipboard();
    render(
      <PartyScreen gParam={encodePartyParam([{ mbti: 'ISTJ', score: 72, nickname: '범종' }])} />,
    );
    const copy = screen.getByTestId('party-copy');
    const share = screen.getByTestId('party-share');
    expect(copy).toHaveAttribute('data-google-vignette', 'false');
    expect(share).toHaveAttribute('data-google-vignette', 'false');

    fireEvent.click(copy);
    await waitFor(() =>
      expect(writeText).toHaveBeenCalledWith(
        'https://kkondae.ustrust.stream/group?g=ISTJ-72~%EB%B2%94%EC%A2%85',
      ),
    );
    expect(screen.getByTestId('party-toast').textContent).toContain('서열표 링크 복사됨!');
  });

  test('Web Share 미지원 시 링크 복사로 폴백한다', async () => {
    const writeText = mockClipboard();
    Object.defineProperty(navigator, 'share', { writable: true, configurable: true, value: undefined });
    render(<PartyScreen gParam={null} />);
    fireEvent.click(screen.getByTestId('party-share'));
    await waitFor(() => expect(writeText).toHaveBeenCalled());
    expect(screen.getByTestId('party-toast').textContent).toContain('공유 미지원 기기예요 — 링크를 복사했어요!');
  });

  test('결과 화면의 「단톡방 서열표」 버튼 → /group?g=… 로 이동해 합류한다', async () => {
    mockMatchMedia(true);
    stubRankingOk();
    saveOwnResult({ code: 'ISTJ-72', mbti: 'ISTJ', score: 72, nickname: '범종', mbtiSource: 'selected', fromQuiz: true });
    window.history.pushState({}, '', '/result');
    render(<App />);
    await screen.findByTestId('rank-badge-card');

    const partyLink = screen.getByTestId('party-link');
    expect(partyLink).toHaveAttribute('href', '/group?g=ISTJ-72~%EB%B2%94%EC%A2%85');
    fireEvent.click(partyLink);

    await waitFor(() => expect(window.location.pathname).toBe('/group'));
    expect(window.location.search).toBe('?g=ISTJ-72~%EB%B2%94%EC%A2%85');
    const row = await screen.findByTestId('party-row-0');
    expect(row.textContent).toContain('범종');
    expect(row.textContent).toContain('나');
  });
});
