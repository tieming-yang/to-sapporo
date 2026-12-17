import { useEffect, useRef, useState, type ReactElement } from 'react';
import {
  Check,
  Copy,
  Heart,
  Languages,
  MapPin,
  Pause,
  Pin,
  Play,
  Share2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { BEACON_PINS, type BeaconPin } from '../../data/beaconPins';
import {
  COSMOGRAM_UI,
  resolveCosmogramText,
  resolveDynamicVisitorText,
  type CosmogramPost,
  type TranslationMode,
} from '../../data/cosmogramData';
import type { CaptionLang } from '../../data/campaignCopy';
import { shareCampaignLink } from '../../lib/shareCampaign';

interface CosmogramReelsTabProps {
  readonly reelPost: CosmogramPost;
  readonly isLiked: boolean;
  readonly mode: TranslationMode;
  readonly decodeProgress: number;
  readonly onToggleLike: (postId: string) => void;
  readonly onSelectPin: (pinId: BeaconPin['id']) => void;
  readonly onTranslateTo: (lang: CaptionLang) => void;
  readonly onResetToAlien: () => void;
}

/**
 * Dedicated REELS tab presenting the 9:16 commercial film paused and unmuted by default
 * alongside its 4-language storytelling dispatch and Sapporo scene coordinates.
 */
export function CosmogramReelsTab({
  reelPost,
  isLiked,
  mode,
  decodeProgress,
  onToggleLike,
  onSelectPin,
  onTranslateTo,
  onResetToAlien,
}: CosmogramReelsTabProps): ReactElement {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const copyTimerRef = useRef<number | null>(null);
  const shareTimerRef = useRef<number | null>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [copied, setCopied] = useState(false);
  const [shareState, setShareState] = useState<'idle' | 'copied'>('idle');

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      if (shareTimerRef.current !== null) {
        window.clearTimeout(shareTimerRef.current);
      }
    };
  }, []);

  const handleTogglePlay = (): void => {
    const video = videoRef.current;
    if (!video) {
      return;
    }
    if (isPlaying) {
      video.pause();
      setIsPlaying(false);
      return;
    }
    video.muted = isMuted;
    setIsPlaying(true);
    void video.play().catch(() => {
      setIsPlaying(false);
    });
  };

  const handleToggleMute = (): void => {
    const nextMuted = !isMuted;
    if (videoRef.current) {
      videoRef.current.muted = nextMuted;
    }
    setIsMuted(nextMuted);
  };

  const handleCopyCaption = async (): Promise<void> => {
    const text = resolveCosmogramText(reelPost.caption, mode, decodeProgress);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const handleShare = async (): Promise<void> => {
    const outcome = await shareCampaignLink({
      title: 'From everywhere, to Sapporo. — 20s Reel by @gx089.442b',
      text: '"To Sapporo, my fellow travellers." Watch @gx089.442b’s 20-second winter dispatch.',
    });
    if (outcome.status === 'copied') {
      setShareState('copied');
      if (shareTimerRef.current !== null) {
        window.clearTimeout(shareTimerRef.current);
      }
      shareTimerRef.current = window.setTimeout(() => setShareState('idle'), 1800);
    }
  };

  const t = (copy: Parameters<typeof resolveCosmogramText>[0]): string =>
    resolveCosmogramText(copy, mode, decodeProgress);

  return (
    <div className="grid items-start gap-8 rounded-2xl border border-[#262626] bg-[#0B0C10] p-4 sm:p-6 md:grid-cols-[310px_1fr] lg:gap-10">
      {/* 9:16 Theater Reel Player (Paused + Unmuted by Default) */}
      <div className="mx-auto w-full max-w-[310px]">
        <div className="relative aspect-[9/16] overflow-hidden rounded-2xl border border-[#363636] bg-black shadow-[0_18px_50px_rgba(0,0,0,0.65)]">
          <video
            ref={videoRef}
            src={`${reelPost.mediaSrc}#t=0.001`}
            loop
            playsInline
            preload="auto"
            muted={isMuted}
            onClick={handleTogglePlay}
            className="h-full w-full cursor-pointer object-cover"
          />

          <div className="pointer-events-none absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-black/75 px-2.5 py-1 font-mono-beacon text-[10px] font-bold text-[#38BDF8] backdrop-blur">
            <Pin className="h-3 w-3 rotate-45" />
            <span>{t(COSMOGRAM_UI.pinnedBadge)}</span>
          </div>

          {!isPlaying && (
            <button
              type="button"
              onClick={handleTogglePlay}
              aria-label="Play pinned film with sound"
              className="group absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/25 transition hover:bg-black/35"
            >
              <span className="flex h-16 w-16 items-center justify-center rounded-full border border-white/60 bg-black/80 text-white shadow-[0_0_24px_rgba(56,189,248,0.35)] transition group-hover:scale-105 group-hover:bg-[#38BDF8] group-hover:text-black">
                <Play className="ml-0.5 h-7 w-7 fill-current" />
              </span>
              <span className="rounded-full bg-black/80 px-3 py-1 font-mono-beacon text-[11px] font-semibold text-white">
                {t(COSMOGRAM_UI.watchWithSoundHint)}
              </span>
            </button>
          )}

          <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-black/90 via-black/55 to-transparent px-3 pb-3 pt-8">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleTogglePlay}
                aria-label={isPlaying ? 'Pause Reel' : 'Play Reel'}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur transition hover:bg-[#38BDF8] hover:text-black"
              >
                {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="ml-0.5 h-4 w-4" />}
              </button>
              <button
                type="button"
                onClick={handleToggleMute}
                aria-label={isMuted ? 'Unmute Reel' : 'Mute Reel'}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur transition hover:bg-[#38BDF8] hover:text-black"
              >
                {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
              </button>
              <span className="font-mono-beacon text-[11px] text-white/80">0:20</span>
            </div>

            <button
              type="button"
              onClick={() => void handleShare()}
              className="inline-flex h-8 items-center gap-1.5 rounded-full bg-[#38BDF8] px-3 text-xs font-bold text-black transition hover:bg-white"
            >
              {shareState === 'copied' ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Share2 className="h-3.5 w-3.5" />
                  <span>Share</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Dispatch Details & Sapporo Coordinate Shortcuts */}
      <div className="flex flex-col justify-between space-y-5">
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#262626] pb-3">
            <div>
              <p className="font-mono-beacon text-[11px] font-bold uppercase tracking-wider text-[#38BDF8]">
                {reelPost.solTimestamp} · 9:16 REEL
              </p>
              <h2 className="mt-1 text-xl font-bold text-white">
                {t(reelPost.location)}
              </h2>
            </div>

            <button
              type="button"
              onClick={() =>
                mode.kind === 'alien' ? onTranslateTo('en') : onResetToAlien()
              }
              className="inline-flex items-center gap-1.5 rounded-full border border-[#363636] bg-[#141720] px-3 py-1.5 text-xs font-semibold text-white transition hover:border-[#38BDF8]"
            >
              <Languages className="h-3.5 w-3.5 text-[#38BDF8]" />
              <span>
                {mode.kind === 'alien'
                  ? COSMOGRAM_UI.translateAllCta
                  : COSMOGRAM_UI.seeOriginal[mode.lang]}
              </span>
            </button>
          </div>

          <p className="whitespace-pre-line text-sm leading-relaxed text-[#E5E5E5] sm:text-[15px]">
            {t(reelPost.caption)}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => onToggleLike(reelPost.id)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition ${
                isLiked
                  ? 'border-[#FF3040]/50 bg-[#FF3040]/15 text-[#FF3040]'
                  : 'border-[#262626] bg-[#141414] text-white hover:border-[#404040]'
              }`}
            >
              <Heart className={`h-4 w-4 ${isLiked ? 'fill-[#FF3040]' : ''}`} />
              <span>
                {(reelPost.baseLikes + (isLiked ? 1 : 0)).toLocaleString('en-US')}{' '}
                {t(COSMOGRAM_UI.likesSuffix)}
              </span>
            </button>

            <button
              type="button"
              onClick={() => void handleCopyCaption()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#262626] bg-[#141414] px-3 py-2 text-xs font-semibold text-[#F5F5F5] transition hover:border-[#38BDF8]"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#38BDF8]" />
                  <span>Caption Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copy Dispatch</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Filmed Coordinate Spots */}
        <div className="border-t border-[#262626] pt-4">
          <p className="font-mono-beacon text-[11px] font-bold uppercase tracking-wider text-[#A8A8A8]">
            FILMING BEACON COORDINATES
          </p>
          <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
            {BEACON_PINS.slice(0, 4).map((pin) => (
              <button
                key={pin.id}
                type="button"
                onClick={() => onSelectPin(pin.id)}
                className="flex items-start justify-between gap-2 rounded-xl border border-[#262626] bg-[#121212] p-3 text-left transition hover:border-[#38BDF8]/70 hover:bg-[#161B26]"
              >
                <div className="min-w-0">
                  <p className="font-mono-beacon text-[10px] font-bold text-[#38BDF8]">
                    {pin.pinNumber} · {pin.coordinates}
                  </p>
                  <p className="mt-0.5 truncate text-xs font-semibold text-white">
                    {resolveDynamicVisitorText(pin.title, mode, decodeProgress)}
                  </p>
                </div>
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#A8A8A8]" />
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
