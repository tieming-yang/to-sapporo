import { useState, type ReactElement } from 'react';
import { MapPin, Play } from 'lucide-react';
import { BEACON_PINS, type BeaconPin } from '../data/beaconPins';

interface BeaconMapSectionProps {
  readonly onJumpToClip: (clipId: number) => void;
}

/**
 * Section 2: Peeking illustrated 1970s Japanese risograph Hokkaido & Sapporo
 * pocket map framed on cream-white mat stock with interactive 01-05 coordinate
 * pins and a compact field-note bar inside the sheet border.
 */
export function BeaconMapSection({
  onJumpToClip,
}: BeaconMapSectionProps): ReactElement {
  const [activePinId, setActivePinId] = useState<BeaconPin['id']>('susukino');

  const activePin =
    BEACON_PINS.find((pin) => pin.id === activePinId) ?? BEACON_PINS[0];

  return (
    <section
      id="route-map"
      aria-label="Hokkaido and Sapporo route map"
      className="relative z-10 mx-auto max-w-[1040px] px-4 pb-16 pt-4 sm:px-8"
    >
      {/* Cream-White Mat Framed Illustrated Pocket Map Sheet */}
      <div className="border border-[#183660]/15 bg-[#FCFBF8] p-2.5 shadow-[0_2px_18px_rgba(24,54,96,0.09)] sm:p-3">
        <div className="border-[1.5px] border-[#183660] bg-[#FAF7F0]">
          {/* Illustrated Risograph Map Image + Interactive SVG Pin Overlay */}
          <div className="relative w-full overflow-hidden">
            <img
              src="/images/sapporo-pocket-map.jpg"
              alt="1970s Japanese risograph winter pocket map showing Mt. Yotei and Moiwa ski ridges on the left and Sapporo city grid and Toyohira River on the right"
              className="block h-auto w-full select-none"
              draggable={false}
            />

            <svg
              viewBox="0 0 1344 756"
              className="absolute inset-0 h-full w-full select-none"
              role="img"
              aria-label="Interactive wrist-beacon coordinate markers 01 through 05"
            >
              {/* Subtle connecting dashed trajectory linking pins 01 -> 02 -> 03 -> 04 */}
              <path
                d="M 868 468 Q 640 462 412 422 Q 495 572 636 678 Q 785 524 892 368"
                fill="none"
                stroke="#D85A44"
                strokeWidth="3.5"
                strokeDasharray="10 7"
                strokeLinecap="round"
                opacity="0.72"
              />

              {/* Interactive Numbered Markers 01..05 */}
              {BEACON_PINS.map((pin) => {
                const selected = pin.id === activePin.id;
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
                      <circle
                        r="30"
                        fill="none"
                        stroke="#D85A44"
                        strokeWidth="2.5"
                        strokeDasharray="5 4"
                      />
                    )}
                    <circle
                      r={selected ? 21 : 17}
                      fill={selected ? '#D85A44' : '#FAF7F0'}
                      stroke="#183660"
                      strokeWidth="3.5"
                    />
                    <text
                      y="5.5"
                      textAnchor="middle"
                      fill={selected ? '#FAF7F0' : '#183660'}
                      fontSize="14.5"
                      fontWeight="800"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      {pin.shortLabel}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Compact Field-Note Readout Strip Inside the Map Sheet */}
          <div className="flex flex-col justify-between gap-4 border-t-[1.5px] border-[#183660] bg-[#FAF8F3] px-4 py-3.5 sm:flex-row sm:items-center sm:px-5">
            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                <span className="font-mono-beacon text-[11px] font-bold uppercase tracking-wider text-[#D85A44]">
                  {activePin.pinNumber} · {activePin.tag}
                </span>
                <span className="font-mono-beacon text-[10px] text-[#4A6B94]">
                  {activePin.coordinates}
                </span>
              </div>
              <p className="text-base font-extrabold text-[#183660]">
                {activePin.title}
              </p>
              <p className="text-xs leading-relaxed text-[#183660]/85">
                “{activePin.alienNote}”
              </p>
              <p className="inline-flex items-center gap-1.5 pt-0.5 text-[11px] font-semibold text-[#4A6B94]">
                <MapPin className="h-3 w-3 shrink-0 text-[#D85A44]" />
                <span>{activePin.humanTip}</span>
              </p>
            </div>

            <div className="flex shrink-0 flex-col items-stretch gap-2 sm:items-end">
              <div className="flex divide-x-[1.5px] divide-[#183660] border-[1.5px] border-[#183660]">
                {BEACON_PINS.map((pin) => {
                  const selected = pin.id === activePin.id;
                  return (
                    <button
                      key={pin.id}
                      type="button"
                      onClick={() => setActivePinId(pin.id)}
                      aria-label={`Select ${pin.title}`}
                      className={`px-2.5 py-1.5 font-mono-beacon text-[10px] font-bold transition ${
                        selected
                          ? 'bg-[#D85A44] text-[#FAF8F3]'
                          : 'bg-[#FAF8F3] text-[#183660] hover:bg-[#ECE7DC]'
                      }`}
                    >
                      {pin.shortLabel}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => onJumpToClip(activePin.clipId)}
                className="inline-flex items-center justify-center gap-1.5 border-[1.5px] border-[#183660] bg-[#183660] px-3.5 py-2 font-mono-beacon text-[11px] font-bold uppercase tracking-wider text-[#FAF8F3] transition hover:bg-[#D85A44]"
              >
                <Play className="h-3 w-3" />
                Watch Clip ({activePin.clipRange}) →
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
