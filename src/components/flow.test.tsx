import { describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import App from '../App';
import { QUESTIONS, compareResults, detectMbti, getResultByCode } from '../engine';
import { reactionForWeight } from './effects/ReactionToast';
import { SITE_URL } from '../site';
import { getFriendResult, getOwnResult, saveFriendResult, saveOwnResult } from '../storage';
import { fetchCalls, jsonResponse, makeLiveResponse, mockMatchMedia, stubFetch } from '../test/fixtures';

function go(path: string) {
  window.history.pushState({}, '', path);
  return render(<App />);
}

function stubRankingOk() {
  return stubFetch((url, init) => {
    if (url.endsWith('/api/record') && init?.method === 'POST') {
      return jsonResponse({ ok: true, ranking: makeLiveResponse() });
    }
    return jsonResponse(makeLiveResponse());
  });
}

describe('인트로·퀴즈 흐름 (#2)', () => {
  test('인트로에 브랜드·10문항 안내·시작/랭킹/도감 링크가 있다', () => {
    go('/');
    expect(screen.getByRole('heading', { level: 1, name: '꼰대력 감별소' })).toBeInTheDocument();
    expect(screen.getByText(/10문항 · 약 1분/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: '테스트 시작' })).toHaveAttribute('href', '/quiz');
    expect(screen.getByRole('link', { name: /전국 MBTI 꼰대 랭킹 보기/ })).toHaveAttribute('href', '/ranking');
    expect(screen.getByRole('link', { name: /16유형 꼰대 도감 보기/ })).toHaveAttribute('href', '/encyclopedia');
    expect(screen.getByTestId('site-footer')).toBeInTheDocument();
  });

  test('인트로 → MBTI 선택 → 10문항(이전 문항·중간 전환 포함) → 결과 보기 링크', async () => {
    mockMatchMedia(true);
    go('/');
    fireEvent.click(screen.getByRole('link', { name: '테스트 시작' }));
    expect(window.location.pathname).toBe('/quiz');
    expect(screen.getAllByTestId(/^mbti-option-/)).toHaveLength(16);

    fireEvent.click(screen.getByTestId('mbti-option-ISTJ'));
    expect(screen.getByTestId('quiz-count')).toHaveTextContent('Q1/10');
    expect(screen.getByTestId('quiz-gauge-value')).toHaveTextContent('0%');

    // q1-a (weight 0) → MZ 리액션 토스트
    fireEvent.click(screen.getByTestId('choice-q1-a'));
    expect(screen.getByText('오, 완전 MZ 감성!')).toBeInTheDocument();
    await waitFor(() => expect(screen.getByTestId('quiz-count')).toHaveTextContent('Q2/10'));

    // 이전 문항 돌아가기 → 선택 유지 → 선택 변경(q1-d, weight 10)
    fireEvent.click(screen.getByTestId('prev-question'));
    expect(screen.getByTestId('quiz-count')).toHaveTextContent('Q1/10');
    expect(screen.getByTestId('choice-q1-a')).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(screen.getByTestId('choice-q1-d'));
    expect(screen.getByText('꼰대력 100% 발동!')).toBeInTheDocument();
    expect(screen.getByTestId('choice-q1-d')).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByTestId('quiz-gauge-value')).not.toHaveTextContent('미니 꼰대 게이지 0%');
    expect(screen.getByTestId('quiz-progress-fill')).toHaveStyle({ transform: 'scaleX(0.1)' });
    await waitFor(() => expect(screen.getByTestId('quiz-count')).toHaveTextContent('Q2/10'));

    // q2~q5: 마지막 선택지(최대 가중치)
    for (const q of QUESTIONS.slice(1, 5)) {
      fireEvent.click(screen.getByTestId(`choice-${q.id}-d`));
      if (q.id !== 'q5') {
        await waitFor(() => expect(screen.getByTestId('quiz-count')).toHaveTextContent(`Q${Number(q.id.slice(1)) + 1}/10`));
      }
    }

    // 5문항 완료 후 중간 전환 + env 미설정이라 광고 없음
    await waitFor(() => expect(screen.getByRole('heading', { name: '절반 왔어요!' })).toBeInTheDocument());
    expect(screen.queryByTestId('ad-slot-mid')).not.toBeInTheDocument();
    expect(screen.getByText(/지금까지의 미니 꼰대 게이지/)).toBeInTheDocument();

    fireEvent.click(screen.getByTestId('continue-mid'));
    expect(screen.getByTestId('quiz-count')).toHaveTextContent('Q6/10');

    for (const q of QUESTIONS.slice(5)) {
      fireEvent.click(screen.getByTestId(`choice-${q.id}-d`));
      if (q.id !== 'q10') {
        await waitFor(() =>
          expect(screen.getByTestId('quiz-count')).toHaveTextContent(`Q${Number(q.id.slice(1)) + 1}/10`),
        );
      }
    }

    // 마지막 문항 완료 → "결과 보기" 실이동 링크 (/analyzing)
    const link = await screen.findByTestId('see-result-link');
    expect(link).toHaveAttribute('href', '/analyzing');
    expect(link).not.toHaveAttribute('data-google-vignette');

    const stored = getOwnResult();
    expect(stored).not.toBeNull();
    expect(stored?.code).toBe('ISTJ-100');
    expect(stored?.fromQuiz).toBe(true);
  });

  test('「내 MBTI를 모르겠어요 — 문항으로 찾기」 → 문항 내 판별 결과 저장', async () => {
    mockMatchMedia(true);
    go('/quiz');
    fireEvent.click(screen.getByRole('button', { name: /내 MBTI를 모르겠어요/ }));
    const chosen: string[] = [];
    for (let i = 0; i < QUESTIONS.length; i++) {
      const q = QUESTIONS[i];
      const choice = q.choices[i % 4];
      chosen.push(choice.id);
      fireEvent.click(screen.getByTestId(`choice-${choice.id}`));
      if (i === 4) {
        await waitFor(() => expect(screen.getByTestId('continue-mid')).toBeInTheDocument());
        fireEvent.click(screen.getByTestId('continue-mid'));
      } else if (i < QUESTIONS.length - 1) {
        await waitFor(() => expect(screen.getByTestId('quiz-count')).toHaveTextContent(`Q${i + 2}/10`));
      }
    }
    await screen.findByTestId('see-result-link');
    const stored = getOwnResult();
    expect(stored?.mbtiSource).toBe('detected');
    expect(stored?.mbti).toBe(detectMbti(chosen));
  });

  test('문항 선택지 리액션 토스트 — weight 4구간 결정적 매핑', () => {
    expect(reactionForWeight(0)).toEqual({ text: '오, 완전 MZ 감성!', tone: 'mz' });
    expect(reactionForWeight(2).text).toBe('오, 완전 MZ 감성!');
    expect(reactionForWeight(3)).toEqual({ text: '음… 슬슬 어른 냄새?', tone: 'mild' });
    expect(reactionForWeight(5).text).toBe('음… 슬슬 어른 냄새?');
    expect(reactionForWeight(6)).toEqual({ text: '으음, 꼰대 냄새 솔솔~', tone: 'fact' });
    expect(reactionForWeight(8).text).toBe('으음, 꼰대 냄새 솔솔~');
    expect(reactionForWeight(9)).toEqual({ text: '꼰대력 100% 발동!', tone: 'fossil' });
    expect(reactionForWeight(10).text).toBe('꼰대력 100% 발동!');
  });

  test('연속 탭 시 리액션 토스트는 즉시 교체된다', () => {
    mockMatchMedia(true);
    go('/quiz');
    fireEvent.click(screen.getByTestId('mbti-option-ENFP'));
    fireEvent.click(screen.getByTestId('choice-q1-a'));
    expect(screen.getByText('오, 완전 MZ 감성!')).toBeInTheDocument();
    fireEvent.click(screen.getByTestId('choice-q1-c'));
    expect(screen.getByText('으음, 꼰대 냄새 솔솔~')).toBeInTheDocument();
    expect(screen.queryByText('오, 완전 MZ 감성!')).not.toBeInTheDocument();
  });
});

