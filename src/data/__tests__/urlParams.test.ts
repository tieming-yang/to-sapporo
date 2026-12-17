import { describe, expect, it } from 'vitest';
import { parseCampaignUrlParams } from '../urlParams';

describe('campaign URL query boundary parser', () => {
  it('parses review mode and valid UTM attribution tags', () => {
    const parsed = parseCampaignUrlParams(
      '?review=1&utm_source=ig_reel&utm_campaign=from_everywhere_sapporo&utm_medium=social',
    );
    expect(parsed).toEqual({
      reviewMode: true,
      utmSource: 'ig_reel',
      utmCampaign: 'from_everywhere_sapporo',
      utmMedium: 'social',
    });
  });

  it('sanitizes malformed or oversized UTM fields safely to null', () => {
    const parsed = parseCampaignUrlParams(
      `?review=0&utm_source=${encodeURIComponent('<bad>')}&utm_campaign=${'x'.repeat(80)}`,
    );
    expect(parsed.reviewMode).toBe(false);
    expect(parsed.utmSource).toBeNull();
    expect(parsed.utmCampaign).toBeNull();
    expect(parsed.utmMedium).toBeNull();
  });
});
