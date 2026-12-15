import { useState, useEffect } from 'react';
import { Gauge, Cpu, HardDrive } from 'lucide-react';
import { useReducedMotion } from 'motion/react';
import {
  isMqttWasmReady,
  loadMqttWasm,
  runMqttBench,
  type MqttBenchResult,
} from '../../lib/mqttWasm';

const BUFFER_SLOTS = 16;

export function MqttGoDiagram() {
  const [rateK, setRateK] = useState<number>(10); // 1k to 25k msg/s
  const [headSlot, setHeadSlot] = useState<number>(0);
  const [wasmStatus, setWasmStatus] = useState<'loading' | 'live' | 'fallback'>(() =>
    isMqttWasmReady() ? 'live' : 'loading'
  );
  const [bench, setBench] = useState<MqttBenchResult>(() => runMqttBench(10));
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    let active = true;
    loadMqttWasm().then((ready) => {
      if (!active) return;
      setWasmStatus(ready ? 'live' : 'fallback');
      setBench(runMqttBench(rateK));
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const next = runMqttBench(rateK);
    setBench(next);
    setHeadSlot(next.ringHead % BUFFER_SLOTS);
  }, [rateK, wasmStatus]);

  useEffect(() => {
    if (shouldReduceMotion) return;
    const intervalMs = Math.max(70, Math.round(420 - rateK * 13));
    const id = setInterval(() => {
      setHeadSlot((prev) => (prev + 1) % BUFFER_SLOTS);
    }, intervalMs);
    return () => clearInterval(id);
  }, [rateK, shouldReduceMotion]);

  const {
    goRamMb,
    electronRamMb,
    goLatencyMs,
    electronLatencyMs,
    bufferFillPct,
    deltaReductionPct,
    messagesProcessed,
    emittedMessages,
    goExecUs,
    wasmHeapBytes,
    isWasmLive,
  } = bench;

  const goRamPct = Math.min(100, Math.round((goRamMb / 1000) * 100));
  const electronRamPct = Math.min(100, Math.round((electronRamMb / 1000) * 100));

  return (
    <div className="w-full rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4 sm:p-5 space-y-4">
      {/* Lab Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--line)] pb-3">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[var(--accent)]" />
          <h3 className="text-xs sm:text-sm font-mono font-semibold text-[var(--text)]">
            Go Concurrency Core • Ring-Buffer &amp; RAM Profiler
          </h3>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <span
            data-testid="mqtt-wasm-status"
            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-mono border font-semibold ${
              isWasmLive
                ? 'border-emerald-500/30 bg-emerald-500/10 text-[var(--badge-emerald-text)]'
                : 'border-[var(--line)] bg-[var(--bg)]/60 text-[var(--muted)]'
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                isWasmLive
                  ? 'bg-emerald-400'
                  : wasmStatus === 'loading'
                  ? 'bg-amber-400'
                  : 'bg-[var(--muted)]'
              }`}
            />
            {isWasmLive
              ? 'GO 1.27 WASM LIVE'
              : wasmStatus === 'loading'
              ? 'GO 1.27 WASM LOADING'
              : 'DETERMINISTIC FALLBACK'}
          </span>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-mono border border-emerald-500/30 bg-emerald-500/10 text-[var(--badge-emerald-text)] font-semibold tabular-nums">
            Go Binary: {goRamMb} MB (&lt; 100 MB)
          </span>
        </div>
      </div>

      {/* Throughput Slider Controls */}
      <div className="rounded-xl border border-[var(--line)] bg-[var(--bg)]/60 p-3.5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label
            htmlFor="mqtt-rate-slider"
            className="text-xs font-mono font-semibold text-[var(--text)] flex items-center gap-2"
          >
            <Gauge className="w-4 h-4 text-[var(--accent)]" />
            <span>Simulated Broker Load:</span>
            <span className="text-[var(--accent)] font-bold tabular-nums">{rateK},000 msg/s</span>
          </label>

          <div className="flex items-center gap-1.5">
            {[1, 10, 25].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setRateK(preset)}
                className={`px-2.5 py-1 rounded-full text-[11px] font-mono border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] ${
                  rateK === preset
                    ? 'bg-[var(--accent)] text-[var(--on-accent)] border-[var(--accent)] font-semibold'
                    : 'bg-[var(--surface)] text-[var(--muted)] border-[var(--line)] hover:text-[var(--text)] hover:border-[var(--accent)]'
                }`}
              >
                {preset}k
              </button>
            ))}
          </div>
        </div>

        <input
          id="mqtt-rate-slider"
          type="range"
          min={1}
          max={25}
          step={1}
          value={rateK}
          onChange={(e) => setRateK(Number(e.target.value))}
          aria-label="Message throughput in thousands per second"
          aria-valuetext={`${rateK},000 messages per second`}
          className="w-full accent-[var(--accent)] cursor-pointer h-2 rounded-lg bg-[var(--surface-hover)]"
        />

        <div className="flex justify-between text-[10px] font-mono text-[var(--muted)]">
          <span>1k msg/s (Idle)</span>
          <span>10k msg/s (Line Burst)</span>
          <span>25k msg/s (Plant Peak)</span>
        </div>
      </div>

      {/* Ring Buffer Visualizer */}
      <div className="rounded-xl border border-[var(--line)] bg-[var(--bg)]/50 p-3.5 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
          <span className="text-[var(--text)] font-semibold">
            SQLite WAL + In-Memory Ring Buffer (Time-Travel Window)
          </span>
          <span className="text-[var(--muted)] tabular-nums">
            Occupancy: <strong className="text-[var(--accent-2)]">{bufferFillPct}%</strong> • Head #{headSlot.toString().padStart(2, '0')}
          </span>
        </div>

        <div className="grid grid-cols-8 sm:grid-cols-16 gap-1.5" aria-hidden="true">
          {Array.from({ length: BUFFER_SLOTS }).map((_, idx) => {
            const distance = (headSlot - idx + BUFFER_SLOTS) % BUFFER_SLOTS;
            const isHead = distance === 0;
            const isWarm = distance > 0 && distance <= Math.max(2, Math.round(rateK / 4));
            return (
              <div
                key={idx}
                className={`h-7 rounded-md border transition-colors duration-150 flex items-center justify-center text-[9px] font-mono ${
                  isHead
                    ? 'bg-[var(--accent)] border-[var(--accent)] text-[var(--on-accent)] font-bold'
                    : isWarm
                    ? 'bg-[var(--accent-muted)] border-[var(--accent)]/40 text-[var(--accent)]'
                    : 'bg-[var(--surface)] border-[var(--line)] text-[var(--muted)]'
                }`}
              >
                {idx.toString(16).toUpperCase()}
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[10px] font-mono text-[var(--muted)] tabular-nums">
          <span>
            Delta Engine: <strong className="text-[var(--text)]">{messagesProcessed.toLocaleString()}</strong> frames →{' '}
            <strong className="text-[var(--badge-emerald-text)]">{emittedMessages.toLocaleString()}</strong> emitted (-{deltaReductionPct}%)
          </span>
          <span>
            {isWasmLive
              ? `Go exec: ${goExecUs.toFixed(1)} µs • WASM heap: ${(wasmHeapBytes / 1024).toFixed(0)} KB`
              : 'Ring capacity: 256 slots'}
          </span>
        </div>
      </div>

      {/* Go vs Electron Comparison Bars */}
      <div className="rounded-xl border border-[var(--line)] bg-[var(--bg)]/50 p-3.5 space-y-3.5">
        <div className="flex items-center justify-between text-[11px] font-mono">
          <span className="font-semibold text-[var(--text)]">Active Memory Footprint Comparison</span>
          <span className="text-[var(--muted)]">Lower is better</span>
        </div>

        {/* Native Go */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="text-[var(--text)] font-semibold flex items-center gap-1.5">
              <Cpu className="w-3.5 h-3.5 text-[var(--badge-emerald-text)]" />
              MQTT-GO (Go + Embedded React)
            </span>
            <span className="text-[var(--badge-emerald-text)] font-bold tabular-nums">
              {goRamMb} MB • {goLatencyMs.toFixed(2)} ms
            </span>
          </div>
          <div className="h-3 w-full rounded-full bg-[var(--surface-hover)] border border-[var(--line)] overflow-hidden">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all duration-200"
              style={{ width: `${Math.max(6, goRamPct)}%` }}
            />
          </div>
        </div>

        {/* Electron */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="text-[var(--muted)] flex items-center gap-1.5">
              <HardDrive className="w-3.5 h-3.5 text-rose-400" />
              Typical Electron Client (Chromium)
            </span>
            <span className="text-rose-700 dark:text-rose-400 font-semibold tabular-nums">
              {electronRamMb} MB • {electronLatencyMs} ms
            </span>
          </div>
          <div className="h-3 w-full rounded-full bg-[var(--surface-hover)] border border-[var(--line)] overflow-hidden">
            <div
              className="h-full rounded-full bg-rose-500/75 transition-all duration-200"
              style={{ width: `${electronRamPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Bottom Metric Strip */}
      <div className="grid grid-cols-3 gap-2.5">
        <div className="rounded-xl border border-[var(--line)] bg-[var(--bg)]/40 p-2.5">
          <div className="text-[10px] font-mono uppercase text-[var(--muted)]">Go RAM</div>
          <div className="text-sm font-mono font-bold text-[var(--badge-emerald-text)] tabular-nums">{goRamMb} MB</div>
        </div>
        <div className="rounded-xl border border-[var(--line)] bg-[var(--bg)]/40 p-2.5">
          <div className="text-[10px] font-mono uppercase text-[var(--muted)]">Buffer Latency</div>
          <div className="text-sm font-mono font-bold text-[var(--accent)] tabular-nums">{goLatencyMs.toFixed(2)} ms</div>
        </div>
        <div className="rounded-xl border border-[var(--line)] bg-[var(--bg)]/40 p-2.5">
          <div className="text-[10px] font-mono uppercase text-[var(--muted)]">vs Electron</div>
          <div className="text-sm font-mono font-bold text-[var(--text)] tabular-nums">
            {(electronRamMb / goRamMb).toFixed(1)}x lighter
          </div>
        </div>
      </div>
    </div>
  );
}
