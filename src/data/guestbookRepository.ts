import {
  GuestbookListSchema,
  GuestbookSubmissionSchema,
  type GuestbookEntry,
  type GuestbookSubmission,
} from './guestbookSchema';

/** Default browser localStorage key for Odori snow guestbook stamps. */
export const DEFAULT_GUESTBOOK_STORAGE_KEY = 'sapporo_guestbook_tracks_v1';

/** Quick-fill origin chips shown inside the Odori Snow Guestbook modal. */
export const GUESTBOOK_QUICK_CHIPS: readonly string[] = [
  'Sydney',
  'Hong Kong',
  'Singapore',
  'Taipei',
  'Tokyo',
  'Kepler-186f',
  'Europa',
];

/** Eight balanced international and off-world pre-seeded tracks in Odori snow. */
export const SEED_GUESTBOOK_ENTRIES: readonly GuestbookEntry[] = [
  { id: 'seed-sydney', origin: 'Sydney', trackKind: 'boot', createdAt: 1765944000000, seeded: true },
  { id: 'seed-hk', origin: 'Hong Kong', trackKind: 'board', createdAt: 1765943700000, seeded: true },
  { id: 'seed-sg', origin: 'Singapore', trackKind: 'boot', createdAt: 1765943400000, seeded: true },
  { id: 'seed-taipei', origin: 'Taipei', trackKind: 'geta', createdAt: 1765943100000, seeded: true },
  { id: 'seed-kepler', origin: 'Kepler-186f', trackKind: 'alien', createdAt: 1765942800000, seeded: true },
  { id: 'seed-melb', origin: 'Melbourne', trackKind: 'board', createdAt: 1765942500000, seeded: true },
  { id: 'seed-trap', origin: 'Trap-1e', trackKind: 'alien', createdAt: 1765942200000, seeded: true },
  { id: 'seed-macau', origin: 'Macau', trackKind: 'geta', createdAt: 1765941900000, seeded: true },
];

/** Explicit discriminated outcome returned when loading guestbook tracks. */
export type LoadGuestbookOutcome =
  | { readonly status: 'ok'; readonly entries: readonly GuestbookEntry[] }
  | {
      readonly status: 'recovered';
      readonly entries: readonly GuestbookEntry[];
      readonly warning: string;
    };

/** Explicit discriminated outcome returned when saving a guestbook track. */
export type SaveGuestbookOutcome =
  | {
      readonly status: 'saved';
      readonly entry: GuestbookEntry;
      readonly entries: readonly GuestbookEntry[];
    }
  | { readonly status: 'rejected'; readonly reason: string };

/** Minimal storage adapter boundary for guestbook persistence (localStorage / Firestore drop-in). */
export interface KeyValueStorageAdapter {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

/** Pure guestbook repository interface decoupled from UI state. */
export interface GuestbookRepository {
  loadEntries(): LoadGuestbookOutcome;
  saveEntry(submission: GuestbookSubmission): SaveGuestbookOutcome;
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

function mergeWithSeedEntries(
  userEntries: readonly GuestbookEntry[],
): readonly GuestbookEntry[] {
  const existingIds = new Set(userEntries.map((entry) => entry.id));
  const remainingSeeds = SEED_GUESTBOOK_ENTRIES.filter(
    (seed) => !existingIds.has(seed.id),
  );
  return [...userEntries, ...remainingSeeds];
}

/**
 * Creates a pure functional guestbook repository backed by `localStorage`
 * (or an injected fake storage adapter in unit tests), validating every read
 * and write boundary with Zod.
 */
export function createLocalStorageGuestbookRepository(
  storageKey: string = DEFAULT_GUESTBOOK_STORAGE_KEY,
  storage: KeyValueStorageAdapter | null = defaultStorageAdapter(),
  nowFn: () => number = () => Date.now(),
): GuestbookRepository {
  const loadEntries = (): LoadGuestbookOutcome => {
    if (!storage) {
      return { status: 'ok', entries: SEED_GUESTBOOK_ENTRIES };
    }

    let raw: string | null;
    try {
      raw = storage.getItem(storageKey);
    } catch {
      return {
        status: 'recovered',
        entries: SEED_GUESTBOOK_ENTRIES,
        warning: 'Local storage is unavailable; showing default tracks.',
      };
    }

    if (!raw) {
      return { status: 'ok', entries: SEED_GUESTBOOK_ENTRIES };
    }

    let parsedJson: unknown;
    try {
      parsedJson = JSON.parse(raw);
    } catch {
      return {
        status: 'recovered',
        entries: SEED_GUESTBOOK_ENTRIES,
        warning: 'Stored guestbook payload was unreadable JSON; restored seed tracks.',
      };
    }

    const validated = GuestbookListSchema.safeParse(parsedJson);
    if (!validated.success) {
      return {
        status: 'recovered',
        entries: SEED_GUESTBOOK_ENTRIES,
        warning: 'Stored guestbook entries failed schema validation; restored seed tracks.',
      };
    }

    return {
      status: 'ok',
      entries: mergeWithSeedEntries(validated.data),
    };
  };

  const saveEntry = (submission: GuestbookSubmission): SaveGuestbookOutcome => {
    const parsed = GuestbookSubmissionSchema.safeParse(submission);
    if (!parsed.success) {
      return {
        status: 'rejected',
        reason: parsed.error.issues[0]?.message ?? 'Invalid footprint submission.',
      };
    }

    const createdAt = Math.max(0, Math.floor(nowFn()));
    const slug = parsed.data.origin
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'visitor';
    const entry: GuestbookEntry = {
      id: `track-${createdAt}-${slug}`,
      origin: parsed.data.origin,
      trackKind: parsed.data.trackKind,
      createdAt,
      seeded: false,
    };

    const current = loadEntries();
    const userOnly = current.entries.filter((item) => !item.seeded);
    const updatedUserOnly = [entry, ...userOnly].slice(0, 120);

    if (storage) {
      try {
        storage.setItem(storageKey, JSON.stringify(updatedUserOnly));
      } catch {
        return {
          status: 'rejected',
          reason: 'Could not persist track to browser storage.',
        };
      }
    }

    return {
      status: 'saved',
      entry,
      entries: mergeWithSeedEntries(updatedUserOnly),
    };
  };

  return { loadEntries, saveEntry };
}
