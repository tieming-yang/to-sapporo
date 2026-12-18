import { useEffect, useRef, useState, type ReactElement } from 'react';
import {
  Check,
  Copy,
  Heart,
  Loader2,
  MapPin,
  MessageCircle,
  Pause,
  Pin,
  Play,
  RotateCcw,
  Share2,
  UserCheck,
  UserPlus,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { BEACON_PINS, type BeaconPin } from '../../data/beaconPins';
import type { CaptionLang } from '../../data/campaignCopy';
import {
  COSMOGRAM_PROFILE,
  COSMOGRAM_UI,
  type CosmogramPost,
  type VideoPlaybackState,
} from '../../data/cosmogramData';
import { shareCampaignLink } from '../../lib/shareCampaign';
import { CosmicVerifiedBadge } from './CosmogramProfileHeader';

interface CosmogramReelsTabProps {
  readonly reelPost: CosmogramPost;
  readonly isLiked: boolean;
  readonly isFollowing: boolean;
  readonly commentCount: number;
  readonly lang: CaptionLang;
  readonly onToggleLike: (postId: string) => void;
  readonly onToggleFollow: () => void;
  readonly onSelectPin: (pinId: BeaconPin['id']) => void;
  readonly onOpenComments: () => void;
  readonly onReelFirstPlayFinished?: () => void;
}

function formatCompactCount(count: number): string {
  if (count >= 1000) {
    return `${(count / 1000).toFixed(1).replace(/\.0$/, '')}K`;
  }
  return String(count);
}

/**
 * Full-bleed mobile-fullscreen REELS theater (and two-column desktop cinema view)
 * presenting the paused, unmuted-on-play 9:16 commercial film + Sapporo coordinates.
 */
export function CosmogramReelsTab({
  reelPost,
  isLiked,
  isFollowing,
  commentCount,
  lang,
  onToggleLike,
  onToggleFollow,
  onSelectPin,
  onOpenComments,
  onReelFirstPlayFinished,
}: CosmogramReelsTabProps): ReactElement {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const copyTimerRef = useRef<number | null>(null);
  const shareTimerRef = useRef<number | null>(null);

  const [playbackState, setPlaybackState] = useState<VideoPlaybackState>('idle');
  const [isMuted, setIsMuted] = useState(false);
  const [captionExpanded, setCaptionExpanded] = useState(false);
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
    if (playbackState === 'playing' || playbackState === 'loading') {
      video.pause();
      setPlaybackState('idle');
      return;
    }
    if (playbackState === 'error') {
      video.load();
    }
    video.muted = isMuted;
    setPlaybackState(video.readyState >= 3 ? 'playing' : 'loading');
    void video.play().catch(() => {
      setPlaybackState(video.error ? 'error' : 'idle');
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
    const text = reelPost.caption[lang];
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

  const totalLikes = reelPost.baseLikes + (isLiked ? 1 : 0);

  return (
    <div className="relative h-[calc(100dvh-105px)] min-h-[540px] w-full overflow-hidden bg-black md:grid md:h-auto md:min-h-0 md:grid-cols-[310px_1fr] md:items-start md:gap-8 md:rounded-2xl md:border md:border-[#262626] md:bg-[#0B0C10] md:p-6 lg:gap-10">
      {/* Fullscreen Mobile Edge-to-Edge Video / Desktop 9:16 Theater Card */}
      <div className="relative h-full w-full overflow-hidden bg-black md:mx-auto md:aspect-[9/16] md:h-auto md:max-w-[310px] md:rounded-2xl md:border md:border-[#363636] md:shadow-[0_18px_50px_rgba(0,0,0,0.65)]">
        <video
          ref={videoRef}
          src={reelPost.mediaSrc}
          poster={reelPost.posterSrc}
          playsInline
          preload="metadata"
          muted={isMuted}
          onWaiting={() =>
            setPlaybackState((s) => (s === 'idle' ? 'idle' : 'loading'))
          }
          onPlaying={() => setPlaybackState('playing')}
          onCanPlay={() =>
            setPlaybackState((s) =>
              s === 'loading' && videoRef.current && !videoRef.current.paused
                ? 'playing'
                : s,
            )
          }
          onEnded={() => {
            onReelFirstPlayFinished?.();
            const video = videoRef.current;
            if (!video) {
              return;
            }
            video.currentTime = 0;
            void video.play().catch(() => {
              setPlaybackState('idle');
            });
          }}
          onPause={() =>
            setPlaybackState((s) => (s === 'error' ? 'error' : 'idle'))
          }
          onError={() => setPlaybackState('error')}
          onClick={handleTogglePlay}
          className="h-full w-full cursor-pointer object-cover"
        />

        {/* Top Left Pinned Pill */}
        <div className="pointer-events-none absolute left-3 top-3 z-20 inline-flex items-center gap-1 rounded-full bg-black/75 px-2.5 py-1 font-mono-beacon text-[10px] font-bold text-[#38BDF8] backdrop-blur">
          <Pin className="h-3 w-3 rotate-45" />
          <span>{COSMOGRAM_UI.pinnedBadge[lang]}</span>
        </div>

        {/* Mobile Top-Right Mute Button */}
        <button
          type="button"
          onClick={handleToggleMute}
          aria-label={isMuted ? 'Unmute Reel' : 'Mute Reel'}
          className="absolute right-3 top-3 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-black/65 text-white backdrop-blur transition hover:bg-black/85 md:hidden"
        >
          {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
        </button>

        {/* Paused Center Play Trigger */}
        {playbackState === 'idle' && (
          <button
            type="button"
            onClick={handleTogglePlay}
            aria-label="Play pinned film with sound"
            className="group absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-black/20 transition hover:bg-black/30"
          >
            <span className="flex h-16 w-16 items-center justify-center rounded-full border border-white/60 bg-black/80 text-white shadow-[0_0_24px_rgba(56,189,248,0.35)] transition group-hover:scale-105 group-hover:bg-[#38BDF8] group-hover:text-black">
              <Play className="ml-0.5 h-7 w-7 fill-current" />
            </span>
            <span className="rounded-full bg-black/80 px-3 py-1 font-mono-beacon text-[11px] font-semibold text-white">
              {COSMOGRAM_UI.watchWithSoundHint[lang]}
            </span>
          </button>
        )}

        {playbackState === 'loading' && (
          <button
            type="button"
            onClick={handleTogglePlay}
            aria-label="Loading video — tap to cancel"
            className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-black/45 backdrop-blur-[1px]"
          >
            <span className="flex h-16 w-16 items-center justify-center rounded-full border border-[#38BDF8]/70 bg-black/80 text-[#38BDF8] shadow-[0_0_24px_rgba(56,189,248,0.35)]">
              <Loader2 className="h-7 w-7 animate-spin" />
            </span>
            <span className="rounded-full bg-black/80 px-3 py-1 font-mono-beacon text-[11px] font-semibold text-white">
              {COSMOGRAM_UI.loadingVideoHint[lang]}
            </span>
          </button>
        )}

        {playbackState === 'error' && (
          <button
            type="button"
            onClick={handleTogglePlay}
            aria-label="Video failed to load — tap to retry"
            className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-black/60"
          >
            <span className="flex h-14 w-14 items-center justify-center rounded-full border border-[#DF4B38] bg-black/80 text-[#DF4B38]">
              <RotateCcw className="h-6 w-6" />
            </span>
            <span className="rounded-full bg-black/80 px-3 py-1 font-mono-beacon text-[11px] font-semibold text-white">
              Tap to retry
            </span>
          </button>
        )}

        {/* Mobile Floating Right-Side IG Reels Action Rail */}
        <div className="absolute bottom-[max(1.5rem,env(safe-area-inset-bottom))] right-3 z-20 flex flex-col items-center gap-5 md:hidden">
          <button
            type="button"
            onClick={() => onToggleLike(reelPost.id)}
            aria-label={isLiked ? 'Unlike Reel' : 'Like Reel'}
            className="flex flex-col items-center gap-1 text-white drop-shadow-[0_2px_6px_rgba(0,0,0,0.85)]"
          >
            <Heart
              className={`h-7 w-7 transition active:scale-90 ${
                isLiked ? 'fill-[#FF3040] text-[#FF3040]' : 'text-white'
              }`}
            />
            <span className="text-[11px] font-semibold">{formatCompactCount(totalLikes)}</span>
          </button>

          <button
            type="button"
            onClick={onOpenComments}
            aria-label="Open comments"
            className="flex flex-col items-center gap-1 text-white drop-shadow-[0_2px_6px_rgba(0,0,0,0.85)]"
          >
            <MessageCircle className="h-7 w-7" />
            <span className="text-[11px] font-semibold">{commentCount}</span>
          </button>

          <button
            type="button"
            onClick={() => void handleCopyCaption()}
            aria-label="Copy dispatch caption"
            className="flex flex-col items-center gap-1 text-white drop-shadow-[0_2px_6px_rgba(0,0,0,0.85)]"
          >
            {copied ? <Check className="h-6 w-6 text-[#38BDF8]" /> : <Copy className="h-6 w-6" />}
            <span className="text-[10px] font-semibold">{copied ? 'Copied' : 'Copy'}</span>
          </button>

          <button
            type="button"
            onClick={() => void handleShare()}
            aria-label="Share Reel"
            className="flex flex-col items-center gap-1 text-white drop-shadow-[0_2px_6px_rgba(0,0,0,0.85)]"
          >
            {shareState === 'copied' ? (
              <>
                <Check className="h-7 w-7 text-[#38BDF8]" />
                <span className="text-[10px] font-semibold text-[#38BDF8]">Copied</span>
              </>
            ) : (
              <>
                <Share2 className="h-7 w-7" />
                <span className="text-[10px] font-semibold">Share</span>
              </>
            )}
          </button>
        </div>

        {/* Mobile Floating Bottom-Left Reels Author & Caption Overlay */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-black/92 via-black/60 to-transparent px-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-20 pr-16 md:hidden">
          <div className="pointer-events-auto space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <img
                src={COSMOGRAM_PROFILE.avatarSrc}
                alt=""
                className="h-8 w-8 rounded-full border border-white/60 object-cover object-top"
              />
              <span className="text-sm font-bold text-white drop-shadow">
                @{COSMOGRAM_PROFILE.handle}
              </span>
              <CosmicVerifiedBadge size="sm" />
              <button
                type="button"
                onClick={onToggleFollow}
                className={`inline-flex h-6 items-center gap-1 rounded-md px-2.5 text-[11px] font-semibold transition ${
                  isFollowing
                    ? 'border border-white/40 bg-black/50 text-white'
                    : 'border border-white/70 bg-black/40 text-white'
                }`}
              >
                {isFollowing ? (
                  <>
                    <UserCheck className="h-3 w-3" />
                    <span>{COSMOGRAM_UI.followingBtn[lang]}</span>
                  </>
                ) : (
                  <>
                    <UserPlus className="h-3 w-3" />
                    <span>{COSMOGRAM_UI.followBtn[lang]}</span>
                  </>
                )}
              </button>
            </div>

            {reelPost.beaconPinId && (
              <button
                type="button"
                onClick={() => onSelectPin(reelPost.beaconPinId!)}
                className="inline-flex items-center gap-1 rounded-full bg-black/55 px-2.5 py-0.5 text-[11px] font-semibold text-[#38BDF8] backdrop-blur-sm"
              >
                <MapPin className="h-3 w-3" />
                <span>{reelPost.location[lang]}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setCaptionExpanded((prev) => !prev)}
              className="block w-full text-left"
            >
              <p
                className={`whitespace-pre-line text-[13px] leading-snug text-white/95 drop-shadow ${
                  captionExpanded ? 'max-h-[34dvh] overflow-y-auto' : 'line-clamp-2'
                }`}
              >
                {reelPost.caption[lang]}
              </p>
              <span className="mt-0.5 inline-block text-[11px] font-semibold text-[#A8A8A8]">
                {captionExpanded ? 'less' : 'more'}
              </span>
            </button>
          </div>
        </div>

        {/* Desktop-Only Bottom Transport Bar Inside 9:16 Card */}
        <div className="absolute inset-x-0 bottom-0 z-20 hidden items-center justify-between bg-gradient-to-t from-black/90 via-black/55 to-transparent px-3 pb-3 pt-8 md:flex">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleTogglePlay}
              aria-label={
                playbackState === 'playing' || playbackState === 'loading'
                  ? 'Pause Reel'
                  : 'Play Reel'
              }
              className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur transition hover:bg-[#38BDF8] hover:text-black"
            >
              {playbackState === 'loading' ? (
                <Loader2 className="h-4 w-4 animate-spin text-[#38BDF8]" />
              ) : playbackState === 'playing' ? (
                <Pause className="h-4 w-4" />
              ) : (
                <Play className="ml-0.5 h-4 w-4" />
              )}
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

      {/* Desktop Dispatch Details & Sapporo Coordinate Shortcuts */}
      <div className="hidden flex-col justify-between space-y-5 md:flex">
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#262626] pb-3">
            <div>
              <p className="font-mono-beacon text-[11px] font-bold uppercase tracking-wider text-[#38BDF8]">
                {reelPost.solTimestamp} · 9:16 REEL
              </p>
              <h2 className="mt-1 text-xl font-bold text-white">
                {reelPost.location[lang]}
              </h2>
            </div>
          </div>

          <p className="whitespace-pre-line text-[15px] leading-relaxed text-[#E5E5E5]">
            {reelPost.caption[lang]}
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
                {totalLikes.toLocaleString('en-US')} {COSMOGRAM_UI.likesSuffix[lang]}
              </span>
            </button>

            <button
              type="button"
              onClick={onOpenComments}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#262626] bg-[#141414] px-3 py-2 text-xs font-semibold text-[#F5F5F5] transition hover:border-[#38BDF8]"
            >
              <MessageCircle className="h-4 w-4" />
              <span>{commentCount} Comments</span>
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
                    {pin.title}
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
