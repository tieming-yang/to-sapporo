import { describe, expect, it } from 'vitest';
import { BEACON_PINS } from '../beaconPins';
import { STORYBOARD_CLIPS } from '../campaignCopy';

describe('beacon map pins metadata', () => {
  it('defines all 5 pins with valid storyboard clip links and SVG coordinates', () => {
    expect(BEACON_PINS).toHaveLength(5);
    const clipIds = new Set(STORYBOARD_CLIPS.map((c) => c.id));

    for (const pin of BEACON_PINS) {
      expect(clipIds.has(pin.clipId)).toBe(true);
      expect(pin.svgX).toBeGreaterThan(20);
      expect(pin.svgX).toBeLessThan(1324);
      expect(pin.svgY).toBeGreaterThan(20);
      expect(pin.svgY).toBeLessThan(736);
      expect(pin.alienNote.length).toBeGreaterThan(20);
    }
  });

  it('standardizes on Commonwealth spelling "travellers" across pin copy', () => {
    const serialized = JSON.stringify(BEACON_PINS).toLowerCase();
    expect(serialized).toContain('travellers');
    expect(serialized).not.toContain('travelers');
  });
});
