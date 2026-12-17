import type { TrackKind } from '../game/types';

/** Pointer travel distance in CSS pixels before stamping the next footprint. */
export const STAMP_TRAVEL_THRESHOLD_PX = 52;

/** Duration in milliseconds before user-stamped footprints are filled by snowfall. */
export const STAMP_TTL_MS = 14_000;

/** Maximum concurrent user-stamped footprints retained on the canvas. */
export const MAX_USER_STAMPS = 80;

/** Selectable track stamp styles on the powder-snow background canvas. */
export type CanvasTrackKind = TrackKind;

/** Embossed snow footprint stamp rendered onto Layer 0 canvas. */
export interface SnowFootprintStamp {
  readonly id: number;
  readonly x: number;
  readonly y: number;
  readonly angleRad: number;
  readonly side: -1 | 1;
  readonly kind: CanvasTrackKind;
  readonly ageMs: number;
  readonly ambient: boolean;
}

/** Depth-layered falling snow particle for the Layer 0 overlay. */
export interface FallingSnowflake {
  readonly x: number;
  readonly y: number;
  readonly radius: number;
  readonly speedY: number;
  readonly driftX: number;
  readonly opacity: number;
}

/** Complete immutable state for the Layer 0 interactive powder-snow canvas. */
export interface SnowCanvasState {
  readonly stamps: readonly SnowFootprintStamp[];
  readonly snowflakes: readonly FallingSnowflake[];
  readonly nextStampId: number;
  readonly stepSide: -1 | 1;
  readonly lastPointerX: number | null;
  readonly lastPointerY: number | null;
  readonly lastAngleRad: number;
  readonly reducedMotion: boolean;
}

const AMBIENT_TRACK_TYPES: readonly CanvasTrackKind[] = [
  'boot',
  'geta',
  'board',
  'alien',
];

/**
 * Generates meandering pre-stamped trails down the left and right page margins
 * converging subtly inward toward Sapporo.
 */
export function createAmbientMarginTracks(
  viewportWidth: number,
  viewportHeight: number,
): readonly SnowFootprintStamp[] {
  const width = Math.max(320, viewportWidth);
  const height = Math.max(480, viewportHeight);
  const stamps: SnowFootprintStamp[] = [];
  let id = 1;

  // Left margin inward trail (snow boots & wooden onsen geta)
  const leftMarginX = Math.max(24, Math.min(72, width * 0.05));
  for (let i = 0; i < 11; i += 1) {
    const progress = i / 10;
    const x = leftMarginX + Math.sin(progress * 2.2) * 16 + progress * 24;
    const y = 70 + progress * (height - 130);
    const kind: CanvasTrackKind = i < 6 ? 'boot' : 'geta';
    stamps.push({
      id,
      x,
      y,
      angleRad: Math.PI / 2 - 0.16,
      side: i % 2 === 0 ? -1 : 1,
      kind,
      ageMs: 0,
      ambient: true,
    });
    id += 1;
  }

  // Right margin inward trail (board carve & 3-toed alien tracks)
  const rightMarginX = width - Math.max(24, Math.min(72, width * 0.05));
  for (let i = 0; i < 11; i += 1) {
    const progress = i / 10;
    const x = rightMarginX - Math.sin(progress * 2.4) * 15 - progress * 26;
    const y = 85 + progress * (height - 165);
    const kind: CanvasTrackKind =
      i < 5 ? 'board' : AMBIENT_TRACK_TYPES[(i % 2 === 0 ? 3 : 0)];
    stamps.push({
      id,
      x,
      y,
      angleRad: Math.PI / 2 + 0.18,
      side: i % 2 === 0 ? -1 : 1,
      kind,
      ageMs: 0,
      ambient: true,
    });
    id += 1;
  }

  return stamps;
}

function createInitialSnowflakes(
  viewportWidth: number,
  viewportHeight: number,
): readonly FallingSnowflake[] {
  const w = Math.max(320, viewportWidth);
  const h = Math.max(480, viewportHeight);
  const flakes: FallingSnowflake[] = [];

  for (let i = 0; i < 56; i += 1) {
    const depth = 0.45 + ((i * 23) % 55) / 100;
    flakes.push({
      x: ((i * 97 + 19) % Math.floor(w)),
      y: ((i * 151 + 43) % Math.floor(h)),
      radius: i % 4 === 0 ? 2.2 : 1.3,
      speedY: 18 + depth * 32,
      driftX: -8 + ((i * 13) % 17),
      opacity: 0.35 + depth * 0.45,
    });
  }

  return flakes;
}

