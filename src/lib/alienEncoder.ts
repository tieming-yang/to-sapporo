/**
 * Pure deterministic Kepler-442b Astral Glyph Script encoder and live decode-sweep
 * frame interpolator. Uses universally supported Unicode technical/geometric
 * glyphs so every browser and OS renders crisp alien typography without tofu boxes.
 */

/** Immutable 26-symbol geometric alphabet for Kepler-442b transmissions. */
export const KEPLER_GLYPH_ALPHABET = [
  '⌖',
  '⍜',
  '⍙',
  '⎐',
  '⏣',
  '⍚',
  '⍔',
  '⟁',
  '⍓',
  '⎎',
  '◈',
  '⊶',
  '⏥',
  '⍾',
  '⚯',
  '⌬',
  '⍫',
  '⍭',
  '⏢',
  '⍦',
  '⍧',
  '⍱',
  '⍲',
  '⏦',
  '⍠',
  '⍯',
] as const;

const PRESERVED_PUNCTUATION = new Set<string>([
  ' ',
  '\n',
  '\t',
  '@',
  '#',
  '.',
  ',',
  ':',
  ';',
  '/',
  '\\',
  '-',
  '—',
  '–',
  '·',
  '!',
  '?',
  '(',
  ')',
  '[',
  ']',
  '"',
  "'",
  '“',
  '”',
  '‘',
  '’',
  '「',
  '」',
  '。',
  '、',
  '，',
  '！',
  '？',
  '°',
  '+',
  '=',
  '%',
  '→',
  '↔',
  '…',
]);

function isPreservedSymbol(ch: string, codePoint: number): boolean {
  if (PRESERVED_PUNCTUATION.has(ch)) {
    return true;
  }
  // Keep ASCII digits (0-9) readable as orbital telemetry coordinates/timestamps.
  if (codePoint >= 48 && codePoint <= 57) {
    return true;
  }
  // Preserve Unicode variation selectors, zero-width joiner, and keycap combiners inside emojis.
  if (
    (codePoint >= 0xfe00 && codePoint <= 0xfe0f) ||
    codePoint === 0x200d ||
    codePoint === 0x20e3
  ) {
    return true;
  }
  // Keep astral emojis & common pictographs (e.g. U+1F000+, snow/sparkles/arrows) intact.
  if (codePoint >= 0x1f000 || (codePoint >= 0x2600 && codePoint <= 0x27bf)) {
    return true;
  }
  return false;
}

function mapCodePointToGlyph(codePoint: number): string {
  // Uppercase ASCII A-Z
  if (codePoint >= 65 && codePoint <= 90) {
    return KEPLER_GLYPH_ALPHABET[(codePoint - 65) % KEPLER_GLYPH_ALPHABET.length];
  }
  // Lowercase ASCII a-z (offset by +7 so casing produces distinct harmonic shapes)
  if (codePoint >= 97 && codePoint <= 122) {
    return KEPLER_GLYPH_ALPHABET[(codePoint - 97 + 7) % KEPLER_GLYPH_ALPHABET.length];
  }
  // Deterministic mapping for CJK, accented Latin, or custom symbols.
  return KEPLER_GLYPH_ALPHABET[codePoint % KEPLER_GLYPH_ALPHABET.length];
}

/**
 * Encodes an arbitrary text string into deterministic Kepler-442b Astral Glyph Script,
 * preserving spaces, line breaks, numeric telemetry, punctuation, and emojis.
 */
export function encodeToKeplerGlyphs(input: string): string {
  if (input.length === 0) {
    return '';
  }
  const chars = Array.from(input);
  return chars
    .map((ch) => {
      const codePoint = ch.codePointAt(0) ?? 0;
      if (isPreservedSymbol(ch, codePoint)) {
        return ch;
      }
      return mapCodePointToGlyph(codePoint);
    })
    .join('');
}

/**
 * Interpolates between an alien glyph string (`progress <= 0`) and its translated target
 * string (`progress >= 1`) for smooth left-to-right scramble-decode animations.
 */
export function interpolateDecodeFrame(
  alienText: string,
  targetText: string,
  progress: number,
): string {
  if (!Number.isFinite(progress) || progress <= 0) {
    return alienText;
  }
  if (progress >= 1) {
    return targetText;
  }

  const targetChars = Array.from(targetText);
  const revealCount = Math.floor(targetChars.length * progress);
  const phaseStep = Math.floor(progress * 17);

  return targetChars
    .map((ch, idx) => {
      if (idx < revealCount) {
        return ch;
      }
      const codePoint = ch.codePointAt(0) ?? 0;
      if (isPreservedSymbol(ch, codePoint)) {
        return ch;
      }
      return KEPLER_GLYPH_ALPHABET[(idx + phaseStep) % KEPLER_GLYPH_ALPHABET.length];
    })
    .join('');
}
