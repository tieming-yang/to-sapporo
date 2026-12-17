import {
  directionFromDelta,
  screenVectorToTileVelocity,
  tileToScreen,
} from './iso';
import {
  SKI_RUN_WAYPOINTS,
  SPAWN_TILE,
  getElevationAt,
  getLandmarkById,
  isTileWalkable,
} from './mapData';
import { findNearestWalkableTile, findPath } from './pathfinding';
import {
  FOOTPRINT_TTL_MS,
  MAX_FOOTPRINTS,
  type ActiveModal,
  type FootprintMark,
  type GameState,
  type LandmarkId,
  type MovementInput,
  type SapporoMap,
  type SnowParticle,
  type SprayParticle,
  type TileCoord,
  type TrackKind,
} from './types';

const WALK_SPEED_TILES_PER_SEC = 4.2;
const SNOWBOARD_SPEED_TILES_PER_SEC = 5.8;
const FOOTPRINT_STEP_INTERVAL = 0.44;
const LANDMARK_INTERACT_RADIUS = 2.05;

function createInitialSnowParticles(): readonly SnowParticle[] {
  const particles: SnowParticle[] = [];
  for (let i = 0; i < 48; i += 1) {
    // Deterministic Halton-like scatter across a 640x420 camera-local snow window
    const rx = ((i * 73) % 640) - 320;
    const ry = ((i * 137) % 420) - 210;
    const depth = 0.55 + ((i * 19) % 45) / 100;
    particles.push({
      x: rx,
      y: ry,
      speedY: 16 + depth * 22,
      driftX: -6 + ((i * 11) % 13),
      size: i % 5 === 0 ? 2 : 1,
      depth,
    });
  }
  return particles;
}

function createAmbientInitialFootprints(): readonly FootprintMark[] {
  const seeds: Array<{ x: number; y: number; angleRad: number; kind: TrackKind; ageMs: number }> = [
    { x: 10.4, y: 12.1, angleRad: 0.1, kind: 'boot', ageMs: 4200 },
    { x: 10.9, y: 12.2, angleRad: 0.1, kind: 'boot', ageMs: 3800 },
    { x: 11.4, y: 12.0, angleRad: 0.08, kind: 'geta', ageMs: 3400 },
    { x: 11.9, y: 12.1, angleRad: 0.08, kind: 'geta', ageMs: 3000 },
    { x: 12.8, y: 12.5, angleRad: 0, kind: 'alien', ageMs: 2400 },
    { x: 13.3, y: 12.5, angleRad: 0, kind: 'alien', ageMs: 1800 },
    { x: 13.9, y: 12.5, angleRad: 0, kind: 'alien', ageMs: 1200 },
  ];
  return seeds.map((seed, idx) => ({
    id: idx + 1,
    x: seed.x,
    y: seed.y,
    z: 0,
    angleRad: seed.angleRad,
    side: idx % 2 === 0 ? -1 : 1,
    kind: seed.kind,
    ageMs: seed.ageMs,
  }));
}

/**
 * Creates the initial immutable Sapporo game state with the alien spawned in
 * Odori Park facing the Snow Kanban and Sapporo TV Tower.
 */
export function createInitialGameState(reducedMotion: boolean): GameState {
  const startX = SPAWN_TILE.x + 0.5;
  const startY = SPAWN_TILE.y + 0.5;
  const startScreen = tileToScreen(startX, startY, 0);

  return {
    alienX: startX,
    alienY: startY,
    alienZ: 0,
    direction: 'se',
    eyeCount: 1,
    actionMode: 'idle',
    actionTimerMs: 0,
    walkCycle: 0,
    distanceSinceLastFootprint: 0,
    footprintStepSide: 1,
    nextFootprintId: 20,
    trackKind: 'alien',
    activePath: [],
    destinationMarker: null,
    pendingLandmarkId: null,
    nearbyLandmarkId: null,
    discoveredLandmarks: [],
    activeModal: { kind: 'none' },
    speechBubble: 'To Sapporo...',
    speechTimerMs: 3200,
    footprints: createAmbientInitialFootprints(),
    snowParticles: createInitialSnowParticles(),
    sprayParticles: [],
    snowFxEnabled: !reducedMotion,
    reducedMotion,
    snowboardWaypoints: [],
    snowboardWaypointIdx: 0,
    cameraX: startScreen.x + 36,
    cameraY: startScreen.y - 10,
    hasMovedOnce: false,
    lastOmikujiId: null,
  };
}

