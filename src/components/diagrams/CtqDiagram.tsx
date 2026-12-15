import { useState, useEffect } from 'react';
import { Check, Copy, FileCode2, ScanLine } from 'lucide-react';
import { useReducedMotion } from 'motion/react';

interface GdtCallout {
  id: 'position' | 'flatness' | 'radius';
  label: string;
  standard: string;
  featureName: string;
  datums: string[];
  jsonLines: string[];
}

const CALLOUTS: GdtCallout[] = [
  {
    id: 'position',
    label: '⌖ Ø0.05 A B',
    standard: 'ASME Y14.5-2018 §7.2',
    featureName: 'Ø18.00 H7 Precision Bore',
    datums: ['A', 'B'],
    jsonLines: [
      '{',
      '  "ctq_id": "CTQ-01",',
      '  "standard": "ASME Y14.5-2018",',
      '  "callout": "⌖ Ø0.05 A B",',
      '  "characteristic": "position",',
      '  "tolerance_zone": { "shape": "cylindrical", "value_mm": 0.05 },',
      '  "nominal_feature": "Ø18.00 H7 Bore",',
      '  "datum_references": ["A", "B"],',
      '  "schema_valid": true',
      '}',
    ],
  },
  {
    id: 'flatness',
    label: '⏥ 0.02',
    standard: 'ISO 1101 / ASME Y14.5 §5.4',
    featureName: 'Datum A Mounting Plane',
    datums: ['A'],
    jsonLines: [
      '{',
      '  "ctq_id": "CTQ-02",',
      '  "standard": "ISO 1101:2017",',
      '  "callout": "⏥ 0.02",',
      '  "characteristic": "flatness",',
      '  "tolerance_zone": { "shape": "parallel_planes", "value_mm": 0.02 },',
      '  "nominal_feature": "Top Mounting Face (Datum A)",',
      '  "datum_references": [],',
      '  "schema_valid": true',
      '}',
    ],
  },
  {
    id: 'radius',
    label: 'R12.5 ±0.1',
    standard: 'ASME Y14.5-2018 §2.7',
    featureName: 'Corner Stress-Relief Fillet',
    datums: [],
    jsonLines: [
      '{',
      '  "ctq_id": "CTQ-03",',
      '  "standard": "ASME Y14.5-2018",',
      '  "callout": "R12.5 ±0.1",',
      '  "characteristic": "fillet_radius",',
      '  "nominal_mm": 12.5,',
      '  "bounds": { "upper_mm": 12.6, "lower_mm": 12.4 },',
      '  "datum_references": [],',
      '  "schema_valid": true',
      '}',
    ],
  },
];

