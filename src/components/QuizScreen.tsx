/**
 * MBTI 선택 → 10문항 퀴즈 (SPEC §2, §13.2, §13.3, §15.3).
 * 마지막 문항 선택 후 "결과 보기" 링크로 `/analyzing`에 실제 문서 이동한다.
 */

import { useEffect, useMemo, useRef, useState } from 'react';
import { QUESTIONS, getTotalMax, getTestResult } from '../engine';
import type { Choice, MbtiType, TestResult } from '../engine';
import { SITE_URL } from '../site';
import { navigate } from '../router';
import { saveOwnResult } from '../storage';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { MbtiPicker } from './MbtiPicker';
import { ProgressBar } from './ProgressBar';
import { AdSlot } from './AdSlot';
import { Footer } from './Footer';
import { ReactionToast, reactionForWeight } from './effects/ReactionToast';
import type { Reaction } from './effects/ReactionToast';
import { ScoreCountUp } from './effects/ScoreCountUp';

type Stage = 'mbti' | 'quiz' | 'mid' | 'done';

const ADVANCE_DELAY_MS = 220;
const MID_BREAK_INDEX = 5; // 5문항(q1~q5) 완료 후 중간 전환

function buildChoiceIds(answers: Record<string, string>): string[] {
  const ids: string[] = [];
  for (const question of QUESTIONS) {
    const picked = answers[question.id];
    if (picked) {
      ids.push(picked);
    }
  }
  return ids;
}