/**
 * Initializes Layer 0 powder-snow state with ambient converging margin trails
 * and depth-layered falling snow particles.
 */
export function createSnowCanvasState(
  viewportWidth: number,
  viewportHeight: number,
  reducedMotion: boolean,
): SnowCanvasState {
  const ambientStamps = createAmbientMarginTracks(viewportWidth, viewportHeight);
  return {
    stamps: ambientStamps,
    snowflakes: createInitialSnowflakes(viewportWidth, viewportHeight),
    nextStampId: ambientStamps.length + 1,
    stepSide: 1,
    lastPointerX: null,
    lastPointerY: null,
    lastAngleRad: Math.PI * 0.35,
    reducedMotion,
  };
}

function appendUserStamp(
  stamps: readonly SnowFootprintStamp[],
  newStamp: SnowFootprintStamp,
): readonly SnowFootprintStamp[] {
  const ambientOnly = stamps.filter((s) => s.ambient);
  const userOnly = stamps.filter((s) => !s.ambient);
  const nextUser = [...userOnly, newStamp].slice(-MAX_USER_STAMPS);
  return [...ambientOnly, ...nextUser];
}

/**
 * Tracks pointer movement distance and stamps an alternating embossed footprint
 * every ~52px of travel oriented along the movement vector.
 */
export function recordPointerStamp(
  state: SnowCanvasState,
  x: number,
  y: number,
  kind: CanvasTrackKind,
): SnowCanvasState {
  if (state.lastPointerX === null || state.lastPointerY === null) {
    return {
      ...state,
      lastPointerX: x,
      lastPointerY: y,
    };
  }

  const dx = x - state.lastPointerX;
  const dy = y - state.lastPointerY;
  const dist = Math.hypot(dx, dy);
  if (dist < STAMP_TRAVEL_THRESHOLD_PX) {
    return state;
  }

  const angleRad = Math.atan2(dy, dx);
  const nextStamp: SnowFootprintStamp = {
    id: state.nextStampId,
    x,
    y,
    angleRad,
    side: state.stepSide,
    kind,
    ageMs: 0,
    ambient: false,
  };

  return {
    ...state,
    stamps: appendUserStamp(state.stamps, nextStamp),
    nextStampId: state.nextStampId + 1,
    stepSide: state.stepSide === 1 ? -1 : 1,
    lastPointerX: x,
    lastPointerY: y,
    lastAngleRad: angleRad,
  };
}

/**
 * Stamps an embossed footprint immediately upon mobile/desktop empty-snow tap.
 */
export function recordTapStamp(
  state: SnowCanvasState,
  x: number,
  y: number,
  kind: CanvasTrackKind,
): SnowCanvasState {
  const angleRad =
    state.lastPointerX !== null && state.lastPointerY !== null
      ? Math.atan2(y - state.lastPointerY, x - state.lastPointerX)
      : state.lastAngleRad;

  const resolvedAngle = Number.isFinite(angleRad) ? angleRad : state.lastAngleRad;
  const nextStamp: SnowFootprintStamp = {
    id: state.nextStampId,
    x,
    y,
    angleRad: resolvedAngle,
    side: state.stepSide,
    kind,
    ageMs: 0,
    ambient: false,
  };

  return {
    ...state,
    stamps: appendUserStamp(state.stamps, nextStamp),
    nextStampId: state.nextStampId + 1,
    stepSide: state.stepSide === 1 ? -1 : 1,
    lastPointerX: x,
    lastPointerY: y,
    lastAngleRad: resolvedAngle,
  };
}

/**
 * Advances user-footprint 14-second decay and updates falling snow particles
 * when Snow FX is active and reduced motion is not requested.
 */
