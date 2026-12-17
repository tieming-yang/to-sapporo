import { z } from 'zod';
import type { KeyValueStorageAdapter } from './guestbookRepository';

/** Browser localStorage key for Cosmogram likes, saves, follow state, and visitor comments. */
export const DEFAULT_COSMOGRAM_STORAGE_KEY = 'to_sapporo_cosmogram_v1';

/** Runtime schema for visitor comments submitted on any Cosmogram post. */
export const VisitorCommentSchema = z.object({
  id: z.string().min(1).max(80),
  authorHandle: z
    .string()
    .trim()
    .min(2)
    .max(24)
    .regex(/^[a-zA-Z0-9._-]+$/),
  text: z
    .string()
    .trim()
    .min(1)
    .max(140)
    .refine((val) => !/[<>]/.test(val)),
  createdAt: z.number().int().nonnegative(),
});

/** Runtime schema validating a visitor comment form submission. */
export const CommentInputSchema = z.object({
  authorHandle: z
    .string()
    .trim()
    .max(24)
    .optional(),
  text: z
    .string()
    .trim()
    .min(1, 'Please enter a comment before posting.')
    .max(140, 'Comments must be 140 characters or fewer.')
    .refine((val) => !/[<>]/.test(val), 'Comments cannot contain angle brackets.'),
});

/** Runtime schema for persisted Cosmogram engagement state. */
export const CosmogramPersistedStateSchema = z.object({
  isFollowing: z.boolean(),
  likedPostIds: z.array(z.string().min(1).max(40)).max(50),
  savedPostIds: z.array(z.string().min(1).max(40)).max(50),
  userCommentsByPostId: z.record(
    z.string().min(1).max(40),
    z.array(VisitorCommentSchema).max(50),
  ),
});

/** Validated visitor comment record. */
export type VisitorComment = z.infer<typeof VisitorCommentSchema>;

/** Validated visitor comment input payload. */
export type CommentInput = z.infer<typeof CommentInputSchema>;

/** Immutable Cosmogram user engagement state. */
export type CosmogramPersistedState = z.infer<typeof CosmogramPersistedStateSchema>;

/** Initial clean Cosmogram engagement state. */
export const DEFAULT_COSMOGRAM_STATE: CosmogramPersistedState = {
  isFollowing: false,
  likedPostIds: [],
  savedPostIds: [],
  userCommentsByPostId: {},
};

/** Discriminated outcome for loading Cosmogram state from browser storage. */
export type LoadCosmogramOutcome =
  | { readonly status: 'ok'; readonly state: CosmogramPersistedState }
  | {
      readonly status: 'recovered';
      readonly state: CosmogramPersistedState;
      readonly warning: string;
    };

/** Discriminated outcome for mutating Cosmogram engagement state. */
export type MutateCosmogramOutcome =
  | { readonly status: 'saved'; readonly state: CosmogramPersistedState }
  | { readonly status: 'rejected'; readonly reason: string };

/** Pure functional interface for persisting Cosmogram interactions. */
export interface CosmogramStorageRepository {
  loadState(): LoadCosmogramOutcome;
  toggleFollow(): MutateCosmogramOutcome;
  toggleLike(postId: string, forceLike?: boolean): MutateCosmogramOutcome;
  toggleSave(postId: string): MutateCosmogramOutcome;
  addComment(postId: string, input: CommentInput): MutateCosmogramOutcome;
}

