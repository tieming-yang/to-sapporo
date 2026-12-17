/** Payload passed to the browser's native Web Share API. */
export interface SharePayload {
  readonly title: string;
  readonly text: string;
  readonly url: string;
}

/** Thin browser navigator boundary for native OS share sheet and clipboard copy. */
export interface ShareNavigatorAdapter {
  readonly share?: (data: SharePayload) => Promise<void>;
  readonly canShare?: (data: SharePayload) => boolean;
  readonly clipboard?: {
    readonly writeText: (text: string) => Promise<void>;
  };
}

/** Explicit discriminated outcome returned after triggering campaign sharing. */
export type ShareOutcome =
  | { readonly status: 'shared' }
  | { readonly status: 'cancelled' }
  | { readonly status: 'copied' }
  | { readonly status: 'unavailable'; readonly reason: string };

const DEFAULT_SHARE_TEXT =
  '"To Sapporo, my fellow travellers." From everywhere, to Sapporo.';

function defaultNavigatorAdapter(): ShareNavigatorAdapter | null {
  if (typeof navigator === 'undefined') {
    return null;
  }
  return navigator;
}

/**
 * Triggers the native OS share sheet (`navigator.share`) when supported,
 * treats user dismissal (`AbortError`) cleanly without overwriting the clipboard,
 * and falls back to copying the campaign URL on desktop browsers without Web Share.
 */
export async function shareCampaignLink(
  payload?: Partial<SharePayload>,
  navAdapter: ShareNavigatorAdapter | null = defaultNavigatorAdapter(),
): Promise<ShareOutcome> {
  const defaultUrl =
    typeof window !== 'undefined'
      ? window.location.href
      : 'https://to-sapporo.example';

  const resolved: SharePayload = {
    title: payload?.title ?? 'From everywhere, to Sapporo.',
    text: payload?.text ?? DEFAULT_SHARE_TEXT,
    url: payload?.url ?? defaultUrl,
  };

  if (!navAdapter) {
    return {
      status: 'unavailable',
      reason: 'Native sharing is unavailable outside a browser.',
    };
  }

  if (typeof navAdapter.share === 'function') {
    const canShare =
      typeof navAdapter.canShare !== 'function' || navAdapter.canShare(resolved);
    if (canShare) {
      try {
        await navAdapter.share(resolved);
        return { status: 'shared' };
      } catch (err) {
        if (err instanceof Error && err.name === 'AbortError') {
          return { status: 'cancelled' };
        }
      }
    }
  }

  if (navAdapter.clipboard && typeof navAdapter.clipboard.writeText === 'function') {
    try {
      await navAdapter.clipboard.writeText(resolved.url);
      return { status: 'copied' };
    } catch {
      return {
        status: 'unavailable',
        reason: 'Could not copy the campaign link to clipboard.',
      };
    }
  }

  return {
    status: 'unavailable',
    reason: 'Native sharing is not supported in this browser.',
  };
}