export function stepSnowCanvasState(
  state: SnowCanvasState,
  rawDtMs: number,
  viewportWidth: number,
  viewportHeight: number,
  snowFxEnabled: boolean,
): SnowCanvasState {
  const dtMs = Math.max(0, Math.min(50, rawDtMs));
  const dtSec = dtMs / 1000;
  const width = Math.max(320, viewportWidth);
  const height = Math.max(480, viewportHeight);

  const stamps = state.stamps
    .map((stamp) => (stamp.ambient ? stamp : { ...stamp, ageMs: stamp.ageMs + dtMs }))
    .filter((stamp) => stamp.ambient || stamp.ageMs < STAMP_TTL_MS);

  const snowflakes =
    snowFxEnabled && !state.reducedMotion
      ? state.snowflakes.map((flake) => {
          let ny = flake.y + flake.speedY * dtSec;
          let nx = flake.x + flake.driftX * dtSec;
          if (ny > height + 8) {
            ny = -8;
          }
          if (nx < -8) {
            nx = width + 8;
          } else if (nx > width + 8) {
            nx = -8;
          }
          return { ...flake, x: nx, y: ny };
        })
      : state.snowflakes;

  return {
    ...state,
    stamps,
    snowflakes,
  };
}

function drawTrackShape(
  ctx: CanvasRenderingContext2D,
  kind: CanvasTrackKind,
  fill: string,
): void {
  ctx.fillStyle = fill;

  switch (kind) {
    case 'boot': {
      ctx.beginPath();
      ctx.roundRect(-6, -3.5, 8.5, 7, 3);
      ctx.roundRect(4, -3, 5, 6, 2);
      ctx.fill();
      return;
    }
    case 'board': {
      ctx.beginPath();
      ctx.roundRect(-14, -2.2, 28, 4.4, 2.2);
      ctx.fill();
      return;
    }
    case 'geta': {
      ctx.beginPath();
      ctx.roundRect(-5, -4, 3, 8, 1);
      ctx.roundRect(2, -4, 3, 8, 1);
      ctx.fill();
      return;
    }
    case 'alien': {
      ctx.beginPath();
      ctx.ellipse(-2.5, 0, 4.5, 3.3, 0, 0, Math.PI * 2);
      ctx.fill();
      // Three distinct toes oriented forward (+x)
      for (const [tx, ty] of [
        [4.5, -3.2],
        [6, 0],
        [4.5, 3.2],
      ] as const) {
        ctx.beginPath();
        ctx.arc(tx, ty, 1.85, 0, Math.PI * 2);
        ctx.fill();
      }
      return;
    }
  }
}

/**
 * Draws a single snow-pressed footprint stamp with cool top-left inner shadow
 * and crisp bottom-right white powder rim highlight.
 */
export function drawEmbossedStamp(
  ctx: CanvasRenderingContext2D,
  stamp: SnowFootprintStamp,
): void {
  const baseLife = stamp.ambient ? 0.58 : Math.max(0, 1 - stamp.ageMs / STAMP_TTL_MS);
  if (baseLife <= 0.02) {
    return;
  }

  const perpOffset = stamp.kind === 'board' ? 0 : stamp.side * 6.5;
  const ox = -Math.sin(stamp.angleRad) * perpOffset;
  const oy = Math.cos(stamp.angleRad) * perpOffset;

  ctx.save();
  ctx.translate(stamp.x + ox, stamp.y + oy);
  ctx.rotate(stamp.angleRad);

  // Bottom-right crisp white snow rim highlight
  ctx.save();
  ctx.translate(1.4, 1.4);
  drawTrackShape(
    ctx,
    stamp.kind,
    `rgba(255, 255, 255, ${(0.85 * baseLife).toFixed(3)})`,
  );
  ctx.restore();

  // Top-left cool pressed-powder inner shadow
  ctx.save();
  ctx.translate(-1.2, -1.2);
  drawTrackShape(
    ctx,
    stamp.kind,
    `rgba(100, 125, 155, ${(0.28 * baseLife).toFixed(3)})`,
  );
  ctx.restore();

  // Subtle cyan beacon rim glint for 3-toed alien footprints
  if (stamp.kind === 'alien') {
    ctx.strokeStyle = `rgba(56, 189, 248, ${(0.45 * baseLife).toFixed(3)})`;
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.ellipse(-2.5, 0, 5.2, 4.0, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * Renders the full Layer 0 powder-snow canvas frame (embossed stamps + snowfall).
 */
export function renderSnowCanvasFrame(
  ctx: CanvasRenderingContext2D,
  state: SnowCanvasState,
  viewportWidth: number,
  viewportHeight: number,
  dpr: number,
  snowFxEnabled: boolean,
): void {
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, viewportWidth, viewportHeight);

  for (const stamp of state.stamps) {
    drawEmbossedStamp(ctx, stamp);
  }

  if (snowFxEnabled) {
    for (const flake of state.snowflakes) {
      ctx.fillStyle = `rgba(255, 255, 255, ${flake.opacity.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}