function addDiscovered(
  list: readonly LandmarkId[],
  id: LandmarkId,
): readonly LandmarkId[] {
  return list.includes(id) ? list : [...list, id];
}

function modalForLandmark(
  landmarkId: LandmarkId,
  initialClipId?: number,
): ActiveModal {
  switch (landmarkId) {
    case 'tv_tower':
      return { kind: 'tv_tower', initialClipId };
    case 'slogan_kanban':
      return { kind: 'slogan_kanban' };
    case 'odori_guestbook':
      return { kind: 'guestbook' };
    case 'production_crate':
      return { kind: 'campaign_notes' };
    case 'hokkaido_jingu':
    case 'ski_jo':
    case 'susukino':
    case 'onsen_beacon':
      return { kind: 'landmark', landmarkId };
  }
}

/**
 * Opens the diegetic modal corresponding to `landmarkId`, marks the landmark as
 * discovered, and triggers any signature in-world arrival animations (such as
 * Susukino ramen's 2-vertical-eye unlock or Jozankei onsen soak).
 */
export function openLandmarkModal(
  state: GameState,
  landmarkId: LandmarkId,
  initialClipId?: number,
): GameState {
  const discovered = addDiscovered(state.discoveredLandmarks, landmarkId);
  const modal = modalForLandmark(landmarkId, initialClipId);

  if (landmarkId === 'susukino') {
    const upgradedNow = state.eyeCount === 1;
    return {
      ...state,
      eyeCount: 2,
      actionMode: 'ramen_react',
      actionTimerMs: 1400,
      discoveredLandmarks: discovered,
      activeModal: modal,
      speechBubble: upgradedNow ? '!! SECOND EYE OPENED !!' : 'Steaming miso ramen!',
      speechTimerMs: 2800,
    };
  }

  if (landmarkId === 'onsen_beacon') {
    return {
      ...state,
      alienX: 11.5,
      alienY: 19.35,
      alienZ: 0,
      direction: 'sw',
      actionMode: 'onsen_soak',
      actionTimerMs: 0,
      activePath: [],
      destinationMarker: null,
      discoveredLandmarks: discovered,
      activeModal: modal,
      speechBubble: 'Beacon signal active...',
      speechTimerMs: 2800,
    };
  }

  return {
    ...state,
    discoveredLandmarks: discovered,
    activeModal: modal,
  };
}

/** Closes any open modal and clears transient modal action locks. */
export function closeActiveModal(state: GameState): GameState {
  return {
    ...state,
    activeModal: { kind: 'none' },
    actionMode: state.actionMode === 'onsen_soak' ? 'idle' : state.actionMode,
  };
}

/**
 * Triggers the Susukino miso ramen reaction directly (opening the alien's
 * second vertical eye permanently).
 */
export function triggerRamenSecondEye(state: GameState): GameState {
  return {
    ...state,
    eyeCount: 2,
    actionMode: 'ramen_react',
    actionTimerMs: 1600,
    discoveredLandmarks: addDiscovered(state.discoveredLandmarks, 'susukino'),
    speechBubble: '!! 2ND VERTICAL EYE !!',
    speechTimerMs: 3000,
  };
}

/**
 * Launches the animated Ski-jo snowboard descent down the stepped Hokkaido
 * powder slope, spraying pixel snow and carving board tracks.
 */
export function startSnowboardRun(state: GameState): GameState {
  const start = SKI_RUN_WAYPOINTS[0];
  return {
    ...state,
    alienX: start.x,
    alienY: start.y,
    alienZ: 3,
    direction: 'se',
    actionMode: 'snowboarding',
    actionTimerMs: 0,
    activePath: [],
    destinationMarker: null,
    pendingLandmarkId: null,
    activeModal: { kind: 'none' },
    discoveredLandmarks: addDiscovered(state.discoveredLandmarks, 'ski_jo'),
    snowboardWaypoints: SKI_RUN_WAYPOINTS,
    snowboardWaypointIdx: 1,
    speechBubble: 'Low-gravity powder!',
    speechTimerMs: 2400,
    hasMovedOnce: true,
  };
}

/**
 * Places the alien into the Jozankei snowy onsen soak pose with towel and
 * pulsing wrist-beacon waves.
 */
