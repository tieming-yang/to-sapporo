import { useState, type ReactElement } from 'react';
import { ArrowRight, Check, Clapperboard, Copy, Share2, X } from 'lucide-react';
import {
  ATTRIBUTION_BRIDGE_STEPS,
  PLATFORM_COPY,
  STORYBOARD_CLIPS,
} from '../data/campaignCopy';
import type { CampaignUrlParams } from '../data/urlParams';

interface CampaignNotesModalProps {
  readonly urlParams: CampaignUrlParams;
  readonly onClose: () => void;
}

/**
 * Campaign & Production Notes modal opened from the Director's Film Crate
 * beside Sapporo TV Tower or automatically via `?review=1`.
 */
export function CampaignNotesModal({
  urlParams,
  onClose,
}: CampaignNotesModalProps): ReactElement {
  const [copiedTarget, setCopiedTarget] = useState<'ig' | 'xhs' | null>(null);

  const copyText = async (target: 'ig' | 'xhs', text: string): Promise<void> => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedTarget(target);
      window.setTimeout(() => setCopiedTarget(null), 1800);
    } catch {
      setCopiedTarget(null);
    }
  };

  const xhsFullText = [
    PLATFORM_COPY.xiaohongshu.title,
    '',
    ...PLATFORM_COPY.xiaohongshu.bodyLines,
    '',
    PLATFORM_COPY.xiaohongshu.tags,
  ].join('\n');

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#091122]/85 p-3 backdrop-blur-sm sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="campaign-notes-title"
    >
      <div className="pixel-panel relative flex max-h-[92dvh] w-full max-w-4xl flex-col overflow-hidden rounded-xl bg-[#0F172A] text-[#EEF3F9]">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-slate-800 bg-[#131F36] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F59E0B] text-[#0F172A]">
              <Clapperboard className="h-4 w-4" />
            </span>
            <div>
              <p className="font-mono-beacon text-[10px] font-semibold tracking-wider text-[#F59E0B]">
                BEHIND THE CAMPAIGN · CREATIVE & CHANNEL NOTES
              </p>
              <h2 id="campaign-notes-title" className="text-lg font-extrabold text-white">
                Campaign Strategy, Hybrid Workflow & Attribution
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Campaign Notes"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-800 text-slate-300 transition hover:bg-[#DF4B38] hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* 3 Compact Strategy Cards */}
        <div className="space-y-5 overflow-y-auto p-5">
          {/* Card 1: Cross-Platform Copy Strategy */}
          <section className="rounded-xl border border-slate-800 bg-slate-900/75 p-4">
            <h3 className="font-mono-beacon text-xs font-bold uppercase tracking-wider text-[#38BDF8]">
              1. Cross-Platform Copy Strategy (IG/FB Reel vs. Xiaohongshu / 小红书)
            </h3>
            <div className="mt-3 grid gap-4 md:grid-cols-2">
              <div className="flex flex-col justify-between rounded-lg border border-slate-700/80 bg-[#0B1324] p-3.5">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#F59E0B]">
                      {PLATFORM_COPY.igFb.heading}
                    </span>
                    <button
                      type="button"
                      onClick={() => void copyText('ig', PLATFORM_COPY.igFb.caption)}
                      className="inline-flex items-center gap-1 rounded bg-slate-800 px-2 py-1 text-[11px] font-semibold text-slate-200 hover:bg-slate-700"
                    >
                      {copiedTarget === 'ig' ? (
                        <Check className="h-3 w-3 text-[#38BDF8]" />
                      ) : (
                        <Copy className="h-3 w-3" />
                      )}
                      {copiedTarget === 'ig' ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                  <p className="mt-2.5 whitespace-pre-line text-xs leading-relaxed text-slate-200">
                    {PLATFORM_COPY.igFb.caption}
                  </p>
                </div>
              </div>

              <div className="flex flex-col justify-between rounded-lg border border-slate-700/80 bg-[#0B1324] p-3.5">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#DF4B38]">
                      {PLATFORM_COPY.xiaohongshu.heading}
                    </span>
                    <button
                      type="button"
                      onClick={() => void copyText('xhs', xhsFullText)}
                      className="inline-flex items-center gap-1 rounded bg-slate-800 px-2 py-1 text-[11px] font-semibold text-slate-200 hover:bg-slate-700"
                    >
                      {copiedTarget === 'xhs' ? (
                        <Check className="h-3 w-3 text-[#38BDF8]" />
                      ) : (
                        <Copy className="h-3 w-3" />
                      )}
                      {copiedTarget === 'xhs' ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                  <p className="mt-2 text-xs font-bold text-white">
                    {PLATFORM_COPY.xiaohongshu.title}
                  </p>
                  <div className="mt-1.5 space-y-1 text-xs leading-relaxed text-slate-200">
                    {PLATFORM_COPY.xiaohongshu.bodyLines.map((line) => (
                      <p key={line}>{line}</p>
                    ))}
                  </div>
                  <p className="mt-2 text-[11px] font-medium text-[#38BDF8]">
                    {PLATFORM_COPY.xiaohongshu.tags}
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Card 2: 8-Clip Hybrid Production Breakdown */}
          <section className="rounded-xl border border-slate-800 bg-slate-900/75 p-4">
            <h3 className="font-mono-beacon text-xs font-bold uppercase tracking-wider text-[#38BDF8]">
              2. 8-Clip Hybrid Production Breakdown (0:00–0:20)
            </h3>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-800 font-mono-beacon text-[10px] text-slate-400">
                    <th className="py-2 pr-3">Clip</th>
                    <th className="py-2 pr-3">Timing</th>
                    <th className="py-2 pr-3">Shot Beat</th>
                    <th className="py-2">Pipeline Layer</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80">
                  {STORYBOARD_CLIPS.map((clip) => (
                    <tr key={clip.id}>
                      <td className="py-2 pr-3 font-mono-beacon text-[11px] font-bold text-slate-300">
                        0{clip.id}
                      </td>
                      <td className="py-2 pr-3 font-mono-beacon text-[11px] text-[#F59E0B]">
                        {clip.timestampLabel}
                      </td>
                      <td className="py-2 pr-3 font-semibold text-white">
                        {clip.title}
                      </td>
                      <td className="py-2">
                        <span
                          className={`inline-block rounded px-2 py-0.5 font-mono-beacon text-[10px] font-semibold ${
                            clip.productionMode === 'AI Keyframe / CGI Alien'
                              ? 'bg-[#38BDF8]/15 text-[#38BDF8]'
                              : 'bg-[#DF4B38]/15 text-[#FCA5A5]'
                          }`}
                        >
                          {clip.productionMode}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Card 3: Full-Funnel Attribution Bridge */}
          <section className="rounded-xl border border-slate-800 bg-slate-900/75 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="flex items-center gap-1.5 font-mono-beacon text-xs font-bold uppercase tracking-wider text-[#38BDF8]">
                <Share2 className="h-3.5 w-3.5" />
                3. Full-Funnel Attribution Bridge
              </h3>
              <span className="rounded bg-slate-800 px-2 py-0.5 font-mono-beacon text-[10px] text-slate-300">
                {urlParams.utmSource || urlParams.utmCampaign
                  ? `Active UTM: ${urlParams.utmSource ?? 'direct'} / ${urlParams.utmCampaign ?? 'organic'}`
                  : '?utm_source=ig_reel&utm_campaign=from_everywhere_sapporo'}
              </span>
            </div>

            <div className="mt-3 grid gap-3 sm:grid-cols-3">
              {ATTRIBUTION_BRIDGE_STEPS.map((stage, idx) => (
                <div
                  key={stage.step}
                  className="relative rounded-lg border border-slate-700/80 bg-[#0B1324] p-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono-beacon text-[10px] font-bold text-[#F59E0B]">
                      STAGE {stage.step}
                    </span>
                    {idx < ATTRIBUTION_BRIDGE_STEPS.length - 1 && (
                      <ArrowRight className="hidden h-3.5 w-3.5 text-slate-500 sm:block" />
                    )}
                  </div>
                  <p className="mt-1 text-xs font-bold text-white">{stage.title}</p>
                  <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
                    {stage.detail}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