export function QuizScreen() {
  const reduced = useReducedMotion();
  const [stage, setStage] = useState<Stage>('mbti');
  const [mbti, setMbti] = useState<MbtiType | null>(null);
  const [detectMode, setDetectMode] = useState(false);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [reaction, setReaction] = useState<Reaction | null>(null);
  const [direction, setDirection] = useState<'forward' | 'back'>('forward');
  const [finalResult, setFinalResult] = useState<TestResult | null>(null);
  const [midPulse, setMidPulse] = useState(0);

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const reactionIdRef = useRef(0);

  useEffect(
    () => () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    },
    [],
  );

  const totalMax = useMemo(() => getTotalMax(), []);
  const totalQuestions = QUESTIONS.length;

  const weightById = useMemo(() => {
    const map = new Map<string, number>();
    for (const q of QUESTIONS) {
      for (const c of q.choices) {
        map.set(c.id, c.weight);
      }
    }
    return map;
  }, []);

  const runningRaw = useMemo(() => {
    let raw = 0;
    for (const q of QUESTIONS) {
      const picked = answers[q.id];
      if (picked) {
        raw += weightById.get(picked) ?? 0;
      }
    }
    return raw;
  }, [answers, weightById]);

  const gauge = totalMax > 0 ? Math.round((runningRaw / totalMax) * 100) : 0;
  const currentQuestion = QUESTIONS[index];
  const selectedChoiceId = currentQuestion ? answers[currentQuestion.id] : undefined;

  const finishQuiz = (nextAnswers: Record<string, string>) => {
    const result = getTestResult({
      mbti: detectMode ? null : mbti,
      choiceIds: buildChoiceIds(nextAnswers),
      baseUrl: SITE_URL,
    });
    saveOwnResult({
      code: result.resultCode,
      mbti: result.mbti,
      score: result.score,
      nickname: null,
      mbtiSource: result.mbtiSource,
      fromQuiz: true,
    });
    setFinalResult(result);
    setStage('done');
  };

  const advance = (fromIndex: number, nextAnswers: Record<string, string>) => {
    if (fromIndex >= totalQuestions - 1) {
      finishQuiz(nextAnswers);
      return;
    }
    if (fromIndex + 1 === MID_BREAK_INDEX) {
      setMidPulse((n) => n + 1);
      setStage('mid');
      return;
    }
    setDirection('forward');
    setIndex(fromIndex + 1);
  };

  const handleChoose = (choice: Choice) => {
    if (!currentQuestion) {
      return;
    }
    const mapped = reactionForWeight(choice.weight);
    reactionIdRef.current += 1;
    setReaction({ id: reactionIdRef.current, text: mapped.text, tone: mapped.tone });
    const nextAnswers = { ...answers, [currentQuestion.id]: choice.id };
    setAnswers(nextAnswers);

    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }
    const fromIndex = index;
    timerRef.current = setTimeout(() => {
      timerRef.current = null;
      advance(fromIndex, nextAnswers);
    }, reduced ? 0 : ADVANCE_DELAY_MS);
  };

  const handlePrev = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (index === 0) {
      setStage('mbti');
      setReaction(null);
      return;
    }
    setDirection('back');
    setIndex(index - 1);
  };

  const handleSelectMbti = (type: MbtiType) => {
    setMbti(type);
    setDetectMode(false);
    setIndex(0);
    setAnswers({});
    setReaction(null);
    setStage('quiz');
  };

  const handleDetect = () => {
    setMbti(null);
    setDetectMode(true);
    setIndex(0);
    setAnswers({});
    setReaction(null);
    setStage('quiz');
  };

  const handleContinueMid = () => {
    setDirection('forward');
    setIndex(MID_BREAK_INDEX);
    setStage('quiz');
  };

  return (
    <main className="screen quiz-screen">
      <ReactionToast reaction={reaction} />

      {stage === 'mbti' ? (
        <MbtiPicker onSelect={handleSelectMbti} onDetect={handleDetect} onBack={() => navigate('/')} />
      ) : null}

      {stage === 'quiz' && currentQuestion ? (
        <section className="quiz-stage" aria-label="꼰대력 감별 문항">
          <ProgressBar current={index + 1} total={totalQuestions} gauge={gauge} />

          <div
            key={currentQuestion.id}
            className={`quiz-card${reduced ? '' : direction === 'forward' ? ' slide-in-forward' : ' slide-in-back'}`}
            data-testid="quiz-card"
          >
            <span className="category-chip">{currentQuestion.category}</span>
            <h1 className="quiz-title">{currentQuestion.title}</h1>
            {currentQuestion.situation ? <p className="quiz-situation">{currentQuestion.situation}</p> : null}

            <div className="choice-list" role="group" aria-label="선택지">
              {currentQuestion.choices.map((choice, i) => {
                const selected = selectedChoiceId === choice.id;
                return (
                  <button
                    key={choice.id}
                    type="button"
                    className={`choice-card pressable anim-rise${selected ? ' is-selected' : ''}${reduced ? ' is-reduced' : ''}`}
                    style={{ ['--i' as string]: i }}
                    aria-pressed={selected}
                    data-testid={`choice-${choice.id}`}
                    data-weight={choice.weight}
                    onClick={() => handleChoose(choice)}
                  >
                    <span className="choice-letter" aria-hidden="true">
                      {String.fromCharCode(65 + i)}
                    </span>
                    <span className="choice-text">{choice.text}</span>
                    {selected && choice.reaction ? <span className="choice-reaction">{choice.reaction}</span> : null}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="quiz-nav">
            <button type="button" className="btn btn-ghost pressable" onClick={handlePrev} data-testid="prev-question">
              ← {index === 0 ? 'MBTI 다시 고르기' : '이전 문항'}
            </button>
          </div>
        </section>
      ) : null}

      {stage === 'mid' ? (
        <section className="mid-screen" aria-live="polite">
          <div key={midPulse} className={`mid-card${reduced ? '' : ' pop-in'}`}>
            <span className="mid-emoji" aria-hidden="true">
              ⏳
            </span>
            <h1 className="section-title">절반 왔어요!</h1>
            <p className="section-desc">5문항 남았어요 →</p>
            <div className="mid-gauge" aria-hidden="true">
              <div className="mid-gauge-fill" style={{ transform: `scaleX(${Math.max(0.15, gauge / 100)})` }} />
            </div>
            <p className="mid-gauge-text">지금까지의 미니 꼰대 게이지 {gauge}%</p>
            <button type="button" className="btn btn-primary pressable" onClick={handleContinueMid} data-testid="continue-mid">
              계속 감별하기
            </button>
          </div>
          <div className="ad-gap">
            <AdSlot slot="mid" />
          </div>
          <Footer />
        </section>
      ) : null}

      {stage === 'done' && finalResult ? (
        <section className="done-screen" aria-live="polite">
          <div className="done-card pop-in">
            <span className="category-chip">문항 완료</span>
            <h1 className="section-title">감별 준비 완료!</h1>
            <p className="section-desc">
              {finalResult.mbtiSource === 'detected' ? '문항으로 찾은 MBTI' : '선택한 MBTI'} · {finalResult.mbti}
            </p>
            <p className="done-score">
              내 꼰대력은 <ScoreCountUp value={finalResult.score} />
            </p>
            <a href="/analyzing" className="btn btn-primary btn-hero pressable" data-testid="see-result-link">
              결과 보기
            </a>
            <p className="tiny-note">눌러서 꼰대력 감별서를 확인해 보세요.</p>
          </div>
          <Footer />
        </section>
      ) : null}
    </main>
  );
}

