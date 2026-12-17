import { useState, type PointerEvent, type ReactElement } from 'react';
import { getLandmarkById, SAPPORO_MAP } from '../game/mapData';
import type { LandmarkId, TrackKind } from '../game/types';
import { FootprintIcon, trackKindLabel } from './FootprintIcon';

interface MobileControllerProps {
  readonly nearbyLandmarkId: LandmarkId | null;
  readonly trackKind: TrackKind;
  readonly onVectorChange: (dx: number, dy: number) => void;
  readonly onInteract: () => void;
  readonly onCycleTrack: () => void;
}

const PAD_RADIUS_PX = 48;
const DEADZONE = 0.16;

function shortButtonLabel(landmarkId: LandmarkId | null): string {
  if (!landmarkId) {
    return 'LOOK';
  }
  switch (landmarkId) {
    case 'tv_tower':
      return 'WATCH REEL';
    case 'slogan_kanban':
      return 'KANBAN';
    case 'odori_guestbook':
      return 'STAMP SNOW';
    case 'hokkaido_jingu':
      return 'OMIKUJI';
    case 'ski_jo':
      return 'SNOWBOARD';
    case 'susukino':
      return 'MISO RAMEN';
    case 'onsen_beacon':
      return 'BEACON';
    case 'production_crate':
      return 'NOTES';
  }
}

/**
 * Touch-friendly on-screen pixel handheld controller:
 * left-hand 8-way screen-aligned thumbpad and right-hand context-aware A button.
 */
export function MobileController({
  nearbyLandmarkId,
  trackKind,
  onVectorChange,
  onInteract,
  onCycleTrack,
}: MobileControllerProps): ReactElement {
  const [activePointerId, setActivePointerId] = useState<number | null>(null);
  const [knobOffset, setKnobOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  const nearbyDef = nearbyLandmarkId
    ? getLandmarkById(SAPPORO_MAP, nearbyLandmarkId)
    : undefined;

  const updateStickFromEvent = (ev: PointerEvent<HTMLDivElement>): void => {
    const rect = ev.currentTarget.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const rawDx = ev.clientX - cx;
    const rawDy = ev.clientY - cy;
    const dist = Math.hypot(rawDx, rawDy);
    const clampedDist = Math.min(PAD_RADIUS_PX, dist);
    const angle = Math.atan2(rawDy, rawDx);

    const visualX = dist > 0 ? Math.cos(angle) * clampedDist : 0;
    const visualY = dist > 0 ? Math.sin(angle) * clampedDist : 0;
    setKnobOffset({ x: visualX, y: visualY });

    const normMag = clampedDist / PAD_RADIUS_PX;
    if (normMag < DEADZONE || dist < 1) {
      onVectorChange(0, 0);
      return;
    }
    onVectorChange(rawDx / dist, rawDy / dist);
  };

  const resetStick = (): void => {
    setActivePointerId(null);
    setKnobOffset({ x: 0, y: 0 });
    onVectorChange(0, 0);
  };

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-30 flex items-end justify-between px-4 pb-5 pt-2 sm:px-6 sm:pb-6">
      {/* Left Hand: Virtual Thumbpad / D-Pad */}
      <div
        role="application"
        aria-label="Virtual movement thumbpad"
        onPointerDown={(ev) => {
          ev.stopPropagation();
          ev.currentTarget.setPointerCapture(ev.pointerId);
          setActivePointerId(ev.pointerId);
          updateStickFromEvent(ev);
        }}
        onPointerMove={(ev) => {
          if (activePointerId !== ev.pointerId) {
            return;
          }
          ev.stopPropagation();
          updateStickFromEvent(ev);
        }}
        onPointerUp={(ev) => {
          if (activePointerId !== ev.pointerId) {
            return;
          }
          ev.stopPropagation();
          resetStick();
        }}
        onPointerCancel={(ev) => {
          if (activePointerId !== ev.pointerId) {
            return;
          }
          resetStick();
        }}
        className="pointer-events-auto relative flex h-32 w-32 touch-none select-none items-center justify-center rounded-full border-2 border-slate-500/70 bg-[#0F172A]/75 shadow-[0_8px_24px_rgba(0,0,0,0.5)] backdrop-blur-md"
      >
        {/* Subtle cross D-pad etched guide */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute h-20 w-7 rounded bg-slate-800/80 ring-1 ring-slate-600/40"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute h-7 w-20 rounded bg-slate-800/80 ring-1 ring-slate-600/40"
        />

        {/* Movable Pixel Thumb Knob */}
        <div
          style={{
            transform: `translate(${knobOffset.x}px, ${knobOffset.y}px)`,
          }}
          className="pointer-events-none relative z-10 flex h-12 w-12 items-center justify-center rounded-full border-2 border-[#0F172A] bg-[#EEF3F9] shadow-[0_3px_0_#94A3B8]"
        >
          <div className="h-3 w-3 rounded-full bg-[#38BDF8]" />
        </div>
      </div>

      {/* Right Hand: Track Cycle + Context-Aware A Interact Button */}
      <div className="pointer-events-auto flex flex-col items-end gap-2.5">
        <button
          type="button"
          onPointerDown={(ev) => ev.stopPropagation()}
          onClick={onCycleTrack}
          className="inline-flex items-center gap-1.5 rounded-full border border-slate-600/80 bg-[#0F172A]/85 px-3 py-1.5 text-[11px] font-bold text-[#EEF3F9] shadow backdrop-blur-md active:scale-95"
        >
          <FootprintIcon kind={trackKind} className="h-3.5 w-3.5 text-[#38BDF8]" />
          {trackKindLabel(trackKind)}
        </button>

        <div className="flex flex-col items-center gap-1">
          <button
            type="button"
            onPointerDown={(ev) => ev.stopPropagation()}
            onClick={onInteract}
            disabled={!nearbyLandmarkId}
            aria-label={nearbyDef ? `Interact with ${nearbyDef.title}` : 'Move near a landmark to interact'}
            className={`flex h-16 w-16 touch-none select-none flex-col items-center justify-center rounded-full border-2 border-[#0F172A] font-pixel transition active:translate-y-0.5 ${
              nearbyLandmarkId
                ? 'bg-[#DF4B38] text-white shadow-[0_4px_0_#7F1D1D,0_0_20px_rgba(223,75,56,0.55)]'
                : 'bg-slate-800/80 text-slate-400 shadow-[0_4px_0_#0F172A]'
            }`}
          >
            <span className="text-lg font-bold leading-none">A</span>
          </button>
          <span className="rounded bg-[#0F172A]/90 px-2 py-0.5 font-mono-beacon text-[9px] font-bold tracking-wider text-[#EEF3F9]">
            {shortButtonLabel(nearbyLandmarkId)}
          </span>
        </div>
      </div>
    </div>
  );
}
