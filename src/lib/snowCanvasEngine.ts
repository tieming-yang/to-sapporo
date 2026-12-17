/** Duration in milliseconds before non-permanent autonomous prints fade out. */
export const STAMP_TTL_MS = 18_000;

/** Maximum concurrent non-permanent footprints retained on canvas. */
export const MAX_USER_STAMPS = 72;

/** Target number of active autonomous footprint walkers traversing open snow. */
export const TARGET_ACTIVE_WALKERS = 3;

/** Six distinct winter footprint shapes appearing autonomously across open snow. */
export type AutoFootprintShape =
  | 'boot'
  | 'geta'
  | 'fox'
  | 'alien'
  | 'bird'
  | 'ski';

/** Exhaustive ordered list of autonomous snow footprint shapes. */
export const ALL_FOOTPRINT_SHAPES: readonly AutoFootprintShape[] = [
  'boot',
  'geta',
  'fox',
  'alien',
  'bird',
  'ski',
];

/** Stamped risograph footprint impression on the Layer 0 snow-paper canvas. */
export interface SnowFootprintStamp {
  readonly id: number;
  readonly x: number;
  readonly y: number;
  readonly angleRad: number;
  readonly side: -1 | 1;
  readonly shape: AutoFootprintShape;
  readonly ageMs: number;
  readonly permanent: boolean;
}

/** Unseen winter traveller or creature walking autonomously across the snowfield. */
export interface AutonomousWalker {
  readonly id: number;
  readonly x: number;
  readonly y: number;
  readonly headingRad: number;
  readonly turnRateRad: number;
  readonly shape: AutoFootprintShape;
  readonly stepTimerMs: number;
  readonly stepIntervalMs: number;
  readonly stridePx: number;
  readonly stepsRemaining: number;
  readonly side: -1 | 1;
}

/** Subtle risograph snow speck drifting lazily across the paper ground. */
export interface FallingSnowflake {
  readonly x: number;
  readonly y: number;
  readonly radius: number;
  readonly speedY: number;
  readonly driftX: number;
  readonly opacity: number;
}

/** Complete immutable state for the Layer 0 autonomous risograph snow canvas. */
export interface SnowCanvasState {
  readonly stamps: readonly SnowFootprintStamp[];
  readonly walkers: readonly AutonomousWalker[];
  readonly snowflakes: readonly FallingSnowflake[];
  readonly nextStampId: number;
  readonly nextWalkerId: number;
  readonly spawnCooldownMs: number;
  readonly rngSeed: number;
  readonly reducedMotion: boolean;
}

function nextRandom(seed: number): { readonly value: number; readonly nextSeed: number } {
  const nextSeed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return {
    value: nextSeed / 4294967296,
    nextSeed,
  };
}

function pickFrom<T>(items: readonly T[], seed: number): { readonly item: T; readonly nextSeed: number } {
  const { value, nextSeed } = nextRandom(seed);
  const idx = Math.min(items.length - 1, Math.floor(value * items.length));
  return { item: items[idx], nextSeed };
}

function randomInRange(
  min: number,
  max: number,
  seed: number,
): { readonly value: number; readonly nextSeed: number } {
  const { value, nextSeed } = nextRandom(seed);
  return { value: min + (max - min) * value, nextSeed };
}

/**
 * Generates subtle pre-stamped left and right margin trails mixing winter
 * boots, wooden geta, Hokkaido fox paws, and 3-toed alien prints.
 */
