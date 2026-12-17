import { useEffect, useRef, useSyncExternalStore, type ReactElement } from 'react';
import { Snowflake } from 'lucide-react';
import type { TrackKind } from '../game/types';
import {
  createSnowCanvasState,
  recordPointerStamp,
  recordTapStamp,
  renderSnowCanvasFrame,
  stepSnowCanvasState,
  type SnowCanvasState,
} from '../lib/snowCanvasEngine';
import { FootprintIcon } from './FootprintIcon';

const STAMP_SWITCHER_OPTIONS: readonly { readonly kind: TrackKind; readonly label: string }[] = [
  { kind: 'boot', label: 'Snow Boot' },
  { kind: 'board', label: 'Board Edge' },
  { kind: 'geta', label: 'Onsen Geta' },
  { kind: 'alien', label: 'Alien Print' },
];

interface PowderSnowCanvasProps {
  readonly activeTrack: TrackKind;
  readonly snowFxEnabled: boolean;
  readonly onSelectTrack: (kind: TrackKind) => void;
  readonly onToggleSnowFx: () => void;
}

function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(
    (notify) => {
      const mql = window.matchMedia('(prefers-reduced-motion: reduce)');
      mql.addEventListener('change', notify);
      return () => mql.removeEventListener('change', notify);
    },
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    () => false,
  );
}

function isInteractiveTarget(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) {
    return false;
  }
  return Boolean(
    target.closest('button, a, input, textarea, select, [role="button"], [data-no-stamp]'),
  );
}

/**
 * Layer 0 interactive Hokkaido powder-snow canvas with ambient margin trails,
 * pointer-travel / tap embossed footprints, gentle snowfall, and a floating
 * bottom-right Track Switcher Pill.
 */
export function PowderSnowCanvas({
  activeTrack,
  snowFxEnabled,
  onSelectTrack,
  onToggleSnowFx,
}: PowderSnowCanvasProps): ReactElement {
  const prefersReducedMotion = usePrefersReducedMotion();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef<SnowCanvasState | null>(null);
  const trackRef = useRef<TrackKind>(activeTrack);
  const snowFxRef = useRef<boolean>(snowFxEnabled);
  const reducedMotionRef = useRef<boolean>(prefersReducedMotion);

  useEffect(() => {
    trackRef.current = activeTrack;
  }, [activeTrack]);

  useEffect(() => {
    snowFxRef.current = snowFxEnabled;
  }, [snowFxEnabled]);

  useEffect(() => {
    reducedMotionRef.current = prefersReducedMotion;
    if (stateRef.current) {
      stateRef.current = {
        ...stateRef.current,
        reducedMotion: prefersReducedMotion,
      };
    }
  }, [prefersReducedMotion]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return;
    }

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(2, window.devicePixelRatio || 1);

    const syncSize = (): void => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      if (!stateRef.current) {
        stateRef.current = createSnowCanvasState(width, height, reducedMotionRef.current);
      }
    };

    syncSize();
    stateRef.current = createSnowCanvasState(width, height, reducedMotionRef.current);

    const handlePointerMove = (ev: PointerEvent): void => {
      if (ev.pointerType !== 'mouse' || !stateRef.current) {
        return;
      }
      if (isInteractiveTarget(ev.target)) {
        return;
      }
      stateRef.current = recordPointerStamp(
        stateRef.current,
        ev.clientX,
        ev.clientY,
        trackRef.current,
      );
    };

    const handlePointerDown = (ev: PointerEvent): void => {
      if (!stateRef.current || isInteractiveTarget(ev.target)) {
        return;
      }
      stateRef.current = recordTapStamp(
        stateRef.current,
        ev.clientX,
        ev.clientY,
        trackRef.current,
      );
    };

    window.addEventListener('resize', syncSize);
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });

    let lastTime = performance.now();
    let frameId = 0;

    const tick = (now: number): void => {
      const dtMs = now - lastTime;
      lastTime = now;

      if (stateRef.current) {
        stateRef.current = stepSnowCanvasState(
          stateRef.current,
          dtMs,
          width,
          height,
          snowFxRef.current,
        );
        renderSnowCanvasFrame(
          ctx,
          stateRef.current,
          width,
          height,
          dpr,
          snowFxRef.current,
        );
      }

      frameId = window.requestAnimationFrame(tick);
    };

    frameId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(frameId);
      window.removeEventListener('resize', syncSize);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerdown', handlePointerDown);
    };
  }, []);

  return (
    <>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 h-full w-full"
      />

      {/* Fixed Bottom-Right Glassmorphic Track Switcher Pill */}
      <aside
        data-no-stamp="true"
        aria-label="Snow footprint brush and snowfall controls"
        className="fixed bottom-4 right-4 z-30 flex max-w-[calc(100vw-2rem)] flex-wrap items-center gap-1 rounded-2xl border border-white/80 bg-[#EEF3F9]/85 p-1.5 shadow-[0_8px_28px_rgba(15,23,42,0.14)] backdrop-blur-md"
      >
        {STAMP_SWITCHER_OPTIONS.map((option) => {
          const selected = option.kind === activeTrack;
          return (
            <button
              key={option.kind}
              type="button"
              onClick={() => onSelectTrack(option.kind)}
              aria-pressed={selected}
              className={`inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-semibold transition ${
                selected
                  ? option.kind === 'alien'
                    ? 'bg-[#0F172A] text-[#38BDF8] shadow-sm'
                    : 'bg-[#0F172A] text-white shadow-sm'
                  : 'text-[#475569] hover:bg-white/80 hover:text-[#0F172A]'
              }`}
            >
              <FootprintIcon kind={option.kind} className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{option.label}</span>
            </button>
          );
        })}

        <div className="mx-0.5 h-5 w-px bg-slate-300/80" aria-hidden="true" />

        <button
          type="button"
          onClick={onToggleSnowFx}
          aria-pressed={snowFxEnabled}
          className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 font-mono-beacon text-[11px] font-semibold transition ${
            snowFxEnabled
              ? 'bg-white/90 text-[#0F172A] shadow-sm ring-1 ring-slate-200'
              : 'text-[#475569] hover:bg-white/70'
          }`}
        >
          <Snowflake className="h-3.5 w-3.5 text-[#38BDF8]" />
          <span>Snow FX: {snowFxEnabled ? 'On' : 'Off'}</span>
        </button>
      </aside>
    </>
  );
}