function defaultStorageAdapter(): KeyValueStorageAdapter | null {
  if (typeof window === 'undefined') {
    return null;
  }
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function sanitizeHandle(rawHandle?: string): string {
  const cleaned = (rawHandle ?? '')
    .trim()
    .replace(/^@+/, '')
    .replace(/[^a-zA-Z0-9._-]+/g, '.')
    .replace(/^\.+|\.+$/g, '')
    .slice(0, 24);
  if (cleaned.length >= 2) {
    return cleaned.toLowerCase();
  }
  return 'earth.traveller';
}

function writePersistedState(
  storage: KeyValueStorageAdapter | null,
  storageKey: string,
  state: CosmogramPersistedState,
): MutateCosmogramOutcome {
  if (storage) {
    try {
      storage.setItem(storageKey, JSON.stringify(state));
    } catch {
      return {
        status: 'rejected',
        reason: 'Could not save interaction to browser storage.',
      };
    }
  }
  return { status: 'saved', state };
}

/**
 * Creates a pure functional Cosmogram repository backed by `localStorage`
 * (or an injected fake adapter in tests), enforcing Zod validation at the storage boundary.
 */
export function createCosmogramStorageRepository(
  storageKey: string = DEFAULT_COSMOGRAM_STORAGE_KEY,
  storage: KeyValueStorageAdapter | null = defaultStorageAdapter(),
  nowFn: () => number = () => Date.now(),
): CosmogramStorageRepository {
  const loadState = (): LoadCosmogramOutcome => {
    if (!storage) {
      return { status: 'ok', state: DEFAULT_COSMOGRAM_STATE };
    }
    let raw: string | null;
    try {
      raw = storage.getItem(storageKey);
    } catch {
      return {
        status: 'recovered',
        state: DEFAULT_COSMOGRAM_STATE,
        warning: 'Local storage unavailable; interactions will stay session-only.',
      };
    }

    if (!raw) {
      return { status: 'ok', state: DEFAULT_COSMOGRAM_STATE };
    }

    let parsedJson: unknown;
    try {
      parsedJson = JSON.parse(raw);
    } catch {
      return {
        status: 'recovered',
        state: DEFAULT_COSMOGRAM_STATE,
        warning: 'Stored Cosmogram state was corrupted JSON; reset to defaults.',
      };
    }

    const validated = CosmogramPersistedStateSchema.safeParse(parsedJson);
    if (!validated.success) {
      return {
        status: 'recovered',
        state: DEFAULT_COSMOGRAM_STATE,
        warning: 'Stored Cosmogram state failed validation; reset to defaults.',
      };
    }

    return { status: 'ok', state: validated.data };
  };

  const toggleFollow = (): MutateCosmogramOutcome => {
    const current = loadState().state;
    const next: CosmogramPersistedState = {
      ...current,
      isFollowing: !current.isFollowing,
    };
    return writePersistedState(storage, storageKey, next);
  };

  const toggleLike = (postId: string, forceLike?: boolean): MutateCosmogramOutcome => {
    const current = loadState().state;
    const alreadyLiked = current.likedPostIds.includes(postId);
    const shouldLike = forceLike !== undefined ? forceLike : !alreadyLiked;

    if (shouldLike === alreadyLiked) {
      return { status: 'saved', state: current };
    }

    const nextLiked = shouldLike
      ? [postId, ...current.likedPostIds].slice(0, 50)
      : current.likedPostIds.filter((id) => id !== postId);

    return writePersistedState(storage, storageKey, {
      ...current,
      likedPostIds: nextLiked,
    });
  };

  const toggleSave = (postId: string): MutateCosmogramOutcome => {
    const current = loadState().state;
    const alreadySaved = current.savedPostIds.includes(postId);
    const nextSaved = alreadySaved
      ? current.savedPostIds.filter((id) => id !== postId)
      : [postId, ...current.savedPostIds].slice(0, 50);

    return writePersistedState(storage, storageKey, {
      ...current,
      savedPostIds: nextSaved,
    });
  };

  const addComment = (
    postId: string,
    input: CommentInput,
  ): MutateCosmogramOutcome => {
    if (!postId.trim()) {
      return { status: 'rejected', reason: 'Missing target post identifier.' };
    }

    const parsedInput = CommentInputSchema.safeParse(input);
    if (!parsedInput.success) {
      return {
        status: 'rejected',
        reason: parsedInput.error.issues[0]?.message ?? 'Invalid comment.',
      };
    }

    const current = loadState().state;
    const existing = current.userCommentsByPostId[postId] ?? [];
    const createdAt = Math.max(0, Math.floor(nowFn()));
    const comment: VisitorComment = {
      id: `vc-${createdAt}-${existing.length + 1}`,
      authorHandle: sanitizeHandle(parsedInput.data.authorHandle),
      text: parsedInput.data.text,
      createdAt,
    };

    const nextComments = [...existing, comment].slice(-50);
    return writePersistedState(storage, storageKey, {
      ...current,
      userCommentsByPostId: {
        ...current.userCommentsByPostId,
        [postId]: nextComments,
      },
    });
  };

  return {
    loadState,
    toggleFollow,
    toggleLike,
    toggleSave,
    addComment,
  };
}
