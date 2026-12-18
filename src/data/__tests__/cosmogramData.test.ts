import { describe, expect, it } from 'vitest';
import {
  COSMOGRAM_LANG_OPTIONS,
  COSMOGRAM_POSTS,
  COSMOGRAM_PROFILE,
  COSMOGRAM_STORIES,
  COSMOGRAM_UI,
  CREATOR_PORTFOLIO,
  CREATOR_WORKS,
  DIRECTOR_BIO_PARAGRAPHS,
} from '../cosmogramData';
import type { CaptionLang } from '../campaignCopy';

const REQUIRED_LANGS: readonly CaptionLang[] = ['en', 'ja', 'zh-TW', 'zh-CN'];

describe('cosmogramData', () => {
  it('contains 9 grid posts with Slot #1 pinned to the 20s campaign MP4', () => {
    expect(COSMOGRAM_POSTS).toHaveLength(9);
    const first = COSMOGRAM_POSTS[0];
    expect(first?.pinned).toBe(true);
    expect(first?.mediaKind).toBe('video');
    expect(first?.mediaSrc).toBe('/video/from-everywhere-to-sapporo.mp4');

    const orders = COSMOGRAM_POSTS.map((p) => p.order);
    expect(orders).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9]);
  });

  it('provides full 4-language copy across profile, stories, and posts with English present', () => {
    expect(COSMOGRAM_LANG_OPTIONS.map((o) => o.lang)).toEqual(REQUIRED_LANGS);

    for (const lang of REQUIRED_LANGS) {
      expect(COSMOGRAM_PROFILE.displayName[lang].length).toBeGreaterThan(0);
      expect(COSMOGRAM_UI.followBtn[lang].length).toBeGreaterThan(0);
    }

    for (const story of COSMOGRAM_STORIES) {
      for (const lang of REQUIRED_LANGS) {
        expect(story.title[lang].length).toBeGreaterThan(0);
        expect(story.caption[lang].length).toBeGreaterThan(0);
      }
    }

    for (const post of COSMOGRAM_POSTS) {
      for (const lang of REQUIRED_LANGS) {
        expect(post.location[lang].length).toBeGreaterThan(0);
        expect(post.caption[lang].length).toBeGreaterThan(0);
        for (const comment of post.comments) {
          expect(comment.text[lang].length).toBeGreaterThan(0);
        }
      }
    }
  });

  it('exposes the @tm_norman_y portfolio URL and 4-language creator CTA and director bio strings', () => {
    expect(CREATOR_PORTFOLIO.name).toBe('TieMing Yang');
    expect(CREATOR_PORTFOLIO.handle).toBe('tm_norman_y');
    expect(CREATOR_PORTFOLIO.url).toBe('https://www.instagram.com/tm_norman_y/');
    expect(COSMOGRAM_PROFILE.followingTarget).toBe('@tm_norman_y');
    expect(DIRECTOR_BIO_PARAGRAPHS).toHaveLength(2);

    expect(COSMOGRAM_UI.creatorBtn.en).toBe('Creator');
    expect(COSMOGRAM_UI.tabsCreator.en).toBe('CREATOR');

    for (const lang of REQUIRED_LANGS) {
      expect(COSMOGRAM_UI.creatorBioCredit[lang].length).toBeGreaterThan(0);
      expect(COSMOGRAM_UI.creatorPromptEyebrow[lang].length).toBeGreaterThan(0);
      expect(COSMOGRAM_UI.creatorPromptTitle[lang].length).toBeGreaterThan(0);
      expect(COSMOGRAM_UI.creatorPromptCta[lang].length).toBeGreaterThan(0);
      expect(COSMOGRAM_UI.creatorBtn[lang].length).toBeGreaterThan(0);
      expect(COSMOGRAM_UI.tabsCreator[lang].length).toBeGreaterThan(0);
      expect(COSMOGRAM_UI.directorHeaderTitle[lang]).toBe('The Creator');
      expect(COSMOGRAM_UI.directorInstagramCta[lang].length).toBeGreaterThan(0);
      expect(COSMOGRAM_UI.creatorWorksHeading[lang].length).toBeGreaterThan(0);
      for (const paragraph of DIRECTOR_BIO_PARAGRAPHS) {
        expect(paragraph[lang].length).toBeGreaterThan(0);
      }
    }
  });

  it('lists all 4 YouTube works in exact order with clean URLs and 4-language copy', () => {
    expect(CREATOR_WORKS).toHaveLength(4);
    expect(CREATOR_WORKS.map((work) => work.youtubeId)).toEqual([
      'mDLiFYdaF5g',
      'b0YdRmWP5KA',
      '5MgUNRLT9nQ',
      '2fqD0-lkF9s',
    ]);

    for (const work of CREATOR_WORKS) {
      expect(work.youtubeUrl).toBe(`https://www.youtube.com/watch?v=${work.youtubeId}`);
      expect(work.youtubeUrl).not.toContain('&t=');
      expect(work.thumbnailSrc).toBe(
        `https://i.ytimg.com/vi/${work.youtubeId}/hqdefault.jpg`,
      );
      expect(work.year.length).toBe(4);
      expect(work.duration.length).toBeGreaterThan(0);
      for (const lang of REQUIRED_LANGS) {
        expect(work.title[lang].length).toBeGreaterThan(0);
        expect(work.summary[lang].length).toBeGreaterThan(0);
        if (work.award) {
          expect(work.award[lang].length).toBeGreaterThan(0);
        }
      }
    }
  });

  it('enforces Commonwealth spelling ("travellers") across all English copy', () => {
    const serialized = JSON.stringify({
      COSMOGRAM_PROFILE,
      COSMOGRAM_STORIES,
      COSMOGRAM_POSTS,
      COSMOGRAM_UI,
      DIRECTOR_BIO_PARAGRAPHS,
      CREATOR_WORKS,
    });
    expect(serialized).not.toMatch(/traveler/i);
  });
});
