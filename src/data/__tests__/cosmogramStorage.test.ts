import { describe, expect, it } from 'vitest';
import {
  DEFAULT_COSMOGRAM_STATE,
  createCosmogramStorageRepository,
} from '../cosmogramStorage';
import type { KeyValueStorageAdapter } from '../guestbookRepository';

function createFakeStorage(initial?: string): KeyValueStorageAdapter {
  const store = new Map<string, string>();
  if (initial !== undefined) {
    store.set('test_cosmogram_key', initial);
  }
  return {
    getItem: (key) => store.get(key) ?? null,
    setItem: (key, value) => {
      store.set(key, value);
    },
  };
}

describe('cosmogramStorage', () => {
  it('recovers gracefully from malformed JSON and schema-invalid payloads', () => {
    const brokenRepo = createCosmogramStorageRepository(
      'test_cosmogram_key',
      createFakeStorage('{not valid json'),
    );
    const brokenResult = brokenRepo.loadState();
    expect(brokenResult.status).toBe('recovered');
    expect(brokenResult.state).toEqual(DEFAULT_COSMOGRAM_STATE);

    const invalidShapeRepo = createCosmogramStorageRepository(
      'test_cosmogram_key',
      createFakeStorage(JSON.stringify({ isFollowing: 'nope', likedPostIds: [123] })),
    );
    const invalidResult = invalidShapeRepo.loadState();
    expect(invalidResult.status).toBe('recovered');
    expect(invalidResult.state).toEqual(DEFAULT_COSMOGRAM_STATE);
  });

  it('persists follow, like (idempotent forceLike), and save state cleanly', () => {
    let clock = 1766000000000;
    const repo = createCosmogramStorageRepository(
      'test_cosmogram_key',
      createFakeStorage(),
      () => clock,
    );

    const followRes = repo.toggleFollow();
    expect(followRes.status).toBe('saved');
    if (followRes.status === 'saved') {
      expect(followRes.state.isFollowing).toBe(true);
    }

    const like1 = repo.toggleLike('post-01-reel', true);
    expect(like1.status).toBe('saved');
    const likeDuplicate = repo.toggleLike('post-01-reel', true);
    if (likeDuplicate.status === 'saved') {
      expect(likeDuplicate.state.likedPostIds).toEqual(['post-01-reel']);
    }

    const unlike = repo.toggleLike('post-01-reel');
    if (unlike.status === 'saved') {
      expect(unlike.state.likedPostIds).toEqual([]);
    }

    const saveRes = repo.toggleSave('post-06-ramen');
    if (saveRes.status === 'saved') {
      expect(saveRes.state.savedPostIds).toEqual(['post-06-ramen']);
    }

    clock += 1000;
    expect(repo.loadState().state.isFollowing).toBe(true);
  });

  it('rejects empty, oversized, or XSS-bracket comments and trims valid ones', () => {
    const repo = createCosmogramStorageRepository(
      'test_cosmogram_key',
      createFakeStorage(),
      () => 1766000005000,
    );

    const emptyRes = repo.addComment('post-01-reel', { text: '   ' });
    expect(emptyRes.status).toBe('rejected');

    const longRes = repo.addComment('post-01-reel', { text: 'x'.repeat(141) });
    expect(longRes.status).toBe('rejected');

    const htmlRes = repo.addComment('post-01-reel', { text: '<script>alert(1)</script>' });
    expect(htmlRes.status).toBe('rejected');

    const validRes = repo.addComment('post-01-reel', {
      authorHandle: '@KeplerGuest!',
      text: '  Sending miso cravings from Sydney!  ',
    });
    expect(validRes.status).toBe('saved');
    if (validRes.status === 'saved') {
      const comments = validRes.state.userCommentsByPostId['post-01-reel'];
      expect(comments).toHaveLength(1);
      expect(comments[0]?.text).toBe('Sending miso cravings from Sydney!');
      expect(comments[0]?.authorHandle).toBe('keplerguest');
    }
  });
});