export function triggerOnsenSoak(state: GameState): GameState {
  return {
    ...state,
    alienX: 11.5,
    alienY: 19.35,
    alienZ: 0,
    direction: 'sw',
    actionMode: 'onsen_soak',
    activePath: [],
    destinationMarker: null,
    pendingLandmarkId: null,
    discoveredLandmarks: addDiscovered(state.discoveredLandmarks, 'onsen_beacon'),
    speechBubble: 'To Sapporo, fellow travellers!',
    speechTimerMs: 3000,
  };
}

/**
 * Stamps celebratory tracks around Odori Plaza after a user submits an entry
 * in the Odori Snow Guestbook.
 */
export function spawnGuestbookBurst(
  state: GameState,
  trackKind: TrackKind,
): GameState {
  const newMarks: FootprintMark[] = [];
  let nextId = state.nextFootprintId;
  for (let i = 0; i < 5; i += 1) {
    newMarks.push({
      id: nextId,
      x: 11.1 + i * 0.36,
      y: 12.15 + (i % 2 === 0 ? 0.08 : -0.06),
      z: 0,
      angleRad: 0.15,
      side: i % 2 === 0 ? -1 : 1,
      kind: trackKind,
      ageMs: 0,
    });
    nextId += 1;
  }

  return {
    ...state,
    trackKind,
    nextFootprintId: nextId,
    footprints: [...state.footprints, ...newMarks].slice(-MAX_FOOTPRINTS),
    speechBubble: 'Track stamped in Odori snow!',
    speechTimerMs: 2600,
  };
}

/**
 * Queues an A* walk command to `targetTile` (or nearest walkable tile around it).
 */
export function commandWalkToTile(
  state: GameState,
  map: SapporoMap,
  targetTile: TileCoord,
): GameState {
  const currentTile = { x: Math.floor(state.alienX), y: Math.floor(state.alienY) };
  const resolved = findNearestWalkableTile(map, targetTile, currentTile);
  if (!resolved) {
    return state;
  }

  const path = findPath(map, currentTile, resolved);
  if (path.length === 0 && (resolved.x !== currentTile.x || resolved.y !== currentTile.y)) {
    return state;
  }

  return {
    ...state,
    actionMode: path.length > 0 ? 'walking' : 'idle',
    activePath: path,
    destinationMarker: path.length > 0 ? resolved : null,
    pendingLandmarkId: null,
    snowboardWaypoints: [],
    hasMovedOnce: true,
  };
}

/**
 * Walks the alien to a landmark's interaction tile and opens its modal upon
 * arrival (or immediately if already adjacent).
 */
export function commandInteractWithLandmark(
  state: GameState,
  map: SapporoMap,
  landmarkId: LandmarkId,
  initialClipId?: number,
): GameState {
  const landmark = getLandmarkById(map, landmarkId);
  if (!landmark) {
    return state;
  }

  const targetX = landmark.interactTile.x + 0.5;
  const targetY = landmark.interactTile.y + 0.5;
  const dist = Math.hypot(state.alienX - targetX, state.alienY - targetY);

  if (dist <= 1.35) {
    return openLandmarkModal(
      {
        ...state,
        activePath: [],
        destinationMarker: null,
        pendingLandmarkId: null,
      },
      landmarkId,
      initialClipId,
    );
  }

  const currentTile = { x: Math.floor(state.alienX), y: Math.floor(state.alienY) };
  const path = findPath(map, currentTile, landmark.interactTile);

  if (path.length === 0) {
    return openLandmarkModal(state, landmarkId, initialClipId);
  }

  return {
    ...state,
    activeModal: { kind: 'none' },
    actionMode: 'walking',
    activePath: path,
    destinationMarker: landmark.interactTile,
    pendingLandmarkId: landmarkId,
    snowboardWaypoints: [],
    hasMovedOnce: true,
  };
}

function canStepTo(
  map: SapporoMap,
  fromX: number,
  fromY: number,
  toX: number,
  toY: number,
): boolean {
  const curTx = Math.floor(fromX);
  const curTy = Math.floor(fromY);
  const nextTx = Math.floor(toX);
  const nextTy = Math.floor(toY);

  if (!isTileWalkable(map, nextTx, nextTy)) {
    return false;
  }
  const curZ = getElevationAt(map, curTx, curTy);
  const nextZ = getElevationAt(map, nextTx, nextTy);
  return Math.abs(nextZ - curZ) <= 1;
}

