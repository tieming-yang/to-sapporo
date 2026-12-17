import {
  useEffect,
  useRef,
  useState,
  type ReactElement,
  type SyntheticEvent,
} from 'react';
import {
  Bookmark,
  Check,
  ChevronLeft,
  ChevronRight,
  Eye,
  Heart,
  Languages,
  MapPin,
  MessageCircle,
  Pause,
  Play,
  Share2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  COSMOGRAM_PROFILE,
  COSMOGRAM_UI,
  resolveCosmogramText,
  resolveDynamicVisitorText,
  type CosmogramPost,
  type TranslationMode,
} from '../../data/cosmogramData';
import type { CaptionLang } from '../../data/campaignCopy';
import type { BeaconPin } from '../../data/beaconPins';
import type { CommentInput, VisitorComment } from '../../data/cosmogramStorage';
import { shareCampaignLink } from '../../lib/shareCampaign';
import { CosmicVerifiedBadge } from './CosmogramProfileHeader';

interface CosmogramPostModalProps {
  readonly post: CosmogramPost;
  readonly hasPrev: boolean;
  readonly hasNext: boolean;
  readonly isLiked: boolean;
  readonly isSaved: boolean;
  readonly userComments: readonly VisitorComment[];
  readonly globalMode: TranslationMode;
  readonly globalDecodeProgress: number;
  readonly isPostTranslated: boolean;
  readonly onPrev: () => void;
  readonly onNext: () => void;
  readonly onClose: () => void;
  readonly onToggleLike: (postId: string, forceLike?: boolean) => void;
  readonly onToggleSave: (postId: string) => void;
  readonly onTogglePostTranslation: (postId: string) => void;
  readonly onTranslateAll: (lang: CaptionLang) => void;
  readonly onJumpToBeaconPin: (pinId: BeaconPin['id']) => void;
  readonly onSubmitComment: (postId: string, input: CommentInput) => string | null;
}

interface PostModalBodyProps {
  readonly post: CosmogramPost;
  readonly isLiked: boolean;
  readonly isSaved: boolean;
  readonly userComments: readonly VisitorComment[];
  readonly globalMode: TranslationMode;
  readonly globalDecodeProgress: number;
  readonly isPostTranslated: boolean;
  readonly onToggleLike: (postId: string, forceLike?: boolean) => void;
  readonly onToggleSave: (postId: string) => void;
  readonly onTogglePostTranslation: (postId: string) => void;
  readonly onTranslateAll: (lang: CaptionLang) => void;
  readonly onJumpToBeaconPin: (pinId: BeaconPin['id']) => void;
  readonly onSubmitComment: (postId: string, input: CommentInput) => string | null;
  readonly onClose: () => void;
}

