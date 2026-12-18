import {
  useEffect,
  useRef,
  useState,
  type ReactElement,
  type SyntheticEvent,
  type TouchEvent,
} from 'react';
import {
  ArrowLeft,
  Bookmark,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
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
  X,
} from 'lucide-react';
import {
  COSMOGRAM_PROFILE,
  COSMOGRAM_UI,
  type CosmogramPost,
  type VideoPlaybackState,
} from '../../data/cosmogramData';
import type { CaptionLang } from '../../data/campaignCopy';
import type { BeaconPin } from '../../data/beaconPins';
import type { CommentInput, VisitorComment } from '../../data/cosmogramStorage';
import { shareCampaignLink } from '../../lib/shareCampaign';
import { CosmicVerifiedBadge } from './CosmogramProfileHeader';

interface CosmogramPostModalProps {
  readonly post: CosmogramPost;
  readonly postIndex: number;
  readonly totalPosts: number;
  readonly hasPrev: boolean;
  readonly hasNext: boolean;
  readonly isLiked: boolean;
  readonly isSaved: boolean;
  readonly isFollowing: boolean;
  readonly userComments: readonly VisitorComment[];
  readonly lang: CaptionLang;
  readonly onPrev: () => void;
  readonly onNext: () => void;
  readonly onClose: () => void;
  readonly onToggleLike: (postId: string, forceLike?: boolean) => void;
  readonly onToggleSave: (postId: string) => void;
  readonly onToggleFollow: () => void;
  readonly onJumpToBeaconPin: (pinId: BeaconPin['id']) => void;
  readonly onSubmitComment: (postId: string, input: CommentInput) => string | null;
  readonly onReelFirstPlayFinished?: () => void;
}

interface PostModalBodyProps {
  readonly post: CosmogramPost;
  readonly postIndex: number;
  readonly totalPosts: number;
  readonly hasPrev: boolean;
  readonly hasNext: boolean;
  readonly isLiked: boolean;
  readonly isSaved: boolean;
  readonly isFollowing: boolean;
  readonly userComments: readonly VisitorComment[];
  readonly lang: CaptionLang;
  readonly onPrev: () => void;
  readonly onNext: () => void;
  readonly onToggleLike: (postId: string, forceLike?: boolean) => void;
  readonly onToggleSave: (postId: string) => void;
  readonly onToggleFollow: () => void;
  readonly onJumpToBeaconPin: (pinId: BeaconPin['id']) => void;
  readonly onSubmitComment: (postId: string, input: CommentInput) => string | null;
  readonly onReelFirstPlayFinished?: () => void;
  readonly onClose: () => void;
}

function formatCompactCount(count: number): string {
  if (count >= 1000) {
    return `${(count / 1000).toFixed(1).replace(/\.0$/, '')}K`;
  }
  return String(count);
}

