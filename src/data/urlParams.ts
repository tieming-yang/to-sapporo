import { z } from 'zod';

const UtmFieldSchema = z
  .string()
  .trim()
  .min(1)
  .max(64)
  .regex(/^[a-zA-Z0-9._-]+$/);

/** Validated URL campaign parameters extracted from `window.location.search`. */
export interface CampaignUrlParams {
  readonly reviewMode: boolean;
  readonly utmSource: string | null;
  readonly utmCampaign: string | null;
  readonly utmMedium: string | null;
}

function parseSafeUtm(raw: string | null): string | null {
  if (!raw) {
    return null;
  }
  const result = UtmFieldSchema.safeParse(raw);
  return result.success ? result.data : null;
}

/**
 * Safely parses URL search parameters (`?review=1` and UTM attribution tags)
 * at the browser query boundary.
 */
export function parseCampaignUrlParams(search: string): CampaignUrlParams {
  const params = new URLSearchParams(search);
  return {
    reviewMode: params.get('review') === '1',
    utmSource: parseSafeUtm(params.get('utm_source')),
    utmCampaign: parseSafeUtm(params.get('utm_campaign')),
    utmMedium: parseSafeUtm(params.get('utm_medium')),
  };
}
