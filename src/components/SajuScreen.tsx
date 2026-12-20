/**
 * /saju 사주 × MBTI 꼰대 팔자 풀이 입력·화면 (SPEC §16.8 (1)(4)(5), 이슈 #10).
 * 생년월일·태어난 시는 서버로 전송·저장하지 않고 이 브라우저에서만 계산한다(URL·공유에도 미포함).
 * 입력값은 sessionStorage `kkondae.saju.v1`에만 임시 보관(탭 닫으면 소멸).
 */

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  buildSajuFate,
  calculateSaju,
  getResultByCode,
  parseNickname,
} from '../engine';
import type { SajuCalendar, SajuFateResult, SajuInput, TestResult } from '../engine';
import { navigate } from '../router';
import { SITE_URL } from '../site';
import { getOwnResult, getSajuInput, saveSajuInput } from '../storage';
import { HOUR_OPTIONS, hourLabel } from '../utils/sajuDisplay';
import { Footer } from './Footer';
import { SajuResultCard } from './SajuResultCard';

export interface SajuScreenProps {
  query: URLSearchParams;
}

const CALCULATING_MS = 350;

function onlyDigits(value: string, maxLength: number): string {
  return value.replace(/[^0-9]/g, '').slice(0, maxLength);
}

export function SajuScreen({ query }: SajuScreenProps) {
  const rParam = query.get('r');
  const nParam = query.get('n');

  // ?r= 우선, 없으면 세션의 내 결과. 꼰대 테스트 결과가 없으면 사주 단독 풀이는 하지 않는다.
  const own = getOwnResult();
  const testResult: TestResult | null = useMemo(() => {
    if (rParam) {
      return getResultByCode(rParam, SITE_URL);
    }
    if (own) {
      return getResultByCode(own.code, SITE_URL);
    }
    return null;
  }, [rParam, own?.code]);

  const nickname = parseNickname(nParam) ?? own?.nickname ?? null;

  const savedInput = useMemo(() => getSajuInput(), []);
  const [year, setYear] = useState(savedInput ? String(savedInput.year) : '');
  const [month, setMonth] = useState(savedInput ? String(savedInput.month) : '');
  const [day, setDay] = useState(savedInput ? String(savedInput.day) : '');
  const [calendar, setCalendar] = useState<SajuCalendar>(savedInput?.calendar ?? 'solar');
  const [lunarLeap, setLunarLeap] = useState<boolean>(savedInput?.lunarLeap ?? false);
  const [hour, setHour] = useState<string>(savedInput && savedInput.hour !== null ? String(savedInput.hour) : 'unknown');

  const [error, setError] = useState<string | null>(null);
  const [calculating, setCalculating] = useState(false);
  const [fate, setFate] = useState<SajuFateResult | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    },
    [],
  );

  const handleSubmit = (event: { preventDefault: () => void }) => {
    event.preventDefault();
    if (!testResult) {
      return;
    }
    setError(null);

    if (!year || !month || !day) {
      setFate(null);
      setError('생년월일(년·월·일)을 모두 입력해 주세요.');
      return;
    }

    const input: SajuInput = {
      year: Number(year),
      month: Number(month),
      day: Number(day),
      calendar,
      lunarLeap: calendar === 'lunar' ? lunarLeap : false,
      hour: hour === 'unknown' ? null : Number(hour),
    };

    try {
      // 잘못된 날짜(2/30·범위 밖·없는 음력 윤달 등)는 calculateSaju의 RangeError로 안내한다.
      calculateSaju(input);
    } catch (err) {
      setFate(null);
      const message = err instanceof RangeError ? err.message : '올바른 날짜인지 다시 확인해 주세요.';
      setError(`입력한 날짜를 확인해 주세요. ${message}`);
      return;
    }

    saveSajuInput({
      year: input.year,
      month: input.month,
      day: input.day,
      calendar: input.calendar,
      lunarLeap: Boolean(input.lunarLeap),
      hour: input.hour ?? null,
    });

    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }
    setCalculating(true);
    setFate(null);
    timerRef.current = setTimeout(() => {
      timerRef.current = null;
      try {
        const next = buildSajuFate({ mbti: testResult.mbti, score: testResult.score, saju: input });
        setFate(next);
      } catch (err) {
        const message = err instanceof RangeError ? err.message : '다시 입력해 주세요.';
        setError(`팔자 풀이를 계산하지 못했어요. ${message}`);
      } finally {
        setCalculating(false);
      }
    }, CALCULATING_MS);
  };

  if (!testResult) {
    return (
      <main className="screen saju-screen">
        <div className="screen-top">
          <a
            href="/"
            className="link-back pressable"
            onClick={(e) => {
              e.preventDefault();
              navigate('/');
            }}
          >
            ← 처음으로
          </a>
        </div>
        <section className="card-surface notice-card pop-in" data-testid="saju-need-quiz">
          <h1 className="section-title">꼰대 테스트를 먼저 해 주세요</h1>
          <p className="section-desc">
            사주 팔자 풀이는 내 MBTI 꼰대력과 합쳐서 풀이해요. 10문항 테스트를 먼저 마치면 내 결과로 바로 이어서 풀 수 있어요.
          </p>
          <a
            href="/quiz"
            className="btn btn-primary pressable"
            onClick={(e) => {
              e.preventDefault();
              navigate('/quiz');
            }}
          >
            꼰대 테스트 하러 가기
          </a>
        </section>
        <Footer />
      </main>
    );
  }

  return (
    <main className="screen saju-screen">
      <div className="screen-top">
        <a
          href="/"
          className="link-back pressable"
          onClick={(e) => {
            e.preventDefault();
            navigate('/');
          }}
        >
          ← 처음으로
        </a>
      </div>

      <header className="saju-head">
        <p className="ranking-kicker">🔮 사주 × MBTI 꼰대 팔자</p>
        <h1 className="section-title">내 사주랑 합치면 무슨 팔자일까?</h1>
        <p className="section-desc">
          <strong>{testResult.mbti}</strong> · 꼰대력 <strong>{testResult.score}%</strong> 결과에 생년월일 사주 오행을
          합쳐 팔자 감정서를 만들어 드려요.
        </p>
      </header>

      {fate ? (
        <div className="saju-result-toolbar">
          <button
            type="button"
            className="link-back pressable"
            onClick={() => {
              setFate(null);
              setError(null);
            }}
            data-testid="saju-edit"
          >
            ← 생년월일 다시 입력
          </button>
        </div>
      ) : (
        <form className="card-surface saju-form" onSubmit={handleSubmit} noValidate>
          <p className="saju-privacy-note" data-testid="saju-privacy-note">
            🔒 생년월일은 서버로 보내지 않아요. 이 브라우저에서만 계산돼요.
          </p>

          <fieldset className="saju-fieldset">
            <legend className="detail-heading">생년월일</legend>
            <div className="saju-date-row">
              <label className="saju-field saju-field-year">
                <span>년</span>
                <input
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  value={year}
                  onChange={(e) => setYear(onlyDigits(e.target.value, 4))}
                  placeholder="1998"
                  aria-label="출생 년도"
                  autoComplete="off"
                />
              </label>
              <label className="saju-field">
                <span>월</span>
                <input
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  value={month}
                  onChange={(e) => setMonth(onlyDigits(e.target.value, 2))}
                  placeholder="2"
                  aria-label="출생 월"
                  autoComplete="off"
                />
              </label>
              <label className="saju-field">
                <span>일</span>
                <input
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  value={day}
                  onChange={(e) => setDay(onlyDigits(e.target.value, 2))}
                  placeholder="2"
                  aria-label="출생 일"
                  autoComplete="off"
                />
              </label>
            </div>
            <p className="tiny-note">지원 범위: 1900~2100년 (양력·음력)</p>

            <div className="saju-calendar-row">
              <div className="segment-toggle" role="radiogroup" aria-label="양력/음력 선택">
                <span className={`segment-thumb segment-thumb-${calendar}`} aria-hidden="true" />
                <button
                  type="button"
                  role="radio"
                  aria-checked={calendar === 'solar'}
                  className={`segment-btn pressable${calendar === 'solar' ? ' is-active' : ''}`}
                  onClick={() => {
                    setCalendar('solar');
                    setLunarLeap(false);
                  }}
                  data-testid="calendar-solar"
                >
                  양력
                </button>
                <button
                  type="button"
                  role="radio"
                  aria-checked={calendar === 'lunar'}
                  className={`segment-btn pressable${calendar === 'lunar' ? ' is-active' : ''}`}
                  onClick={() => setCalendar('lunar')}
                  data-testid="calendar-lunar"
                >
                  음력
                </button>
              </div>

              {calendar === 'lunar' ? (
                <label className="saju-leap-check" data-testid="lunar-leap-wrap">
                  <input
                    type="checkbox"
                    checked={lunarLeap}
                    onChange={(e) => setLunarLeap(e.target.checked)}
                    data-testid="lunar-leap"
                  />
                  <span>윤달</span>
                </label>
              ) : null}
            </div>
          </fieldset>

          <div className="saju-field saju-hour-field">
            <label htmlFor="saju-hour">
              <span className="detail-heading">태어난 시 (선택)</span>
            </label>
            <select
              id="saju-hour"
              value={hour}
              onChange={(e) => setHour(e.target.value)}
              data-testid="saju-hour-select"
            >
              <option value="unknown">모름</option>
              {HOUR_OPTIONS.map((h) => (
                <option key={h} value={String(h)}>
                  {hourLabel(h)}
                </option>
              ))}
            </select>
          </div>

          {error ? (
            <p className="error-box" role="alert" data-testid="saju-error">
              {error}
            </p>
          ) : null}

          {calculating ? (
            <div className="saju-calculating pop-in" role="status" aria-live="polite" data-testid="saju-calculating">
              <span className="saju-calculating-spin" aria-hidden="true">
                🌀
              </span>{' '}
              사주 원국 풀어보는 중…
            </div>
          ) : (
            <button type="submit" className="btn btn-primary btn-hero pressable" data-testid="saju-submit">
              팔자 풀이 보기
            </button>
          )}
        </form>
      )}

      {fate ? (
        <SajuResultCard fate={fate} mbti={testResult.mbti} score={testResult.score} nickname={nickname} />
      ) : null}

      <Footer />
    </main>
  );
}
