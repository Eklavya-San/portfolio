import type { Flagship } from '../types/portfolio';
import { ArrowRight } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { motionTokens } from '../lib/motion';

interface FlagshipCardProps {
  flagship: Flagship;
  onOpenOverlay?: (slug: string, triggerEl: HTMLElement) => void;
}

export function FlagshipCard({ flagship, onOpenOverlay }: FlagshipCardProps) {
  const isEnterprise = flagship.slug === 'machinewise';
  const badgeLabel = flagship.badge;
  const shouldReduceMotion = useReducedMotion();

  // Technical metadata glyphs & class definitions
  const glyph = flagship.slug === 'mqtt-go' ? '⌖' : flagship.slug === 'machinewise' ? '⏥' : '◈';
  const techClass =
    flagship.slug === 'mqtt-go'
      ? 'Desktop Tooling (<100MB)'
      : flagship.slug === 'machinewise'
      ? 'Distributed IoT Ingestion'
      : 'Multimodal Vision Skill';
  const techStatus =
    flagship.slug === 'mqtt-go'
      ? 'OPERATIONAL'
      : flagship.slug === 'machinewise'
      ? 'PRODUCTION SLA'
      : 'VERIFIED 14 GD&T';
  const indexNum =
    flagship.slug === 'mqtt-go'
      ? '01'
      : flagship.slug === 'ctq-extraction'
      ? '02'
      : '03';

  return (
    <motion.div
      id={`flagship-card-${flagship.slug}`}
      layoutId={shouldReduceMotion ? undefined : `flagship-card-${flagship.slug}`}
      transition={
        shouldReduceMotion
          ? { duration: 0 }
          : { type: 'spring', ...motionTokens.spring.follow }
      }
      className="brk group rounded-[20px] border border-[var(--line)] bg-[var(--surface)] p-6 sm:p-7 flex flex-col justify-between hover:border-[var(--accent)] hover:bg-[var(--surface-hover)] transition-colors duration-300 shadow-xl relative overflow-hidden"
    >
      {/* Background Technical Glyph Watermark */}
      <span
        className="absolute -right-2 -bottom-6 text-7xl font-mono text-[var(--accent)]/5 dark:text-[var(--accent)]/10 select-none pointer-events-none group-hover:scale-110 transition-transform duration-500"
        aria-hidden="true"
      >
        {glyph}
      </span>

      {/* Subtle Accent Glow Corner */}
      <div
        className={`absolute -top-12 -right-12 w-32 h-32 rounded-full blur-3xl pointer-events-none opacity-20 group-hover:opacity-40 transition-opacity ${
          isEnterprise ? 'bg-emerald-500' : 'bg-cyan-500'
        }`}
      />

      <div className="space-y-4 relative z-10">
        {/* Top row: index chip and category/badge tag */}
        <div className="flex items-center justify-between gap-2 min-w-0">
          <div className="flex items-center gap-2 min-w-0">
            <span className="font-mono text-xs text-[var(--accent)] font-semibold shrink-0">
              {indexNum}
            </span>
            <span
              className={`px-2.5 py-0.5 rounded-full text-[11px] font-mono font-medium border whitespace-nowrap truncate ${
                isEnterprise
                  ? 'border-emerald-500/30 bg-emerald-500/10 text-[var(--badge-emerald-text)]'
                  : 'border-cyan-500/30 bg-cyan-500/10 text-[var(--badge-cyan-text)]'
              }`}
            >
              {badgeLabel}
            </span>
          </div>
          <span className="text-[11px] font-mono text-[var(--muted)] whitespace-nowrap shrink-0 hidden xl:inline">
            // {flagship.slug.toUpperCase()}
          </span>
        </div>

        {/* Storyboard Wireframe / Schematic Preview Frame */}
        <div className="relative aspect-[16/10] sm:aspect-[16/9] w-full rounded-xl border border-[var(--line)] bg-[var(--bg)]/50 p-4 overflow-hidden flex flex-col justify-between group-hover:border-[var(--accent)]/40 transition-colors">
          <div className="flex items-center justify-between text-[10px] font-mono text-[var(--muted)]">
            <span className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)] animate-pulse" />
              <span>{techStatus}</span>
            </span>
            <span className="border border-[var(--line)] px-1.5 py-0.5 rounded text-[9px] uppercase tracking-wider text-[var(--muted)]">
              FRAME // {indexNum}
            </span>
          </div>

          <div className="flex flex-col items-center justify-center my-auto py-2">
            <span className="text-4xl sm:text-5xl font-mono text-[var(--accent)]/70 group-hover:scale-110 group-hover:text-[var(--accent)] transition-all duration-300">
              {glyph}
            </span>
            <span className="mt-2 text-[10px] font-mono tracking-wider text-[var(--muted)] uppercase text-center">
              {techClass}
            </span>
          </div>

          <div className="flex items-center justify-between text-[9px] font-mono text-[var(--muted)]">
            <span>ASPECT: 16:9</span>
            <span>SYS.STATE: OK</span>
          </div>
        </div>

        {/* Title & Tagline */}
        <div className="space-y-1.5">
          <h3 className="font-display font-medium text-xl sm:text-2xl tracking-[-0.03em] text-[var(--text)] group-hover:text-[var(--accent)] transition-colors">
            {flagship.title}
          </h3>
          <p className="text-xs sm:text-sm text-[var(--muted)] leading-relaxed line-clamp-2">
            {flagship.tagline}
          </p>
        </div>

        {/* Key Metrics */}
        <div className={`grid gap-2 pt-1 ${flagship.metrics.length >= 3 ? 'grid-cols-3' : 'grid-cols-2'}`}>
          {flagship.metrics.slice(0, 3).map((m) => (
            <div
              key={m.label}
              className="rounded-xl border border-[var(--line)] bg-[var(--bg)]/40 p-2.5 space-y-0.5 min-w-0"
            >
              <div className="text-sm sm:text-base font-mono font-bold text-[var(--accent)] truncate">
                {m.value}
              </div>
              <div className="text-[10px] font-mono text-[var(--muted)] truncate" title={m.label}>
                {m.label}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-6 space-y-4 pt-4 border-t border-[var(--line)] relative z-10">
        {/* Stack Pills */}
        <div className="flex flex-wrap gap-1.5">
          {flagship.stack.slice(0, 4).map((tech) => (
            <span
              key={tech}
              className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[var(--bg)]/50 border border-[var(--line)] text-[var(--muted)]"
            >
              {tech}
            </span>
          ))}
          {flagship.stack.length > 4 && (
            <span className="text-[10px] font-mono px-1.5 py-0.5 text-[var(--muted)]">
              +{flagship.stack.length - 4}
            </span>
          )}
        </div>

        {/* Capsule Action Button / Link */}
        <a
          href={`/work/${flagship.slug}`}
          onClick={(e) => {
            if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
              e.preventDefault();
              onOpenOverlay?.(flagship.slug, e.currentTarget);
            }
          }}
          className="inline-flex items-center justify-between w-full px-4 py-2.5 rounded-full text-xs font-mono font-semibold border border-[var(--line)] bg-[var(--surface-hover)] text-[var(--text)] group-hover:border-[var(--accent)] group-hover:bg-[var(--accent)] group-hover:text-[var(--on-accent)] transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
        >
          <span>Read case study</span>
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
        </a>
      </div>
    </motion.div>
  );
}
