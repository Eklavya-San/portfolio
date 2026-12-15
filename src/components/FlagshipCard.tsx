import type { Flagship } from '../types/portfolio';
import { ArrowUpRight } from 'lucide-react';

interface FlagshipCardProps {
  flagship: Flagship;
  isActive?: boolean;
  onSelect?: (slug: string) => void;
  onOpenOverlay?: (slug: string, triggerEl: HTMLElement) => void;
}

export function FlagshipCard({
  flagship,
  isActive = false,
  onSelect,
  onOpenOverlay,
}: FlagshipCardProps) {
  const isEnterprise = flagship.slug === 'machinewise';

  const glyph =
    flagship.slug === 'machinewise'
      ? '⏥'
      : flagship.slug === 'mqtt-go'
      ? '⌖'
      : '◈';

  const indexNum =
    flagship.slug === 'machinewise'
      ? '01'
      : flagship.slug === 'mqtt-go'
      ? '02'
      : '03';

  return (
    <div
      id={`flagship-card-${flagship.slug}`}
      className={`group rounded-2xl border p-4 sm:p-5 flex flex-col justify-between gap-3.5 transition-all duration-200 relative overflow-hidden ${
        isActive
          ? 'border-[var(--accent)] bg-[var(--surface-hover)] shadow-lg ring-1 ring-[var(--accent)]/30'
          : 'border-[var(--line)] bg-[var(--surface)] hover:border-[var(--accent)]/60 hover:bg-[var(--surface-hover)]/60'
      }`}
    >
      {/* Top Selectable Area */}
      <button
        type="button"
        onClick={() => onSelect?.(flagship.slug)}
        aria-pressed={isActive}
        className="text-left w-full space-y-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] rounded-xl"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="font-mono text-xs font-bold text-[var(--accent)] shrink-0">
              {indexNum}
            </span>
            <span
              className={`px-2.5 py-0.5 rounded-full text-[11px] font-mono font-medium border whitespace-nowrap truncate ${
                isEnterprise
                  ? 'border-emerald-500/30 bg-emerald-500/10 text-[var(--badge-emerald-text)]'
                  : 'border-cyan-500/30 bg-cyan-500/10 text-[var(--badge-cyan-text)]'
              }`}
            >
              {flagship.badge}
            </span>
          </div>

          <span
            className={`w-8 aspect-square rounded-lg border flex items-center justify-center font-mono text-sm shrink-0 transition-colors ${
              isActive
                ? 'border-[var(--accent)] bg-[var(--accent-muted)] text-[var(--accent)]'
                : 'border-[var(--line)] bg-[var(--bg)]/50 text-[var(--muted)] group-hover:text-[var(--accent)]'
            }`}
            aria-hidden="true"
          >
            {glyph}
          </span>
        </div>

        <div className="space-y-1">
          <h3 className="font-display font-medium text-lg sm:text-xl tracking-[-0.03em] text-[var(--text)] group-hover:text-[var(--accent)] transition-colors">
            {flagship.title}
          </h3>
          <p className="text-xs text-[var(--muted)] line-clamp-2 leading-relaxed">
            {flagship.tagline}
          </p>
        </div>
      </button>

      {/* Bottom Metric Preview + Direct Case Study Link */}
      <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-[var(--line)]">
        <div className="flex items-center gap-2 min-w-0 overflow-hidden">
          {flagship.metrics.slice(0, 2).map((m) => (
            <span
              key={m.label}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[var(--bg)]/60 border border-[var(--line)] text-[10px] font-mono whitespace-nowrap"
            >
              <strong className="text-[var(--accent)]">{m.value}</strong>
              <span className="text-[var(--muted)] hidden sm:inline">{m.label}</span>
            </span>
          ))}
        </div>

        <a
          href={`/work/${flagship.slug}`}
          onClick={(e) => {
            if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
              e.preventDefault();
              e.stopPropagation();
              onOpenOverlay?.(flagship.slug, e.currentTarget);
            }
          }}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-mono font-semibold border border-[var(--line)] bg-[var(--bg)]/60 text-[var(--text)] hover:border-[var(--accent)] hover:bg-[var(--accent)] hover:text-[var(--on-accent)] transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
        >
          <span>Case study</span>
          <ArrowUpRight className="w-3 h-3" />
        </a>
      </div>
    </div>
  );
}
