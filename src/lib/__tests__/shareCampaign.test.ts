import { describe, expect, it, vi } from 'vitest';
import { shareCampaignLink } from '../shareCampaign';

describe('native Web Share boundary helper', () => {
  it('invokes navigator.share when supported and returns shared status', async () => {
    const shareFn = vi.fn(async () => {});
    const outcome = await shareCampaignLink(
      { url: 'https://to-sapporo.example/' },
      { share: shareFn },
    );
    expect(outcome).toEqual({ status: 'shared' });
    expect(shareFn).toHaveBeenCalledWith({
      title: 'From everywhere, to Sapporo.',
      text: '"To Sapporo, my fellow travellers." From everywhere, to Sapporo.',
      url: 'https://to-sapporo.example/',
    });
  });

  it('returns cancelled without touching clipboard on AbortError', async () => {
    const writeText = vi.fn(async () => {});
    const shareFn = vi.fn(async () => {
      const err = new Error('Share sheet dismissed');
      err.name = 'AbortError';
      throw err;
    });

    const outcome = await shareCampaignLink(
      { url: 'https://to-sapporo.example/' },
      { share: shareFn, clipboard: { writeText } },
    );
    expect(outcome).toEqual({ status: 'cancelled' });
    expect(writeText).not.toHaveBeenCalled();
  });

  it('falls back to clipboard copy when Web Share is unavailable', async () => {
    const writeText = vi.fn(async () => {});
    const outcome = await shareCampaignLink(
      { url: 'https://to-sapporo.example/' },
      { clipboard: { writeText } },
    );
    expect(outcome).toEqual({ status: 'copied' });
    expect(writeText).toHaveBeenCalledWith('https://to-sapporo.example/');
  });

  it('returns unavailable cleanly when neither share nor clipboard exists', async () => {
    const outcome = await shareCampaignLink(undefined, {});
    expect(outcome.status).toBe('unavailable');
  });
});
