import { describe, expect, it } from 'vitest';
import {
  SEED_GUESTBOOK_ENTRIES,
  createLocalStorageGuestbookRepository,
  type KeyValueStorageAdapter,
} from '../guestbookRepository';

function createFakeStorage(initial?: Record<string, string>): KeyValueStorageAdapter {
  const store = new Map<string, string>(Object.entries(initial ?? {}));
  return {
    getItem: (key) => store.get(key) ?? null,
    setItem: (key, value) => {
      store.set(key, value);
    },
  };
}

describe('guestbook repository trust boundary', () => {
  it('loads 8 balanced seed entries by default', () => {
    const repo = createLocalStorageGuestbookRepository('test_key', createFakeStorage());
    const outcome = repo.loadEntries();
    expect(outcome.status).toBe('ok');
    expect(outcome.entries).toHaveLength(SEED_GUESTBOOK_ENTRIES.length);
    expect(outcome.entries.map((e) => e.origin)).toContain('Kepler-186f');
    expect(outcome.entries.map((e) => e.origin)).toContain('Sydney');
  });

  it('persists valid submissions and reloads them cleanly', () => {
    const storage = createFakeStorage();
    const repo = createLocalStorageGuestbookRepository('test_key', storage, () => 1765950000000);

    const saveResult = repo.saveEntry({ origin: '  Auckland  ', trackKind: 'alien' });
    expect(saveResult.status).toBe('saved');
    if (saveResult.status !== 'saved') {
      return;
    }

    expect(saveResult.entry.origin).toBe('Auckland');
    expect(saveResult.entries[0]?.origin).toBe('Auckland');

    const reloaded = createLocalStorageGuestbookRepository('test_key', storage).loadEntries();
    expect(reloaded.status).toBe('ok');
    expect(reloaded.entries[0]?.origin).toBe('Auckland');
  });

  it('rejects empty, oversized, and angle-bracket origins explicitly', () => {
    const repo = createLocalStorageGuestbookRepository('test_key', createFakeStorage());

    const empty = repo.saveEntry({ origin: '   ', trackKind: 'boot' });
    expect(empty.status).toBe('rejected');

    const tooLong = repo.saveEntry({ origin: 'A'.repeat(29), trackKind: 'board' });
    expect(tooLong.status).toBe('rejected');

    const badChars = repo.saveEntry({ origin: '<script>', trackKind: 'geta' });
    expect(badChars.status).toBe('rejected');
  });

  it('recovers cleanly without crashing when localStorage contains malformed JSON or invalid rows', () => {
    const badJsonStorage = createFakeStorage({ test_key: '{bad json' });
    const badJsonOutcome = createLocalStorageGuestbookRepository('test_key', badJsonStorage).loadEntries();
    expect(badJsonOutcome.status).toBe('recovered');
    expect(badJsonOutcome.entries).toEqual(SEED_GUESTBOOK_ENTRIES);

    const badSchemaStorage = createFakeStorage({
      test_key: JSON.stringify([{ id: '', origin: '', trackKind: 'rocket', createdAt: -1 }]),
    });
    const badSchemaOutcome = createLocalStorageGuestbookRepository('test_key', badSchemaStorage).loadEntries();
    expect(badSchemaOutcome.status).toBe('recovered');
    expect(badSchemaOutcome.entries).toEqual(SEED_GUESTBOOK_ENTRIES);
  });
});
