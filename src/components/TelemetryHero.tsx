import { useEffect, useState, useRef, useMemo, useCallback } from 'react';
import { Activity, Cpu, Radio, Zap, RotateCcw, Database } from 'lucide-react';

export interface TelemetrySample {
  tick: number;
  timestampSec: number;
  loadPct: number;
  vibrationRms: number;
  rpm: number;
  cycleCount: number;
  state: 'NOMINAL' | 'ANOMALY';
}

const BUFFER_SIZE = 48;
const BASE_EPOCH_SEC = 1765820400; // 2026-12-15T17:40:00Z deterministic base

/**
 * Deterministic spindle + vibration physics model (no Math.random).
 * Combines a multi-harmonic cutting-pass load curve with a damped
 * second-order mechanical impulse response when a vibration spike is injected.
 */
function computeTelemetrySample(
  tick: number,
  spikeStartTick: number | null,
  baseCycle: number
): TelemetrySample {
  const fundamental = 7.2 * Math.sin(tick * 0.38);
  const harmonic2 = 2.8 * Math.cos(tick * 0.91);
  const feedRipple = 1.1 * Math.sin(tick * 1.73);
  const baseLoad = 61.5 + fundamental + harmonic2 + feedRipple;

  let spikeLoad = 0;
  let spikeVibe = 0;

  if (spikeStartTick !== null) {
    const dt = tick - spikeStartTick;
    if (dt >= 0 && dt < 16) {
      const envelope = Math.exp(-0.24 * dt);
      const resonance = Math.abs(Math.cos(dt * 1.15));
      spikeLoad = 26.5 * envelope * (0.45 + 0.55 * resonance);
      spikeVibe = 1.92 * Math.exp(-0.26 * dt) * (0.5 + 0.5 * Math.sin(dt * 1.4 + 0.7));
    }
  }

  const loadPct = Math.min(96.4, Math.max(42.0, Math.round((baseLoad + spikeLoad) * 10) / 10));
  const rawRms = 1.14 + (loadPct - 50) * 0.013 + spikeVibe;
  const vibrationRms = Math.round(rawRms * 100) / 100;
  const rpm = Math.round(4200 - (loadPct - 60) * 8.5);
  const state: 'NOMINAL' | 'ANOMALY' = loadPct >= 80 || vibrationRms >= 2.0 ? 'ANOMALY' : 'NOMINAL';

  return {
    tick,
    timestampSec: BASE_EPOCH_SEC + tick,
    loadPct,
    vibrationRms,
    rpm,
    cycleCount: baseCycle + Math.floor(Math.max(0, tick) / 6),
    state,
  };
}

function buildInitialBuffer(): TelemetrySample[] {
  const samples: TelemetrySample[] = [];
  for (let i = 0; i < BUFFER_SIZE; i++) {
    samples.push(computeTelemetrySample(i, null, 1420));
  }
  return samples;
}

function formatUtcClock(epochSec: number): string {
  const d = new Date(epochSec * 1000);
  const hh = String(d.getUTCHours()).padStart(2, '0');
  const mm = String(d.getUTCMinutes()).padStart(2, '0');
  const ss = String(d.getUTCSeconds()).padStart(2, '0');
  return `${hh}:${mm}:${ss}Z`;
}