function computeNearbyLandmark(
  map: SapporoMap,
  alienX: number,
  alienY: number,
): LandmarkId | null {
  let closestId: LandmarkId | null = null;
  let closestDist = LANDMARK_INTERACT_RADIUS;

  for (const lm of map.landmarks) {
    const ix = lm.interactTile.x + 0.5;
    const iy = lm.interactTile.y + 0.5;
    const d = Math.hypot(alienX - ix, alienY - iy);
    if (d < closestDist) {
      closestDist = d;
      closestId = lm.id;
    }
  }

  return closestId;
}

function updateSnowParticles(
  particles: readonly SnowParticle[],
  dtSec: number,
): readonly SnowParticle[] {
  return particles.map((p) => {
    let ny = p.y + p.speedY * dtSec;
    let nx = p.x + p.driftX * dtSec;
    if (ny > 220) {
      ny = -220;
    }
    if (nx < -330) {
      nx = 330;
    } else if (nx > 330) {
      nx = -330;
    }
    return { ...p, x: nx, y: ny };
  });
}

function emitFootprint(
  footprints: readonly FootprintMark[],
  nextId: number,
  x: number,
  y: number,
  z: number,
  angleRad: number,
  side: -1 | 1,
  kind: TrackKind,
): readonly FootprintMark[] {
  const mark: FootprintMark = {
    id: nextId,
    x,
    y,
    z,
    angleRad,
    side,
    kind,
    ageMs: 0,
  };
  return [...footprints, mark].slice(-MAX_FOOTPRINTS);
}

/**
 * Pure per-frame simulation step: updates player movement (mouse A* path,
 * hold-drag pointer steering, keyboard/mobile D-pad steering, or Ski-jo
 * snowboarding), snow footprints, snowfall, speech bubbles, and camera tracking.
 */
