import { describe, expect, it } from 'vitest';
import {
  KEPLER_GLYPH_ALPHABET,
  encodeToKeplerGlyphs,
  interpolateDecodeFrame,
} from '../alienEncoder';

describe('alienEncoder', () => {
  it('encodes English and CJK deterministically while preserving whitespace, digits, punctuation, and emojis', () => {
    const sample = 'From Sapporo 43.0618° N! 🛸❄️ #GX089';
    const encodedA = encodeToKeplerGlyphs(sample);
    const encodedB = encodeToKeplerGlyphs(sample);

    expect(encodedA).toBe(encodedB);
    expect(encodedA).not.toBe(sample);
    expect(encodedA).toContain('43.0618°');
    expect(encodedA).toContain('🛸❄️');
    expect(encodedA).toContain('#');
    expect(encodedA).toContain('089');

    const cjkEncoded = encodeToKeplerGlyphs('札幌味噌ラーメン 01');
    expect(cjkEncoded).toContain(' 01');
    expect([...cjkEncoded].some((ch) => (KEPLER_GLYPH_ALPHABET as readonly string[]).includes(ch))).toBe(true);
  });

  it('handles empty strings gracefully', () => {
    expect(encodeToKeplerGlyphs('')).toBe('');
  });

  it('returns exact endpoints and stable length during decode frame interpolation', () => {
    const target = 'To Sapporo, my fellow travellers.';
    const alien = encodeToKeplerGlyphs(target);

    expect(interpolateDecodeFrame(alien, target, 0)).toBe(alien);
    expect(interpolateDecodeFrame(alien, target, -0.5)).toBe(alien);
    expect(interpolateDecodeFrame(alien, target, 1)).toBe(target);
    expect(interpolateDecodeFrame(alien, target, 1.5)).toBe(target);

    const mid = interpolateDecodeFrame(alien, target, 0.5);
    expect(Array.from(mid).length).toBe(Array.from(target).length);
    expect(mid.startsWith('To Sapporo')).toBe(true);
    expect(mid).not.toBe(target);
  });
});