export function TelemetryHero() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);

  const [buffer, setBuffer] = useState<TelemetrySample[]>(() => buildInitialBuffer());
  const [tick, setTick] = useState<number>(BUFFER_SIZE - 1);
  const [spikeStartTick, setSpikeStartTick] = useState<number | null>(null);
  const [compressionEnabled, setCompressionEnabled] = useState<boolean>(true);
  const [scrubIndex, setScrubIndex] = useState<number | null>(null);

  // Detect prefers-reduced-motion
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mediaQuery.matches);

    const handleChange = (e: MediaQueryListEvent) => {
      setReducedMotion(e.matches);
    };

    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  // IntersectionObserver to pause off-screen
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const el = containerRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsVisible(entry.isIntersecting);
      },
      { threshold: 0.1 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Deterministic live simulation tick interval
  useEffect(() => {
    if (!isVisible || reducedMotion || scrubIndex !== null) return;

    const timer = setInterval(() => {
      setTick((prevTick) => {
        const nextTick = prevTick + 1;
        const nextSample = computeTelemetrySample(nextTick, spikeStartTick, 1420);
        setBuffer((prevBuf) => [...prevBuf.slice(1), nextSample]);
        return nextTick;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isVisible, reducedMotion, scrubIndex, spikeStartTick]);

  // Inject deterministic vibration spike
  const handleInjectSpike = useCallback(() => {
    // If scrubbed back, snap to live so the user sees the spike immediately
    setScrubIndex(null);
    const targetTick = tick + 1;
    setSpikeStartTick(targetTick);
    setTick(targetTick);
    const spikeSample = computeTelemetrySample(targetTick, targetTick, 1420);
    setBuffer((prevBuf) => [...prevBuf.slice(1), spikeSample]);
  }, [tick]);

  const activeIndex = scrubIndex !== null ? Math.min(scrubIndex, buffer.length - 1) : buffer.length - 1;
  const activeSample = buffer[activeIndex] ?? buffer[buffer.length - 1];
  const prevSample = buffer[Math.max(0, activeIndex - 1)] ?? activeSample;
  const isScrubbing = scrubIndex !== null && scrubIndex < buffer.length - 1;
  const scrubOffsetSec = buffer.length - 1 - activeIndex;

  const peakLoad = useMemo(
    () => buffer.reduce((max, s) => Math.max(max, s.loadPct), 0),
    [buffer]
  );

  // Compute raw vs on-change compressed JSON payloads & live byte savings
  const { payloadJson, rawBytes, activeBytes, savingsPct } = useMemo(() => {
    const rawObj = {
      ts: new Date(activeSample.timestampSec * 1000).toISOString().replace('.000Z', 'Z'),
      node: 'cnc-spindle-01',
      load_pct: activeSample.loadPct,
      vib_rms: activeSample.vibrationRms,
      rpm: activeSample.rpm,
      state: activeSample.state,
      seq: activeSample.cycleCount,
    };
    const rawStr = JSON.stringify(rawObj);

    const dLoad = Math.round((activeSample.loadPct - prevSample.loadPct) * 10) / 10;
    const dRms = Math.round((activeSample.vibrationRms - prevSample.vibrationRms) * 100) / 100;
    const significantChange =
      Math.abs(dLoad) >= 1.5 ||
      Math.abs(dRms) >= 0.12 ||
      activeSample.state !== prevSample.state ||
      activeSample.state === 'ANOMALY';

    const compressedObj: Record<string, string | number> = {
      t: activeSample.timestampSec,
    };
    if (significantChange) {
      compressedObj.d_load = dLoad >= 0 ? `+${dLoad}` : `${dLoad}`;
      compressedObj.d_rms = dRms >= 0 ? `+${dRms}` : `${dRms}`;
      if (activeSample.state === 'ANOMALY') {
        compressedObj.state = 'ANOMALY';
      }
    } else {
      compressedObj.hb = 1;
    }

    const compressedStr = JSON.stringify(compressedObj);
    const activeStr = compressionEnabled ? compressedStr : rawStr;
    const rawLen = rawStr.length;
    const activeLen = activeStr.length;
    const pct = compressionEnabled ? Math.round(((rawLen - compressedStr.length) / rawLen) * 100) : 0;

    return {
      payloadJson: activeStr,
      rawBytes: rawLen,
      activeBytes: activeLen,
      savingsPct: pct,
    };
  }, [activeSample, prevSample, compressionEnabled]);

  // Compute SVG Sparkline path & active marker coordinates
  const { pathD, areaD, markerX, markerY } = useMemo(() => {
    const width = 280;
    const height = 52;
    const minVal = 38;
    const maxVal = 98;
    const len = buffer.length;

    const coords = buffer.map((sample, idx) => {
      const x = (idx / (len - 1)) * width;
      const norm = (sample.loadPct - minVal) / (maxVal - minVal);
      const clampedNorm = Math.max(0, Math.min(1, norm));
      const y = height - clampedNorm * (height - 8) - 4;
      return { x, y };
    });

    const d = coords.reduce(
      (acc, curr, i) => `${acc} ${i === 0 ? 'M' : 'L'} ${curr.x.toFixed(1)},${curr.y.toFixed(1)}`,
      ''
    );
    const marker = coords[activeIndex] ?? coords[coords.length - 1] ?? { x: width, y: height / 2 };
    const area = `${d} L ${width},${height} L 0,${height} Z`;

    return { pathD: d, areaD: area, markerX: marker.x, markerY: marker.y };
  }, [buffer, activeIndex]);

  // Status Badge Logic
  const statusState = useMemo(() => {
    if (reducedMotion) {
      return {
        label: 'STATIC (REDUCED MOTION)',
        dotClass: 'bg-[var(--muted)]',
        badgeClass: 'text-[var(--muted)] border-[var(--border)] bg-[var(--surface-elevated)]/50',
      };
    }
    if (isScrubbing) {
      return {
        label: `REPLAY (T-${scrubOffsetSec}s)`,
        dotClass: 'bg-[var(--accent-2)]',
        badgeClass: 'text-[var(--accent-2)] border-[var(--accent-2)]/30 bg-[var(--accent-2-muted)]',
      };
    }
    if (!isVisible) {
      return {
        label: 'PAUSED (OFF-SCREEN)',
        dotClass: 'bg-amber-500',
        badgeClass: 'text-amber-600 dark:text-amber-400 border-amber-500/30 bg-amber-500/10',
      };
    }
    return {
      label: 'STREAMING (MQTT)',
      dotClass: 'bg-[var(--accent)]',
      badgeClass: 'text-[var(--accent)] border-[var(--accent)]/30 bg-[var(--accent-muted)]',
    };
  }, [reducedMotion, isScrubbing, scrubOffsetSec, isVisible]);

  const isAnomaly = activeSample.state === 'ANOMALY';

  return (
    <div
      ref={containerRef}
      className="w-full rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5 shadow-xl relative overflow-hidden font-sans transition-colors duration-200 hover:border-[var(--border-focus)]"
      aria-label="Interactive Telemetry and Compression Lab"
    >
      {/* Subtle industrial grid overlay */}
      <div
        className="absolute inset-0 pointer-events-none opacity-40"
        style={{
          backgroundImage:
            'linear-gradient(to right, var(--border-subtle) 1px, transparent 1px), linear-gradient(to bottom, var(--border-subtle) 1px, transparent 1px)',
          backgroundSize: '18px 18px',
        }}
        aria-hidden="true"
      />

      {/* Header bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3 mb-3 relative z-10">
        <div className="flex items-center gap-2 min-w-0">
          <div className="p-1.5 rounded-lg bg-[var(--surface-elevated)] border border-[var(--border)] shrink-0">
            <Radio className="w-3.5 h-3.5 text-[var(--accent-2)]" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <div className="font-mono text-[11px] font-semibold text-[var(--text)] tracking-wider truncate">
              TELEMETRY LAB // CNC-01
            </div>
            <div className="font-mono text-[10px] text-[var(--muted)] truncate">
              mqtt/spindle/load · {formatUtcClock(activeSample.timestampSec)}
            </div>
          </div>
        </div>

        <div
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-mono border font-medium shrink-0 ${statusState.badgeClass}`}
        >
          <span className={`w-1.5 h-1.5 rounded-full ${statusState.dotClass}`} aria-hidden="true" />
          <span>{statusState.label}</span>
        </div>
      </div>

      {/* Primary Telemetry + Action Controls */}
      <div className="space-y-2 relative z-10">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-baseline gap-2">
            <span className="font-mono text-3xl sm:text-4xl font-bold tracking-tight tabular-nums text-[var(--text)]">
              {activeSample.loadPct.toFixed(1)}
            </span>
            <span className="font-mono text-base text-[var(--accent)] font-semibold">%</span>
            <span className="text-[11px] font-mono text-[var(--muted)] ml-1">
              LOAD · PEAK {peakLoad.toFixed(1)}%
            </span>
          </div>

          <span
            className={`px-2 py-0.5 rounded-md font-mono text-[10px] font-bold border ${
              isAnomaly
                ? 'text-rose-600 dark:text-rose-400 border-rose-500/30 bg-rose-500/10'
                : 'text-[var(--badge-emerald-text)] border-[var(--border)] bg-[var(--surface-elevated)]/60'
            }`}
          >
            {isAnomaly ? 'ANOMALY SPIKE' : 'NOMINAL'}
          </span>
        </div>

        {/* SVG Sparkline Stream */}
        <div className="py-1 relative">
          <svg
            viewBox="0 0 280 52"
            className="w-full h-12 overflow-visible"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="telemetry-spark-grad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={isAnomaly ? '#f43f5e' : 'var(--accent)'} stopOpacity="0.28" />
                <stop offset="100%" stopColor={isAnomaly ? '#f43f5e' : 'var(--accent)'} stopOpacity="0.0" />
              </linearGradient>
            </defs>

            <line
              x1="0"
              y1="13"
              x2="280"
              y2="13"
              stroke="var(--border)"
              strokeDasharray="2,3"
            />
            <line
              x1="0"
              y1="39"
              x2="280"
              y2="39"
              stroke="var(--border)"
              strokeDasharray="2,3"
            />

            <path d={areaD} fill="url(#telemetry-spark-grad)" />
            <path
              d={pathD}
              fill="none"
              stroke={isAnomaly ? '#f43f5e' : 'var(--accent)'}
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Vertical scrub hairline when time-traveling */}
            {isScrubbing && (
              <line
                x1={markerX}
                y1="0"
                x2={markerX}
                y2="52"
                stroke="var(--accent-2)"
                strokeWidth="1"
                strokeDasharray="2,2"
              />
            )}

            <circle
              cx={markerX}
              cy={markerY}
              r="3.5"
              fill={isAnomaly ? '#f43f5e' : 'var(--accent)'}
              stroke="var(--surface)"
              strokeWidth="1.5"
            />
          </svg>
        </div>

        {/* Interactive Lab Controls: Inject Spike + On-Change Compression Toggle */}
        <div className="flex flex-wrap items-center gap-2 pt-0.5">
          <button
            type="button"
            onClick={handleInjectSpike}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-mono font-semibold bg-[var(--accent)] text-[var(--on-accent)] hover:bg-[var(--accent-hover)] transition-colors cursor-pointer shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
          >
            <Zap className="w-3 h-3" aria-hidden="true" />
            <span>Inject Vibration Spike</span>
          </button>

          <button
            type="button"
            aria-pressed={compressionEnabled}
            onClick={() => setCompressionEnabled((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-mono font-medium border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] ${
              compressionEnabled
                ? 'border-[var(--accent)] bg-[var(--accent-muted)] text-[var(--text)]'
                : 'border-[var(--border)] bg-[var(--surface-elevated)]/60 text-[var(--muted)] hover:text-[var(--text)]'
            }`}
          >
            <Database className="w-3 h-3 text-[var(--accent)]" aria-hidden="true" />
            <span>On-Change Compression (-70%)</span>
            <span
              className={`ml-0.5 px-1.5 py-0.2 rounded-full text-[9px] font-bold ${
                compressionEnabled
                  ? 'bg-[var(--accent)] text-[var(--on-accent)]'
                  : 'bg-[var(--border)] text-[var(--muted-dark)]'
              }`}
            >
              {compressionEnabled ? 'ON' : 'OFF'}
            </span>
          </button>
        </div>
      </div>

      {/* Time-Travel Buffer Scrubber */}
      <div className="mt-3 pt-2.5 border-t border-[var(--border-subtle)] relative z-10 space-y-1.5">
        <div className="flex items-center justify-between text-[10px] font-mono">
          <label htmlFor="telemetry-time-travel" className="text-[var(--muted)] font-medium">
            Time-Travel Buffer ({BUFFER_SIZE}s ring)
          </label>
          <div className="flex items-center gap-2">
            <span className="text-[var(--text)] tabular-nums">
              {isScrubbing ? `T-${scrubOffsetSec}s` : 'LIVE (T-0s)'}
            </span>
            {isScrubbing && (
              <button
                type="button"
                onClick={() => setScrubIndex(null)}
                className="inline-flex items-center gap-1 text-[var(--accent)] hover:underline cursor-pointer font-semibold"
              >
                <RotateCcw className="w-2.5 h-2.5" aria-hidden="true" />
                <span>Live</span>
              </button>
            )}
          </div>
        </div>
        <input
          id="telemetry-time-travel"
          type="range"
          min={0}
          max={buffer.length - 1}
          value={activeIndex}
          onChange={(e) => {
            const val = Number(e.target.value);
            setScrubIndex(val >= buffer.length - 1 ? null : val);
          }}
          aria-label="Time-Travel Buffer"
          className="w-full h-1.5 rounded-full accent-[var(--accent)] cursor-pointer bg-[var(--surface-elevated)]"
        />
      </div>

      {/* Live Payload & Storage Savings Inspector */}
      <div className="mt-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg)]/70 p-2.5 relative z-10 space-y-1.5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono">
          <span className="text-[var(--muted)] uppercase tracking-wider">
            {compressionEnabled ? 'Delta Payload (On-Change)' : 'Raw Time-Series Payload'}
          </span>
          <div className="flex items-center gap-2 tabular-nums">
            <span className="text-[var(--text)] font-semibold">{activeBytes} B/msg</span>
            {compressionEnabled ? (
              <span className="text-[var(--badge-emerald-text)] font-bold">
                −{savingsPct}% vs {rawBytes}B · 3.3× IOPS
              </span>
            ) : (
              <span className="text-[var(--muted)]">0% saved (21.4 MB/day)</span>
            )}
          </div>
        </div>
        <pre className="font-mono text-[10px] leading-snug text-[var(--text)] overflow-x-auto whitespace-pre-wrap break-all m-0">
          <code>{payloadJson}</code>
        </pre>
      </div>

      {/* Compact Secondary Metrics Row */}
      <div className="grid grid-cols-3 gap-2 mt-2.5 relative z-10 font-mono">
        <div className="px-2.5 py-2 rounded-xl bg-[var(--surface-elevated)]/60 border border-[var(--border)]">
          <div className="text-[9px] text-[var(--muted)] flex items-center justify-between">
            <span>VIB_RMS</span>
            <Cpu className="w-2.5 h-2.5 text-[var(--accent-2)]" aria-hidden="true" />
          </div>
          <div className="text-xs sm:text-sm font-bold tabular-nums text-[var(--text)] mt-0.5">
            {activeSample.vibrationRms.toFixed(2)} <span className="text-[9px] font-normal text-[var(--muted)]">mm/s</span>
          </div>
        </div>

        <div className="px-2.5 py-2 rounded-xl bg-[var(--surface-elevated)]/60 border border-[var(--border)]">
          <div className="text-[9px] text-[var(--muted)] flex items-center justify-between">
            <span>CYCLES</span>
            <Activity className="w-2.5 h-2.5 text-[var(--accent)]" aria-hidden="true" />
          </div>
          <div className="text-xs sm:text-sm font-bold tabular-nums text-[var(--text)] mt-0.5">
            {activeSample.cycleCount.toLocaleString()}
          </div>
        </div>

        <div className="px-2.5 py-2 rounded-xl bg-[var(--surface-elevated)]/60 border border-[var(--border)]">
          <div className="text-[9px] text-[var(--muted)]">EST_DAILY</div>
          <div className="text-xs sm:text-sm font-bold tabular-nums text-[var(--text)] mt-0.5">
            {compressionEnabled ? '6.4 MB' : '21.4 MB'}
          </div>
        </div>
      </div>
    </div>
  );
}