export function stepSimulation(
  state: GameState,
  map: SapporoMap,
  input: MovementInput,
  rawDtMs: number,
): GameState {
  const dtMs = Math.max(0, Math.min(50, rawDtMs));
  const dtSec = dtMs / 1000;

  let footprints: readonly FootprintMark[] = state.footprints
    .map((fp) => ({ ...fp, ageMs: fp.ageMs + dtMs }))
    .filter((fp) => fp.ageMs < FOOTPRINT_TTL_MS);

  const snowParticles =
    state.snowFxEnabled && !state.reducedMotion
      ? updateSnowParticles(state.snowParticles, dtSec)
      : state.snowParticles;

  let sprayParticles: readonly SprayParticle[] = state.sprayParticles
    .map((sp) => ({
      ...sp,
      x: sp.x + sp.vx * dtSec,
      y: sp.y + sp.vy * dtSec,
      ageMs: sp.ageMs + dtMs,
    }))
    .filter((sp) => sp.ageMs < sp.ttlMs);

  const speechTimerMs = Math.max(0, state.speechTimerMs - dtMs);
  const speechBubble = speechTimerMs > 0 ? state.speechBubble : null;

  let actionTimerMs = Math.max(0, state.actionTimerMs - dtMs);
  let actionMode = state.actionMode;
  if (actionMode === 'ramen_react' && actionTimerMs === 0) {
    actionMode = 'idle';
  }

  let alienX = state.alienX;
  let alienY = state.alienY;
  let alienZ = state.alienZ;
  let direction = state.direction;
  let walkCycle = state.walkCycle;
  let distanceSinceLastFootprint = state.distanceSinceLastFootprint;
  let footprintStepSide = state.footprintStepSide;
  let nextFootprintId = state.nextFootprintId;
  let activePath = state.activePath;
  let destinationMarker = state.destinationMarker;
  let pendingLandmarkId = state.pendingLandmarkId;
  let snowboardWaypoints = state.snowboardWaypoints;
  let snowboardWaypointIdx = state.snowboardWaypointIdx;
  let hasMovedOnce = state.hasMovedOnce;
  let nextSpeechBubble = speechBubble;
  let nextSpeechTimerMs = speechTimerMs;
  let nextModal = state.activeModal;
  let discoveredLandmarks = state.discoveredLandmarks;
  let eyeCount = state.eyeCount;

  const modalOpen = state.activeModal.kind !== 'none';

  // 1. Snowboarding descent sequence takes priority when active
  if (!modalOpen && actionMode === 'snowboarding' && snowboardWaypoints.length > 0) {
    const wp = snowboardWaypoints[snowboardWaypointIdx];
    if (wp) {
      const dx = wp.x - alienX;
      const dy = wp.y - alienY;
      const dist = Math.hypot(dx, dy);
      const stepDist = SNOWBOARD_SPEED_TILES_PER_SEC * dtSec;

      if (dist <= stepDist) {
        alienX = wp.x;
        alienY = wp.y;
        if (snowboardWaypointIdx + 1 < snowboardWaypoints.length) {
          snowboardWaypointIdx += 1;
        } else {
          actionMode = 'idle';
          snowboardWaypoints = [];
          snowboardWaypointIdx = 0;
          nextSpeechBubble = 'Hokkaido powder carved!';
          nextSpeechTimerMs = 2600;
        }
      } else {
        const vx = dx / dist;
        const vy = dy / dist;
        alienX += vx * stepDist;
        alienY += vy * stepDist;
        direction = directionFromDelta(vx, vy, direction);
        distanceSinceLastFootprint += stepDist;
        if (distanceSinceLastFootprint >= 0.34) {
          distanceSinceLastFootprint = 0;
          footprints = emitFootprint(
            footprints,
            nextFootprintId,
            alienX,
            alienY,
            alienZ,
            Math.atan2(vy, vx),
            footprintStepSide,
            'board',
          );
          nextFootprintId += 1;
          footprintStepSide = footprintStepSide === 1 ? -1 : 1;
          sprayParticles = [
            ...sprayParticles,
            {
              x: alienX - vx * 0.25,
              y: alienY - vy * 0.25,
              z: alienZ,
              vx: -vx * 0.8 + (footprintStepSide * 0.4),
              vy: -vy * 0.8 - 0.3,
              ageMs: 0,
              ttlMs: 360,
            },
          ].slice(-28);
        }
      }
      const targetZ = getElevationAt(map, Math.floor(alienX), Math.floor(alienY));
      alienZ += (targetZ - alienZ) * Math.min(1, dtSec * 12);
    }
  } else if (!modalOpen) {
    // 2. Direct steering via keyboard, mobile controller, or pointer hold-drag
    let moveVx = 0;
    let moveVy = 0;
    let usingDirectControl = false;

    if (input.screenDx !== 0 || input.screenDy !== 0) {
      const vel = screenVectorToTileVelocity(input.screenDx, input.screenDy);
      moveVx = vel.x;
      moveVy = vel.y;
      usingDirectControl = Math.hypot(moveVx, moveVy) > 1e-4;
    } else if (input.pointerSteerTile) {
      const dx = input.pointerSteerTile.x - alienX;
      const dy = input.pointerSteerTile.y - alienY;
      const dist = Math.hypot(dx, dy);
      if (dist > 0.22) {
        moveVx = dx / dist;
        moveVy = dy / dist;
        usingDirectControl = true;
      }
    }

    if (usingDirectControl) {
      activePath = [];
      destinationMarker = null;
      pendingLandmarkId = null;
      hasMovedOnce = true;

      const stepDist = WALK_SPEED_TILES_PER_SEC * dtSec;
      const candX = alienX + moveVx * stepDist;
      const candY = alienY + moveVy * stepDist;

      let movedDist = 0;
      if (canStepTo(map, alienX, alienY, candX, candY)) {
        movedDist = Math.hypot(candX - alienX, candY - alienY);
        alienX = candX;
        alienY = candY;
      } else {
        // Axis-sliding so walking along walls feels smooth
        if (canStepTo(map, alienX, alienY, candX, alienY)) {
          movedDist += Math.abs(candX - alienX);
          alienX = candX;
        }
        if (canStepTo(map, alienX, alienY, alienX, candY)) {
          movedDist += Math.abs(candY - alienY);
          alienY = candY;
        }
      }

      direction = directionFromDelta(moveVx, moveVy, direction);
      if (movedDist > 1e-4) {
        actionMode = 'walking';
        walkCycle += dtSec * 9;
        distanceSinceLastFootprint += movedDist;
        if (distanceSinceLastFootprint >= FOOTPRINT_STEP_INTERVAL) {
          distanceSinceLastFootprint = 0;
          footprints = emitFootprint(
            footprints,
            nextFootprintId,
            alienX,
            alienY,
            alienZ,
            Math.atan2(moveVy, moveVx),
            footprintStepSide,
            state.trackKind,
          );
          nextFootprintId += 1;
          footprintStepSide = footprintStepSide === 1 ? -1 : 1;
        }
      } else if (actionMode === 'walking') {
        actionMode = 'idle';
      }
    } else if (activePath.length > 0) {
      // 3. Follow active A* path
      const nextTile = activePath[0];
      const tx = nextTile.x + 0.5;
      const ty = nextTile.y + 0.5;
      const dx = tx - alienX;
      const dy = ty - alienY;
      const dist = Math.hypot(dx, dy);
      const stepDist = WALK_SPEED_TILES_PER_SEC * dtSec;
      hasMovedOnce = true;

      if (dist <= stepDist) {
        alienX = tx;
        alienY = ty;
        activePath = activePath.slice(1);
        distanceSinceLastFootprint += dist;
        if (activePath.length === 0) {
          destinationMarker = null;
          actionMode = 'idle';
          if (pendingLandmarkId !== null) {
            const targetLm = pendingLandmarkId;
            pendingLandmarkId = null;
            const opened = openLandmarkModal(
              {
                ...state,
                alienX,
                alienY,
                alienZ,
                direction,
                discoveredLandmarks,
                eyeCount,
                actionMode,
                actionTimerMs,
                speechBubble: nextSpeechBubble,
                speechTimerMs: nextSpeechTimerMs,
              },
              targetLm,
            );
            alienX = opened.alienX;
            alienY = opened.alienY;
            direction = opened.direction;
            discoveredLandmarks = opened.discoveredLandmarks;
            nextModal = opened.activeModal;
            eyeCount = opened.eyeCount;
            actionMode = opened.actionMode;
            actionTimerMs = opened.actionTimerMs;
            nextSpeechBubble = opened.speechBubble;
            nextSpeechTimerMs = opened.speechTimerMs;
          }
        }
      } else {
        const vx = dx / dist;
        const vy = dy / dist;
        alienX += vx * stepDist;
        alienY += vy * stepDist;
        direction = directionFromDelta(vx, vy, direction);
        actionMode = 'walking';
        walkCycle += dtSec * 9;
        distanceSinceLastFootprint += stepDist;
        if (distanceSinceLastFootprint >= FOOTPRINT_STEP_INTERVAL) {
          distanceSinceLastFootprint = 0;
          footprints = emitFootprint(
            footprints,
            nextFootprintId,
            alienX,
            alienY,
            alienZ,
            Math.atan2(vy, vx),
            footprintStepSide,
            state.trackKind,
          );
          nextFootprintId += 1;
          footprintStepSide = footprintStepSide === 1 ? -1 : 1;
        }
      }
    } else if (actionMode === 'walking') {
      actionMode = 'idle';
    }

    const groundZ = getElevationAt(map, Math.floor(alienX), Math.floor(alienY));
    alienZ += (groundZ - alienZ) * Math.min(1, dtSec * 14);
  }

  const nearbyLandmarkId = computeNearbyLandmark(map, alienX, alienY);
  const targetScreen = tileToScreen(alienX, alienY, alienZ);
  const cameraLerp = Math.min(1, dtSec * 7.5);
  const cameraX = state.cameraX + (targetScreen.x - state.cameraX) * cameraLerp;
  const cameraY = state.cameraY + (targetScreen.y - 10 - state.cameraY) * cameraLerp;

  return {
    ...state,
    alienX,
    alienY,
    alienZ,
    direction,
    eyeCount,
    actionMode,
    actionTimerMs,
    walkCycle,
    distanceSinceLastFootprint,
    footprintStepSide,
    nextFootprintId,
    activePath,
    destinationMarker,
    pendingLandmarkId,
    nearbyLandmarkId,
    discoveredLandmarks,
    activeModal: nextModal,
    speechBubble: nextSpeechBubble,
    speechTimerMs: nextSpeechTimerMs,
    footprints,
    snowParticles,
    sprayParticles,
    snowboardWaypoints,
    snowboardWaypointIdx,
    cameraX,
    cameraY,
    hasMovedOnce,
  };
}
