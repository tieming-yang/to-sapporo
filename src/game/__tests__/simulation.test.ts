import { describe, expect, it } from 'vitest';
import { LANDMARKS, SAPPORO_MAP } from '../mapData';
import {
  closeActiveModal,
  commandInteractWithLandmark,
  commandWalkToTile,
  createInitialGameState,
  openLandmarkModal,
  spawnGuestbookBurst,
  startSnowboardRun,
  stepSimulation,
} from '../simulation';
import { FOOTPRINT_TTL_MS } from '../types';

const NO_INPUT = {
  screenDx: 0,
  screenDy: 0,
  pointerSteerTile: null,
} as const;

describe('Sapporo game simulation', () => {
  it('emits embossed footprints on movement and fades them over 14 seconds', () => {
    let state = createInitialGameState(false);
    const initialCount = state.footprints.length;

    state = commandWalkToTile(state, SAPPORO_MAP, { x: 16, y: 12 });
    for (let i = 0; i < 40; i += 1) {
      state = stepSimulation(state, SAPPORO_MAP, NO_INPUT, 33);
    }

    expect(state.footprints.length).toBeGreaterThan(initialCount);
    expect(state.hasMovedOnce).toBe(true);

    // Advance beyond 14-second decay window without further movement
    for (let i = 0; i < 310; i += 1) {
      state = stepSimulation(state, SAPPORO_MAP, NO_INPUT, 50);
    }
    expect(state.footprints.every((fp) => fp.ageMs < FOOTPRINT_TTL_MS)).toBe(true);
    expect(state.footprints.length).toBe(0);
  });

  it('triggers permanent 2nd vertical eye unlock upon visiting Susukino Ramen', () => {
    let state = createInitialGameState(false);
    expect(state.eyeCount).toBe(1);

    const susukino = LANDMARKS.find((l) => l.id === 'susukino');
    expect(susukino).toBeDefined();
    if (!susukino) {
      return;
    }

    state = commandInteractWithLandmark(state, SAPPORO_MAP, 'susukino');
    expect(state.pendingLandmarkId).toBe('susukino');

    for (let i = 0; i < 200 && state.activeModal.kind === 'none'; i += 1) {
      state = stepSimulation(state, SAPPORO_MAP, NO_INPUT, 40);
    }

    expect(state.activeModal).toEqual({ kind: 'landmark', landmarkId: 'susukino' });
    expect(state.eyeCount).toBe(2);
    expect(state.discoveredLandmarks).toContain('susukino');

    state = closeActiveModal(state);
    expect(state.activeModal).toEqual({ kind: 'none' });
    expect(state.eyeCount).toBe(2);
  });

  it('completes the Ski-jo snowboard descent and stamps board edge tracks', () => {
    let state = createInitialGameState(false);
    state = startSnowboardRun(state);
    expect(state.actionMode).toBe('snowboarding');

    for (let i = 0; i < 120 && state.actionMode === 'snowboarding'; i += 1) {
      state = stepSimulation(state, SAPPORO_MAP, NO_INPUT, 33);
    }

    expect(state.actionMode).toBe('idle');
    expect(state.alienX).toBeCloseTo(7.4, 1);
    expect(state.footprints.some((fp) => fp.kind === 'board')).toBe(true);
  });

  it('opens Jozankei Onsen soak state and TV Tower modal cleanly', () => {
    let state = createInitialGameState(false);
    state = openLandmarkModal(state, 'onsen_beacon');
    expect(state.actionMode).toBe('onsen_soak');
    expect(state.activeModal).toEqual({ kind: 'landmark', landmarkId: 'onsen_beacon' });

    state = closeActiveModal(state);
    expect(state.actionMode).toBe('idle');

    state = openLandmarkModal(state, 'tv_tower', 3);
    expect(state.activeModal).toEqual({ kind: 'tv_tower', initialClipId: 3 });
  });

  it('respects prefers-reduced-motion for snowfall and stamps guestbook bursts', () => {
    let reducedState = createInitialGameState(true);
    expect(reducedState.snowFxEnabled).toBe(false);
    const beforeSnow = reducedState.snowParticles;

    reducedState = stepSimulation(reducedState, SAPPORO_MAP, NO_INPUT, 40);
    expect(reducedState.snowParticles).toEqual(beforeSnow);

    const bursted = spawnGuestbookBurst(reducedState, 'geta');
    expect(bursted.trackKind).toBe('geta');
    expect(bursted.footprints.length).toBeGreaterThan(reducedState.footprints.length);
  });
});
