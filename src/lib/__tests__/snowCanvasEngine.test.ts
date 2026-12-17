import { describe, expect, it } from 'vitest';
import {
  MAX_USER_STAMPS,
  STAMP_TRAVEL_THRESHOLD_PX,
  STAMP_TTL_MS,
  createAmbientMarginTracks,
  createSnowCanvasState,
  recordPointerStamp,
  recordTapStamp,
  stepSnowCanvasState,
} from '../snowCanvasEngine';

describe('Layer 0 powder-snow canvas engine', () => {
  it('seeds subtle ambient margin trails across boot, geta, board, and alien tracks', () => {
    const ambient = createAmbientMarginTracks(1280, 800);
    expect(ambient.length).toBeGreaterThanOrEqual(20);
    const kinds = new Set(ambient.map((s) => s.kind));
    expect(kinds).toEqual(new Set(['boot', 'geta', 'board', 'alien']));
    expect(ambient.every((s) => s.ambient)).toBe(true);
  });

  it('stamps alternating left/right footprints every ~52px of pointer travel', () => {
    let state = createSnowCanvasState(1280, 800, false);
    const ambientCount = state.stamps.length;

    // Initial pointer touch registers baseline without stamping
    state = recordPointerStamp(state, 200, 300, 'boot');
    expect(state.stamps).toHaveLength(ambientCount);

    // Move less than 52px threshold -> no stamp yet
    state = recordPointerStamp(state, 230, 300, 'boot');
    expect(state.stamps).toHaveLength(ambientCount);

    // Move past 52px -> stamps oriented footprint
    state = recordPointerStamp(state, 200 + STAMP_TRAVEL_THRESHOLD_PX + 10, 300, 'boot');
    expect(state.stamps).toHaveLength(ambientCount + 1);
    const firstStamp = state.stamps[state.stamps.length - 1];
    expect(firstStamp?.kind).toBe('boot');
    expect(firstStamp?.angleRad).toBeCloseTo(0, 4);
    expect(firstStamp?.side).toBe(1);

    // Move another >= 52px -> alternates foot side
    state = recordPointerStamp(state, 262, 365, 'alien');
    expect(state.stamps).toHaveLength(ambientCount + 2);
    const secondStamp = state.stamps[state.stamps.length - 1];
    expect(secondStamp?.kind).toBe('alien');
    expect(secondStamp?.side).toBe(-1);
    expect(secondStamp?.angleRad).toBeCloseTo(Math.PI / 2, 4);
  });

  it('stamps immediately on tap, caps user stamps, and fades user prints after 14s', () => {
    let state = createSnowCanvasState(390, 844, false);
    const ambientCount = state.stamps.length;

    for (let i = 0; i < MAX_USER_STAMPS + 15; i += 1) {
      state = recordTapStamp(state, 150 + (i % 5) * 10, 220 + i, 'board');
    }
    const userStamps = state.stamps.filter((s) => !s.ambient);
    expect(userStamps).toHaveLength(MAX_USER_STAMPS);

    // Advance beyond 14-second decay -> user stamps disappear while ambient tracks persist
    for (let i = 0; i < 310; i += 1) {
      state = stepSnowCanvasState(state, 50, 390, 844, true);
    }
    expect(state.stamps.every((s) => s.ambient || s.ageMs < STAMP_TTL_MS)).toBe(true);
    expect(state.stamps.filter((s) => !s.ambient)).toHaveLength(0);
    expect(state.stamps.filter((s) => s.ambient)).toHaveLength(ambientCount);
  });

  it('freezes snowfall particles when snowFxEnabled is false or reducedMotion is true', () => {
    const reduced = createSnowCanvasState(1280, 800, true);
    const beforeFlakes = reduced.snowflakes;
    const afterReduced = stepSnowCanvasState(reduced, 40, 1280, 800, true);
    expect(afterReduced.snowflakes).toEqual(beforeFlakes);

    const active = createSnowCanvasState(1280, 800, false);
    const afterDisabled = stepSnowCanvasState(active, 40, 1280, 800, false);
    expect(afterDisabled.snowflakes).toEqual(active.snowflakes);

    const afterEnabled = stepSnowCanvasState(active, 40, 1280, 800, true);
    expect(afterEnabled.snowflakes[0]?.y).not.toBe(active.snowflakes[0]?.y);
  });
});
