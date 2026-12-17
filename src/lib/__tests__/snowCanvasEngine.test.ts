import { describe, expect, it } from 'vitest';
import {
  ALL_FOOTPRINT_SHAPES,
  MAX_USER_STAMPS,
  STAMP_TTL_MS,
  createAmbientMarginTracks,
  createSnowCanvasState,
  stepSnowCanvasState,
} from '../snowCanvasEngine';

describe('Layer 0 autonomous multi-shape risograph footprint engine', () => {
  it('pre-seeds subtle left and right margin prints across varied shapes on load', () => {
    const marginTracks = createAmbientMarginTracks(1280, 800);
    expect(marginTracks.length).toBe(16);
    expect(marginTracks.every((s) => s.permanent)).toBe(true);
    const shapes = new Set(marginTracks.map((s) => s.shape));
    expect(shapes).toEqual(new Set(['boot', 'geta', 'snowshoe', 'fox', 'bird', 'alien']));
  });

  it('spawns autonomous walkers that step across snow in multiple shapes without user input', () => {
    let state = createSnowCanvasState(1280, 800, false, 19720203);
    const initialCount = state.stamps.length;
    const seenShapes = new Set(state.walkers.map((w) => w.shape));

    // Simulate ~20 seconds of autonomous walking across 40ms frames
    for (let i = 0; i < 500; i += 1) {
      state = stepSnowCanvasState(state, 40, 1280, 800, true);
      for (const stamp of state.stamps) {
        if (!stamp.permanent) {
          seenShapes.add(stamp.shape);
        }
      }
    }

    const transientStamps = state.stamps.filter((s) => !s.permanent);
    expect(state.stamps.length).toBeGreaterThan(initialCount);
    expect(transientStamps.length).toBeLessThanOrEqual(MAX_USER_STAMPS);
    expect(seenShapes.size).toBeGreaterThanOrEqual(3);
    for (const s of seenShapes) {
      expect(ALL_FOOTPRINT_SHAPES).toContain(s);
    }

    // All prints remain strictly inside the outer left (<= 13%) or right (>= 87%) snow margins
    for (const stamp of state.stamps) {
      const inOuterMargin = stamp.x <= 1280 * 0.13 || stamp.x >= 1280 * 0.87;
      expect(inOuterMargin).toBe(true);
    }

    // Verify alternating left/right stride footprints exist
    const sides = new Set(transientStamps.map((s) => s.side));
    expect(sides).toEqual(new Set([-1, 1]));
  });

  it('fades transient autonomous prints after 18s while keeping permanent margin trails', () => {
    let state = createSnowCanvasState(1280, 800, false, 19720203);

    // Step enough for walkers to emit transient prints, then clear walkers to watch decay
    for (let i = 0; i < 60; i += 1) {
      state = stepSnowCanvasState(state, 40, 1280, 800, true);
    }
    expect(state.stamps.some((s) => !s.permanent)).toBe(true);

    // Freeze future spawning by removing walkers and locking cooldown high
    state = { ...state, walkers: [], spawnCooldownMs: 999_999 };
    for (let i = 0; i < 400; i += 1) {
      state = stepSnowCanvasState(state, 50, 1280, 800, true);
    }

    expect(state.stamps.every((s) => s.permanent || s.ageMs < STAMP_TTL_MS)).toBe(true);
    expect(state.stamps.filter((s) => !s.permanent)).toHaveLength(0);
    expect(state.stamps.filter((s) => s.permanent)).toHaveLength(16);
  });

  it('respects prefers-reduced-motion and snowFxEnabled toggle', () => {
    const reduced = createSnowCanvasState(1280, 800, true);
    const afterReduced = stepSnowCanvasState(reduced, 50, 1280, 800, true);
    expect(afterReduced.stamps).toEqual(reduced.stamps);
    expect(afterReduced.snowflakes).toEqual(reduced.snowflakes);

    const active = createSnowCanvasState(1280, 800, false);
    const snowOff = stepSnowCanvasState(active, 40, 1280, 800, false);
    expect(snowOff.snowflakes).toEqual(active.snowflakes);

    const snowOn = stepSnowCanvasState(active, 40, 1280, 800, true);
    expect(snowOn.snowflakes[0]?.y).not.toBe(active.snowflakes[0]?.y);
  });
});
