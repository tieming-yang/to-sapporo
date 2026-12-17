import type { ReactElement } from 'react';
import {
  Compass,
  Eye,
  Gamepad2,
  MapPin,
  Snowflake,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { getLandmarkById, SAPPORO_MAP } from '../game/mapData';
import type { LandmarkId, TrackKind } from '../game/types';
import { FootprintIcon, trackKindLabel } from './FootprintIcon';

interface GameHudProps {
  readonly districtName: string;
  readonly eyeCount: 1 | 2;
  readonly discoveredCount: number;
  readonly totalLandmarks: number;
  readonly nearbyLandmarkId: LandmarkId | null;
  readonly snowFxEnabled: boolean;
  readonly zoomMode: 'close' | 'overview';
  readonly trackKind: TrackKind;
  readonly showMobileController: boolean;
  readonly hasMovedOnce: boolean;
  readonly compareHref?: string;
  readonly onToggleSnowFx: () => void;
  readonly onToggleZoom: () => void;
  readonly onCycleTrack: () => void;
  readonly onToggleMobileController: () => void;
  readonly onOpenBeaconGuide: () => void;
  readonly onInteractNearby: () => void;
}

/**
 * Minimal unobtrusive HUD overlay floating cleanly over the full-screen
 * 2.5D isometric Sapporo canvas.
 */
export function GameHud({
  districtName,
  eyeCount,
  discoveredCount,
  totalLandmarks,
  nearbyLandmarkId,
  snowFxEnabled,
  zoomMode,
  trackKind,
  showMobileController,
  hasMovedOnce,
  compareHref,
  onToggleSnowFx,
  onToggleZoom,
  onCycleTrack,
  onToggleMobileController,
  onOpenBeaconGuide,
  onInteractNearby,
}: GameHudProps): ReactElement {
  const nearbyDef = nearbyLandmarkId
    ? getLandmarkById(SAPPORO_MAP, nearbyLandmarkId)
    : undefined;

  return (
    <>
      <header className="pointer-events-none fixed inset-x-0 top-0 z-20 flex flex-wrap items-start justify-between gap-2 p-3 sm:p-4">
        {/* Top-Left District, Alien Eye State & Beacon Guide Trigger */}
        <div className="pointer-events-auto flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-2 rounded-xl border border-slate-700/80 bg-[#0F172A]/88 px-3 py-1.5 text-white shadow-lg backdrop-blur-md">
            <MapPin className="h-3.5 w-3.5 text-[#DF4B38]" />
            <span className="font-pixel text-[11px] tracking-wide">
              {districtName}
            </span>
          </div>

          <div
            title={
              eyeCount === 2
                ? 'Two vertical eyes opened from Susukino miso ramen!'
                : 'Visit Susukino Ramen Yokocho to open a second vertical eye'
            }
            className={`flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 font-mono-beacon text-[11px] font-bold shadow-lg backdrop-blur-md ${
              eyeCount === 2
                ? 'border-[#DF4B38]/70 bg-[#DF4B38]/20 text-[#FCA5A5]'
                : 'border-slate-700/80 bg-[#0F172A]/88 text-slate-300'
            }`}
          >
            <Eye className="h-3.5 w-3.5" />
            {eyeCount === 2 ? '2 Eyes!' : '1 Eye'}
          </div>

          <button
            type="button"
            onClick={onOpenBeaconGuide}
            className="flex items-center gap-1.5 rounded-xl border border-[#38BDF8]/50 bg-[#0F172A]/88 px-2.5 py-1.5 font-mono-beacon text-[11px] font-bold text-[#38BDF8] shadow-lg backdrop-blur-md transition hover:bg-[#38BDF8] hover:text-[#0F172A]"
          >
            <Compass className="h-3.5 w-3.5" />
            Beacon {discoveredCount}/{totalLandmarks}
          </button>
        </div>

        {/* Top-Right Compact Controls */}
        <div className="pointer-events-auto flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={onCycleTrack}
            title="Switch snow footprint stamp style"
            className="hidden items-center gap-1.5 rounded-xl border border-slate-700/80 bg-[#0F172A]/88 px-2.5 py-1.5 text-[11px] font-semibold text-slate-200 shadow-lg backdrop-blur-md transition hover:border-[#38BDF8] sm:inline-flex"
          >
            <FootprintIcon kind={trackKind} className="h-3.5 w-3.5 text-[#38BDF8]" />
            <span>{trackKindLabel(trackKind)}</span>
          </button>

          <button
            type="button"
            onClick={onToggleSnowFx}
            aria-pressed={snowFxEnabled}
            className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 font-mono-beacon text-[11px] font-semibold shadow-lg backdrop-blur-md transition ${
              snowFxEnabled
                ? 'border-slate-700/80 bg-[#0F172A]/88 text-[#EEF3F9] hover:border-[#38BDF8]'
                : 'border-slate-700/80 bg-slate-900/75 text-slate-400'
            }`}
          >
            <Snowflake className="h-3.5 w-3.5 text-[#38BDF8]" />
            Snow: {snowFxEnabled ? 'On' : 'Off'}
          </button>

          <button
            type="button"
            onClick={onToggleZoom}
            aria-label={zoomMode === 'close' ? 'Zoom out to wider Sapporo view' : 'Zoom in closer to alien'}
            className="inline-flex items-center gap-1 rounded-xl border border-slate-700/80 bg-[#0F172A]/88 px-2.5 py-1.5 font-mono-beacon text-[11px] font-semibold text-slate-200 shadow-lg backdrop-blur-md transition hover:border-[#38BDF8]"
          >
            {zoomMode === 'close' ? (
              <>
                <ZoomOut className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Wide</span>
              </>
            ) : (
              <>
                <ZoomIn className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Close</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onToggleMobileController}
            aria-pressed={showMobileController}
            title="Toggle on-screen touch controller"
            className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 font-mono-beacon text-[11px] font-semibold shadow-lg backdrop-blur-md transition ${
              showMobileController
                ? 'border-[#38BDF8] bg-[#38BDF8]/20 text-[#38BDF8]'
                : 'border-slate-700/80 bg-[#0F172A]/88 text-slate-300 hover:border-[#38BDF8]'
            }`}
          >
            <Gamepad2 className="h-3.5 w-3.5" />
            <span className="hidden md:inline">Pad</span>
          </button>

          {compareHref && (
            <a
              href={compareHref}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-700/80 bg-[#0F172A]/88 px-2.5 py-1.5 font-mono-beacon text-[11px] font-semibold text-[#F59E0B] shadow-lg backdrop-blur-md transition hover:border-[#F59E0B]"
            >
              ← Micro-Site
            </a>
          )}
        </div>
      </header>

      {/* Desktop Bottom-Center Contextual Prompt / Subtle Onboarding Hint */}
      {!showMobileController && (
        <div className="pointer-events-none fixed inset-x-0 bottom-4 z-20 flex justify-center px-4">
          {nearbyDef ? (
            <button
              type="button"
              onClick={onInteractNearby}
              className="pointer-events-auto flex items-center gap-2 rounded-full border border-[#F59E0B]/70 bg-[#0F172A]/95 px-4 py-2 text-xs font-bold text-white shadow-xl backdrop-blur-md transition hover:bg-[#DF4B38]"
            >
              <span className="rounded bg-[#F59E0B] px-1.5 py-0.5 font-pixel text-[10px] text-[#0F172A]">
                E
              </span>
              <span>
                {nearbyDef.title} — {nearbyDef.actionLabel}
              </span>
            </button>
          ) : !hasMovedOnce ? (
            <div className="rounded-full border border-slate-700/80 bg-[#0F172A]/85 px-4 py-1.5 text-center text-[11px] font-medium text-slate-200 shadow-lg backdrop-blur-md">
              Click or drag snow to guide the alien · Click the Snow Kanban or Sapporo TV Tower
            </div>
          ) : null}
        </div>
      )}
    </>
  );
}
