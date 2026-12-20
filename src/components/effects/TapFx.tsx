/**
 * 탭/프레스 공통 피드백 (SPEC §13.2) — 탭 지점 리플 1개 + 파티클 8개 radial 버스트 + 전역 햅틱.
 * prefers-reduced-motion: reduce 이면 파티클을 만들지 않는다. 종료 후 DOM 정리(누적 금지).
 */

import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { vibrate } from '../../hooks/useHaptics';
import { useReducedMotion } from '../../hooks/useReducedMotion';

export interface BurstOptions {
  color?: string;
}

interface Burst {
  id: number;
  x: number;
  y: number;
  color?: string;
}

interface TapFxApi {
  burst: (x: number, y: number, opts?: BurstOptions) => void;
}

const TapFxContext = createContext<TapFxApi>({ burst: () => undefined });

export function useTapFx(): TapFxApi {
  return useContext(TapFxContext);
}

const PARTICLE_COLORS = ['#ffd166', '#ff5a5f', '#4cc9f0', '#b8f2a0', '#f7a1ff', '#ffe8a3', '#7dd3fc', '#ffb86b'];
const PARTICLE_COUNT = 8;
const MAX_ACTIVE_BURSTS = 2; // 동시 파티클 상한(2 × 8 = 16) 준수

export function ParticleBurst({ x, y, color }: Burst) {
  const particles = Array.from({ length: PARTICLE_COUNT }, (_, i) => {
    const angle = (Math.PI * 2 * i) / PARTICLE_COUNT + (i % 2 === 0 ? 0.2 : -0.2);
    const distance = 26 + (i % 3) * 10;
    return {
      dx: `${Math.cos(angle) * distance}px`,
      dy: `${Math.sin(angle) * distance}px`,
      color: color ?? PARTICLE_COLORS[i % PARTICLE_COLORS.length],
      delay: `${(i % 3) * 12}ms`,
    };
  });

  return (
    <div className="tap-burst" style={{ left: x, top: y }}>
      <span className="tap-ripple" style={{ borderColor: color ?? '#ffd166' }} />
      {particles.map((p, i) => (
        <span
          key={i}
          className="tap-particle"
          style={
            {
              '--dx': p.dx,
              '--dy': p.dy,
              '--p-color': p.color,
              animationDelay: p.delay,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}

export function TapFxProvider({ children }: { children: ReactNode }) {
  const reduced = useReducedMotion();
  const reducedRef = useRef(reduced);
  reducedRef.current = reduced;

  const [bursts, setBursts] = useState<Burst[]>([]);
  const idRef = useRef(0);
  const timersRef = useRef<Set<ReturnType<typeof setTimeout>>>(new Set());

  const burst = useCallback((x: number, y: number, opts: BurstOptions = {}) => {
    if (reducedRef.current) {
      return;
    }
    const id = ++idRef.current;
    setBursts((prev) => [...prev, { id, x, y, color: opts.color }].slice(-MAX_ACTIVE_BURSTS));
    const timer = setTimeout(() => {
      timersRef.current.delete(timer);
      setBursts((prev) => prev.filter((b) => b.id !== id));
    }, 520);
    timersRef.current.add(timer);
  }, []);

  useEffect(
    () => () => {
      timersRef.current.forEach((timer) => clearTimeout(timer));
      timersRef.current.clear();
    },
    [],
  );

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const target = event.target as Element | null;
      const hit = target?.closest?.('button, a, [role="button"], [data-tap]');
      if (!hit) {
        return;
      }
      // 사용자 제스처 핸들러 안에서만 진동 호출 (미지원 무해 스킵)
      vibrate(12);
      burst(event.clientX ?? 0, event.clientY ?? 0, {
        color: hit.getAttribute('data-tap-color') ?? undefined,
      });
    };
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, [burst]);

  return (
    <TapFxContext.Provider value={{ burst }}>
      {children}
      <div className="tap-fx-layer" aria-hidden="true">
        {bursts.map((b) => (
          <ParticleBurst key={b.id} {...b} />
        ))}
      </div>
    </TapFxContext.Provider>
  );
}
