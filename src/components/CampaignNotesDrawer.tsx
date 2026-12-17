import { useState, type ReactElement } from 'react';
import { ArrowRight, Check, Copy, Minus, Plus } from 'lucide-react';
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
 * Section 4: Discrete 1970s print colophon and collapsible Production Dossier
 * tucked into the footer (collapsed by default unless toggled or ?review=1).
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
    <footer className="relative z-10 border-t-[2px] border-[#16325C] bg-[#EBE6DC]/75 py-10 text-[#16325C]">
      <div className="mx-auto max-w-6xl px-4 sm:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-4">
            <span className="font-mono-beacon text-xs font-bold uppercase tracking-wider text-[#16325C]">
              FROM EVERYWHERE, TO SAPPORO · HOKKAIDO WINTER EDITION
            </span>
            <a
              href="/pixel-game"
              className="border-[1.5px] border-[#16325C] bg-[#FAF8F3] px-3 py-1.5 font-mono-beacon text-[11px] font-bold uppercase text-[#16325C] transition hover:bg-[#D8432E] hover:text-[#FAF8F3]"
            >
              COMPARE: 2.5D PIXEL SAPPORO →
            </a>
          </div>

          <button
            type="button"
            onClick={onToggleOpen}
            aria-expanded={isOpen}
            className="inline-flex items-center gap-2 border-[1.5px] border-[#16325C] bg-[#FAF8F3] px-3.5 py-2 font-mono-beacon text-xs font-bold uppercase text-[#16325C] transition hover:bg-[#16325C] hover:text-[#FAF8F3]"
          >
            <span>Behind the Campaign · Creative &amp; Channel Notes</span>
            {isOpen ? (
              <Minus className="h-3.5 w-3.5" />
            ) : (
              <Plus className="h-3.5 w-3.5" />
            )}
          </button>
        </div>

        {/* Collapsible 3 Compact Specification Sheets */}
        {isOpen && (
          <div className="mt-8 space-y-6">
            {/* Sheet 1: Cross-Platform Copy Strategy */}
            <section className="border-[2px] border-[#16325C] bg-[#FAF8F3] p-5">
              <h3 className="border-b border-dashed border-[#D8432E] pb-2 font-mono-beacon text-xs font-bold uppercase tracking-wider text-[#16325C]">
                <span className="text-[#D8432E]">SHEET 01 // </span>
                Cross-Platform Copy Strategy (IG/FB Reel vs. Xiaohongshu / 小红书)
              </h3>
              <div className="mt-4 grid gap-4 md:grid-cols-2">
                <div className="border-[1.5px] border-[#16325C] bg-[#F4F1EA] p-4">
                  <div className="flex items-center justify-between gap-2 border-b border-[#16325C]/25 pb-2">
                    <span className="font-mono-beacon text-xs font-bold uppercase text-[#16325C]">
                      {PLATFORM_COPY.igFb.heading}
                    </span>
                    <button
                      type="button"
                      onClick={() => void copyText('ig', PLATFORM_COPY.igFb.caption)}
                      className="inline-flex items-center gap-1 border border-[#16325C] bg-[#FAF8F3] px-2.5 py-1 font-mono-beacon text-[10px] font-bold uppercase text-[#16325C] hover:bg-[#16325C] hover:text-[#FAF8F3]"
                    >
                      {copiedTarget === 'ig' ? (
                        <Check className="h-3 w-3 text-[#D8432E]" />
                      ) : (
                        <Copy className="h-3 w-3" />
                      )}
                      {copiedTarget === 'ig' ? 'COPIED' : 'COPY'}
                    </button>
                  </div>
                  <p className="mt-3 whitespace-pre-line text-xs leading-relaxed text-[#16325C]">
                    {PLATFORM_COPY.igFb.caption}
                  </p>
                </div>

                <div className="border-[1.5px] border-[#16325C] bg-[#F4F1EA] p-4">
                  <div className="flex items-center justify-between gap-2 border-b border-[#16325C]/25 pb-2">
                    <span className="font-mono-beacon text-xs font-bold uppercase text-[#D8432E]">
                      {PLATFORM_COPY.xiaohongshu.heading}
                    </span>
                    <button
                      type="button"
                      onClick={() => void copyText('xhs', xhsFullText)}
                      className="inline-flex items-center gap-1 border border-[#16325C] bg-[#FAF8F3] px-2.5 py-1 font-mono-beacon text-[10px] font-bold uppercase text-[#16325C] hover:bg-[#16325C] hover:text-[#FAF8F3]"
                    >
                      {copiedTarget === 'xhs' ? (
                        <Check className="h-3 w-3 text-[#D8432E]" />
                      ) : (
                        <Copy className="h-3 w-3" />
                      )}
                      {copiedTarget === 'xhs' ? 'COPIED' : 'COPY'}
                    </button>
                  </div>
                  <p className="mt-3 text-xs font-bold text-[#16325C]">
                    {PLATFORM_COPY.xiaohongshu.title}
                  </p>
                  <div className="mt-2 space-y-1 text-xs leading-relaxed text-[#16325C]/90">
                    {PLATFORM_COPY.xiaohongshu.bodyLines.map((line) => (
                      <p key={line}>{line}</p>
                    ))}
                  </div>
                  <p className="mt-2.5 font-mono-beacon text-[11px] font-semibold text-[#D8432E]">
                    {PLATFORM_COPY.xiaohongshu.tags}
                  </p>
                </div>
              </div>
            </section>

            {/* Sheet 2: 8-Clip Hybrid Production Breakdown */}
            <section className="border-[2px] border-[#16325C] bg-[#FAF8F3] p-5">
              <h3 className="border-b border-dashed border-[#D8432E] pb-2 font-mono-beacon text-xs font-bold uppercase tracking-wider text-[#16325C]">
                <span className="text-[#D8432E]">SHEET 02 // </span>
                8-Clip Hybrid Production Breakdown (0:00–0:20)
              </h3>
              <div className="mt-3 overflow-x-auto">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b-[1.5px] border-[#16325C] font-mono-beacon text-[10px] uppercase text-[#4A6B94]">
                      <th className="py-2 pr-3">Clip</th>
                      <th className="py-2 pr-3">Timing</th>
                      <th className="py-2 pr-3">Shot Beat</th>
                      <th className="py-2">Pipeline Layer</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#16325C]/20">
                    {STORYBOARD_CLIPS.map((clip) => (
                      <tr key={clip.id}>
                        <td className="py-2 pr-3 font-mono-beacon text-[11px] font-bold text-[#16325C]">
                          0{clip.id}
                        </td>
                        <td className="py-2 pr-3 font-mono-beacon text-[11px] font-bold text-[#D8432E]">
                          {clip.timestampLabel}
                        </td>
                        <td className="py-2 pr-3 font-bold text-[#16325C]">
                          {clip.title}
                        </td>
                        <td className="py-2">
                          <span
                            className={`inline-block border px-2 py-0.5 font-mono-beacon text-[10px] font-bold uppercase ${
                              clip.productionMode === 'AI Keyframe / CGI Alien'
                                ? 'border-[#16325C] bg-[#16325C] text-[#FAF8F3]'
                                : 'border-[#D8432E] bg-[#FAF8F3] text-[#D8432E]'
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

            {/* Sheet 3: Full-Funnel Attribution Bridge */}
            <section className="border-[2px] border-[#16325C] bg-[#FAF8F3] p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-dashed border-[#D8432E] pb-2">
                <h3 className="font-mono-beacon text-xs font-bold uppercase tracking-wider text-[#16325C]">
                  <span className="text-[#D8432E]">SHEET 03 // </span>
                  Full-Funnel Attribution Bridge
                </h3>
                <span className="border border-[#16325C] bg-[#F4F1EA] px-2.5 py-0.5 font-mono-beacon text-[10px] font-bold text-[#16325C]">
                  {urlParams.utmSource || urlParams.utmCampaign
                    ? `ACTIVE UTM: ${urlParams.utmSource ?? 'direct'} / ${urlParams.utmCampaign ?? 'organic'}`
                    : '?utm_source=ig_reel&utm_campaign=from_everywhere_sapporo'}
                </span>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                {ATTRIBUTION_BRIDGE_STEPS.map((stage, idx) => (
                  <div
                    key={stage.step}
                    className="border-[1.5px] border-[#16325C] bg-[#F4F1EA] p-3.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono-beacon text-[10px] font-bold text-[#D8432E]">
                        STAGE {stage.step}
                      </span>
                      {idx < ATTRIBUTION_BRIDGE_STEPS.length - 1 && (
                        <ArrowRight className="hidden h-3.5 w-3.5 text-[#16325C] sm:block" />
                      )}
                    </div>
                    <p className="mt-1.5 text-xs font-extrabold text-[#16325C]">{stage.title}</p>
                    <p className="mt-1 text-[11px] leading-relaxed text-[#4A6B94]">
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