export function CtqDiagram() {
  const [activeId, setActiveId] = useState<GdtCallout['id']>('position');
  const [visibleLines, setVisibleLines] = useState<number>(CALLOUTS[0].jsonLines.length);
  const [copied, setCopied] = useState(false);
  const shouldReduceMotion = useReducedMotion();

  const activeCallout = CALLOUTS.find((c) => c.id === activeId) ?? CALLOUTS[0];

  useEffect(() => {
    if (shouldReduceMotion) {
      setVisibleLines(activeCallout.jsonLines.length);
      return;
    }

    setVisibleLines(2);
    const interval = setInterval(() => {
      setVisibleLines((prev) => {
        if (prev >= activeCallout.jsonLines.length) {
          clearInterval(interval);
          return prev;
        }
        return prev + 1;
      });
    }, 55);

    return () => clearInterval(interval);
  }, [activeId, activeCallout.jsonLines.length, shouldReduceMotion]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeCallout.jsonLines.join('\n'));
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard unavailable in restricted contexts
    }
  };

  return (
    <div className="w-full rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4 sm:p-5 space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--line)] pb-3">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[var(--accent)]" />
          <h3 className="text-xs sm:text-sm font-mono font-semibold text-[var(--text)]">
            ASME Y14.5 / ISO 1101 GD&amp;T Inspector
          </h3>
        </div>
        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-mono border border-emerald-500/30 bg-emerald-500/10 text-[var(--badge-emerald-text)] font-semibold">
          <ScanLine className="w-3 h-3" />
          14 GD&amp;T Symbols • Schema Validated
        </span>
      </div>

      {/* Callout Selector Pills */}
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="GD&T callout selectors">
        {CALLOUTS.map((callout) => {
          const isActive = callout.id === activeId;
          return (
            <button
              key={callout.id}
              type="button"
              onClick={() => setActiveId(callout.id)}
              onMouseEnter={() => setActiveId(callout.id)}
              aria-pressed={isActive}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] ${
                isActive
                  ? 'bg-[var(--accent)] text-[var(--on-accent)] border-[var(--accent)] font-bold shadow-sm'
                  : 'bg-[var(--bg)]/60 text-[var(--text)] border-[var(--line)] hover:border-[var(--accent)]'
              }`}
            >
              {callout.label}
            </button>
          );
        })}
        <span className="text-[11px] font-mono text-[var(--muted)] ml-auto hidden sm:inline">
          Click or hover a callout to inspect
        </span>
      </div>

      {/* Split Blueprint + Live JSON Output */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-3.5 items-stretch">
        {/* Blueprint SVG */}
        <div className="xl:col-span-6 rounded-xl border border-[var(--line)] bg-[var(--bg)]/75 p-2.5 flex flex-col justify-between">
          <div className="flex items-center justify-between text-[10px] font-mono text-[var(--muted)] px-1 pb-1">
            <span>SHEET 01 // ORTHOGRAPHIC</span>
            <span className="text-[var(--accent)]">{activeCallout.featureName}</span>
          </div>

          <svg viewBox="0 0 360 220" className="w-full h-auto block select-none" role="group" aria-label="Interactive engineering drawing with GD&T callouts">
            {/* Blueprint Grid */}
            <defs>
              <pattern id="ctqGrid" width="20" height="20" patternUnits="userSpaceOnUse">
                <path d="M 20 0 L 0 0 0 20" fill="none" stroke="var(--line)" strokeWidth="0.5" opacity="0.45" />
              </pattern>
            </defs>
            <rect width="360" height="220" fill="url(#ctqGrid)" rx="8" />

            {/* Mechanical Part Outline (with top-right fillet R12.5) */}
            <path
              d="M 65 55 L 255 55 Q 285 55 285 85 L 285 170 L 65 170 Z"
              fill="var(--surface)"
              stroke="var(--text)"
              strokeWidth="1.6"
              opacity="0.9"
            />

            {/* Highlight: Flatness Datum A (Top Face) */}
            <line
              x1="65"
              y1="55"
              x2="255"
              y2="55"
              stroke={activeId === 'flatness' || activeCallout.datums.includes('A') ? 'var(--accent)' : 'transparent'}
              strokeWidth="4"
              strokeLinecap="round"
            />

            {/* Highlight: Datum B (Left Vertical Edge) */}
            <line
              x1="65"
              y1="55"
              x2="65"
              y2="170"
              stroke={activeCallout.datums.includes('B') ? 'var(--accent-2)' : 'transparent'}
              strokeWidth="4"
              strokeLinecap="round"
            />

            {/* Highlight: Fillet Radius R12.5 */}
            <path
              d="M 255 55 Q 285 55 285 85"
              fill="none"
              stroke={activeId === 'radius' ? '#10b981' : 'transparent'}
              strokeWidth="4.5"
              strokeLinecap="round"
            />

            {/* Precision Bore Hole (Ø18.00 H7) */}
            <circle
              cx="165"
              cy="115"
              r="26"
              fill="var(--bg)"
              stroke={activeId === 'position' ? 'var(--accent)' : 'var(--text)'}
              strokeWidth={activeId === 'position' ? '2.5' : '1.4'}
            />
            {activeId === 'position' && (
              <circle
                cx="165"
                cy="115"
                r="32"
                fill="none"
                stroke="var(--accent)"
                strokeWidth="1.2"
                strokeDasharray="4 3"
              />
            )}
            {/* Centerlines */}
            <line x1="130" y1="115" x2="200" y2="115" stroke="var(--muted)" strokeWidth="0.8" strokeDasharray="6 3 2 3" />
            <line x1="165" y1="80" x2="165" y2="150" stroke="var(--muted)" strokeWidth="0.8" strokeDasharray="6 3 2 3" />

            {/* Datum Flag [A] */}
            <g>
              <line x1="110" y1="55" x2="110" y2="34" stroke={activeCallout.datums.includes('A') || activeId === 'flatness' ? 'var(--accent)' : 'var(--muted)'} strokeWidth="1.2" />
              <rect
                x="98"
                y="14"
                width="24"
                height="20"
                rx="3"
                fill={activeCallout.datums.includes('A') || activeId === 'flatness' ? 'var(--accent)' : 'var(--surface)'}
                stroke={activeCallout.datums.includes('A') || activeId === 'flatness' ? 'var(--accent)' : 'var(--line-strong)'}
              />
              <text
                x="110"
                y="28"
                textAnchor="middle"
                fontSize="11"
                fontFamily="var(--font-mono)"
                fontWeight="700"
                fill={activeCallout.datums.includes('A') || activeId === 'flatness' ? 'var(--on-accent)' : 'var(--text)'}
              >
                A
              </text>
            </g>

            {/* Datum Flag [B] */}
            <g>
              <line x1="65" y1="125" x2="40" y2="125" stroke={activeCallout.datums.includes('B') ? 'var(--accent-2)' : 'var(--muted)'} strokeWidth="1.2" />
              <rect
                x="16"
                y="115"
                width="24"
                height="20"
                rx="3"
                fill={activeCallout.datums.includes('B') ? 'var(--accent-2)' : 'var(--surface)'}
                stroke={activeCallout.datums.includes('B') ? 'var(--accent-2)' : 'var(--line-strong)'}
              />
              <text
                x="28"
                y="129"
                textAnchor="middle"
                fontSize="11"
                fontFamily="var(--font-mono)"
                fontWeight="700"
                fill={activeCallout.datums.includes('B') ? 'var(--on-accent)' : 'var(--text)'}
              >
                B
              </text>
            </g>

            {/* Interactive SVG Callout 1: Position */}
            <g
              role="button"
              tabIndex={0}
              onClick={() => setActiveId('position')}
              onMouseEnter={() => setActiveId('position')}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setActiveId('position');
                }
              }}
              className="cursor-pointer focus:outline-none"
            >
              <line x1="184" y1="134" x2="215" y2="188" stroke={activeId === 'position' ? 'var(--accent)' : 'var(--muted)'} strokeWidth="1.2" />
              <rect
                x="180"
                y="186"
                width="105"
                height="24"
                rx="5"
                fill={activeId === 'position' ? 'var(--accent)' : 'var(--surface)'}
                stroke={activeId === 'position' ? 'var(--accent)' : 'var(--line-strong)'}
              />
              <text
                x="232"
                y="202"
                textAnchor="middle"
                fontSize="10.5"
                fontFamily="var(--font-mono)"
                fontWeight="700"
                fill={activeId === 'position' ? 'var(--on-accent)' : 'var(--text)'}
              >
                ⌖ Ø0.05 A B
              </text>
            </g>

            {/* Interactive SVG Callout 2: Flatness */}
            <g
              role="button"
              tabIndex={0}
              onClick={() => setActiveId('flatness')}
              onMouseEnter={() => setActiveId('flatness')}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setActiveId('flatness');
                }
              }}
              className="cursor-pointer focus:outline-none"
            >
              <line x1="190" y1="55" x2="190" y2="34" stroke={activeId === 'flatness' ? 'var(--accent)' : 'var(--muted)'} strokeWidth="1.2" />
              <rect
                x="155"
                y="14"
                width="74"
                height="22"
                rx="5"
                fill={activeId === 'flatness' ? 'var(--accent)' : 'var(--surface)'}
                stroke={activeId === 'flatness' ? 'var(--accent)' : 'var(--line-strong)'}
              />
              <text
                x="192"
                y="29"
                textAnchor="middle"
                fontSize="10.5"
                fontFamily="var(--font-mono)"
                fontWeight="700"
                fill={activeId === 'flatness' ? 'var(--on-accent)' : 'var(--text)'}
              >
                ⏥ 0.02
              </text>
            </g>

            {/* Interactive SVG Callout 3: Radius */}
            <g
              role="button"
              tabIndex={0}
              onClick={() => setActiveId('radius')}
              onMouseEnter={() => setActiveId('radius')}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setActiveId('radius');
                }
              }}
              className="cursor-pointer focus:outline-none"
            >
              <line x1="276" y1="64" x2="300" y2="36" stroke={activeId === 'radius' ? '#10b981' : 'var(--muted)'} strokeWidth="1.2" />
              <rect
                x="266"
                y="14"
                width="82"
                height="22"
                rx="5"
                fill={activeId === 'radius' ? '#10b981' : 'var(--surface)'}
                stroke={activeId === 'radius' ? '#10b981' : 'var(--line-strong)'}
              />
              <text
                x="307"
                y="29"
                textAnchor="middle"
                fontSize="10.5"
                fontFamily="var(--font-mono)"
                fontWeight="700"
                fill={activeId === 'radius' ? '#000000' : 'var(--text)'}
              >
                R12.5 ±0.1
              </text>
            </g>
          </svg>
        </div>

        {/* Live JSON Schema Output Panel */}
        <div className="xl:col-span-6 rounded-xl border border-[var(--line)] bg-[var(--bg)]/85 p-3 flex flex-col justify-between min-w-0">
          <div className="flex items-center justify-between gap-2 border-b border-[var(--line)] pb-2 mb-2">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-mono font-semibold text-[var(--text)]">
              <FileCode2 className="w-3.5 h-3.5 text-[var(--accent)]" />
              <span>Verbatim JSON Schema</span>
            </span>
            <button
              type="button"
              onClick={handleCopy}
              aria-label="Copy verbatim JSON output"
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono border border-[var(--line)] bg-[var(--surface)] text-[var(--muted)] hover:text-[var(--text)] hover:border-[var(--accent)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
            >
              {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
          </div>

          <pre
            aria-live="polite"
            className="text-[11px] leading-relaxed font-mono text-[var(--text)] overflow-x-auto whitespace-pre py-1"
          >
            <code>{activeCallout.jsonLines.slice(0, visibleLines).join('\n')}</code>
          </pre>

          <div className="flex items-center justify-between pt-2 border-t border-[var(--line)] text-[10px] font-mono text-[var(--muted)]">
            <span>{activeCallout.standard}</span>
            <span className="text-[var(--badge-emerald-text)] font-semibold">
              {visibleLines >= activeCallout.jsonLines.length ? '✓ VALIDATED' : 'STREAMING...'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
