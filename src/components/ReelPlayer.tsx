import { useEffect, useRef, useState, useSyncExternalStore, type ReactElement } from 'react';
import { Film, Pause, Play, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { STORYBOARD_CLIPS, type StoryboardClip } from '../data/campaignCopy';

const REEL_DURATION_SEC = 20;

interface ReelPlayerProps {
  readonly initialClipId?: number;
  readonly enableTilt?: boolean;
  readonly size?: 'modal' | 'hero';
  readonly onSelectClipLandmark?: (clip: StoryboardClip) => void;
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

function findInitialTime(initialClipId?: number): number {
  if (!initialClipId) {
    return 0;
  }
  const clip = STORYBOARD_CLIPS.find((c) => c.id === initialClipId);
  return clip ? clip.startSec : 0;
}

function findClipAtTime(sec: number): StoryboardClip {
  const clamped = Math.max(0, Math.min(REEL_DURATION_SEC - 0.01, sec));
  return (
    STORYBOARD_CLIPS.find(
      (clip) => clamped >= clip.startSec && clamped < clip.endSec,
    ) ?? STORYBOARD_CLIPS[STORYBOARD_CLIPS.length - 1]
  );
}

/**
 * Interactive 9:16 smartphone Reel player supporting `/video/from-everywhere-to-sapporo.mp4`
 * with an automatic 8-clip animated storyboard fallback.
 */
export function ReelPlayer({
  initialClipId,
  enableTilt = false,
  size = 'modal',
  onSelectClipLandmark,
}: ReelPlayerProps): ReactElement {
  const prefersReducedMotion = usePrefersReducedMotion();
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [mp4Available, setMp4Available] = useState(false);
  const [forceStoryboard, setForceStoryboard] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const [currentSec, setCurrentSec] = useState(() => findInitialTime(initialClipId));
  const [tilt, setTilt] = useState<{ rotateX: number; rotateY: number }>({
    rotateX: 0,
    rotateY: 0,
  });

  const usingStoryboard = !mp4Available || forceStoryboard;
  const activeClip = findClipAtTime(currentSec);
  const tiltEnabled = enableTilt && !prefersReducedMotion;

  useEffect(() => {
    if (!usingStoryboard || !isPlaying) {
      return;
    }
    let lastTime = performance.now();
    let frameId = 0;

    const tick = (now: number): void => {
      const dtSec = Math.min(0.1, (now - lastTime) / 1000);
      lastTime = now;
      setCurrentSec((prev) => (prev + dtSec) % REEL_DURATION_SEC);
      frameId = window.requestAnimationFrame(tick);
    };

    frameId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(frameId);
    };
  }, [usingStoryboard, isPlaying]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || usingStoryboard) {
      return;
    }
    video.muted = isMuted;
    if (isPlaying) {
      void video.play().catch(() => {
        setIsPlaying(false);
      });
    } else {
      video.pause();
    }
  }, [usingStoryboard, isPlaying, isMuted]);

  const seekToSec = (targetSec: number): void => {
    const clamped = Math.max(0, Math.min(REEL_DURATION_SEC - 0.05, targetSec));
    setCurrentSec(clamped);
    if (videoRef.current && mp4Available) {
      videoRef.current.currentTime = clamped;
    }
  };

  const progressPct = Math.min(100, Math.max(0, (currentSec / REEL_DURATION_SEC) * 100));
  const eyeSnapped = currentSec >= 5.0;

  const widthClass =
    size === 'hero'
      ? 'w-[280px] sm:w-[315px] lg:w-[330px]'
      : 'w-[264px] sm:w-[292px]';

  return (
    <div className="flex flex-col items-center gap-3">
      <div
        className="tilt-perspective relative"
        onPointerMove={(ev) => {
          if (!tiltEnabled || ev.pointerType !== 'mouse') {
            return;
          }
          const rect = ev.currentTarget.getBoundingClientRect();
          const nx = (ev.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
          const ny = (ev.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
          setTilt({
            rotateX: Number((-ny * 8).toFixed(2)),
            rotateY: Number((nx * 8).toFixed(2)),
          });
        }}
        onPointerLeave={() => {
          if (tiltEnabled) {
            setTilt({ rotateX: 0, rotateY: 0 });
          }
        }}
      >
        {/* Warm Sapporo lantern ambient glow behind 9:16 phone frame */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-4 rounded-[36px] opacity-65 blur-2xl"
          style={{
            background:
              'radial-gradient(circle at 50% 45%, rgba(223,75,56,0.42), rgba(56,189,248,0.18) 55%, transparent 78%)',
          }}
        />

        {/* 9:16 Smartphone Bezel */}
        <div
          style={
            tiltEnabled
              ? {
                  transform: `rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg)`,
                  transition: 'transform 180ms ease-out',
                }
              : undefined
          }
          className={`relative aspect-[9/16] ${widthClass} overflow-hidden rounded-[26px] border-4 border-[#1E293B] bg-[#0B1324] shadow-[0_0_0_2px_#0F172A,0_16px_40px_rgba(0,0,0,0.5)]`}
        >
          <video
            ref={videoRef}
            src="/video/from-everywhere-to-sapporo.mp4"
            playsInline
            loop
            muted={isMuted}
            onLoadedMetadata={(ev) => {
              const targetTime = findInitialTime(initialClipId);
              if (targetTime > 0) {
                ev.currentTarget.currentTime = targetTime;
              }
            }}
            onCanPlay={() => setMp4Available(true)}
            onError={() => setMp4Available(false)}
            onTimeUpdate={(ev) => {
              if (!usingStoryboard) {
                setCurrentSec(ev.currentTarget.currentTime % REEL_DURATION_SEC);
              }
            }}
            className={
              usingStoryboard
                ? 'hidden'
                : 'h-full w-full object-cover'
            }
          />

          {/* Interactive 8-Clip Animated Storyboard Mode */}
          {usingStoryboard && (
            <div className="relative flex h-full w-full flex-col justify-between bg-gradient-to-b from-[#091122] via-[#13213B] to-[#0F172A] p-3.5 text-[#EEF3F9]">
              {/* Top Shot Beat Pill */}
              <div className="flex items-center justify-between gap-2">
                <span className="rounded bg-[#0F172A]/85 px-2 py-0.5 font-mono-beacon text-[10px] font-semibold text-[#38BDF8] ring-1 ring-[#38BDF8]/40">
                  CLIP {activeClip.id}/8 · {activeClip.timestampLabel}
                </span>
                <span className="rounded bg-[#DF4B38]/20 px-1.5 py-0.5 font-mono-beacon text-[9px] text-[#FCA5A5]">
                  {activeClip.productionMode === 'AI Keyframe / CGI Alien' ? 'CGI / AI' : '9:16 PLATE'}
                </span>
              </div>

              {/* Stylized Pixel-Scene Stage */}
              <div className="relative my-2 flex flex-1 flex-col items-center justify-center overflow-hidden rounded-xl border border-slate-700/80 bg-[#0B1324]/80 p-3 text-center">
                {/* Decorative falling pixel snow dots */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 opacity-35"
                  style={{
                    backgroundImage:
                      'radial-gradient(#EEF3F9 1px, transparent 1px), radial-gradient(#38BDF8 1px, transparent 1px)',
                    backgroundSize: '26px 26px',
                    backgroundPosition: '0 0, 13px 13px',
                  }}
                />

                {/* Animated Pixel Alien Head Preview (shows 0:05 vertical 2nd-eye snap!) */}
                <div className="relative z-10 mb-3 flex flex-col items-center">
                  <div className="h-2 w-1 rounded-t bg-[#38BDF8]" />
                  <div className="flex h-16 w-16 flex-col items-center justify-center gap-1.5 rounded-lg border-2 border-[#0F172A] bg-[#A7F3D0] shadow-[0_4px_0_#065F46]">
                    {eyeSnapped && (
                      <div
                        className={`flex h-4 w-9 items-center justify-center rounded-sm border-2 border-[#0F172A] bg-white transition-all duration-200 ${
                          activeClip.hasEyeSnap ? 'scale-110 ring-2 ring-[#DF4B38]' : ''
                        }`}
                      >
                        <div className="h-2 w-2 bg-[#0F172A]" />
                      </div>
                    )}
                    <div className="flex h-4 w-9 items-center justify-center rounded-sm border-2 border-[#0F172A] bg-white">
                      <div className="h-2 w-2 bg-[#0F172A]" />
                    </div>
                  </div>
                  <div className="mt-0.5 h-3 w-12 rounded-sm border border-[#0F172A] bg-[#DF4B38]" />
                  {activeClip.hasEyeSnap && (
                    <span className="mt-1.5 rounded bg-[#DF4B38] px-2 py-0.5 font-pixel text-[9px] text-white">
                      0:05 · 2ND VERTICAL EYE!
                    </span>
                  )}
                </div>

                <h4 className="relative z-10 text-sm font-bold text-white">
                  {activeClip.title}
                </h4>
                <p className="relative z-10 mt-1.5 text-xs leading-relaxed text-slate-300">
                  {activeClip.sceneDesc}
                </p>

                {activeClip.id === 8 && (
                  <div className="relative z-10 mt-3 rounded border border-[#F59E0B]/60 bg-[#0F172A]/95 px-2.5 py-1.5 text-xs font-extrabold tracking-tight text-[#FCD34D]">
                    From everywhere, to Sapporo.
                  </div>
                )}
              </div>

              {/* Audio Cue + Jump to Landmark */}
              <div className="space-y-2 pb-10">
                <div className="rounded bg-slate-900/90 px-2.5 py-1.5 text-[11px] text-slate-300 ring-1 ring-slate-700/70">
                  <span className="font-mono-beacon text-[10px] text-[#F59E0B]">AUDIO: </span>
                  {activeClip.audioCue}
                </div>
                {onSelectClipLandmark && (
                  <button
                    type="button"
                    onClick={() => onSelectClipLandmark(activeClip)}
                    className="w-full rounded bg-slate-800/90 px-2 py-1 font-mono-beacon text-[10px] font-semibold text-[#38BDF8] transition hover:bg-slate-700"
                  >
                    Walk Alien to This Spot →
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Custom Bottom Transport Overlay (Play/Pause, Mute, 8-Beat Scrubber) */}
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#091122] via-[#091122]/90 to-transparent px-3 pb-2.5 pt-5">
            {/* 8-beat progress scrubber */}
            <div className="relative mb-2 h-3 cursor-pointer" role="group" aria-label="Reel timeline">
              <div
                onClick={(ev) => {
                  const rect = ev.currentTarget.getBoundingClientRect();
                  const ratio = (ev.clientX - rect.left) / Math.max(1, rect.width);
                  seekToSec(ratio * REEL_DURATION_SEC);
                }}
                className="relative top-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-700"
              >
                <div
                  className="h-full bg-[#DF4B38] transition-[width] duration-75"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
              {STORYBOARD_CLIPS.map((clip) => {
                const leftPct = (clip.startSec / REEL_DURATION_SEC) * 100;
                const isActive = clip.id === activeClip.id;
                return (
                  <button
                    key={clip.id}
                    type="button"
                    title={`Clip ${clip.id}: ${clip.title}`}
                    aria-label={`Jump to Clip ${clip.id}: ${clip.title}`}
                    onClick={() => seekToSec(clip.startSec)}
                    style={{ left: `${leftPct}%` }}
                    className={`absolute top-0 h-3.5 w-1.5 -translate-x-1/2 rounded-sm transition ${
                      isActive ? 'bg-[#F59E0B] scale-110' : 'bg-slate-400/70 hover:bg-white'
                    }`}
                  />
                );
              })}
            </div>

            <div className="flex items-center justify-between text-xs text-slate-200">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setIsPlaying((p) => !p)}
                  aria-label={isPlaying ? 'Pause Reel' : 'Play Reel'}
                  className="flex h-7 w-7 items-center justify-center rounded-md bg-slate-800 text-white hover:bg-[#DF4B38]"
                >
                  {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                </button>
                <button
                  type="button"
                  onClick={() => setIsMuted((m) => !m)}
                  aria-label={isMuted ? 'Unmute Reel' : 'Mute Reel'}
                  className="flex h-7 w-7 items-center justify-center rounded-md bg-slate-800 text-white hover:bg-slate-700"
                >
                  {isMuted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
                </button>
                <span className="ml-1 font-mono-beacon text-[11px] text-slate-300">
                  0:{String(Math.floor(currentSec)).padStart(2, '0')} / 0:20
                </span>
              </div>
              <span className="font-mono-beacon text-[10px] text-[#38BDF8]">9:16</span>
            </div>
          </div>
        </div>
      </div>

      {/* Mode Switcher Pill below phone bezel */}
      <button
        type="button"
        onClick={() => {
          if (mp4Available) {
            setForceStoryboard((prev) => !prev);
          }
        }}
        className="inline-flex items-center gap-1.5 rounded-full border border-slate-700 bg-slate-900/90 px-3 py-1 text-xs font-medium text-slate-200 transition hover:border-[#38BDF8]"
      >
        {mp4Available ? (
          <>
            <Film className="h-3.5 w-3.5 text-[#F59E0B]" />
            {forceStoryboard ? 'Switch to Exported MP4 Reel' : 'View 8-Clip Storyboard'}
          </>
        ) : (
          <>
            <Sparkles className="h-3.5 w-3.5 text-[#38BDF8]" />
            8-Clip Storyboard Preview Active
          </>
        )}
      </button>
    </div>
  );
}
