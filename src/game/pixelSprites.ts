import type { Direction, NpcKind, SceneryKind } from './types';

/** Sprite bitmap paired with ground anchor pixel offsets. */
export interface PixelSprite {
  readonly canvas: HTMLCanvasElement;
  readonly width: number;
  readonly height: number;
  readonly anchorX: number;
  readonly anchorY: number;
}

/** Complete sprite atlas generated once per client session. */
export interface SpriteAtlas {
  readonly alienWalk: Readonly<Record<string, PixelSprite>>;
  readonly alienSnowboard: PixelSprite;
  readonly alienOnsen: PixelSprite;
  readonly scenery: Readonly<Record<SceneryKind, PixelSprite>>;
  readonly npcs: Readonly<Record<NpcKind, PixelSprite>>;
}

type PixelCtx = CanvasRenderingContext2D;

function createOffscreen(
  width: number,
  height: number,
  anchorX: number,
  anchorY: number,
  draw: (ctx: PixelCtx) => void,
): PixelSprite {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.imageSmoothingEnabled = false;
    draw(ctx);
  }
  return { canvas, width, height, anchorX, anchorY };
}

function px(ctx: PixelCtx, x: number, y: number, w: number, h: number, color: string): void {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

function createAlienSprite(
  direction: Direction,
  frame: 0 | 1 | 2,
  eyeCount: 1 | 2,
): PixelSprite {
  return createOffscreen(22, 28, 11, 25, (ctx) => {
    const bobY = frame === 0 ? 0 : -1;
    const facingAway = direction === 'ne' || direction === 'nw';
    const flipX = direction === 'sw' || direction === 'nw';

    const sx = (x: number, w = 1): number => (flipX ? 22 - x - w : x);

    // Boots with walk stride
    const leftBootY = frame === 1 ? 22 : 23;
    const rightBootY = frame === 2 ? 22 : 23;
    px(ctx, sx(7, 3), leftBootY, 3, 3, '#0F172A');
    px(ctx, sx(7, 2), leftBootY, 2, 1, '#475569');
    px(ctx, sx(12, 3), rightBootY, 3, 3, '#0F172A');
    px(ctx, sx(13, 2), rightBootY, 2, 1, '#475569');

    // Winter parka torso
    px(ctx, 6, 14 + bobY, 10, 9, '#0F172A');
    px(ctx, 7, 15 + bobY, 8, 7, '#1E293B');
    px(ctx, sx(9, 4), 15 + bobY, 4, 6, '#334155');

    // Wrist beacon glow on forward hand
    px(ctx, sx(15, 2), 18 + bobY, 2, 3, '#0F172A');
    px(ctx, sx(16, 1), 19 + bobY, 1, 1, '#38BDF8');

    // Cozy red & amber scarf
    px(ctx, 6, 12 + bobY, 10, 3, '#0F172A');
    px(ctx, 7, 13 + bobY, 8, 2, '#DF4B38');
    px(ctx, sx(11, 2), 13 + bobY, 2, 2, '#F59E0B');
    // Scarf tail
    px(ctx, sx(5, 2), 14 + bobY, 2, 4, '#DF4B38');

    // Alien head & antenna
    px(ctx, 10, 1 + bobY, 2, 3, '#0F172A');
    px(ctx, 10, 1 + bobY, 2, 1, '#38BDF8'); // Cyan antenna tip
    px(ctx, 6, 4 + bobY, 10, 9, '#0F172A');
    px(ctx, 7, 5 + bobY, 8, 7, '#A7F3D0');
    px(ctx, 8, 5 + bobY, 6, 2, '#ECFDF5'); // Highlight
    px(ctx, 7, 10 + bobY, 8, 2, '#6EE7B7'); // Chin shade

    if (!facingAway) {
      if (eyeCount === 1) {
        // One calm central deadpan eye
        px(ctx, sx(8, 6), 7 + bobY, 6, 3, '#0F172A');
        px(ctx, sx(9, 4), 7 + bobY, 4, 2, '#FFFFFF');
        px(ctx, sx(10, 2), 8 + bobY, 2, 1, '#0F172A');
      } else {
        // Two stacked vertical wide-open eyes!
        px(ctx, sx(8, 6), 6 + bobY, 6, 6, '#0F172A');
        px(ctx, sx(9, 4), 6 + bobY, 4, 2, '#FFFFFF');
        px(ctx, sx(10, 2), 6 + bobY, 2, 1, '#0F172A');
        px(ctx, sx(9, 4), 9 + bobY, 4, 2, '#FFFFFF');
        px(ctx, sx(10, 2), 9 + bobY, 2, 1, '#0F172A');
      }
    } else {
      // Subtle side-ear/head ridge from behind
      px(ctx, 8, 7 + bobY, 6, 3, '#6EE7B7');
      px(ctx, sx(14, 1), 8 + bobY, 1, 2, '#38BDF8');
    }
  });
}

function createAlienSnowboardSprite(): PixelSprite {
  return createOffscreen(26, 30, 13, 27, (ctx) => {
    // Diagonal 2:1 carved snowboard
    px(ctx, 3, 22, 20, 4, '#0F172A');
    px(ctx, 4, 23, 18, 2, '#38BDF8');
    px(ctx, 7, 23, 5, 2, '#DF4B38');
    px(ctx, 15, 23, 4, 2, '#F59E0B');

    // Boots & crouched jacket
    px(ctx, 8, 20, 3, 3, '#0F172A');
    px(ctx, 15, 20, 3, 3, '#0F172A');
    px(ctx, 8, 13, 9, 8, '#0F172A');
    px(ctx, 9, 14, 7, 6, '#1E293B');

    // Streaming red/amber scarf
    px(ctx, 4, 12, 11, 3, '#DF4B38');
    px(ctx, 5, 13, 3, 1, '#F59E0B');

    // Head + goggles/eyes
    px(ctx, 12, 2, 2, 2, '#38BDF8');
    px(ctx, 8, 4, 10, 9, '#0F172A');
    px(ctx, 9, 5, 8, 7, '#A7F3D0');
    px(ctx, 11, 7, 6, 3, '#0F172A');
    px(ctx, 12, 7, 4, 2, '#38BDF8');
    px(ctx, 14, 8, 2, 1, '#FFFFFF');
  });
}

function createAlienOnsenSprite(): PixelSprite {
  return createOffscreen(22, 24, 11, 21, (ctx) => {
    // Steamy chest shoulders
    px(ctx, 6, 15, 10, 6, '#0F172A');
    px(ctx, 7, 16, 8, 5, '#6EE7B7');
    px(ctx, 15, 16, 2, 3, '#0F172A');
    px(ctx, 16, 17, 1, 1, '#38BDF8'); // Beacon raised

    // Head
    px(ctx, 6, 7, 10, 9, '#0F172A');
    px(ctx, 7, 8, 8, 7, '#A7F3D0');
    // Calm relaxed eye
    px(ctx, 9, 10, 4, 2, '#0F172A');
    px(ctx, 10, 10, 2, 1, '#FFFFFF');

    // Folded white Earth towel balanced on head!
    px(ctx, 7, 4, 8, 4, '#0F172A');
    px(ctx, 8, 5, 6, 2, '#FFFFFF');
    px(ctx, 8, 7, 6, 1, '#CBD5E1');
  });
}

function createTvTowerSprite(): PixelSprite {
  return createOffscreen(74, 124, 37, 110, (ctx) => {
    // Concrete snow plaza base
    px(ctx, 18, 101, 38, 11, '#0F172A');
    px(ctx, 19, 102, 36, 9, '#334155');
    px(ctx, 20, 102, 34, 3, '#EEF3F9');

    // 4 tapered red truss legs
    for (let i = 0; i < 42; i += 1) {
      const y = 58 + i;
      const spread = Math.floor(i * 0.28);
      // Outer left & right steel legs
      px(ctx, 29 - spread, y, 3, 2, '#991B1B');
      px(ctx, 30 - spread, y, 2, 2, '#DF4B38');
      px(ctx, 42 + spread, y, 3, 2, '#991B1B');
      px(ctx, 42 + spread, y, 2, 2, '#FCA5A5');
      // Inner lattice legs
      px(ctx, 34 - Math.floor(spread * 0.35), y, 2, 2, '#B91C1C');
      px(ctx, 38 + Math.floor(spread * 0.35), y, 2, 2, '#DF4B38');
    }

    // Cross bracing bars
    for (const barY of [68, 78, 88, 97]) {
      const halfSpan = 8 + Math.floor((barY - 58) * 0.25);
      px(ctx, 37 - halfSpan, barY, halfSpan * 2, 2, '#7F1D1D');
      px(ctx, 37 - halfSpan, barY, halfSpan * 2, 1, '#EF4444');
    }

    // Observation Deck & Digital Clock housing
    px(ctx, 21, 36, 32, 22, '#0F172A');
    px(ctx, 22, 37, 30, 6, '#DF4B38'); // Red roof collar
    px(ctx, 23, 37, 28, 2, '#FFFFFF'); // Snow on roof collar
    // Observation warm windows
    px(ctx, 23, 43, 28, 5, '#1E293B');
    for (let wx = 25; wx <= 47; wx += 4) {
      px(ctx, wx, 44, 2, 3, '#F59E0B');
    }
    // Clock housing plate (live digits drawn dynamically in renderer)
    px(ctx, 25, 49, 24, 8, '#020617');
    px(ctx, 26, 50, 22, 6, '#0F172A');

    // Upper tower neck & red antenna spire
    for (let i = 0; i < 20; i += 1) {
      const y = 16 + i;
      const w = 4 + Math.floor(i * 0.45);
      px(ctx, 37 - Math.floor(w / 2), y, w, 1, '#991B1B');
      px(ctx, 37 - Math.floor(w / 2) + 1, y, Math.max(1, w - 2), 1, '#DF4B38');
    }
    px(ctx, 36, 4, 2, 13, '#DF4B38');
    px(ctx, 35, 10, 4, 1, '#FCA5A5');
    // Cyan beacon orb tip
    px(ctx, 35, 1, 4, 4, '#0F172A');
    px(ctx, 36, 2, 2, 2, '#38BDF8');
  });
}

function createSloganKanbanSprite(): PixelSprite {
  return createOffscreen(44, 42, 22, 37, (ctx) => {
    // Snow mound anchoring the posts
    px(ctx, 8, 33, 28, 7, '#B8CBE0');
    px(ctx, 9, 32, 26, 6, '#EEF3F9');
    px(ctx, 11, 31, 22, 3, '#FFFFFF');

    // Timber posts
    px(ctx, 13, 24, 4, 11, '#0F172A');
    px(ctx, 14, 24, 2, 10, '#78350F');
    px(ctx, 27, 24, 4, 11, '#0F172A');
    px(ctx, 28, 24, 2, 10, '#78350F');

    // Signboard timber frame
    px(ctx, 4, 7, 36, 19, '#0F172A');
    px(ctx, 5, 8, 34, 17, '#92400E');
    px(ctx, 7, 10, 30, 13, '#0F172A');
    px(ctx, 8, 11, 28, 11, '#1E293B');

    // Snow cap piled on signboard roof & warm corner lanterns
    px(ctx, 3, 5, 38, 4, '#CBD5E1');
    px(ctx, 4, 4, 36, 3, '#FFFFFF');
    px(ctx, 6, 8, 3, 3, '#F59E0B');
    px(ctx, 35, 8, 3, 3, '#F59E0B');
  });
}

function createHaidenSprite(): PixelSprite {
  return createOffscreen(88, 70, 44, 58, (ctx) => {
    // Stone plinth & offering steps
    px(ctx, 14, 48, 60, 14, '#0F172A');
    px(ctx, 15, 49, 58, 12, '#64748B');
    px(ctx, 16, 49, 56, 4, '#94A3B8');

    // Timber walls & vermilion columns
    px(ctx, 18, 32, 52, 18, '#0F172A');
    px(ctx, 19, 33, 50, 16, '#78350F');
    for (const cx of [19, 31, 43, 55, 65]) {
      px(ctx, cx, 33, 4, 16, '#B91C1C');
    }
    // Warm glowing paper shoji entrance + offering box
    px(ctx, 36, 37, 16, 12, '#F59E0B');
    px(ctx, 38, 39, 12, 10, '#FDE68A');
    px(ctx, 37, 50, 14, 6, '#451A03');
    px(ctx, 39, 51, 10, 2, '#92400E');

    // Golden braided shimenawa + zig-zag white shide
    px(ctx, 33, 31, 22, 4, '#D97706');
    px(ctx, 37, 34, 2, 4, '#FFFFFF');
    px(ctx, 43, 34, 2, 5, '#FFFFFF');
    px(ctx, 49, 34, 2, 4, '#FFFFFF');

    // Thick snowy irimoya gabled roof
    for (let i = 0; i < 20; i += 1) {
      const y = 12 + i;
      const halfW = 14 + Math.floor(i * 1.45);
      px(ctx, 44 - halfW, y, halfW * 2, 2, '#0F172A');
      px(ctx, 44 - halfW + 1, y, halfW * 2 - 2, 1, i % 3 === 0 ? '#DCE7F5' : '#FFFFFF');
    }
    // Roof ridge beam & gold chigi tips
    px(ctx, 27, 9, 34, 4, '#0F172A');
    px(ctx, 28, 10, 32, 2, '#F59E0B');
    px(ctx, 26, 6, 3, 5, '#F59E0B');
    px(ctx, 59, 6, 3, 5, '#F59E0B');
  });
}

function createToriiPillarSprite(): PixelSprite {
  return createOffscreen(14, 42, 7, 39, (ctx) => {
    px(ctx, 4, 34, 6, 6, '#0F172A');
    px(ctx, 5, 35, 4, 4, '#334155');
    px(ctx, 4, 4, 6, 31, '#0F172A');
    px(ctx, 5, 5, 4, 29, '#DF4B38');
    px(ctx, 7, 5, 2, 29, '#991B1B');
  });
}

function createToriiLintelSprite(): PixelSprite {
  // Spans diagonally (2:1 slope) from back pillar (-16,-8) to front pillar (+16,+8)
  return createOffscreen(56, 56, 28, 45, (ctx) => {
    // Draw sloped crossbeams (kasagi top + nuki lower tie)
    for (let dx = -21; dx <= 21; dx += 1) {
      const cx = 28 + dx;
      const slopeY = Math.round(dx * 0.5);
      // Lower tie beam (nuki)
      px(ctx, cx, 19 + slopeY, 1, 4, '#0F172A');
      px(ctx, cx, 20 + slopeY, 1, 2, '#DF4B38');
      // Upper curved beam (kasagi)
      const curve = Math.abs(dx) > 15 ? -1 : 0;
      px(ctx, cx, 10 + slopeY + curve, 1, 5, '#0F172A');
      px(ctx, cx, 11 + slopeY + curve, 1, 3, '#DF4B38');
      // Fresh snow cap on top of Torii!
      px(ctx, cx, 9 + slopeY + curve, 1, 2, '#FFFFFF');
    }
    // Center plaque (gakuzuka)
    px(ctx, 26, 15, 4, 6, '#0F172A');
    px(ctx, 27, 16, 2, 4, '#F59E0B');
  });
}

function createStoneLanternSprite(): PixelSprite {
  return createOffscreen(18, 28, 9, 25, (ctx) => {
    px(ctx, 6, 19, 6, 6, '#334155');
    px(ctx, 7, 14, 4, 6, '#64748B');
    px(ctx, 5, 8, 8, 7, '#0F172A');
    px(ctx, 6, 9, 6, 5, '#F59E0B'); // Glowing amber lantern fire
    px(ctx, 7, 10, 4, 3, '#FEF3C7');
    px(ctx, 4, 5, 10, 4, '#0F172A');
    px(ctx, 5, 5, 8, 3, '#94A3B8');
    px(ctx, 5, 4, 8, 2, '#FFFFFF'); // Snow cap
  });
}

function createPineSprite(large: boolean): PixelSprite {
  const w = large ? 34 : 26;
  const h = large ? 48 : 36;
  return createOffscreen(w, h, Math.floor(w / 2), h - 4, (ctx) => {
    const cx = Math.floor(w / 2);
    // Trunk
    px(ctx, cx - 2, h - 11, 4, 8, '#0F172A');
    px(ctx, cx - 1, h - 10, 2, 6, '#78350F');

    const tiers = large ? 4 : 3;
    for (let t = 0; t < tiers; t += 1) {
      const topY = 4 + t * (large ? 8 : 7);
      const maxHalf = 4 + t * 3 + (large ? 3 : 2);
      const tierH = large ? 11 : 10;
      for (let row = 0; row < tierH; row += 1) {
        const hw = Math.max(1, Math.floor(((row + 1) / tierH) * maxHalf));
        px(ctx, cx - hw, topY + row, hw * 2, 1, '#0F172A');
        px(ctx, cx - hw + 1, topY + row, Math.max(1, hw * 2 - 2), 1, '#14532D');
        if (row <= 2) {
          px(ctx, cx - hw + 1, topY + row, Math.max(1, hw * 2 - 2), 1, '#EEF3F9');
        }
      }
    }
  });
}

function createStreetlampSprite(): PixelSprite {
  return createOffscreen(16, 36, 8, 33, (ctx) => {
    px(ctx, 6, 30, 4, 4, '#1E293B');
    px(ctx, 7, 11, 2, 20, '#334155');
    px(ctx, 4, 5, 8, 7, '#0F172A');
    px(ctx, 5, 6, 6, 5, '#F59E0B');
    px(ctx, 6, 7, 4, 3, '#FEF3C7');
    px(ctx, 4, 4, 8, 2, '#FFFFFF');
  });
}

function createSnowCastleSprite(): PixelSprite {
  return createOffscreen(40, 40, 20, 35, (ctx) => {
    // Ice/snow sculpted Odori fortress
    px(ctx, 5, 21, 30, 15, '#94A3B8');
    px(ctx, 6, 20, 28, 14, '#DCE7F5');
    px(ctx, 7, 19, 26, 4, '#FFFFFF');
    // Left & right battlements
    px(ctx, 6, 12, 8, 12, '#FFFFFF');
    px(ctx, 8, 14, 4, 6, '#38BDF8'); // Ice-blue lit window
    px(ctx, 26, 12, 8, 12, '#FFFFFF');
    px(ctx, 28, 14, 4, 6, '#38BDF8');
    // Center spire
    px(ctx, 14, 6, 12, 18, '#EEF3F9');
    px(ctx, 17, 2, 6, 5, '#FFFFFF');
    px(ctx, 18, 12, 4, 8, '#38BDF8');
  });
}

function createSnowAlienSprite(): PixelSprite {
  return createOffscreen(28, 34, 14, 30, (ctx) => {
    px(ctx, 7, 19, 14, 11, '#B8CBE0');
    px(ctx, 8, 18, 12, 10, '#FFFFFF');
    px(ctx, 8, 8, 12, 11, '#DCE7F5');
    px(ctx, 9, 7, 10, 10, '#FFFFFF');
    // Antenna + single pebble eye + red scarf
    px(ctx, 13, 3, 2, 5, '#38BDF8');
    px(ctx, 12, 11, 4, 2, '#0F172A');
    px(ctx, 8, 17, 12, 2, '#DF4B38');
  });
}

function createSkiLodgeSprite(): PixelSprite {
  return createOffscreen(48, 44, 24, 38, (ctx) => {
    // Timber cabin base
    px(ctx, 8, 22, 32, 16, '#0F172A');
    px(ctx, 9, 23, 30, 14, '#78350F');
    px(ctx, 13, 27, 8, 7, '#F59E0B'); // Warm cabin window
    px(ctx, 26, 26, 8, 11, '#451A03'); // Door
    // Steep A-frame snow roof
    for (let row = 0; row < 18; row += 1) {
      const hw = 4 + row;
      px(ctx, 24 - hw, 6 + row, hw * 2, 1, '#0F172A');
      px(ctx, 24 - hw + 1, 6 + row, Math.max(1, hw * 2 - 2), 1, row < 12 ? '#FFFFFF' : '#DCE7F5');
    }
    // Crossed miniature skis out front
    px(ctx, 10, 29, 2, 10, '#DF4B38');
    px(ctx, 37, 29, 2, 10, '#38BDF8');
  });
}

function createLiftPylonSprite(): PixelSprite {
  return createOffscreen(24, 48, 12, 44, (ctx) => {
    px(ctx, 10, 12, 4, 33, '#0F172A');
    px(ctx, 11, 13, 2, 31, '#64748B');
    px(ctx, 3, 12, 18, 3, '#0F172A');
    px(ctx, 4, 13, 16, 1, '#94A3B8');
    px(ctx, 4, 15, 3, 4, '#DF4B38'); // Pulley wheel
    px(ctx, 17, 15, 3, 4, '#DF4B38');
  });
}

function createSlalomFlagSprite(color: string): PixelSprite {
  return createOffscreen(14, 22, 7, 20, (ctx) => {
    px(ctx, 6, 4, 2, 16, '#0F172A');
    px(ctx, 7, 4, 5, 6, color);
  });
}

function createNeonBlockSprite(variant: 'a' | 'b'): PixelSprite {
  return createOffscreen(40, 56, 20, 48, (ctx) => {
    // Dusk brick building
    px(ctx, 5, 10, 30, 38, '#0F172A');
    px(ctx, 6, 11, 28, 36, variant === 'a' ? '#1E293B' : '#312E81');
    px(ctx, 7, 9, 26, 3, '#FFFFFF'); // Snow roof edge
    // Lit upper windows
    for (let wy = 16; wy <= 26; wy += 6) {
      for (let wx = 10; wx <= 26; wx += 8) {
        px(ctx, wx, wy, 4, 3, variant === 'a' ? '#F59E0B' : '#38BDF8');
      }
    }
    // Iconic glowing Susukino neon sign panel
    px(ctx, 8, 28, 24, 10, '#020617');
    px(ctx, 9, 29, 22, 8, variant === 'a' ? '#DF4B38' : '#0EA5E9');
    px(ctx, 11, 31, 6, 4, '#FFFFFF');
    px(ctx, 19, 31, 10, 4, '#FDE68A');
  });
}

function createLanternPostSprite(): PixelSprite {
  return createOffscreen(18, 36, 9, 33, (ctx) => {
    px(ctx, 8, 12, 2, 22, '#1E293B');
    px(ctx, 5, 11, 8, 2, '#0F172A');
    // Glowing red paper chochin lantern
    px(ctx, 5, 13, 6, 8, '#0F172A');
    px(ctx, 6, 14, 4, 6, '#DF4B38');
    px(ctx, 7, 15, 2, 4, '#F59E0B');
  });
}

function createRamenStallSprite(): PixelSprite {
  return createOffscreen(50, 44, 25, 38, (ctx) => {
    // Timber yatai / ramen counter structure
    px(ctx, 7, 14, 36, 25, '#0F172A');
    px(ctx, 8, 15, 34, 23, '#78350F');
    // Glowing warm interior behind counter
    px(ctx, 10, 20, 30, 11, '#F59E0B');
    px(ctx, 12, 22, 26, 7, '#FDE68A');
    // Noren curtain tabs (red)
    for (let nx = 10; nx <= 34; nx += 6) {
      px(ctx, nx, 17, 5, 5, '#DF4B38');
      px(ctx, nx + 1, 18, 3, 2, '#FFFFFF');
    }
    // Snow roof
    px(ctx, 5, 11, 40, 5, '#0F172A');
    px(ctx, 6, 11, 38, 3, '#FFFFFF');
    // Hanging red chochin lantern right beside counter
    px(ctx, 3, 18, 5, 7, '#0F172A');
    px(ctx, 4, 19, 3, 5, '#DF4B38');
    px(ctx, 5, 20, 1, 3, '#FDE68A');
    // Countertop ramen bowl
    px(ctx, 20, 29, 6, 3, '#0F172A');
    px(ctx, 21, 29, 4, 2, '#FFFFFF');
  });
}

function createBeaconStoneSprite(): PixelSprite {
  return createOffscreen(22, 26, 11, 22, (ctx) => {
    px(ctx, 5, 10, 12, 13, '#0F172A');
    px(ctx, 6, 11, 10, 11, '#475569');
    px(ctx, 7, 9, 8, 3, '#FFFFFF'); // Snow cap
    px(ctx, 9, 14, 4, 4, '#38BDF8'); // Pulsing cyan glyph
    px(ctx, 10, 15, 2, 2, '#E0F2FE');
  });
}

function createGuestbookPostSprite(): PixelSprite {
  return createOffscreen(24, 34, 12, 30, (ctx) => {
    px(ctx, 10, 15, 4, 16, '#0F172A');
    px(ctx, 11, 15, 2, 15, '#78350F');
    px(ctx, 4, 5, 16, 13, '#0F172A');
    px(ctx, 5, 6, 14, 11, '#EEF3F9');
    px(ctx, 7, 8, 10, 7, '#0F172A');
    px(ctx, 8, 9, 8, 5, '#38BDF8');
    px(ctx, 3, 3, 18, 3, '#FFFFFF');
  });
}

function createProductionCrateSprite(): PixelSprite {
  return createOffscreen(26, 24, 13, 20, (ctx) => {
    px(ctx, 4, 8, 18, 13, '#0F172A');
    px(ctx, 5, 9, 16, 11, '#334155');
    // Clapperboard stripes on top
    px(ctx, 5, 5, 16, 4, '#0F172A');
    px(ctx, 6, 6, 3, 2, '#FFFFFF');
    px(ctx, 12, 6, 3, 2, '#FFFFFF');
    px(ctx, 18, 6, 2, 2, '#FFFFFF');
    px(ctx, 10, 13, 6, 4, '#F59E0B'); // Reel badge
  });
}

function createNpcSprite(kind: NpcKind): PixelSprite {
  return createOffscreen(20, 26, 10, 23, (ctx) => {
    px(ctx, 6, 20, 3, 3, '#0F172A');
    px(ctx, 11, 20, 3, 3, '#0F172A');

    if (kind === 'fellow_alien') {
      px(ctx, 6, 12, 8, 8, '#0F172A');
      px(ctx, 7, 13, 6, 6, '#1E3A8A');
      px(ctx, 6, 11, 8, 2, '#F59E0B'); // Gold scarf
      px(ctx, 6, 4, 8, 7, '#0F172A');
      px(ctx, 7, 5, 6, 5, '#93C5FD'); // Blue-tinted fellow alien visitor
      px(ctx, 8, 6, 4, 2, '#FFFFFF');
      px(ctx, 9, 7, 2, 1, '#0F172A');
      px(ctx, 9, 2, 2, 2, '#38BDF8');
      return;
    }

    const coatColor = kind === 'human_camera' ? '#DF4B38' : '#334155';
    px(ctx, 6, 12, 8, 8, '#0F172A');
    px(ctx, 7, 13, 6, 6, coatColor);
    px(ctx, 6, 4, 8, 8, '#0F172A');
    px(ctx, 7, 6, 6, 5, '#FDE68A');
    px(ctx, 6, 3, 8, 3, '#FFFFFF'); // Knit winter beanie
    if (kind === 'human_camera') {
      px(ctx, 12, 13, 4, 3, '#0F172A'); // Camera held up
      px(ctx, 14, 14, 1, 1, '#38BDF8');
    }
  });
}

/**
 * Generates the cached integer-pixel sprite atlas for the Sapporo world.
 * Returns `null` when invoked outside a DOM canvas environment.
 */
export function createSpriteAtlas(): SpriteAtlas | null {
  if (typeof document === 'undefined') {
    return null;
  }

  const directions: readonly Direction[] = ['ne', 'nw', 'se', 'sw'];
  const frames: readonly (0 | 1 | 2)[] = [0, 1, 2];
  const eyes: readonly (1 | 2)[] = [1, 2];
  const alienWalk: Record<string, PixelSprite> = {};

  for (const dir of directions) {
    for (const frame of frames) {
      for (const eye of eyes) {
        alienWalk[`${dir}_${frame}_${eye}`] = createAlienSprite(dir, frame, eye);
      }
    }
  }

  const toriiPillar = createToriiPillarSprite();
  const scenery: Record<SceneryKind, PixelSprite> = {
    pine_lg: createPineSprite(true),
    pine_sm: createPineSprite(false),
    streetlamp: createStreetlampSprite(),
    snow_castle: createSnowCastleSprite(),
    snow_alien: createSnowAlienSprite(),
    torii_left: toriiPillar,
    torii_right: toriiPillar,
    torii_lintel: createToriiLintelSprite(),
    torii_arch: createToriiLintelSprite(),
    torii_stone_lantern: createStoneLanternSprite(),
    shrine_haiden: createHaidenSprite(),
    ski_lodge: createSkiLodgeSprite(),
    lift_pylon: createLiftPylonSprite(),
    slalom_red: createSlalomFlagSprite('#DF4B38'),
    slalom_blue: createSlalomFlagSprite('#38BDF8'),
    neon_block_a: createNeonBlockSprite('a'),
    neon_block_b: createNeonBlockSprite('b'),
    lantern_post: createLanternPostSprite(),
    ramen_stall: createRamenStallSprite(),
    beacon_stone: createBeaconStoneSprite(),
    guestbook_post: createGuestbookPostSprite(),
    slogan_kanban: createSloganKanbanSprite(),
    tv_tower: createTvTowerSprite(),
    production_crate: createProductionCrateSprite(),
  };

  const npcs: Record<NpcKind, PixelSprite> = {
    human_coat: createNpcSprite('human_coat'),
    human_camera: createNpcSprite('human_camera'),
    fellow_alien: createNpcSprite('fellow_alien'),
  };

  return {
    alienWalk,
    alienSnowboard: createAlienSnowboardSprite(),
    alienOnsen: createAlienOnsenSprite(),
    scenery,
    npcs,
  };
}
