import { useEffect, useRef, useSyncExternalStore, type ReactElement } from 'react';
import {
  ALL_FOOTPRINT_SHAPES,
  createSnowCanvasState,
  renderSnowCanvasFrame,
  stepSnowCanvasState,
  type AutoFootprintShape,
  type FootprintSpriteMap,
  type SnowCanvasState,
} from '../lib/snowCanvasEngine';

interface PowderSnowCanvasProps {
  readonly snowFxEnabled: boolean;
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

/**
 * Layer 0 autonomous multi-shape risograph footprint canvas stamping exact
 * reference cutouts along the outer snow margins.
 */
export function PowderSnowCanvas({
  snowFxEnabled,
}: PowderSnowCanvasProps): ReactElement {
  const prefersReducedMotion = usePrefersReducedMotion();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef<SnowCanvasState | null>(null);
  const spritesRef = useRef<Partial<Record<AutoFootprintShape, HTMLImageElement>>>({});
  const snowFxRef = useRef<boolean>(snowFxEnabled);
  const reducedMotionRef = useRef<boolean>(prefersReducedMotion);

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
    let cancelled = false;
    const loaded: Partial<Record<AutoFootprintShape, HTMLImageElement>> = {};

    for (const shape of ALL_FOOTPRINT_SHAPES) {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => {
        if (!cancelled) {
          loaded[shape] = img;
          spritesRef.current = { ...loaded };
        }
      };
      img.src = `/images/footprints/${shape}.png`;
    }

    return () => {
      cancelled = true;
    };
  }, []);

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
    window.addEventListener('resize', syncSize);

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
          spritesRef.current as FootprintSpriteMap,
        );
      }

      frameId = window.requestAnimationFrame(tick);
    };

    frameId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(frameId);
      window.removeEventListener('resize', syncSize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  );
}
