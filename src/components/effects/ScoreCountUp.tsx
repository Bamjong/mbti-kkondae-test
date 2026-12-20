/**
 * 점수 0→N% 카운트업 (SPEC §13.3).
 * prefers-reduced-motion 이면 최종 값을 즉시 표시한다. rAF 정리 필수.
 */

import { useEffect, useState } from 'react';
import { useReducedMotion } from '../../hooks/useReducedMotion';

export interface UseCountUpOptions {
  duration?: number;
  enabled?: boolean;
  delay?: number;
}

export function useCountUp(target: number, opts: UseCountUpOptions = {}): number {
  const { duration = 850, enabled = true, delay = 0 } = opts;
  const [value, setValue] = useState<number>(enabled ? 0 : target);

  useEffect(() => {
    if (!enabled) {
      setValue(target);
      return undefined;
    }
    let raf = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let start: number | null = null;

    const tick = (now: number) => {
      if (start === null) {
        start = now;
      }
      const progress = Math.min(1, (now - start) / Math.max(1, duration));
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(target * eased);
      if (progress < 1 && typeof requestAnimationFrame === 'function') {
        raf = requestAnimationFrame(tick);
      } else {
        setValue(target);
      }
    };

    const begin = () => {
      if (typeof requestAnimationFrame === 'function') {
        raf = requestAnimationFrame(tick);
      } else {
        setValue(target);
      }
    };

    if (delay > 0) {
      timer = setTimeout(begin, delay);
    } else {
      begin();
    }

    return () => {
      if (timer) {
        clearTimeout(timer);
      }
      if (raf && typeof cancelAnimationFrame === 'function') {
        cancelAnimationFrame(raf);
      }
    };
  }, [target, duration, enabled, delay]);

  return value;
}

export interface ScoreCountUpProps {
  value: number;
  className?: string;
  suffix?: string;
  duration?: number;
}

export function ScoreCountUp({ value, className, suffix = '%', duration = 850 }: ScoreCountUpProps) {
  const reduced = useReducedMotion();
  const shown = useCountUp(value, { enabled: !reduced, duration });
  return (
    <span className={className} data-countup-target={value}>
      {Math.round(shown)}
      {suffix}
    </span>
  );
}
