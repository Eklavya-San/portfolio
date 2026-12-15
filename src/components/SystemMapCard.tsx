import { useState, useEffect } from 'react';
import { TelemetryHero } from './TelemetryHero';

export function SystemMapCard() {
  const [view, setView] = useState<'telemetry' | 'map'>('telemetry');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
      if (mq.matches) {
        setView('telemetry');
      }
      const handler = (e: MediaQueryListEvent) => {
        if (e.matches) {
          setView('telemetry');
        }
      };
      mq.addEventListener?.('change', handler);
      return () => mq.removeEventListener?.('change', handler);
    }
  }, []);

  return (
    <div className="relative w-full max-w-lg mx-auto overflow-hidden sm:overflow-visible">
      {/* View Switcher Capsule Tabs */}
      <div className="flex items-center justify-end gap-2 mb-2.5">
        <div
          className="inline-flex items-center p-1 rounded-full border border-[var(--border)] bg-[var(--surface)] text-xs font-mono"
          role="tablist"
          aria-label="Hero interactive card view"
        >
          <button
            type="button"
            role="tab"
            aria-selected={view === 'telemetry'}
            onClick={() => setView('telemetry')}
            className={`px-3 py-1 rounded-full transition-colors duration-150 flex items-center gap-1.5 cursor-pointer ${
              view === 'telemetry'
                ? 'bg-[var(--accent)] text-[var(--on-accent)] font-bold shadow-xs'
                : 'text-[var(--muted)] hover:text-[var(--text)]'
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                view === 'telemetry' ? 'bg-[var(--on-accent)]' : 'bg-[var(--accent)]'
              }`}
              aria-hidden="true"
            />
            <span>Telemetry Lab</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={view === 'map'}
            onClick={() => setView('map')}
            className={`px-3 py-1 rounded-full transition-colors duration-150 cursor-pointer ${
              view === 'map'
                ? 'bg-[var(--accent)] text-[var(--on-accent)] font-bold shadow-xs'
                : 'text-[var(--muted)] hover:text-[var(--text)]'
            }`}
          >
            System Map
          </button>
        </div>
      </div>

      {view === 'telemetry' ? (
        <TelemetryHero />
      ) : (
        <div className="relative">
          {/* System Architecture Card (Theme-aware dark & light) */}
          <div className="relative rounded-2xl p-5 sm:p-6 bg-[var(--surface)] text-[var(--text)] border border-[var(--border)] shadow-xl overflow-hidden isolation-auto">
            {/* Subtle background radial dot pattern */}
            <div
              className="pointer-events-none absolute inset-0 opacity-25 -z-10"
              style={{
                backgroundImage: 'radial-gradient(var(--accent) 0.8px, transparent 0.8px)',
                backgroundSize: '18px 18px',
                maskImage: 'linear-gradient(140deg, black, transparent 85%)',
              }}
              aria-hidden="true"
            />

            {/* Header: Label & Status */}
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3 font-mono text-[11px]">
              <span className="text-[var(--muted)] uppercase tracking-wider">System map / 001</span>
              <span className="inline-flex items-center gap-2 text-[var(--accent)] font-bold">
                <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)]" aria-hidden="true" />
                <span>Connected thinking</span>
              </span>
            </div>

            {/* Flow Diagram */}
            <div className="relative my-5 space-y-3.5">
              {/* Connecting Dashed Line */}
              <div
                className="absolute left-[23px] top-6 bottom-6 w-px border-l border-dashed border-[var(--accent)]/40 -z-1"
                aria-hidden="true"
              />

              {/* Step 1: Edge & devices */}
              <div className="relative flex items-center gap-3 group">
                <div className="w-[46px] h-[46px] rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] text-[var(--accent)] flex items-center justify-center shrink-0 shadow-xs group-hover:border-[var(--accent)] transition-colors">
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <rect x="3" y="4" width="18" height="16" rx="2" />
                    <path d="M7 8h4M7 12h10M7 16h7" />
                    <circle cx="17" cy="8" r="1" />
                  </svg>
                </div>
                <div className="flex-1 min-w-0">
                  <strong className="block text-sm text-[var(--text)] font-semibold tracking-tight">Edge &amp; devices</strong>
                  <small className="block text-xs text-[var(--muted)]">Real-world factory telemetry &amp; signals</small>
                </div>
                <span className="px-2 py-0.5 rounded-md bg-[var(--accent-muted)] text-[var(--accent)] font-mono text-[10px] font-bold shrink-0">
                  INPUT
                </span>
              </div>

              {/* Step 2: Events & services */}
              <div className="relative flex items-center gap-3 group">
                <div className="w-[46px] h-[46px] rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] text-[var(--accent)] flex items-center justify-center shrink-0 shadow-xs group-hover:border-[var(--accent)] transition-colors">
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <circle cx="5" cy="12" r="2" />
                    <circle cx="19" cy="5" r="2" />
                    <circle cx="19" cy="19" r="2" />
                    <path d="m7 11 10-5M7 13l10 5" />
                  </svg>
                </div>
                <div className="flex-1 min-w-0">
                  <strong className="block text-sm text-[var(--text)] font-semibold tracking-tight">Events &amp; services</strong>
                  <small className="block text-xs text-[var(--muted)]">MQTT, Redis streams, Spring Boot microservices</small>
                </div>
                <span className="px-2 py-0.5 rounded-md bg-[var(--accent-muted)] text-[var(--accent)] font-mono text-[10px] font-bold shrink-0">
                  PROCESS
                </span>
              </div>

              {/* Step 3: Data & retrieval */}
              <div className="relative flex items-center gap-3 group">
                <div className="w-[46px] h-[46px] rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] text-[var(--accent)] flex items-center justify-center shrink-0 shadow-xs group-hover:border-[var(--accent)] transition-colors">
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <ellipse cx="12" cy="5" rx="8" ry="3" />
                    <path d="M4 5v14c0 1.66 3.58 3 8 3s8-1.34 8-3V5M4 12c0 1.66 3.58 3 8 3s8-1.34 8-3" />
                  </svg>
                </div>
                <div className="flex-1 min-w-0">
                  <strong className="block text-sm text-[var(--text)] font-semibold tracking-tight">Data &amp; retrieval</strong>
                  <small className="block text-xs text-[var(--muted)]">MongoDB time-series, on-change aggregation (−70%)</small>
                </div>
                <span className="px-2 py-0.5 rounded-md bg-[var(--accent-muted)] text-[var(--accent)] font-mono text-[10px] font-bold shrink-0">
                  CONTEXT
                </span>
              </div>

              {/* Step 4: Apps & AI */}
              <div className="relative flex items-center gap-3 group">
                <div className="w-[46px] h-[46px] rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] text-[var(--accent)] flex items-center justify-center shrink-0 shadow-xs group-hover:border-[var(--accent)] transition-colors">
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M12 3 4 7v5c0 5 3.5 7.5 8 9 4.5-1.5 8-4 8-9V7l-8-4Z" />
                    <path d="m9 12 2 2 4-4" />
                  </svg>
                </div>
                <div className="flex-1 min-w-0">
                  <strong className="block text-sm text-[var(--text)] font-semibold tracking-tight">Apps &amp; AI</strong>
                  <small className="block text-xs text-[var(--muted)]">React dashboards, local RAG &amp; CTQ extraction</small>
                </div>
                <span className="px-2 py-0.5 rounded-md bg-[var(--accent-muted)] text-[var(--accent)] font-mono text-[10px] font-bold shrink-0">
                  OUTPUT
                </span>
              </div>
            </div>

            {/* Footer Row */}
            <div className="flex items-center justify-between border-t border-[var(--border-subtle)] pt-3 sm:pr-20 font-mono text-[10px] text-[var(--muted)]">
              <span>DESIGN FOR THE REAL WORLD</span>
              <strong className="text-[var(--accent)] font-bold">Build · Connect · Reason</strong>
            </div>
          </div>

          {/* Rotating Orbit Stamp */}
          <div className="orbit-stamp hidden sm:grid" aria-hidden="true">
            HUMAN<br />PROBLEMS<br />FIRST ↗
          </div>
        </div>
      )}
    </div>
  );
}