export function createAmbientMarginTracks(
  viewportWidth: number,
  viewportHeight: number,
): readonly SnowFootprintStamp[] {
  const width = Math.max(320, viewportWidth);
  const height = Math.max(480, viewportHeight);
  const stamps: SnowFootprintStamp[] = [];
  let id = 1;

  // Outer left margin curving gently downward (lugged boots & wooden geta)
  const leftBaseX = Math.max(18, Math.min(82, width * 0.042));
  for (let i = 0; i < 8; i += 1) {
    const t = i / 7;
    const rawX = leftBaseX + Math.sin(t * 2.1) * 14 + t * 18;
    stamps.push({
      id,
      x: Math.min(width * 0.11, rawX),
      y: 64 + t * Math.min(540, height - 120),
      angleRad: Math.PI / 2 - 0.16,
      side: i % 2 === 0 ? -1 : 1,
      shape: i < 4 ? 'boot' : 'geta',
      ageMs: 0,
      permanent: true,
    });
    id += 1;
  }

  // Outer right margin curving gently downward (Hokkaido fox paws & 3-toed alien tracks)
  const rightBaseX = width - Math.max(18, Math.min(82, width * 0.042));
  for (let i = 0; i < 8; i += 1) {
    const t = i / 7;
    const rawX = rightBaseX - Math.sin(t * 2.3) * 14 - t * 18;
    stamps.push({
      id,
      x: Math.max(width * 0.89, rawX),
      y: 78 + t * Math.min(540, height - 130),
      angleRad: Math.PI / 2 + 0.14,
      side: i % 2 === 0 ? -1 : 1,
      shape: i < 4 ? 'fox' : 'alien',
      ageMs: 0,
      permanent: true,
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

  for (let i = 0; i < 44; i += 1) {
    const depth = 0.45 + ((i * 23) % 55) / 100;
    flakes.push({
      x: (i * 97 + 19) % Math.floor(w),
      y: (i * 151 + 43) % Math.floor(h),
      radius: i % 5 === 0 ? 1.8 : 1.1,
      speedY: 16 + depth * 26,
      driftX: -7 + ((i * 13) % 15),
      opacity: 0.2 + depth * 0.28,
    });
  }

  return flakes;
}

function spawnWalker(
  walkerId: number,
  viewportWidth: number,
  viewportHeight: number,
  initialSeed: number,
): { readonly walker: AutonomousWalker; readonly nextSeed: number } {
  const width = Math.max(320, viewportWidth);
  const height = Math.max(480, viewportHeight);
  let seed = initialSeed;

  const shapePick = pickFrom(ALL_FOOTPRINT_SHAPES, seed);
  seed = shapePick.nextSeed;

  const laneRoll = nextRandom(seed);
  seed = laneRoll.nextSeed;

  // Choose strictly far-left (1.5%..11%) or far-right (89%..98.5%) outer margin lanes
  let startX: number;
  let startY: number;
  let baseHeading: number;

  if (laneRoll.value < 0.5) {
    const xR = randomInRange(width * 0.015, width * 0.105, seed);
    seed = xR.nextSeed;
    const yR = randomInRange(height * 0.05, height * 0.72, seed);
    seed = yR.nextSeed;
    startX = xR.value;
    startY = yR.value;
    baseHeading = laneRoll.value < 0.25 ? Math.PI * 0.48 : -Math.PI * 0.48;
  } else {
    const xR = randomInRange(width * 0.895, width * 0.985, seed);
    seed = xR.nextSeed;
    const yR = randomInRange(height * 0.05, height * 0.72, seed);
    seed = yR.nextSeed;
    startX = xR.value;
    startY = yR.value;
    baseHeading = laneRoll.value < 0.75 ? Math.PI * 0.52 : -Math.PI * 0.52;
  }

  const headingJitter = randomInRange(-0.14, 0.14, seed);
  seed = headingJitter.nextSeed;
  const turnR = randomInRange(-0.045, 0.045, seed);
  seed = turnR.nextSeed;
  const intervalR = randomInRange(550, 820, seed);
  seed = intervalR.nextSeed;
  const strideR = randomInRange(28, 38, seed);
  seed = strideR.nextSeed;
  const stepsR = randomInRange(10, 20, seed);
  seed = stepsR.nextSeed;

  return {
    walker: {
      id: walkerId,
      x: startX,
      y: startY,
      headingRad: baseHeading + headingJitter.value,
      turnRateRad: turnR.value,
      shape: shapePick.item,
      stepTimerMs: 360,
      stepIntervalMs: Math.round(intervalR.value),
      stridePx: Math.round(strideR.value),
      stepsRemaining: Math.round(stepsR.value),
      side: walkerId % 2 === 0 ? -1 : 1,
    },
    nextSeed: seed,
  };
}

/**
 * Creates the initial Layer 0 snow-paper state with pre-stamped margin tracks
 * and autonomous multi-shape winter walkers.
 */
export function createSnowCanvasState(
  viewportWidth: number,
  viewportHeight: number,
  reducedMotion: boolean,
  initialSeed = 19720203,
): SnowCanvasState {
  const permanentTracks = createAmbientMarginTracks(viewportWidth, viewportHeight);
  let seed = initialSeed;
  const walkers: AutonomousWalker[] = [];
  let nextWalkerId = 1;

  for (let i = 0; i < TARGET_ACTIVE_WALKERS; i += 1) {
    const spawned = spawnWalker(nextWalkerId, viewportWidth, viewportHeight, seed);
    walkers.push(spawned.walker);
    seed = spawned.nextSeed;
    nextWalkerId += 1;
  }

  return {
    stamps: permanentTracks,
    walkers,
    snowflakes: createInitialSnowflakes(viewportWidth, viewportHeight),
    nextStampId: permanentTracks.length + 1,
    nextWalkerId,
    spawnCooldownMs: 1400,
    rngSeed: seed,
    reducedMotion,
  };
}

function appendTransientStamp(
  stamps: readonly SnowFootprintStamp[],
  newStamp: SnowFootprintStamp,
): readonly SnowFootprintStamp[] {
  const permanentOnly = stamps.filter((s) => s.permanent);
  const transientOnly = stamps.filter((s) => !s.permanent);
  const nextTransient = [...transientOnly, newStamp].slice(-MAX_USER_STAMPS);
  return [...permanentOnly, ...nextTransient];
}

/**
 * Advances autonomous multi-shape footprint walkers, ages transient prints over
 * 18 seconds, and updates falling snow specks when motion is permitted.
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

  let stamps: readonly SnowFootprintStamp[] = state.stamps
    .map((stamp) => (stamp.permanent ? stamp : { ...stamp, ageMs: stamp.ageMs + dtMs }))
    .filter((stamp) => stamp.permanent || stamp.ageMs < STAMP_TTL_MS);

  if (state.reducedMotion) {
    return {
      ...state,
      stamps,
    };
  }

  let nextStampId = state.nextStampId;
  let nextWalkerId = state.nextWalkerId;
  let seed = state.rngSeed;
  const updatedWalkers: AutonomousWalker[] = [];

  for (const walker of state.walkers) {
    const accumMs = walker.stepTimerMs + dtMs;
    if (accumMs < walker.stepIntervalMs) {
      updatedWalkers.push({ ...walker, stepTimerMs: accumMs });
      continue;
    }

    const nextHeading = walker.headingRad + walker.turnRateRad;
    const nx = walker.x + Math.cos(nextHeading) * walker.stridePx;
    const ny = walker.y + Math.sin(nextHeading) * walker.stridePx;
    const nextStepsRemaining = walker.stepsRemaining - 1;

    const inVerticalBounds = ny >= -20 && ny <= height + 20;
    const inMarginLane =
      (nx >= width * 0.01 && nx <= width * 0.13) ||
      (nx >= width * 0.87 && nx <= width * 0.99);
    if (!inVerticalBounds || !inMarginLane) {
      continue;
    }

    stamps = appendTransientStamp(stamps, {
      id: nextStampId,
      x: nx,
      y: ny,
      angleRad: nextHeading,
      side: walker.side,
      shape: walker.shape,
      ageMs: 0,
      permanent: false,
    });
    nextStampId += 1;

    if (nextStepsRemaining > 0) {
      updatedWalkers.push({
        ...walker,
        x: nx,
        y: ny,
        headingRad: nextHeading,
        stepTimerMs: accumMs - walker.stepIntervalMs,
        stepsRemaining: nextStepsRemaining,
        side: walker.side === 1 ? -1 : 1,
      });
    }
  }

  let spawnCooldownMs = Math.max(0, state.spawnCooldownMs - dtMs);
  if (updatedWalkers.length < TARGET_ACTIVE_WALKERS && spawnCooldownMs === 0) {
    const spawned = spawnWalker(nextWalkerId, width, height, seed);
    updatedWalkers.push(spawned.walker);
    seed = spawned.nextSeed;
    nextWalkerId += 1;
    const cd = randomInRange(1200, 2200, seed);
    seed = cd.nextSeed;
    spawnCooldownMs = Math.round(cd.value);
  }

  const snowflakes = snowFxEnabled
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
    walkers: updatedWalkers,
    snowflakes,
    nextStampId,
    nextWalkerId,
    spawnCooldownMs,
    rngSeed: seed,
  };
}

function drawShapePath(
  ctx: CanvasRenderingContext2D,
  shape: AutoFootprintShape,
  fill: string,
  stroke: string,
): void {
  ctx.fillStyle = fill;
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 0.85;

  switch (shape) {
    case 'boot': {
      // Lugged winter boot: distinct heel block + ribbed forefoot sole
      ctx.beginPath();
      ctx.roundRect(-8, -3.5, 4.5, 7, 1.5);
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.roundRect(-1.5, -4.2, 9.5, 8.4, 3.2);
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = fill;
      ctx.lineWidth = 1.1;
      for (const tx of [1, 3.5, 6]) {
        ctx.beginPath();
        ctx.moveTo(tx, -3);
        ctx.lineTo(tx, 3);
        ctx.stroke();
      }
      return;
    }
    case 'geta': {
      // Japanese wooden geta sandal with V-shaped hanao strap gap
      ctx.beginPath();
      ctx.roundRect(-7.5, -4.5, 15, 9, 2.2);
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = stroke;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(-4.5, -2.8);
      ctx.lineTo(4.2, 0);
      ctx.lineTo(-4.5, 2.8);
      ctx.stroke();
      return;
    }
    case 'fox': {
      // Hokkaido Kitakitsune paw: central pad + 4 oval toe beans
      ctx.beginPath();
      ctx.ellipse(-2.2, 0, 3.4, 2.9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      for (const [tx, ty] of [
        [2.6, -4.1],
        [4.8, -1.5],
        [4.8, 1.5],
        [2.6, 4.1],
      ] as const) {
        ctx.beginPath();
        ctx.ellipse(tx, ty, 1.7, 1.25, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      return;
    }
    case 'alien': {
      // Quirky 3-toed splayed cosmic track
      ctx.beginPath();
      ctx.ellipse(-4.5, 0, 3.2, 2.4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.lineWidth = 1.5;
      for (const [tx, ty] of [
        [5.5, -4.5],
        [7.2, 0],
        [5.5, 4.5],
      ] as const) {
        ctx.beginPath();
        ctx.moveTo(-2, 0);
        ctx.lineTo(tx, ty);
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(tx, ty, 1.7, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      return;
    }
    case 'bird': {
      // Three-talon snow crane / crow print
      ctx.lineWidth = 1.25;
      for (const angle of [-0.52, 0, 0.52]) {
        ctx.beginPath();
        ctx.moveTo(-2, 0);
        ctx.lineTo(-2 + Math.cos(angle) * 9, Math.sin(angle) * 9);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(-2, 0);
      ctx.lineTo(-6, 0);
      ctx.stroke();
      return;
    }
    case 'ski': {
      // Parallel Hokkaido powder ski-edge track marks
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-12, -2.5);
      ctx.lineTo(12, -2.5);
      ctx.moveTo(-12, 2.5);
      ctx.lineTo(12, 2.5);
      ctx.stroke();
      return;
    }
  }
}

/**
 * Draws a single 1970s risograph Prussian-cobalt footprint impression with
 * subtle misregistration ghost ink on cream snow paper.
 */
export function drawRisographFootprint(
  ctx: CanvasRenderingContext2D,
  stamp: SnowFootprintStamp,
  opacityScale = 1,
): void {
  const rawLife = stamp.permanent
    ? 0.62
    : Math.max(0, 1 - stamp.ageMs / STAMP_TTL_MS);
  const baseLife = rawLife * opacityScale;
  if (baseLife <= 0.02) {
    return;
  }

  const lateral = stamp.shape === 'ski' ? 0 : stamp.side * 6.5;
  const ox = -Math.sin(stamp.angleRad) * lateral;
  const oy = Math.cos(stamp.angleRad) * lateral;

  ctx.save();
  ctx.translate(stamp.x + ox, stamp.y + oy);
  ctx.rotate(stamp.angleRad);

  // Subtle vermilion / teal misregistration shadow pass
  ctx.save();
  ctx.translate(1.1, 0.9);
  const ghostColor =
    stamp.shape === 'alien'
      ? `rgba(36, 106, 135, ${(0.22 * baseLife).toFixed(3)})`
      : `rgba(216, 67, 46, ${(0.14 * baseLife).toFixed(3)})`;
  drawShapePath(ctx, stamp.shape, ghostColor, ghostColor);
  ctx.restore();

  // Primary Prussian cobalt risograph ink impression
  drawShapePath(
    ctx,
    stamp.shape,
    `rgba(22, 50, 92, ${(0.28 * baseLife).toFixed(3)})`,
    `rgba(22, 50, 92, ${(0.48 * baseLife).toFixed(3)})`,
  );

  ctx.restore();
}

/**
 * Renders the full Layer 0 risograph snow-paper canvas (autonomous multi-shape
 * footprints and soft ink-speck snowfall).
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

  const opacityScale = viewportWidth < 760 ? 0.22 : 1;
  for (const stamp of state.stamps) {
    drawRisographFootprint(ctx, stamp, opacityScale);
  }

  if (snowFxEnabled) {
    for (const flake of state.snowflakes) {
      ctx.fillStyle = `rgba(22, 50, 92, ${(flake.opacity * 0.45).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}
