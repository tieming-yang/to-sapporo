import { useState, type ReactElement } from 'react';
import {
  ArrowRight,
  Check,
  Copy,
  Gamepad2,
  Minus,
  Plus,
  Share2,
} from 'lucide-react';
import {
  ATTRIBUTION_BRIDGE_STEPS,
  PLATFORM_COPY,
  STORYBOARD_CLIPS,
} from '../data/campaignCopy';
import type { CampaignUrlParams } from '../data/urlParams';

interface CampaignNotesDrawerProps {
  readonly urlParams: CampaignUrlParams;
  readonly isOpen: boolean;
  readonly onToggleOpen: () => void;
}

/**
 * Section 4: Discrete collapsible Campaign & Production Notes drawer tucked
 * into the footer (collapsed by default unless toggled or opened via ?review=1).
 */
export function CampaignNotesDrawer({
  urlParams,
  isOpen,
  onToggleOpen,
}: CampaignNotesDrawerProps): ReactElement {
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
    <footer className="relative z-10 border-t border-slate-300/70 bg-white/55 pb-20 pt-8 backdrop-blur-sm sm:pb-12">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-mono-beacon text-xs font-semibold text-[#475569]">
              From everywhere, to Sapporo.
            </span>
            <a
              href="/pixel-game"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#0F172A]/20 bg-white/90 px-3 py-1 font-mono-beacon text-[11px] font-semibold text-[#0F172A] transition hover:border-[#DF4B38] hover:text-[#DF4B38]"
            >
              <Gamepad2 className="h-3.5 w-3.5 text-[#DF4B38]" />
              Compare: Playable 2.5D Pixel Sapporo →
            </a>
          </div>

          <button
            type="button"
            onClick={onToggleOpen}
            aria-expanded={isOpen}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white/90 px-3.5 py-2 text-xs font-semibold text-[#475569] shadow-sm transition hover:border-[#0F172A] hover:text-[#0F172A]"
          >
            <span>Behind the Campaign · Creative &amp; Channel Notes</span>
            {isOpen ? (
              <Minus className="h-3.5 w-3.5" />
            ) : (
              <Plus className="h-3.5 w-3.5" />
            )}
          </button>
        </div>

        {/* Collapsible 3 Compact Strategy Cards */}
        {isOpen && (
          <div className="mt-6 grid gap-5 lg:grid-cols-1">
            {/* Card 1: Cross-Platform Copy Strategy */}
            <section className="rounded-2xl border border-slate-800 bg-[#0F172A] p-5 text-[#EEF3F9] shadow-xl">
              <h3 className="font-mono-beacon text-xs font-bold uppercase tracking-wider text-[#38BDF8]">
                1. Cross-Platform Copy Strategy (IG/FB Reel vs. Xiaohongshu / 小红书)
              </h3>
              <div className="mt-4 grid gap-4 md:grid-cols-2">
                <div className="rounded-xl border border-slate-700/80 bg-[#0B1324] p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#F59E0B]">
                      {PLATFORM_COPY.igFb.heading}
                    </span>
                    <button
                      type="button"
                      onClick={() => void copyText('ig', PLATFORM_COPY.igFb.caption)}
                      className="inline-flex items-center gap-1 rounded-lg bg-slate-800 px-2.5 py-1 text-[11px] font-semibold text-slate-200 hover:bg-slate-700"
                    >
                      {copiedTarget === 'ig' ? (
                        <Check className="h-3 w-3 text-[#38BDF8]" />
                      ) : (
                        <Copy className="h-3 w-3" />
                      )}
                      {copiedTarget === 'ig' ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                  <p className="mt-3 whitespace-pre-line text-xs leading-relaxed text-slate-200">
                    {PLATFORM_COPY.igFb.caption}
                  </p>
                </div>

                <div className="rounded-xl border border-slate-700/80 bg-[#0B1324] p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#DF4B38]">
                      {PLATFORM_COPY.xiaohongshu.heading}
                    </span>
                    <button
                      type="button"
                      onClick={() => void copyText('xhs', xhsFullText)}
                      className="inline-flex items-center gap-1 rounded-lg bg-slate-800 px-2.5 py-1 text-[11px] font-semibold text-slate-200 hover:bg-slate-700"
                    >
                      {copiedTarget === 'xhs' ? (
                        <Check className="h-3 w-3 text-[#38BDF8]" />
                      ) : (
                        <Copy className="h-3 w-3" />
                      )}
                      {copiedTarget === 'xhs' ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                  <p className="mt-3 text-xs font-bold text-white">
                    {PLATFORM_COPY.xiaohongshu.title}
                  </p>
                  <div className="mt-2 space-y-1 text-xs leading-relaxed text-slate-200">
                    {PLATFORM_COPY.xiaohongshu.bodyLines.map((line) => (
                      <p key={line}>{line}</p>
                    ))}
                  </div>
                  <p className="mt-2.5 text-[11px] font-medium text-[#38BDF8]">
                    {PLATFORM_COPY.xiaohongshu.tags}
                  </p>
                </div>
              </div>
            </section>

            {/* Card 2: 8-Clip Hybrid Production Breakdown */}
            <section className="rounded-2xl border border-slate-800 bg-[#0F172A] p-5 text-[#EEF3F9] shadow-xl">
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
            <section className="rounded-2xl border border-slate-800 bg-[#0F172A] p-5 text-[#EEF3F9] shadow-xl">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="flex items-center gap-1.5 font-mono-beacon text-xs font-bold uppercase tracking-wider text-[#38BDF8]">
                  <Share2 className="h-3.5 w-3.5" />
                  3. Full-Funnel Attribution Bridge
                </h3>
                <span className="rounded bg-slate-800 px-2.5 py-1 font-mono-beacon text-[10px] text-slate-300">
                  {urlParams.utmSource || urlParams.utmCampaign
                    ? `Active UTM: ${urlParams.utmSource ?? 'direct'} / ${urlParams.utmCampaign ?? 'organic'}`
                    : '?utm_source=ig_reel&utm_campaign=from_everywhere_sapporo'}
                </span>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                {ATTRIBUTION_BRIDGE_STEPS.map((stage, idx) => (
                  <div
                    key={stage.step}
                    className="rounded-xl border border-slate-700/80 bg-[#0B1324] p-3.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono-beacon text-[10px] font-bold text-[#F59E0B]">
                        STAGE {stage.step}
                      </span>
                      {idx < ATTRIBUTION_BRIDGE_STEPS.length - 1 && (
                        <ArrowRight className="hidden h-3.5 w-3.5 text-slate-500 sm:block" />
                      )}
                    </div>
                    <p className="mt-1.5 text-xs font-bold text-white">{stage.title}</p>
                    <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
                      {stage.detail}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}
      </div>
    </footer>
  );
}
