import type { ReactElement } from 'react';
import { Clapperboard, Eye, Heart, MessageCircle, Pin, Play } from 'lucide-react';
import type { CosmogramPost } from '../../data/cosmogramData';
import type { CosmogramPersistedState } from '../../data/cosmogramStorage';

interface CosmogramPostGridProps {
  readonly posts: readonly CosmogramPost[];
  readonly persistedState: CosmogramPersistedState;
  readonly onSelectPost: (postId: string) => void;
}

function formatCompactCount(count: number): string {
  if (count >= 1000) {
    return `${(count / 1000).toFixed(1).replace(/\.0$/, '')}K`;
  }
  return String(count);
}

/**
 * Instagram-style 3-column portrait grid featuring the pinned 20s video Reel in Slot #1
 * and the 8 Sapporo / Kepler-442b transit diary photos across Slots #2–#9.
 */
export function CosmogramPostGrid({
  posts,
  persistedState,
  onSelectPost,
}: CosmogramPostGridProps): ReactElement {
  return (
    <div className="grid grid-cols-3 gap-[2px] sm:gap-1">
      {posts.map((post) => {
        const isLiked = persistedState.likedPostIds.includes(post.id);
        const totalLikes = post.baseLikes + (isLiked ? 1 : 0);
        const userComments = persistedState.userCommentsByPostId[post.id]?.length ?? 0;
        const totalComments = post.comments.length + userComments;
        const isTwoEyes = post.eyeState !== '1 EYE ACTIVE';

        return (
          <button
            key={post.id}
            type="button"
            onClick={() => onSelectPost(post.id)}
            aria-label={`Open post ${post.order}: ${post.location.en}`}
            className="group relative aspect-[4/5] w-full overflow-hidden bg-[#121212] text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]"
          >
            {post.mediaKind === 'video' ? (
              <video
                src={`${post.mediaSrc}#t=0.001`}
                preload="metadata"
                muted
                playsInline
                className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
              />
            ) : (
              <img
                src={post.mediaSrc}
                alt={post.alt}
                loading={post.order <= 3 ? 'eager' : 'lazy'}
                className="h-full w-full object-cover object-top transition duration-300 group-hover:scale-[1.03]"
              />
            )}

            {/* Top-Right IG Badges (Pinned + Reel / Eye Status) */}
            <div className="pointer-events-none absolute right-2 top-2 flex items-center gap-1.5 drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)]">
              {post.pinned && (
                <span className="inline-flex items-center gap-1 rounded bg-black/70 px-1.5 py-0.5 font-mono-beacon text-[9px] font-bold tracking-wider text-white backdrop-blur-sm">
                  <Pin className="h-3 w-3 rotate-45 text-[#38BDF8]" />
                  <span className="hidden sm:inline">PINNED</span>
                </span>
              )}
              {post.mediaKind === 'video' && (
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-black/70 text-white backdrop-blur-sm">
                  <Clapperboard className="h-3.5 w-3.5 text-white" />
                </span>
              )}
            </div>

            {/* Pinned Video Center Play Affordance + Duration Badge */}
            {post.mediaKind === 'video' && (
              <>
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 flex items-center justify-center"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-full border border-white/50 bg-black/55 text-white backdrop-blur-sm transition group-hover:scale-110 group-hover:bg-[#38BDF8] group-hover:text-black sm:h-12 sm:w-12">
                    <Play className="ml-0.5 h-4 w-4 fill-current sm:h-5 sm:w-5" />
                  </span>
                </span>
                <span className="pointer-events-none absolute bottom-2 left-2 rounded bg-black/70 px-1.5 py-0.5 font-mono-beacon text-[9px] font-semibold text-white">
                  0:20 · SOUND ON
                </span>
              </>
            )}

            {/* Subtle Eye-Telemetry Pill on Photo Tiles */}
            {post.mediaKind === 'image' && (
              <span
                className={`pointer-events-none absolute bottom-2 left-2 hidden items-center gap-1 rounded bg-black/65 px-1.5 py-0.5 font-mono-beacon text-[9px] font-semibold sm:inline-flex ${
                  post.eyeState === '2ND EYE UNLOCKED'
                    ? 'text-[#DF4B38]'
                    : isTwoEyes
                      ? 'text-[#38BDF8]'
                      : 'text-[#A8A8A8]'
                }`}
              >
                <Eye className="h-2.5 w-2.5" />
                <span>{isTwoEyes ? '2 EYES' : '1 EYE'}</span>
              </span>
            )}

            {/* IG Hover Stats Scrim */}
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center gap-4 bg-black/55 opacity-0 transition-opacity duration-150 group-hover:opacity-100">
              <span className="inline-flex items-center gap-1.5 text-sm font-bold text-white">
                <Heart className={`h-4 w-4 ${isLiked ? 'fill-[#FF3040] text-[#FF3040]' : 'fill-white text-white'}`} />
                <span>{formatCompactCount(totalLikes)}</span>
              </span>
              <span className="inline-flex items-center gap-1.5 text-sm font-bold text-white">
                <MessageCircle className="h-4 w-4 fill-white text-white" />
                <span>{totalComments}</span>
              </span>
            </div>
          </button>
        );
      })}
    </div>
  );
}