describe('공유 링크 진입·대결 모드 (#2·#5)', () => {
  test('`?r=ISTJ-72` 직접 진입 → 결과 렌더 (기록 전송 없음)', async () => {
    const fetchMock = stubRankingOk();
    mockMatchMedia(true);
    go('/?r=ISTJ-72');
    expect(screen.getByTestId('sticker-card')).toBeInTheDocument();
    expect(screen.getByTestId('challenge-banner').textContent).toContain('친구님은 [ISTJ');
    expect(screen.getByText('꼰대 어록 TOP 3')).toBeInTheDocument();
    await screen.findByTestId('rank-badge-card');
    const calls = fetchCalls(fetchMock);
    expect(calls.some((c) => c.url.includes('/api/record'))).toBe(false);
    expect(calls.some((c) => c.url.includes('/api/ranking'))).toBe(true);
  });

  test('잘못된 `?r=` 코드 → 인트로 안내', () => {
    go('/?r=NOPE-999');
    expect(screen.getByTestId('intro-notice')).toHaveTextContent('잘못된 결과 코드');
    expect(screen.getByRole('heading', { level: 1, name: '꼰대력 감별소' })).toBeInTheDocument();
  });

  test('/result?r= 잘못된 코드도 인트로 안내', () => {
    go('/result?r=ISTJ-101');
    expect(screen.getByTestId('intro-notice')).toBeInTheDocument();
  });

  test('내 결과 없이 /result 진입 → 인트로 안내', () => {
    go('/result');
    expect(screen.getByTestId('intro-notice')).toBeInTheDocument();
  });

  test('`?r=&n=범종` 대결 모드 배너 — 「나도 테스트하기」를 누르면 친구 결과를 보관하고 퀴즈로 이동', async () => {
    stubRankingOk();
    mockMatchMedia(true);
    go('/result?r=ISTJ-72&n=%EB%B2%94%EC%A2%85');
    const banner = screen.getByTestId('challenge-banner');
    expect(banner.textContent).toContain('범종님은 [ISTJ');
    expect(banner.textContent).toContain('72%');
    expect(screen.getByTestId('challenge-detail')).toHaveAttribute('href', '/result?r=ISTJ-72&n=%EB%B2%94%EC%A2%85');

    fireEvent.click(screen.getByTestId('challenge-start'));
    expect(window.location.pathname).toBe('/quiz');
    expect(getFriendResult()).toEqual({ code: 'ISTJ-72', nickname: '범종' });
  });

  test('친구 결과를 보관한 채 퀴즈를 마치면 결과 화면에 나 vs 친구 비교 카드가 자동 표시된다', async () => {
    stubRankingOk();
    mockMatchMedia(true);
    saveFriendResult({ code: 'ISTJ-72', nickname: '범종' });
    go('/result?r=ISTJ-72&n=%EB%B2%94%EC%A2%85');
    // 내 결과가 세션에 있으면 비교 카드 표시
    cleanup();
    saveOwnResult({ code: 'ENFP-40', mbti: 'ENFP', score: 40, nickname: '나야', mbtiSource: 'selected', fromQuiz: true });
    go('/result');
    const compare = screen.getByTestId('compare-card');
    const expected = compareResults(
      getResultByCode('ENFP-40', SITE_URL)!,
      getResultByCode('ISTJ-72', SITE_URL)!,
    );
    expect(compare.textContent).toContain('나 vs 범종');
    expect(screen.getByTestId('compare-winner').textContent).toContain('범종님이 32%p 더 꼰대');
    expect(compare.textContent).toContain(expected.relationLabel);
    expect(compare.textContent).toContain(expected.gapMent);
    expect(compare.textContent).toContain(expected.summary);
  });

  test('닉네임 입력(최대 12자)이 공유 URL의 &n= 에 반영된다', async () => {
    stubRankingOk();
    mockMatchMedia(true);
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { writable: true, configurable: true, value: { writeText } });
    saveOwnResult({ code: 'ENFP-40', mbti: 'ENFP', score: 40, nickname: null, mbtiSource: 'selected', fromQuiz: true });
    go('/result');
    await screen.findByTestId('rank-badge-card');

    const input = screen.getByLabelText(/닉네임 \(선택 · 최대 12자\)/);
    fireEvent.change(input, { target: { value: '범종' } });
    fireEvent.click(screen.getByRole('button', { name: /링크 복사/ }));

    await waitFor(() =>
      expect(writeText).toHaveBeenCalledWith('https://kkondae.ustrust.stream/?r=ENFP-40&n=%EB%B2%94%EC%A2%85'),
    );
    expect(getOwnResult()?.nickname).toBe('범종');
    expect(screen.getByTestId('result-toast').textContent).toContain('링크 복사됨!');
  });
});