function PostModalBody({
  post,
  postIndex,
  totalPosts,
  hasPrev,
  hasNext,
  isLiked,
  isSaved,
  isFollowing,
  userComments,
  lang,
  onPrev,
  onNext,
  onToggleLike,
  onToggleSave,
  onToggleFollow,
  onJumpToBeaconPin,
  onSubmitComment,
  onReelFirstPlayFinished,
  onClose,
}: PostModalBodyProps): ReactElement {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const desktopCommentInputRef = useRef<HTMLInputElement | null>(null);
  const heartTimerRef = useRef<number | null>(null);
  const shareTimerRef = useRef<number | null>(null);
  const lastTapMsRef = useRef<number>(0);
  const touchStartYRef = useRef<number | null>(null);
  const touchStartXRef = useRef<number | null>(null);

  const [playbackState, setPlaybackState] = useState<VideoPlaybackState>('idle');
  const [isMuted, setIsMuted] = useState(false);
  const [heartBurstCount, setHeartBurstCount] = useState(0);
  const [showHeartOverlay, setShowHeartOverlay] = useState(false);
  const [shareState, setShareState] = useState<'idle' | 'copied'>('idle');
  const [captionExpanded, setCaptionExpanded] = useState(false);
  const [mobileCommentsOpen, setMobileCommentsOpen] = useState(false);
  const [authorHandle, setAuthorHandle] = useState('');
  const [commentText, setCommentText] = useState('');
  const [commentError, setCommentError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (heartTimerRef.current !== null) {
        window.clearTimeout(heartTimerRef.current);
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

  const triggerHeartLike = (): void => {
    onToggleLike(post.id, true);
    setHeartBurstCount((prev) => prev + 1);
    setShowHeartOverlay(true);
    if (heartTimerRef.current !== null) {
      window.clearTimeout(heartTimerRef.current);
    }
    heartTimerRef.current = window.setTimeout(() => setShowHeartOverlay(false), 700);
  };

  const handleImageTap = (): void => {
    const now = Date.now();
    if (now - lastTapMsRef.current < 320) {
      triggerHeartLike();
      lastTapMsRef.current = 0;
      return;
    }
    lastTapMsRef.current = now;
  };

  const handleStageTouchStart = (ev: TouchEvent<HTMLDivElement>): void => {
    if (mobileCommentsOpen) {
      return;
    }
    const touch = ev.touches[0];
    if (!touch) {
      return;
    }
    touchStartYRef.current = touch.clientY;
    touchStartXRef.current = touch.clientX;
  };

  const handleStageTouchEnd = (ev: TouchEvent<HTMLDivElement>): void => {
    if (mobileCommentsOpen) {
      return;
    }
    const startY = touchStartYRef.current;
    const startX = touchStartXRef.current;
    touchStartYRef.current = null;
    touchStartXRef.current = null;
    if (startY === null || startX === null) {
      return;
    }
    const touch = ev.changedTouches[0];
    if (!touch) {
      return;
    }
    const dy = touch.clientY - startY;
    const dx = touch.clientX - startX;
    if (Math.abs(dy) > 55 && Math.abs(dy) > Math.abs(dx) * 1.2) {
      if (dy < 0 && hasNext) {
        onNext();
      } else if (dy > 0 && hasPrev) {
        onPrev();
      }
    }
  };

  const handleShare = async (): Promise<void> => {
    const outcome = await shareCampaignLink({
      title: `Cosmogram (@${COSMOGRAM_PROFILE.handle}) — ${post.location.en}`,
      text: post.caption.en.split('\n')[0] ?? 'From everywhere, to Sapporo.',
    });
    if (outcome.status === 'copied') {
      setShareState('copied');
      if (shareTimerRef.current !== null) {
        window.clearTimeout(shareTimerRef.current);
      }
      shareTimerRef.current = window.setTimeout(() => setShareState('idle'), 1800);
    }
  };

  const handleCommentSubmit = (ev: SyntheticEvent<HTMLFormElement>): void => {
    ev.preventDefault();
    const err = onSubmitComment(post.id, {
      authorHandle: authorHandle.trim() || undefined,
      text: commentText,
    });
    if (err) {
      setCommentError(err);
      return;
    }
    setCommentError(null);
    setCommentText('');
  };

  const rawLikes = post.baseLikes + (isLiked ? 1 : 0);
  const totalLikes = rawLikes.toLocaleString('en-US');
  const totalComments = post.comments.length + userComments.length;

  return (
    <div className="relative flex h-[100dvh] w-[100dvw] flex-col overflow-hidden bg-black text-[#F5F5F5] md:h-[min(86dvh,720px)] md:w-full md:max-w-5xl md:flex-row md:rounded-xl md:border md:border-[#262626] md:bg-[#121212] md:shadow-2xl">
      {/* Media Viewport (Full-Bleed 100dvh Reels on Mobile, Split Stage on Desktop) */}
      <div
        onTouchStart={handleStageTouchStart}
        onTouchEnd={handleStageTouchEnd}
        className="relative flex h-full w-full flex-1 items-center justify-center overflow-hidden bg-black"
      >
        {post.mediaKind === 'video' ? (
          <div className="relative flex h-full w-full items-center justify-center bg-black">
            <video
              ref={videoRef}
              src={post.mediaSrc}
              poster={post.posterSrc}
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
              className="h-full w-full cursor-pointer object-cover md:h-auto md:max-h-[min(86dvh,720px)] md:w-auto md:object-contain"
            />

            {playbackState === 'idle' && (
              <button
                type="button"
                onClick={handleTogglePlay}
                aria-label="Play pinned film with sound"
                className="group absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-black/20 transition hover:bg-black/30"
              >
                <span className="flex h-16 w-16 items-center justify-center rounded-full border border-white/60 bg-black/75 text-white shadow-[0_0_24px_rgba(56,189,248,0.35)] backdrop-blur transition group-hover:scale-105 group-hover:border-[#38BDF8] group-hover:bg-[#38BDF8] group-hover:text-black">
                  <Play className="ml-0.5 h-7 w-7 fill-current" />
                </span>
                <span className="rounded-full bg-black/75 px-3 py-1 font-mono-beacon text-[11px] font-semibold text-white backdrop-blur">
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

            {/* Desktop Video Controls */}
            <div className="absolute bottom-3 right-3 z-20 hidden items-center gap-2 md:flex">
              <button
                type="button"
                onClick={handleTogglePlay}
                aria-label={
                  playbackState === 'playing' || playbackState === 'loading'
                    ? 'Pause Reel'
                    : 'Play Reel'
                }
                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/25 bg-black/75 text-white backdrop-blur transition hover:border-[#38BDF8]"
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
                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/25 bg-black/75 text-white backdrop-blur transition hover:border-[#38BDF8]"
              >
                {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
              </button>
            </div>
          </div>
        ) : (
          <div
            onDoubleClick={triggerHeartLike}
            onClick={handleImageTap}
            className="relative flex h-full w-full cursor-pointer select-none items-center justify-center bg-black"
          >
            <img
              src={post.mediaSrc}
              alt={post.alt}
              draggable={false}
              className="h-full w-full object-cover object-top md:h-auto md:max-h-[min(86dvh,720px)] md:w-auto md:object-contain"
            />
            {showHeartOverlay && (
              <div
                key={heartBurstCount}
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center"
              >
                <Heart className="h-24 w-24 fill-white text-white drop-shadow-[0_6px_24px_rgba(0,0,0,0.6)] ig-heart-burst" />
              </div>
            )}
          </div>
        )}

        {/* Mobile Fullscreen Reels Top Chrome */}
        <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-center justify-between bg-gradient-to-b from-black/75 via-black/30 to-transparent px-3 pb-8 pt-[max(0.75rem,env(safe-area-inset-top))] md:hidden">
          <div className="pointer-events-auto flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              aria-label="Back to profile grid"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-1.5 drop-shadow">
              <span className="text-sm font-bold text-white">Reels</span>
              <span className="font-mono-beacon text-[11px] text-white/80">
                {postIndex + 1}/{totalPosts}
              </span>
              {post.pinned && (
                <span className="inline-flex items-center gap-0.5 rounded-full bg-black/65 px-2 py-0.5 font-mono-beacon text-[9px] font-bold text-[#38BDF8]">
                  <Pin className="h-2.5 w-2.5 rotate-45" />
                  <span>{COSMOGRAM_UI.pinnedBadge[lang]}</span>
                </span>
              )}
            </div>
          </div>

          {post.mediaKind === 'video' && (
            <div className="pointer-events-auto flex items-center gap-2">
              <button
                type="button"
                onClick={handleToggleMute}
                aria-label={isMuted ? 'Unmute Reel' : 'Mute Reel'}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur"
              >
                {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
              </button>
            </div>
          )}
        </div>

        {/* Mobile Floating Right-Side Reels Action Rail */}
        <div className="absolute bottom-[max(1.5rem,env(safe-area-inset-bottom))] right-3 z-20 flex flex-col items-center gap-4 md:hidden">
          <div className="flex flex-col items-center gap-1">
            {hasPrev && (
              <button
                type="button"
                onClick={onPrev}
                aria-label="Previous post"
                className="flex h-7 w-7 items-center justify-center rounded-full bg-black/55 text-white/90 backdrop-blur"
              >
                <ChevronUp className="h-4 w-4" />
              </button>
            )}
            {hasNext && (
              <button
                type="button"
                onClick={onNext}
                aria-label="Next post"
                className="flex h-7 w-7 items-center justify-center rounded-full bg-black/55 text-white/90 backdrop-blur"
              >
                <ChevronDown className="h-4 w-4" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => onToggleLike(post.id)}
            aria-label={isLiked ? 'Unlike post' : 'Like post'}
            aria-pressed={isLiked}
            className="flex flex-col items-center gap-1 text-white drop-shadow-[0_2px_6px_rgba(0,0,0,0.85)]"
          >
            <Heart
              className={`h-7 w-7 transition active:scale-90 ${
                isLiked ? 'fill-[#FF3040] text-[#FF3040]' : 'text-white'
              }`}
            />
            <span className="text-[11px] font-semibold">{formatCompactCount(rawLikes)}</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileCommentsOpen(true)}
            aria-label="Open comments"
            className="flex flex-col items-center gap-1 text-white drop-shadow-[0_2px_6px_rgba(0,0,0,0.85)]"
          >
            <MessageCircle className="h-7 w-7" />
            <span className="text-[11px] font-semibold">{totalComments}</span>
          </button>

          <button
            type="button"
            onClick={() => void handleShare()}
            aria-label="Share post"
            className="flex flex-col items-center gap-1 text-white drop-shadow-[0_2px_6px_rgba(0,0,0,0.85)]"
          >
            {shareState === 'copied' ? (
              <>
                <Check className="h-6 w-6 text-[#38BDF8]" />
                <span className="text-[10px] font-semibold text-[#38BDF8]">Copied</span>
              </>
            ) : (
              <>
                <Share2 className="h-6 w-6" />
                <span className="text-[10px] font-semibold">Share</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => onToggleSave(post.id)}
            aria-label={isSaved ? 'Remove bookmark' : 'Save post'}
            aria-pressed={isSaved}
            className="flex flex-col items-center gap-1 text-white drop-shadow-[0_2px_6px_rgba(0,0,0,0.85)]"
          >
            <Bookmark className={`h-6 w-6 ${isSaved ? 'fill-white text-white' : 'text-white'}`} />
          </button>
        </div>

        {/* Mobile Floating Bottom-Left Reels Caption Overlay */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-black/92 via-black/60 to-transparent px-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-24 pr-16 md:hidden">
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

            {post.beaconPinId ? (
              <button
                type="button"
                onClick={() => onJumpToBeaconPin(post.beaconPinId!)}
                className="inline-flex max-w-full items-center gap-1 rounded-full bg-black/55 px-2.5 py-0.5 text-[11px] font-semibold text-[#38BDF8] backdrop-blur-sm"
              >
                <MapPin className="h-3 w-3 shrink-0" />
                <span className="truncate">{post.location[lang]}</span>
              </button>
            ) : (
              <p className="text-[11px] font-medium text-white/80 drop-shadow">
                {post.location[lang]}
              </p>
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
                {post.caption[lang]}
              </p>
              <span className="mt-0.5 inline-block text-[11px] font-semibold text-[#A8A8A8]">
                {captionExpanded ? 'less' : 'more'}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Slide-Up Comments Drawer */}
      {mobileCommentsOpen && (
        <div
          className="absolute inset-0 z-30 flex flex-col justify-end bg-black/55 backdrop-blur-[2px] md:hidden"
          onClick={(ev) => {
            if (ev.target === ev.currentTarget) {
              setMobileCommentsOpen(false);
            }
          }}
        >
          <div className="flex max-h-[72dvh] flex-col rounded-t-2xl border-t border-[#262626] bg-[#121212] text-[#F5F5F5]">
            <div className="flex flex-col items-center border-b border-[#262626] px-4 pb-3 pt-2">
              <span aria-hidden="true" className="mb-2 h-1 w-9 rounded-full bg-[#404040]" />
              <div className="flex w-full items-center justify-between">
                <span className="text-sm font-bold text-white">
                  Comments ({totalComments})
                </span>
                <button
                  type="button"
                  onClick={() => setMobileCommentsOpen(false)}
                  aria-label="Close comments"
                  className="flex h-7 w-7 items-center justify-center rounded-full bg-[#262626] text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 space-y-3.5 overflow-y-auto px-4 py-3 text-[13px]">
              {post.comments.map((comment) => (
                <div key={comment.id} className="space-y-0.5">
                  <p className="text-[#E5E5E5]">
                    <span className="mr-1.5 inline-flex items-center gap-1 font-semibold text-white">
                      @{comment.authorHandle}
                      {comment.isVerified && <CosmicVerifiedBadge size="sm" />}
                    </span>
                    <span>{comment.text[lang]}</span>
                  </p>
                  <span className="block font-mono-beacon text-[10px] text-[#737373]">
                    {comment.timeAgo}
                  </span>
                </div>
              ))}

              {userComments.map((comment) => (
                <div key={comment.id} className="space-y-0.5 border-l-2 border-[#38BDF8]/60 pl-2.5">
                  <p className="text-[#F5F5F5]">
                    <span className="mr-1.5 font-semibold text-[#38BDF8]">
                      @{comment.authorHandle}
                    </span>
                    <span>{comment.text}</span>
                  </p>
                  <span className="block font-mono-beacon text-[10px] text-[#737373]">
                    Just now · Visitor comment
                  </span>
                </div>
              ))}
            </div>

            <form
              onSubmit={handleCommentSubmit}
              className="space-y-1.5 border-t border-[#262626] bg-[#121212] px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
            >
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  maxLength={20}
                  value={authorHandle}
                  onChange={(ev) => setAuthorHandle(ev.target.value)}
                  placeholder="@handle"
                  aria-label="Your handle (optional)"
                  className="w-24 shrink-0 rounded bg-[#1C1C1C] px-2.5 py-2 text-xs text-[#F5F5F5] placeholder:text-[#737373] focus:outline-none focus:ring-1 focus:ring-[#38BDF8]"
                />
                <input
                  type="text"
                  maxLength={140}
                  value={commentText}
                  onChange={(ev) => {
                    setCommentText(ev.target.value);
                    if (commentError) {
                      setCommentError(null);
                    }
                  }}
                  placeholder={COSMOGRAM_UI.commentPlaceholder[lang]}
                  aria-label="Add a comment"
                  className="min-w-0 flex-1 rounded bg-[#1C1C1C] px-3 py-2 text-xs text-[#F5F5F5] placeholder:text-[#737373] focus:outline-none focus:ring-1 focus:ring-[#38BDF8]"
                />
                <button
                  type="submit"
                  disabled={!commentText.trim()}
                  className="shrink-0 rounded bg-[#0095F6] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#1877F2] disabled:opacity-40"
                >
                  {COSMOGRAM_UI.postCommentBtn[lang]}
                </button>
              </div>
              {commentError && (
                <p className="text-[11px] font-medium text-[#FCA5A5]" role="alert">
                  {commentError}
                </p>
              )}
            </form>
          </div>
        </div>
      )}

      {/* Desktop Right Rail (Split-Pane Lightbox on md+) */}
      <div className="hidden min-h-0 w-[390px] shrink-0 flex-col border-l border-[#262626] bg-[#121212] md:flex">
        <div className="flex items-center justify-between gap-2 border-b border-[#262626] px-4 py-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="rounded-full p-[1.5px] cosmogram-story-ring">
              <img
                src={COSMOGRAM_PROFILE.avatarSrc}
                alt=""
                className="h-8 w-8 rounded-full bg-black object-cover object-top"
              />
            </span>
            <div className="min-w-0">
              <div className="flex items-center gap-1">
                <span className="truncate text-xs font-semibold text-white">
                  @{COSMOGRAM_PROFILE.handle}
                </span>
                <CosmicVerifiedBadge size="sm" />
                {post.pinned && (
                  <span className="ml-1 rounded bg-[#38BDF8]/15 px-1.5 py-0.5 font-mono-beacon text-[9px] font-bold text-[#38BDF8]">
                    {COSMOGRAM_UI.pinnedBadge[lang]}
                  </span>
                )}
              </div>
              {post.beaconPinId ? (
                <button
                  type="button"
                  onClick={() => onJumpToBeaconPin(post.beaconPinId!)}
                  className="inline-flex max-w-full items-center gap-1 truncate text-[11px] text-[#38BDF8] hover:underline"
                >
                  <MapPin className="h-3 w-3 shrink-0" />
                  <span className="truncate">{post.location[lang]}</span>
                </button>
              ) : (
                <p className="truncate text-[11px] text-[#A8A8A8]">{post.location[lang]}</p>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close post lightbox"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#A8A8A8] transition hover:bg-[#262626] hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto px-4 py-3.5 text-[13px] leading-relaxed">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono-beacon text-[10px] font-semibold text-[#A8A8A8]">
              {post.solTimestamp}
            </span>
          </div>

          <div className="flex items-start gap-2.5">
            <img
              src={COSMOGRAM_PROFILE.avatarSrc}
              alt=""
              className="mt-0.5 h-7 w-7 shrink-0 rounded-full object-cover object-top"
            />
            <div className="min-w-0 flex-1 space-y-2">
              <p className="whitespace-pre-line text-[#F5F5F5]">
                <span className="mr-1.5 font-semibold text-white">
                  @{COSMOGRAM_PROFILE.handle}
                </span>
                {post.caption[lang]}
              </p>
            </div>
          </div>

          <hr className="border-[#262626]" />

          <div className="space-y-3">
            {post.comments.map((comment) => (
              <div key={comment.id} className="space-y-0.5">
                <p className="text-[#E5E5E5]">
                  <span className="mr-1.5 inline-flex items-center gap-1 font-semibold text-white">
                    @{comment.authorHandle}
                    {comment.isVerified && <CosmicVerifiedBadge size="sm" />}
                  </span>
                  <span>{comment.text[lang]}</span>
                </p>
                <div className="flex items-center gap-2 font-mono-beacon text-[10px] text-[#737373]">
                  <span>{comment.timeAgo}</span>
                  {comment.authorBadge && (
                    <span className="rounded bg-[#1F2937] px-1.5 py-0.2 text-[#38BDF8]">
                      {comment.authorBadge}
                    </span>
                  )}
                </div>
              </div>
            ))}

            {userComments.map((comment) => (
              <div key={comment.id} className="space-y-0.5 border-l-2 border-[#38BDF8]/60 pl-2.5">
                <p className="text-[#F5F5F5]">
                  <span className="mr-1.5 font-semibold text-[#38BDF8]">
                    @{comment.authorHandle}
                  </span>
                  <span>{comment.text}</span>
                </p>
                <span className="block font-mono-beacon text-[10px] text-[#737373]">
                  Just now · Visitor comment
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="border-t border-[#262626] bg-[#121212] px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3.5">
              <button
                type="button"
                onClick={() => onToggleLike(post.id)}
                aria-label={isLiked ? 'Unlike post' : 'Like post'}
                aria-pressed={isLiked}
                className="text-white transition hover:scale-110 active:scale-95"
              >
                <Heart
                  className={`h-6 w-6 ${
                    isLiked ? 'fill-[#FF3040] text-[#FF3040]' : 'text-[#F5F5F5]'
                  }`}
                />
              </button>
              <button
                type="button"
                onClick={() => desktopCommentInputRef.current?.focus()}
                aria-label="Focus comment input"
                className="text-[#F5F5F5] transition hover:text-[#A8A8A8]"
              >
                <MessageCircle className="h-6 w-6" />
              </button>
              <button
                type="button"
                onClick={() => void handleShare()}
                aria-label="Share post"
                className="inline-flex items-center gap-1 text-[#F5F5F5] transition hover:text-[#38BDF8]"
              >
                {shareState === 'copied' ? (
                  <>
                    <Check className="h-5 w-5 text-[#38BDF8]" />
                    <span className="text-[11px] font-semibold text-[#38BDF8]">Copied</span>
                  </>
                ) : (
                  <Share2 className="h-5 w-5" />
                )}
              </button>
            </div>

            <button
              type="button"
              onClick={() => onToggleSave(post.id)}
              aria-label={isSaved ? 'Remove bookmark' : 'Save post'}
              aria-pressed={isSaved}
              className="text-[#F5F5F5] transition hover:text-[#F59E0B]"
            >
              <Bookmark
                className={`h-6 w-6 ${
                  isSaved ? 'fill-[#F5F5F5] text-[#F5F5F5]' : 'text-[#F5F5F5]'
                }`}
              />
            </button>
          </div>

          <p className="mt-2 text-xs font-semibold text-white">
            {totalLikes} {COSMOGRAM_UI.likesSuffix[lang]}
          </p>

          <form onSubmit={handleCommentSubmit} className="mt-2.5 space-y-1.5 border-t border-[#262626] pt-2.5">
            <div className="flex items-center gap-2">
              <input
                type="text"
                maxLength={20}
                value={authorHandle}
                onChange={(ev) => setAuthorHandle(ev.target.value)}
                placeholder="@handle"
                aria-label="Your handle (optional)"
                className="w-24 shrink-0 rounded bg-[#1C1C1C] px-2 py-1.5 text-xs text-[#F5F5F5] placeholder:text-[#737373] focus:outline-none focus:ring-1 focus:ring-[#38BDF8]"
              />
              <input
                ref={desktopCommentInputRef}
                type="text"
                maxLength={140}
                value={commentText}
                onChange={(ev) => {
                  setCommentText(ev.target.value);
                  if (commentError) {
                    setCommentError(null);
                  }
                }}
                placeholder={COSMOGRAM_UI.commentPlaceholder[lang]}
                aria-label="Add a comment"
                className="min-w-0 flex-1 bg-transparent py-1 text-xs text-[#F5F5F5] placeholder:text-[#737373] focus:outline-none"
              />
              <button
                type="submit"
                disabled={!commentText.trim()}
                className="shrink-0 text-xs font-semibold text-[#0095F6] transition hover:text-white disabled:opacity-40"
              >
                {COSMOGRAM_UI.postCommentBtn[lang]}
              </button>
            </div>
            {commentError && (
              <p className="text-[11px] font-medium text-[#FCA5A5]" role="alert">
                {commentError}
              </p>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}

/**
 * Instagram split-pane lightbox on desktop and edge-to-edge 100dvh fullscreen
 * Reels player on mobile supporting swipe navigation, audio play on click,
 * double-tap heart burst, and slide-up comments drawer.
 */
export function CosmogramPostModal({
  post,
  postIndex,
  totalPosts,
  hasPrev,
  hasNext,
  isLiked,
  isSaved,
  isFollowing,
  userComments,
  lang,
  onPrev,
  onNext,
  onClose,
  onToggleLike,
  onToggleSave,
  onToggleFollow,
  onJumpToBeaconPin,
  onSubmitComment,
  onReelFirstPlayFinished,
}: CosmogramPostModalProps): ReactElement {
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (ev: KeyboardEvent): void => {
      if (ev.key === 'Escape') {
        onClose();
        return;
      }
      const tag = (document.activeElement?.tagName ?? '').toLowerCase();
      if (tag === 'input' || tag === 'textarea') {
        return;
      }
      if (ev.key === 'ArrowLeft' && hasPrev) {
        onPrev();
      } else if (ev.key === 'ArrowRight' && hasNext) {
        onNext();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [hasNext, hasPrev, onClose, onNext, onPrev]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black p-0 md:bg-black/88 md:p-5 md:backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={`Cosmogram post by @${COSMOGRAM_PROFILE.handle}`}
      onClick={(ev) => {
        if (ev.target === ev.currentTarget) {
          onClose();
        }
      }}
    >
      <button
        type="button"
        onClick={onPrev}
        disabled={!hasPrev}
        aria-label="Previous post"
        className="mr-3 hidden h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#363636] bg-[#121212] text-white transition hover:bg-[#262626] disabled:opacity-20 lg:flex"
      >
        <ChevronLeft className="h-5 w-5" />
      </button>

      <PostModalBody
        key={post.id}
        post={post}
        postIndex={postIndex}
        totalPosts={totalPosts}
        hasPrev={hasPrev}
        hasNext={hasNext}
        isLiked={isLiked}
        isSaved={isSaved}
        isFollowing={isFollowing}
        userComments={userComments}
        lang={lang}
        onPrev={onPrev}
        onNext={onNext}
        onToggleLike={onToggleLike}
        onToggleSave={onToggleSave}
        onToggleFollow={onToggleFollow}
        onJumpToBeaconPin={onJumpToBeaconPin}
        onSubmitComment={onSubmitComment}
        onReelFirstPlayFinished={onReelFirstPlayFinished}
        onClose={onClose}
      />

      <button
        type="button"
        onClick={onNext}
        disabled={!hasNext}
        aria-label="Next post"
        className="ml-3 hidden h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#363636] bg-[#121212] text-white transition hover:bg-[#262626] disabled:opacity-20 lg:flex"
      >
        <ChevronRight className="h-5 w-5" />
      </button>
    </div>
  );
}
