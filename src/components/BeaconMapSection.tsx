import { useState, type ReactElement } from 'react';
import { MapPin, Play, Radio } from 'lucide-react';
import { BEACON_PINS, type BeaconPin } from '../data/beaconPins';

interface BeaconMapSectionProps {
  readonly onJumpToClip: (clipId: number) => void;
}

/**
 * Section 2: Stylized interactive Sapporo SVG Wrist-Beacon map with 5
 * coordinate pins, alien field-note inspector, and Reel timestamp sync.
 */
export function BeaconMapSection({
  onJumpToClip,
}: BeaconMapSectionProps): ReactElement {
  const [activePinId, setActivePinId] = useState<BeaconPin['id']>('susukino');

  const activePin =
    BEACON_PINS.find((pin) => pin.id === activePinId) ?? BEACON_PINS[0];

  return (
    <section
      id="beacon-map"
      className="relative z-10 mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:py-20"
    >
      {/* Header Block */}
      <div className="mb-8 max-w-2xl">
        <div className="inline-flex items-center gap-2 rounded-full bg-[#0F172A] px-3.5 py-1.5 font-mono-beacon text-[11px] font-semibold tracking-wider text-[#38BDF8] shadow-md">
          <span
            className="h-2 w-2 animate-pulse rounded-full bg-[#38BDF8]"
            aria-hidden="true"
          />
          ● INCOMING WRIST-BEACON SIGNAL · 43.0618° N, 141.3545° E
        </div>
        <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-[#0F172A] sm:text-4xl">
          “To Sapporo, my fellow travellers.”
        </h2>
        <p className="mt-2 text-base text-[#475569]">
          Decoded Earth winter coordinates from the reel. Select any signal pin to
          inspect field notes.
        </p>
      </div>

      {/* Interactive Stylized SVG Map + Field-Note Inspector Panel */}
      <div className="grid gap-6 lg:grid-cols-[1.2fr_0.9fr]">
        {/* Stylized Responsive SVG Map of Sapporo */}
        <div
          data-no-stamp="true"
          className="relative overflow-hidden rounded-3xl border border-slate-800 bg-[#0F172A] p-3 shadow-[0_20px_50px_rgba(15,23,42,0.22)] sm:p-5"
        >
          <svg
            viewBox="0 0 460 360"
            className="h-auto w-full select-none"
            role="img"
            aria-label="Stylized Sapporo wrist-beacon landing map with 5 interactive coordinate pins"
          >
            <defs>
              <radialGradient id="beaconGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="rgba(56,189,248,0.25)" />
                <stop offset="100%" stopColor="rgba(56,189,248,0)" />
              </radialGradient>
              <marker
                id="westArrow"
                viewBox="0 0 10 10"
                refX="5"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#38BDF8" />
              </marker>
            </defs>

            {/* Night Powder Grid Backdrop */}
            <rect x="0" y="0" width="460" height="360" rx="18" fill="#0B1324" />
            <g stroke="rgba(148,163,184,0.12)" strokeWidth="1">
              {[80, 140, 200, 260, 320, 380].map((gx) => (
                <line key={`vx-${gx}`} x1={gx} y1="20" x2={gx} y2="340" />
              ))}
              {[70, 130, 190, 250, 310].map((gy) => (
                <line key={`hy-${gy}`} x1="20" y1={gy} x2="440" y2={gy} />
              ))}
            </g>

            {/* Southwest Mountain Contours (Teine / Moiwa / Jozankei ridges) */}
            <g fill="none" stroke="rgba(226,232,240,0.2)" strokeWidth="1.5">
              <path d="M 28 285 Q 78 210 142 252 T 242 332" />
              <path d="M 38 318 Q 102 248 168 282 T 264 345" />
              <path d="M 92 185 Q 145 150 185 198" strokeDasharray="3 4" />
            </g>
            <text
              x="105"
              y="290"
              fill="rgba(226,232,240,0.4)"
              fontSize="9"
              fontFamily="JetBrains Mono, monospace"
            >
              MT. MOIWA & TEINE RIDGES
            </text>

            {/* Toyohira River Curve */}
            <path
              d="M 225 352 C 265 292, 345 258, 376 178 C 392 136, 408 88, 435 34"
              fill="none"
              stroke="rgba(56,189,248,0.34)"
              strokeWidth="9"
              strokeLinecap="round"
            />
            <path
              d="M 225 352 C 265 292, 345 258, 376 178 C 392 136, 408 88, 435 34"
              fill="none"
              stroke="rgba(186,230,253,0.45)"
              strokeWidth="1.5"
              strokeDasharray="6 6"
            />
            <text
              x="362"
              y="124"
              fill="rgba(125,211,252,0.55)"
              fontSize="8.5"
              fontFamily="JetBrains Mono, monospace"
            >
              TOYOHIRA RIVER
            </text>

            {/* Odori Park East-West Grid Axis */}
            <rect
              x="212"
              y="153"
              width="126"
              height="18"
              rx="4"
              fill="rgba(238,243,249,0.12)"
              stroke="rgba(238,243,249,0.3)"
              strokeDasharray="3 3"
            />
            <text
              x="275"
              y="147"
              textAnchor="middle"
              fill="rgba(238,243,249,0.65)"
              fontSize="8.5"
              fontFamily="JetBrains Mono, monospace"
            >
              ODORI AXIS
            </text>

            {/* Dotted Snow-Trail Paths Connecting Pins 1 -> 2 -> 3 -> 4 */}
            <path
              d="M 282 222 Q 225 228 172 242 Q 186 286 212 314 Q 268 258 306 162"
              fill="none"
              stroke="#F59E0B"
              strokeWidth="2.2"
              strokeDasharray="5 6"
              strokeLinecap="round"
            />

            {/* Pulsing West-Bound Vector Arrow Toward Niseko (Pin 5) */}
            <path
              d="M 162 238 Q 118 220 82 208"
              fill="none"
              stroke="#38BDF8"
              strokeWidth="2"
              strokeDasharray="4 4"
              markerEnd="url(#westArrow)"
            />
            <text
              x="68"
              y="175"
              textAnchor="middle"
              fill="#38BDF8"
              fontSize="8.5"
              fontFamily="JetBrains Mono, monospace"
            >
              2 HRS WEST → NISEKO
            </text>

            {/* 5 Interactive Signal Pins */}
            {BEACON_PINS.map((pin) => {
              const selected = pin.id === activePin.id;
              const isExtended = pin.id === 'niseko-basecamp';
              const pinFill = selected
                ? '#DF4B38'
                : isExtended
                  ? '#38BDF8'
                  : '#F59E0B';
              return (
                <g
                  key={pin.id}
                  transform={`translate(${pin.svgX}, ${pin.svgY})`}
                  onClick={() => setActivePinId(pin.id)}
                  onKeyDown={(ev) => {
                    if (ev.key === 'Enter' || ev.key === ' ') {
                      ev.preventDefault();
                      setActivePinId(pin.id);
                    }
                  }}
                  role="button"
                  tabIndex={0}
                  aria-label={`${pin.pinNumber}: ${pin.title}`}
                  aria-pressed={selected}
                  className="cursor-pointer outline-none"
                >
                  {selected && (
                    <>
                      <circle r="24" fill="url(#beaconGlow)" />
                      <circle
                        r="16"
                        fill="none"
                        stroke="#DF4B38"
                        strokeWidth="1.5"
                        opacity="0.7"
                      >
                        <animate
                          attributeName="r"
                          values="11;21;11"
                          dur="2s"
                          repeatCount="indefinite"
                        />
                        <animate
                          attributeName="opacity"
                          values="0.85;0.15;0.85"
                          dur="2s"
                          repeatCount="indefinite"
                        />
                      </circle>
                    </>
                  )}
                  <circle
                    r={selected ? 11 : 9}
                    fill={pinFill}
                    stroke="#0F172A"
                    strokeWidth="2.5"
                  />
                  <text
                    y="3.2"
                    textAnchor="middle"
                    fill="#0F172A"
                    fontSize="8.5"
                    fontWeight="800"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {pin.shortLabel}
                  </text>
                </g>
              );
            })}
          </svg>

          {/* Compact Pin Quick-Select Strip inside Map Footer */}
          <div className="mt-3 flex flex-wrap gap-1.5">
            {BEACON_PINS.map((pin) => {
              const selected = pin.id === activePin.id;
              return (
                <button
                  key={pin.id}
                  type="button"
                  onClick={() => setActivePinId(pin.id)}
                  className={`rounded-xl px-2.5 py-1.5 font-mono-beacon text-[11px] font-semibold transition ${
                    selected
                      ? 'bg-[#DF4B38] text-white'
                      : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700 hover:text-white'
                  }`}
                >
                  {pin.pinNumber} · {pin.title.split(' ')[0]}
                </button>
              );
            })}
          </div>
        </div>

        {/* Field-Note Inspector Panel */}
        <div className="flex flex-col justify-between rounded-3xl border border-slate-800 bg-[#0F172A] p-6 text-[#EEF3F9] shadow-[0_20px_50px_rgba(15,23,42,0.22)]">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="rounded-md bg-[#DF4B38]/20 px-2.5 py-1 font-mono-beacon text-[11px] font-bold tracking-wider text-[#FCA5A5] ring-1 ring-[#DF4B38]/40">
                {activePin.pinNumber} · {activePin.tag}
              </span>
              <span className="font-mono-beacon text-[11px] text-[#38BDF8]">
                {activePin.clipRange}
              </span>
            </div>

            <h3 className="mt-4 text-2xl font-extrabold text-white">
              {activePin.title}
            </h3>
            <p className="mt-1 font-mono-beacon text-xs text-slate-400">
              {activePin.coordinates}
            </p>

            <div className="mt-5 rounded-2xl border border-slate-700/80 bg-[#0B1324] p-4">
              <div className="flex items-center gap-1.5 font-mono-beacon text-[10px] font-bold uppercase tracking-wider text-[#38BDF8]">
                <Radio className="h-3.5 w-3.5" />
                Alien Field Note
              </div>
              <p className="mt-2 text-sm leading-relaxed text-slate-100">
                “{activePin.alienNote}”
              </p>
            </div>

            <div className="mt-4 flex items-start gap-2 rounded-xl bg-slate-900/80 px-3.5 py-2.5 text-xs text-slate-300">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#F59E0B]" />
              <div>
                <span className="font-semibold text-white">Human Tip: </span>
                <span>{activePin.humanTip}</span>
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 pt-4">
            <button
              type="button"
              onClick={() => onJumpToClip(activePin.clipId)}
              className="inline-flex items-center gap-2 rounded-xl bg-[#DF4B38] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#C63D2B]"
            >
              <Play className="h-3.5 w-3.5" />
              Jump to Clip Timestamp
            </button>
            <span className="font-mono-beacon text-[11px] text-slate-400">
              {BEACON_PINS.findIndex((p) => p.id === activePin.id) + 1} / {BEACON_PINS.length} Signals
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