function PostModalBody({
  post,
  isLiked,
  isSaved,
  userComments,
  globalMode,
  globalDecodeProgress,
  isPostTranslated,
  onToggleLike,
  onToggleSave,
  onTogglePostTranslation,
  onTranslateAll,
  onJumpToBeaconPin,
  onSubmitComment,
  onClose,
}: PostModalBodyProps): ReactElement {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const commentInputRef = useRef<HTMLInputElement | null>(null);
  const heartTimerRef = useRef<number | null>(null);
  const shareTimerRef = useRef<number | null>(null);
  const lastTapMsRef = useRef<number>(0);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [heartBurstCount, setHeartBurstCount] = useState(0);
  const [showHeartOverlay, setShowHeartOverlay] = useState(false);
  const [shareState, setShareState] = useState<'idle' | 'copied'>('idle');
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

  const effectiveMode: TranslationMode =
    globalMode.kind === 'translated'
      ? globalMode
      : isPostTranslated
        ? { kind: 'translated', lang: 'en' }
        : { kind: 'alien' };
  const effectiveProgress = globalMode.kind === 'translated' ? globalDecodeProgress : 1;

  const t = (copy: Parameters<typeof resolveCosmogramText>[0]): string =>
    resolveCosmogramText(copy, effectiveMode, effectiveProgress);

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

  const totalLikes = (post.baseLikes + (isLiked ? 1 : 0)).toLocaleString('en-US');

  return (
    <div className="flex max-h-[90dvh] w-full max-w-5xl flex-col overflow-hidden rounded-xl border border-[#262626] bg-[#121212] text-[#F5F5F5] shadow-2xl md:h-[min(86dvh,720px)] md:flex-row">
      {/* Left Media Viewport */}
      <div className="relative flex max-h-[50dvh] flex-1 items-center justify-center overflow-hidden bg-black md:max-h-none">
        {post.mediaKind === 'video' ? (
          <div className="relative flex h-full w-full items-center justify-center bg-black">
            <video
              ref={videoRef}
              src={`${post.mediaSrc}#t=0.001`}
              loop
              playsInline
              preload="auto"
              muted={isMuted}
              onClick={handleTogglePlay}
              className="max-h-[50dvh] w-auto cursor-pointer object-contain md:max-h-[min(86dvh,720px)]"
            />

            {!isPlaying && (
              <button
                type="button"
                onClick={handleTogglePlay}
                aria-label="Play pinned film with sound"
                className="group absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/25 transition hover:bg-black/35"
              >
                <span className="flex h-16 w-16 items-center justify-center rounded-full border border-white/60 bg-black/75 text-white shadow-[0_0_24px_rgba(56,189,248,0.35)] backdrop-blur transition group-hover:scale-105 group-hover:border-[#38BDF8] group-hover:bg-[#38BDF8] group-hover:text-black">
                  <Play className="ml-0.5 h-7 w-7 fill-current" />
                </span>
                <span className="rounded-full bg-black/75 px-3 py-1 font-mono-beacon text-[11px] font-semibold text-white backdrop-blur">
                  {t(COSMOGRAM_UI.watchWithSoundHint)}
                </span>
              </button>
            )}

            {/* Video Corner Controls */}
            <div className="absolute bottom-3 right-3 z-20 flex items-center gap-2">
              <button
                type="button"
                onClick={handleTogglePlay}
                aria-label={isPlaying ? 'Pause Reel' : 'Play Reel'}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/25 bg-black/75 text-white backdrop-blur transition hover:border-[#38BDF8]"
              >
                {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="ml-0.5 h-4 w-4" />}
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
              className="max-h-[50dvh] w-auto object-contain md:max-h-[min(86dvh,720px)]"
            />
            {showHeartOverlay && (
              <div
                key={heartBurstCount}
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 flex items-center justify-center"
              >
                <Heart className="h-24 w-24 fill-white text-white drop-shadow-[0_6px_24px_rgba(0,0,0,0.6)] ig-heart-burst" />
              </div>
            )}
          </div>
        )}
      </div>

      {/* Right Rail: Header + Scrollable Caption & Comments + Action Bar & Comment Input */}
      <div className="flex min-h-0 w-full flex-col border-t border-[#262626] bg-[#121212] md:w-[390px] md:shrink-0 md:border-l md:border-t-0">
        {/* Post Author Header */}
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
                    {t(COSMOGRAM_UI.pinnedBadge)}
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
                  <span className="truncate">{t(post.location)}</span>
                </button>
              ) : (
                <p className="truncate text-[11px] text-[#A8A8A8]">{t(post.location)}</p>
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

        {/* Scrollable Caption & Comment Stream */}
        <div className="flex-1 space-y-4 overflow-y-auto px-4 py-3.5 text-[13px] leading-relaxed">
          {/* Eye State + Sol Telemetry */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono-beacon text-[10px] font-semibold text-[#A8A8A8]">
              {post.solTimestamp}
            </span>
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-mono-beacon text-[10px] font-bold ${
                post.eyeState === '2ND EYE UNLOCKED'
                  ? 'bg-[#DF4B38]/20 text-[#FCA5A5] ring-1 ring-[#DF4B38]/50'
                  : post.eyeState === '2 EYES OPEN'
                    ? 'bg-[#38BDF8]/15 text-[#38BDF8] ring-1 ring-[#38BDF8]/40'
                    : 'bg-[#262626] text-[#A8A8A8]'
              }`}
            >
              <Eye className="h-3 w-3" />
              <span>{post.eyeState}</span>
            </span>
          </div>

          {/* Caption Entry */}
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
                {t(post.caption)}
              </p>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onTogglePostTranslation(post.id)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#A8A8A8] transition hover:text-white"
                >
                  <Languages className="h-3.5 w-3.5 text-[#38BDF8]" />
                  <span>
                    {effectiveMode.kind === 'alien'
                      ? COSMOGRAM_UI.seeTranslation.en
                      : COSMOGRAM_UI.seeOriginal[effectiveMode.lang]}
                  </span>
                </button>
                {globalMode.kind === 'alien' && (
                  <button
                    type="button"
                    onClick={() => onTranslateAll('en')}
                    className="text-xs font-semibold text-[#38BDF8] hover:underline"
                  >
                    Translate all to English
                  </button>
                )}
              </div>
            </div>
          </div>

          <hr className="border-[#262626]" />

          {/* Seeded Alien & Local Comments */}
          <div className="space-y-3">
            {post.comments.map((comment) => (
              <div key={comment.id} className="space-y-0.5">
                <p className="text-[#E5E5E5]">
                  <span className="mr-1.5 inline-flex items-center gap-1 font-semibold text-white">
                    @{comment.authorHandle}
                    {comment.isVerified && <CosmicVerifiedBadge size="sm" />}
                  </span>
                  <span>{t(comment.text)}</span>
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

            {/* Visitor Comments (Decoded/Encoded Synchronously with Active Mode) */}
            {userComments.map((comment) => (
              <div key={comment.id} className="space-y-0.5 border-l-2 border-[#38BDF8]/60 pl-2.5">
                <p className="text-[#F5F5F5]">
                  <span className="mr-1.5 font-semibold text-[#38BDF8]">
                    @{comment.authorHandle}
                  </span>
                  <span>
                    {resolveDynamicVisitorText(
                      comment.text,
                      effectiveMode,
                      effectiveProgress,
                    )}
                  </span>
                </p>
                <span className="block font-mono-beacon text-[10px] text-[#737373]">
                  Just now · Visitor transmission
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Sticky Action Bar + Like Tally + Add Comment */}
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
                onClick={() => commentInputRef.current?.focus()}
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
            {totalLikes} {t(COSMOGRAM_UI.likesSuffix)}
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
                ref={commentInputRef}
                type="text"
                maxLength={140}
                value={commentText}
                onChange={(ev) => {
                  setCommentText(ev.target.value);
                  if (commentError) {
                    setCommentError(null);
                  }
                }}
                placeholder={t(COSMOGRAM_UI.commentPlaceholder)}
                aria-label="Add a comment"
                className="min-w-0 flex-1 bg-transparent py-1 text-xs text-[#F5F5F5] placeholder:text-[#737373] focus:outline-none"
              />
              <button
                type="submit"
                disabled={!commentText.trim()}
                className="shrink-0 text-xs font-semibold text-[#0095F6] transition hover:text-white disabled:opacity-40"
              >
                {t(COSMOGRAM_UI.postCommentBtn)}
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
 * Instagram split-pane lightbox dialog supporting paused-until-clicked audio playback
 * for the pinned 20s Reel, double-tap heart animations, per-post translation, and comments.
 */
export function CosmogramPostModal({
  post,
  hasPrev,
  hasNext,
  isLiked,
  isSaved,
  userComments,
  globalMode,
  globalDecodeProgress,
  isPostTranslated,
  onPrev,
  onNext,
  onClose,
  onToggleLike,
  onToggleSave,
  onTogglePostTranslation,
  onTranslateAll,
  onJumpToBeaconPin,
  onSubmitComment,
}: CosmogramPostModalProps): ReactElement {
  useEffect(() => {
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
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [hasNext, hasPrev, onClose, onNext, onPrev]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/88 p-2 backdrop-blur-sm sm:p-5"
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
        isLiked={isLiked}
        isSaved={isSaved}
        userComments={userComments}
        globalMode={globalMode}
        globalDecodeProgress={globalDecodeProgress}
        isPostTranslated={isPostTranslated}
        onToggleLike={onToggleLike}
        onToggleSave={onToggleSave}
        onTogglePostTranslation={onTogglePostTranslation}
        onTranslateAll={onTranslateAll}
        onJumpToBeaconPin={onJumpToBeaconPin}
        onSubmitComment={onSubmitComment}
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
