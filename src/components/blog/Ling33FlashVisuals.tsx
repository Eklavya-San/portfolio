import { useState, useEffect, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import {
  Sparkles,
  AlertTriangle,
  Cpu,
  Gauge,
  CheckCircle2,
  XCircle,
  Layers,
  Zap,
  Server,
  Coins,
  Eye,
  ShieldAlert,
} from 'lucide-react';

/* ============================================================================
   Shared Card Shell & Primitives (dark + light theme aware via CSS vars)
   ============================================================================ */

interface WidgetFrameProps {
  id: string;
  eyebrow: string;
  title: string;
  subtitle?: string;
  badge?: ReactNode;
  children: ReactNode;
}

function WidgetFrame({ id, eyebrow, title, subtitle, badge, children }: WidgetFrameProps) {
  return (
    <section
      id={id}
      aria-label={title}
      className="not-prose my-8 scroll-mt-28 rounded-2xl border border-[var(--line)] bg-[var(--surface)] shadow-[var(--card-shadow)] overflow-hidden"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--line)] px-4 py-3.5 sm:px-5 bg-[var(--bg)]/40">
        <div className="min-w-0">
          <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--accent)] font-semibold">
            {eyebrow}
          </div>
          <h3 className="mt-0.5 font-display text-base sm:text-lg font-medium tracking-[-0.02em] text-[var(--text)]">
            {title}
          </h3>
          {subtitle && (
            <p className="mt-0.5 text-xs text-[var(--muted)] leading-relaxed">
              {subtitle}
            </p>
          )}
        </div>
        {badge && <div className="shrink-0">{badge}</div>}
      </div>
      <div className="p-4 sm:p-5">{children}</div>
    </section>
  );
}

/* ============================================================================
   1. Verdict HUD: "The Tweet View" vs "The Reality View"
   ============================================================================ */

type VerdictMode = 'reality' | 'tweet';

interface VerdictTile {
  label: string;
  value: string;
  tweetNote: string;
  realityNote: string;
  status: 'good' | 'warn' | 'bad' | 'info';
  icon: typeof Sparkles;
}

const VERDICT_TILES: VerdictTile[] = [
  {
    label: 'Scale & License',
    value: '560B / 25B',
    tweetNote: '4.5% active MoE, 1M context, MIT license',
    realityNote: 'Real specs, MIT. Needs ~680 GB VRAM — not a "flash" laptop model.',
    status: 'good',
    icon: Cpu,
  },
  {
    label: 'AA Index v5.1.1',
    value: '41 / 100',
    tweetNote: 'Omitted from viral headline framing',
    realityNote: 'Trails Neon (59), Opus 5.5 (~59), Sol (54), and Opus 5.6 (65).',
    status: 'bad',
    icon: ShieldAlert,
  },
  {
    label: 'Terminal-Bench 4.1',
    value: '61.1%',
    tweetNote: 'Beats GPT-6.2 Sol (60.1%) & Opus 5.5 (59.1%)!',
    realityNote: 'Slim +1.0 to +2.0 pt lead; self-reported, no independent repro yet.',
    status: 'good',
    icon: CheckCircle2,
  },
  {
    label: 'Wrong Answers / 100',
    value: '~14',
    tweetNote: 'Lower than Opus 5.5 (~17) & Sol (~21)!',
    realityNote: 'Only 34.0% accuracy (abstains ~half the time). Neon is ~6.',
    status: 'warn',
    icon: AlertTriangle,
  },
];

function VerdictHud() {
  const [mode, setMode] = useState<VerdictMode>('reality');

  const statusStyles: Record<VerdictTile['status'], string> = {
    good: 'border-emerald-500/35 bg-emerald-500/10 text-[var(--badge-emerald-text)]',
    warn: 'border-amber-500/35 bg-amber-500/10 text-amber-700 dark:text-amber-300',
    bad: 'border-rose-500/35 bg-rose-500/10 text-rose-700 dark:text-rose-300',
    info: 'border-cyan-500/35 bg-cyan-500/10 text-[var(--badge-cyan-text)]',
  };

  return (
    <WidgetFrame
      id="chart-verdict-hud"
      eyebrow="Interactive Fact-Check // Dec 24–26, 2026"
      title="Tweet Hype vs. Primary-Source Reality"
      subtitle="Toggle the framing to see what AI Twitter spotlights versus the full context from the model card and Artificial Analysis."
      badge={
        <div
          role="group"
          aria-label="Toggle framing view"
          className="inline-flex rounded-full border border-[var(--line)] bg-[var(--bg)] p-0.5 text-[11px] font-mono"
        >
          <button
            type="button"
            onClick={() => setMode('tweet')}
            aria-pressed={mode === 'tweet'}
            className={`px-3 py-1 rounded-full transition-colors cursor-pointer ${
              mode === 'tweet'
                ? 'bg-[var(--text)] text-[var(--bg)] font-semibold'
                : 'text-[var(--muted)] hover:text-[var(--text)]'
            }`}
          >
            Tweet view
          </button>
          <button
            type="button"
            onClick={() => setMode('reality')}
            aria-pressed={mode === 'reality'}
            className={`px-3 py-1 rounded-full transition-colors cursor-pointer ${
              mode === 'reality'
                ? 'bg-[var(--accent)] text-[var(--on-accent)] font-semibold'
                : 'text-[var(--muted)] hover:text-[var(--text)]'
            }`}
          >
            Reality view
          </button>
        </div>
      }
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {VERDICT_TILES.map((tile) => {
          const Icon = tile.icon;
          const isOmitted = mode === 'tweet' && tile.label === 'AA Index v5.1.1';
          const badgeTone =
            mode === 'tweet' && tile.status === 'warn'
              ? statusStyles.good
              : mode === 'tweet' && isOmitted
                ? 'border-[var(--line)] bg-[var(--bg)] text-[var(--muted)]'
                : statusStyles[tile.status];

          return (
            <div
              key={tile.label}
              className={`rounded-xl border p-4 transition-all duration-200 ${
                isOmitted
                  ? 'border-dashed border-[var(--line)] bg-[var(--bg)]/40 opacity-55'
                  : 'border-[var(--line)] bg-[var(--bg)]/60'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="font-mono text-[11px] text-[var(--muted)] uppercase tracking-wider">
                  {tile.label}
                </span>
                <span
                  className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold ${badgeTone}`}
                >
                  <Icon className="w-3 h-3" aria-hidden="true" />
                  {mode === 'tweet'
                    ? isOmitted
                      ? 'CROPPED OUT'
                      : 'HIGHLIGHTED'
                    : tile.status === 'good'
                      ? 'VERIFIED'
                      : tile.status === 'warn'
                        ? 'NUANCED'
                        : 'MAJOR GAP'}
                </span>
              </div>
              <div className="font-mono text-2xl font-bold tracking-tight text-[var(--text)] tabular-nums">
                {tile.value}
              </div>
              <p className="mt-1.5 text-xs text-[var(--muted)] leading-relaxed">
                {mode === 'tweet' ? tile.tweetNote : tile.realityNote}
              </p>
            </div>
          );
        })}
      </div>

      <div
        className={`mt-4 rounded-xl border px-3.5 py-2.5 text-xs flex items-start gap-2.5 transition-colors ${
          mode === 'tweet'
            ? 'border-amber-500/35 bg-amber-500/10 text-[var(--text)]'
            : 'border-[var(--accent)]/35 bg-[var(--accent-muted)] text-[var(--text)]'
        }`}
      >
        {mode === 'tweet' ? (
          <Sparkles className="w-4 h-4 shrink-0 mt-0.5 text-amber-500" aria-hidden="true" />
        ) : (
          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-[var(--accent)]" aria-hidden="true" />
        )}
        <p className="leading-relaxed">
          {mode === 'tweet' ? (
            <>
              <strong className="font-semibold">How cherry-picking works:</strong> Take 2 genuine narrow wins (Terminal-Bench 4.1 and Omniscience wrong-answer count vs. two models), crop out accuracy, hard coding, and the overall intelligence index, and announce you “beat the frontier.”
            </>
          ) : (
            <>
              <strong className="font-semibold">Verdict:</strong> Ling-3.3-flash is a <em>legitimately great</em> Christmas-week open-weight release (#2–3 open model, MIT license, impressive hybrid-linear architecture). Even its own model card never claims to beat closed frontier models overall.
            </>
          )}
        </p>
      </div>
    </WidgetFrame>
  );
}

/* ============================================================================
   2. Interactive 72-Layer Hybrid-Linear MoE X-Ray
   ============================================================================ */

type ArchPart = 'kda' | 'csa' | 'moe' | 'vision' | 'dspark' | 'dense';

interface ArchSpec {
  id: ArchPart;
  label: string;
  count: string;
  colorClass: string;
  chipBg: string;
  summary: string;
  bullets: string[];
}

const ARCH_SPECS: Record<ArchPart, ArchSpec> = {
  kda: {
    id: 'kda',
    label: 'KDA Linear Attention',
    count: '63 layers',
    colorClass: 'text-[var(--accent)]',
    chipBg: 'bg-[var(--accent)]',
    summary:
      '87.5% of attention layers use linear-time KDA attention instead of quadratic full softmax — keeping memory and compute predictable across 1M tokens.',
    bullets: [
      '7 KDA layers for every 1 CSA layer (7:1 repeating rhythm)',
      'Replaces O(N²) KV-cache growth for the bulk of network depth',
      'Core reason 128K–256K throughput jumps up to 2.75× vs Ling-3.2-flash',
    ],
  },
  csa: {
    id: 'csa',
    label: 'CSA / Sparse-MLA',
    count: '9 layers',
    colorClass: 'text-[var(--badge-cyan-text)]',
    chipBg: 'bg-cyan-500',
    summary:
      'Every 8th layer performs global sparse retrieval so the model keeps needle-in-a-haystack precision without paying full dense attention everywhere.',
    bullets: [
      '32 indexer heads with compression ratio 4',
      'Selects top-2,048 tokens for high-resolution attention',
      'Balances linear-attention speed with exact long-range recall',
    ],
  },
  dense: {
    id: 'dense',
    label: 'Dense Layers',
    count: '4 layers',
    colorClass: 'text-amber-700 dark:text-amber-300',
    chipBg: 'bg-amber-500',
    summary:
      'Four dense layers sit alongside the sparse MoE stack to stabilize representations and absorb high-traffic shared features without routing variance.',
    bullets: [
      'Hidden size: 4,096 · Vocabulary: 157,184 tokens',
      'Weights shipped as block-FP8 (E4M3, 128×128 scaling)',
      'BF16 compute precision for numerical stability',
    ],
  },
  moe: {
    id: 'moe',
    label: '512+1 Sparse MoE Router',
    count: '8 active / tok',
    colorClass: 'text-[var(--badge-emerald-text)]',
    chipBg: 'bg-emerald-500',
    summary:
      'Each token activates only 25B of the 560B parameters (4.46% active): 8 routed experts out of 512, plus 1 always-on shared expert.',
    bullets: [
      '512 routed experts + 1 shared expert',
      '25B active params keeps per-token FLOPs “flash”-sized',
      'All 560B params still live in VRAM (~680 GB aggregate to load)',
    ],
  },
  vision: {
    id: 'vision',
    label: 'Qwen3-MoE Vision Encoder',
    count: '27 blocks',
    colorClass: 'text-fuchsia-700 dark:text-fuchsia-300',
    chipBg: 'bg-fuchsia-500',
    summary:
      'Native multimodal intake (text + image + video in, text out) backed by a 27-block MoE vision encoder rather than a bolted-on adapter.',
    bullets: [
      '32-image TTFT slashed from 25.1s → 12.3s (-51.0%)',
      'Powers official 3D-scene and poster-to-site demos',
      'Text-only output (no native image/video generation)',
    ],
  },
  dspark: {
    id: 'dspark',
    label: 'DSpark Speculative Draft',
    count: '3.74 tok/step',
    colorClass: 'text-rose-700 dark:text-rose-300',
    chipBg: 'bg-rose-500',
    summary:
      'Ships with a dedicated companion draft model (Ling-3.3-flash-dspark) for speculative decoding — turning idle memory bandwidth into real tokens/sec.',
    bullets: [
      '~54.7% draft token acceptance rate',
      '~3.74 tokens/step measured on 4× B300',
      'Key lever behind the 2.75× long-context throughput claim',
    ],
  },
};

function ArchitectureXRay() {
  const [selected, setSelected] = useState<ArchPart>('kda');
  const active = ARCH_SPECS[selected];

  // 9 blocks × 8 layers (7 KDA + 1 CSA) = 72 attention layers
  const blocks = Array.from({ length: 9 }, (_, i) => i);

  return (
    <WidgetFrame
      id="chart-architecture-xray"
      eyebrow="Architecture Blueprint // Hybrid-Linear MoE"
      title="Inside the 72-Layer Stack (7:1 KDA : CSA Rhythm)"
      subtitle="Click any block or subsystem below to inspect the exact configuration that makes 1M-token context affordable."
      badge={
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--line)] bg-[var(--bg)] px-2.5 py-1 font-mono text-[10px] text-[var(--muted)]">
          <Layers className="w-3 h-3 text-[var(--accent)]" aria-hidden="true" />
          1,048,576 ctx · block-FP8
        </span>
      }
    >
      {/* Subsystem sidecars + selector buttons */}
      <div className="flex flex-wrap gap-1.5 mb-4">
        {(Object.keys(ARCH_SPECS) as ArchPart[]).map((key) => {
          const item = ARCH_SPECS[key];
          const isActive = selected === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => setSelected(key)}
              aria-pressed={isActive}
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[11px] transition-colors cursor-pointer ${
                isActive
                  ? 'border-[var(--accent)] bg-[var(--accent-muted)] text-[var(--text)] font-semibold'
                  : 'border-[var(--line)] bg-[var(--bg)]/60 text-[var(--muted)] hover:text-[var(--text)]'
              }`}
            >
              <span className={`w-2 h-2 rounded-full ${item.chipBg}`} aria-hidden="true" />
              <span>{item.label}</span>
              <span className="opacity-75">({item.count})</span>
            </button>
          );
        })}
      </div>

      {/* 72-layer repeating visual matrix */}
      <div className="rounded-xl border border-[var(--line)] bg-[var(--bg)]/60 p-3.5 sm:p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3 font-mono text-[10px] text-[var(--muted)]">
          <span>ATTENTION STACK: 9 × [7 KDA + 1 CSA] = 72 LAYERS</span>
          <span>+ 4 DENSE LAYERS · 512+1 MoE</span>
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-9 gap-2" role="group" aria-label="72 attention layers in 9 repeating blocks">
          {blocks.map((blockIdx) => (
            <div
              key={blockIdx}
              className="rounded-lg border border-[var(--line)] bg-[var(--surface)] p-1.5 flex flex-col gap-1"
            >
              <div className="text-[9px] font-mono text-[var(--muted)] text-center tabular-nums">
                B{blockIdx + 1}
              </div>
              <div className="flex flex-col gap-0.5">
                {Array.from({ length: 7 }).map((__, kdaIdx) => (
                  <button
                    key={kdaIdx}
                    type="button"
                    onClick={() => setSelected('kda')}
                    aria-label={`Block ${blockIdx + 1}, KDA layer ${kdaIdx + 1}`}
                    className={`h-2 rounded-[2px] transition-opacity cursor-pointer bg-[var(--accent)] ${
                      selected === 'kda' ? 'opacity-100 ring-1 ring-[var(--accent)]/60' : 'opacity-45 hover:opacity-80'
                    }`}
                  />
                ))}
                <button
                  type="button"
                  onClick={() => setSelected('csa')}
                  aria-label={`Block ${blockIdx + 1}, CSA sparse-MLA layer`}
                  className={`h-3.5 mt-0.5 rounded-[2px] transition-opacity cursor-pointer bg-cyan-500 ${
                    selected === 'csa' ? 'opacity-100 ring-2 ring-cyan-400/70' : 'opacity-70 hover:opacity-100'
                  }`}
                />
              </div>
            </div>
          ))}
        </div>

        {/* Active Spec Detail Panel */}
        <div className="mt-4 rounded-xl border border-[var(--line)] bg-[var(--surface)] p-3.5 sm:p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
            <div className="flex items-center gap-2">
              <span className={`w-2.5 h-2.5 rounded-full ${active.chipBg}`} aria-hidden="true" />
              <span className="font-display font-medium text-sm sm:text-base text-[var(--text)]">
                {active.label}
              </span>
            </div>
            <span className={`font-mono text-xs font-semibold ${active.colorClass}`}>
              {active.count}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-[var(--muted)] leading-relaxed">{active.summary}</p>
          <ul className="mt-2.5 space-y-1">
            {active.bullets.map((b) => (
              <li key={b} className="text-xs font-mono text-[var(--text)]/90 flex items-start gap-2">
                <span className="text-[var(--accent)] mt-0.5">→</span>
                <span>{b}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Two measured efficiency bars */}
      <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="rounded-xl border border-[var(--line)] bg-[var(--bg)]/50 p-3.5 space-y-2.5">
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="inline-flex items-center gap-1.5 text-[var(--text)] font-semibold">
              <Zap className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
              Long-Context Throughput
            </span>
            <span className="text-[var(--badge-emerald-text)] font-bold tabular-nums">up to 2.75×</span>
          </div>
          <div className="space-y-1.5 text-[11px] font-mono">
            <div>
              <div className="flex justify-between text-[var(--muted)] mb-0.5">
                <span>Ling-3.2-flash baseline</span>
                <span className="tabular-nums">1.00×</span>
              </div>
              <div className="h-2 rounded-full bg-[var(--line)] overflow-hidden">
                <div className="h-full rounded-full bg-[var(--muted)]/60" style={{ width: '36.4%' }} />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-[var(--text)] mb-0.5">
                <span>Ling-3.3-flash + DSpark</span>
                <span className="tabular-nums font-semibold">2.75×</span>
              </div>
              <div className="h-2 rounded-full bg-[var(--line)] overflow-hidden">
                <div className="h-full rounded-full bg-[var(--accent)]" style={{ width: '100%' }} />
              </div>
            </div>
          </div>
          <p className="text-[10px] font-mono text-[var(--muted)]">
            Ant-reported · 128K–256K inputs on 8× H20-3E + DSpark
          </p>
        </div>

        <div className="rounded-xl border border-[var(--line)] bg-[var(--bg)]/50 p-3.5 space-y-2.5">
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="inline-flex items-center gap-1.5 text-[var(--text)] font-semibold">
              <Eye className="w-3.5 h-3.5 text-cyan-500" aria-hidden="true" />
              32-Image TTFT (lower is better)
            </span>
            <span className="text-[var(--badge-emerald-text)] font-bold tabular-nums">-51.0%</span>
          </div>
          <div className="space-y-1.5 text-[11px] font-mono">
            <div>
              <div className="flex justify-between text-[var(--muted)] mb-0.5">
                <span>Ling-3.2-flash</span>
                <span className="tabular-nums">25.1 s</span>
              </div>
              <div className="h-2 rounded-full bg-[var(--line)] overflow-hidden">
                <div className="h-full rounded-full bg-[var(--muted)]/60" style={{ width: '100%' }} />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-[var(--text)] mb-0.5">
                <span>Ling-3.3-flash</span>
                <span className="tabular-nums font-semibold">12.3 s</span>
              </div>
              <div className="h-2 rounded-full bg-[var(--line)] overflow-hidden">
                <div className="h-full rounded-full bg-cyan-500" style={{ width: '49%' }} />
              </div>
            </div>
          </div>
          <p className="text-[10px] font-mono text-[var(--muted)]">
            27-block Qwen3-MoE vision encoder · text-only output
          </p>
        </div>
      </div>
    </WidgetFrame>
  );
}

/* ============================================================================
   3. Artificial Analysis Intelligence Index v5.1.1 Leaderboard
   ============================================================================ */

type PoolFilter = 'all' | 'open' | 'closed';

interface IndexEntry {
  name: string;
  score: number;
  trackerHigh?: number;
  group: 'open' | 'closed' | 'self';
  note: string;
  isStaleUpdate?: boolean;
}

const AA_ENTRIES: IndexEntry[] = [
  {
    name: 'Claude Opus 5.6',
    score: 65,
    group: 'closed',
    isStaleUpdate: true,
    note: 'Already live, omitted from Ling-3.3-flash’s Opus 5.5 comparison table.',
  },
  {
    name: 'Gemini 4 Neon (xhigh/max)',
    score: 59,
    trackerHigh: 61,
    group: 'closed',
    note: '59 on AA’s live chart; independent trackers report up to 61.',
  },
  {
    name: 'Claude Opus 5.5 Max',
    score: 59,
    group: 'closed',
    note: '~59 across independent trackers — +18 pts above Ling-3.3-flash.',
  },
  {
    name: 'GPT-6.2 Sol (max)',
    score: 54,
    group: 'closed',
    note: '+13 pts above Ling-3.3-flash on AA Index v5.1.1.',
  },
  {
    name: 'Kimi K3.1 Pro',
    score: 43,
    group: 'open',
    note: 'Edges Ling-3.3-flash on AA’s live open-weight chart.',
  },
  {
    name: 'MiniMax-M4',
    score: 43,
    group: 'open',
    note: 'Tied with Kimi K3.1 Pro at 43 on AA’s live chart.',
  },
  {
    name: 'Ling-3.3-flash (MIT)',
    score: 41,
    group: 'self',
    note: '560B/25B · #2–3 open weights, +11 pts over Ling-3.2-flash.',
  },
  {
    name: 'DeepSeek V4.1 Flash',
    score: 40,
    group: 'open',
    note: '1 pt behind Ling-3.3-flash.',
  },
  {
    name: 'Qwen4 Max',
    score: 39,
    group: 'open',
    note: '2 pts behind Ling-3.3-flash.',
  },
  {
    name: 'Ling-3.2-flash (prev gen)',
    score: 30,
    group: 'open',
    note: 'Same 560B scale predecessor — Ling-3.3 jumps +11 pts.',
  },
];

function IntelligenceIndexChart() {
  const [pool, setPool] = useState<PoolFilter>('all');
  const [showOpus56, setShowOpus56] = useState<boolean>(true);
  const [hovered, setHovered] = useState<string>('Ling-3.3-flash (MIT)');

  const maxScore = 70;
  const visible = AA_ENTRIES.filter((e) => {
    if (!showOpus56 && e.isStaleUpdate) return false;
    if (pool === 'all') return true;
    if (pool === 'open') return e.group === 'open' || e.group === 'self';
    return e.group === 'closed' || e.group === 'self';
  });

  const activeEntry = AA_ENTRIES.find((e) => e.name === hovered) ?? AA_ENTRIES[6];
  const deltaFromLing = activeEntry.score - 41;

  return (
    <WidgetFrame
      id="chart-aa-index"
      eyebrow="Artificial Analysis Intelligence Index v5.1.1"
      title="Where Ling-3.3-flash Actually Lands"
      subtitle="Hover or click any bar to inspect the exact gap against Ling-3.3-flash (41). Toggle open vs. closed models and the newer Opus 5.6 baseline."
      badge={
        <div className="flex flex-wrap items-center gap-1.5">
          {(['all', 'open', 'closed'] as PoolFilter[]).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setPool(f)}
              aria-pressed={pool === f}
              className={`px-2.5 py-1 rounded-full font-mono text-[10px] capitalize border transition-colors cursor-pointer ${
                pool === f
                  ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--on-accent)] font-semibold'
                  : 'border-[var(--line)] bg-[var(--bg)] text-[var(--muted)] hover:text-[var(--text)]'
              }`}
            >
              {f === 'all' ? 'All' : f === 'open' ? 'Open Weights' : 'Closed vs Ling'}
            </button>
          ))}
        </div>
      }
    >
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div className="flex flex-wrap items-center gap-3 font-mono text-[10px] text-[var(--muted)]">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-[var(--accent)]" />
            Ling-3.3-flash (MIT)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-cyan-500" />
            Open weights
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-rose-500/80" />
            Closed frontier
          </span>
        </div>

        <label className="inline-flex items-center gap-2 font-mono text-[11px] text-[var(--muted)] cursor-pointer select-none">
          <input
            type="checkbox"
            checked={showOpus56}
            onChange={(e) => setShowOpus56(e.target.checked)}
            className="accent-[var(--accent)] rounded"
          />
          <span>Show Opus 5.6 (newer baseline)</span>
        </label>
      </div>

      {/* Horizontal bar chart */}
      <div className="relative space-y-2">
        {/* Reference vertical guideline at Ling=41 */}
        {visible.map((entry) => {
          const widthPct = (entry.score / maxScore) * 100;
          const highPct = entry.trackerHigh ? (entry.trackerHigh / maxScore) * 100 : null;
          const isLing = entry.group === 'self';
          const isHovered = hovered === entry.name;
          const barClass = isLing
            ? 'bg-[var(--accent)]'
            : entry.group === 'open'
              ? 'bg-cyan-500/85'
              : entry.isStaleUpdate
                ? 'bg-rose-500/50 border border-dashed border-rose-400'
                : 'bg-rose-500/80';

          return (
            <button
              key={entry.name}
              type="button"
              onMouseEnter={() => setHovered(entry.name)}
              onFocus={() => setHovered(entry.name)}
              onClick={() => setHovered(entry.name)}
              className={`w-full text-left grid grid-cols-12 items-center gap-2 rounded-lg px-2 py-1.5 transition-colors cursor-pointer ${
                isHovered
                  ? 'bg-[var(--bg)] ring-1 ring-[var(--accent)]/40'
                  : 'hover:bg-[var(--bg)]/60'
              }`}
            >
              <div className="col-span-5 sm:col-span-4 truncate font-mono text-[11px] sm:text-xs text-[var(--text)] flex items-center gap-1.5">
                <span className={isLing ? 'font-bold text-[var(--accent)]' : ''}>
                  {entry.name}
                </span>
              </div>

              <div className="col-span-5 sm:col-span-6 relative h-5 flex items-center">
                <div className="w-full h-3 rounded-full bg-[var(--line)]/60 relative overflow-visible">
                  {/* Subtle marker for Ling-3.3-flash score = 41 */}
                  <div
                    aria-hidden="true"
                    className="absolute top-[-3px] bottom-[-3px] w-px border-l border-dashed border-[var(--accent)]/70 z-10 pointer-events-none"
                    style={{ left: `${(41 / maxScore) * 100}%` }}
                  />
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${barClass}`}
                    style={{ width: `${widthPct}%` }}
                  />
                  {highPct !== null && (
                    <div
                      aria-hidden="true"
                      title="Independent tracker upper estimate: 61"
                      className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full border-2 border-[var(--surface)] bg-rose-400"
                      style={{ left: `${highPct}%` }}
                    />
                  )}
                </div>
              </div>

              <div className="col-span-2 text-right font-mono text-xs font-bold tabular-nums text-[var(--text)]">
                {entry.trackerHigh ? `${entry.score}–${entry.trackerHigh}` : entry.score}
              </div>
            </button>
          );
        })}
      </div>

      {/* Interactive inspector bar */}
      <div className="mt-4 rounded-xl border border-[var(--line)] bg-[var(--bg)]/60 px-3.5 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="space-y-0.5 min-w-0">
          <div className="font-mono font-semibold text-[var(--text)]">
            {activeEntry.name}
          </div>
          <p className="text-[var(--muted)]">{activeEntry.note}</p>
        </div>
        <div
          className={`shrink-0 rounded-full border px-2.5 py-1 font-mono text-[11px] font-bold tabular-nums ${
            deltaFromLing === 0
              ? 'border-[var(--accent)]/40 bg-[var(--accent-muted)] text-[var(--accent)]'
              : deltaFromLing > 0
                ? 'border-rose-500/35 bg-rose-500/10 text-rose-700 dark:text-rose-300'
                : 'border-emerald-500/35 bg-emerald-500/10 text-[var(--badge-emerald-text)]'
          }`}
        >
          {deltaFromLing === 0
            ? 'BASELINE (41)'
            : deltaFromLing > 0
              ? `+${deltaFromLing} vs Ling`
              : `${deltaFromLing} vs Ling`}
        </div>
      </div>
    </WidgetFrame>
  );
}

/* ============================================================================
   4. Head-to-Head, Abstention Paradox (2D SVG Scatter), & Same-Scale Leap
   ============================================================================ */

type MatrixTab = 'coding' | 'omniscience' | 'leap';

const CODING_ROWS = [
  {
    bench: 'Terminal-Bench 4.1',
    unit: '%',
    ling: 61.1,
    sol: 60.1,
    opus: 59.1,
    max: 80,
    verdict: 'Slight win (+1.0 / +2.0)',
    win: true,
  },
  {
    bench: 'FrontierCode-AA 2.0',
    unit: '',
    ling: 23.9,
    sol: 44.4,
    opus: 46.9,
    max: 80,
    verdict: 'Lowest of 9 in own table',
    win: false,
  },
  {
    bench: 'SWE-Marathon v1.2',
    unit: '%',
    ling: 36.7,
    sol: 69.2,
    opus: 72.5,
    max: 80,
    verdict: '-35.8 pts vs Opus 5.5',
    win: false,
  },
  {
    bench: 'FrontierSWE v2',
    unit: '',
    ling: 33.2,
    sol: 48.8,
    opus: 62.3,
    max: 80,
    verdict: '-29.1 pts vs Opus 5.5',
    win: false,
  },
];

const LEAP_ROWS = [
  { label: 'AA Intelligence Index', before: 30, after: 41, unit: '', max: 85, lowerBetter: false },
  { label: 'HLE-Diamond', before: 18.5, after: 37.1, unit: '', max: 85, lowerBetter: false },
  { label: 'Terminal-Bench-Science', before: 19.1, after: 39.0, unit: '%', max: 85, lowerBetter: false },
  { label: 'AutomationBench', before: 64.4, after: 78.7, unit: '', max: 85, lowerBetter: false },
  { label: 'Hallucination Rate', before: 34.7, after: 20.8, unit: '%', max: 85, lowerBetter: true },
];

function BenchmarkMatrix() {
  const [tab, setTab] = useState<MatrixTab>('coding');

  return (
    <WidgetFrame
      id="chart-bench-matrix"
      eyebrow="Interactive Deep Dive // Three Views of the Truth"
      title="Terminal Wins, Coding Gaps & The Abstention Paradox"
      subtitle="Switch tabs to inspect head-to-head coding benchmarks, the AA-Omniscience accuracy-vs-hallucination trap, and the real Ling-3.2 → 3.3 leap."
      badge={
        <div
          role="tablist"
          aria-label="Benchmark analysis view"
          className="inline-flex rounded-full border border-[var(--line)] bg-[var(--bg)] p-0.5 text-[11px] font-mono"
        >
          {(
            [
              ['coding', 'Coding'],
              ['omniscience', 'Abstention 2D'],
              ['leap', '3.2 → 3.3 Leap'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={tab === id}
              onClick={() => setTab(id)}
              className={`px-2.5 sm:px-3 py-1 rounded-full transition-colors cursor-pointer whitespace-nowrap ${
                tab === id
                  ? 'bg-[var(--text)] text-[var(--bg)] font-semibold'
                  : 'text-[var(--muted)] hover:text-[var(--text)]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      }
    >
      {tab === 'coding' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-3 font-mono text-[10px] text-[var(--muted)]">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-[var(--accent)]" /> Ling-3.3-flash
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-amber-500/85" /> GPT-6.2 Sol max
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-rose-500/80" /> Opus 5.5 max
            </span>
          </div>

          <div className="space-y-4">
            {CODING_ROWS.map((row) => (
              <div
                key={row.bench}
                className="rounded-xl border border-[var(--line)] bg-[var(--bg)]/55 p-3.5 space-y-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-xs font-semibold text-[var(--text)]">
                    {row.bench}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold ${
                      row.win
                        ? 'border-emerald-500/35 bg-emerald-500/10 text-[var(--badge-emerald-text)]'
                        : 'border-rose-500/35 bg-rose-500/10 text-rose-700 dark:text-rose-300'
                    }`}
                  >
                    {row.win ? (
                      <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
                    ) : (
                      <XCircle className="w-3 h-3" aria-hidden="true" />
                    )}
                    {row.verdict}
                  </span>
                </div>

                <div className="space-y-1.5 font-mono text-[11px]">
                  {[
                    { name: 'Ling-3.3-flash', val: row.ling, color: 'bg-[var(--accent)]', bold: true },
                    { name: 'GPT-6.2 Sol max', val: row.sol, color: 'bg-amber-500/85', bold: false },
                    { name: 'Opus 5.5 max', val: row.opus, color: 'bg-rose-500/80', bold: false },
                  ].map((s) => (
                    <div key={s.name} className="grid grid-cols-12 items-center gap-2">
                      <span className={`col-span-4 sm:col-span-3 truncate ${s.bold ? 'text-[var(--text)] font-semibold' : 'text-[var(--muted)]'}`}>
                        {s.name}
                      </span>
                      <div className="col-span-6 sm:col-span-7 h-2.5 rounded-full bg-[var(--line)]/60 overflow-hidden">
                        <div
                          className={`h-full rounded-full ${s.color} transition-all duration-300`}
                          style={{ width: `${(s.val / row.max) * 100}%` }}
                        />
                      </div>
                      <span className={`col-span-2 text-right tabular-nums ${s.bold ? 'text-[var(--text)] font-bold' : 'text-[var(--muted)]'}`}>
                        {s.val}
                        {row.unit}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <p className="text-[11px] font-mono text-[var(--muted)]">
            Note: Self-reported coding scores were run with Anthropic’s Claude Code as the harness; independent reproductions do not exist yet.
          </p>
        </div>
      )}

      {tab === 'omniscience' && (
        <div className="space-y-3">
          <p className="text-xs text-[var(--muted)] leading-relaxed">
            <strong>The abstention illusion:</strong> Plotting wrong answers per 100 (left is better) against accuracy % (up is better) immediately exposes why “~14 wrong answers” isn’t omniscience — Ling-3.3-flash avoids guessing by abstaining on roughly half the test.
          </p>

          <div className="rounded-xl border border-[var(--line)] bg-[var(--bg)]/60 p-3 sm:p-4 overflow-x-auto">
            <svg
              viewBox="0 0 600 300"
              className="w-full h-auto min-w-[440px]"
              role="img"
              aria-label="AA-Omniscience 2D scatter plot comparing wrong answers per 100 against accuracy percentage"
            >
              {/* Sweet spot quadrant highlight (top-left: low wrong, high accuracy) */}
              <rect
                x="68"
                y="24"
                width="200"
                height="120"
                rx="8"
                fill="rgba(16, 185, 129, 0.08)"
                stroke="rgba(16, 185, 129, 0.35)"
                strokeDasharray="4 4"
              />
              <text
                x="78"
                y="42"
                fontSize="10"
                fontFamily="var(--font-mono)"
                fill="var(--badge-emerald-text)"
                fontWeight="600"
              >
                IDEAL ZONE
              </text>

              {/* Grid lines */}
              {[20, 40, 60, 80].map((acc) => {
                const y = 248 - ((acc - 20) / 60) * 212;
                return (
                  <g key={acc}>
                    <line
                      x1="68"
                      y1={y}
                      x2="564"
                      y2={y}
                      stroke="var(--line)"
                      strokeWidth="1"
                    />
                    <text
                      x="58"
                      y={y + 4}
                      fontSize="10"
                      textAnchor="end"
                      fontFamily="var(--font-mono)"
                      fill="var(--muted)"
                    >
                      {acc}%
                    </text>
                  </g>
                );
              })}

              {[0, 5, 10, 15, 20, 25].map((wrong) => {
                const x = 68 + (wrong / 25) * 496;
                return (
                  <g key={wrong}>
                    <line
                      x1={x}
                      y1="24"
                      x2={x}
                      y2="248"
                      stroke="var(--line)"
                      strokeWidth="1"
                    />
                    <text
                      x={x}
                      y="265"
                      fontSize="10"
                      textAnchor="middle"
                      fontFamily="var(--font-mono)"
                      fill="var(--muted)"
                    >
                      {wrong}
                    </text>
                  </g>
                );
              })}

              {/* Reference vertical lines for Neon (~6) and GLM-5.4 (~9) whose exact acc% wasn't in source */}
              {[
                { label: 'Neon (~6 wrong)', wrong: 6, color: '#22d3ee', labelY: 162 },
                { label: 'GLM-5.4 (~9)', wrong: 9, color: '#94a3b8', labelY: 192 },
              ].map((ref) => {
                const x = 68 + (ref.wrong / 25) * 496;
                return (
                  <g key={ref.label}>
                    <line
                      x1={x}
                      y1="24"
                      x2={x}
                      y2="248"
                      stroke={ref.color}
                      strokeWidth="1.5"
                      strokeDasharray="5 4"
                      opacity="0.85"
                    />
                    <rect
                      x={x - 4}
                      y={ref.labelY - 12}
                      width={ref.label.length * 6.0 + 14}
                      height="17"
                      rx="4"
                      fill="var(--surface)"
                      stroke={ref.color}
                      strokeWidth="1"
                    />
                    <text
                      x={x + 3}
                      y={ref.labelY}
                      fontSize="9.5"
                      fontFamily="var(--font-mono)"
                      fill="var(--text)"
                      fontWeight="600"
                    >
                      {ref.label}
                    </text>
                  </g>
                );
              })}

              {/* Verified exact 2D points */}
              {[
                { name: 'Ling-3.3-flash', wrong: 14, acc: 34.0, color: '#808cff', dx: 14, dy: -4, anchor: 'start' as const },
                { name: 'Opus 5.5', wrong: 17, acc: 66.0, color: '#f43f5e', dx: 0, dy: -32, anchor: 'middle' as const },
                { name: 'GPT-6.2 Sol', wrong: 21, acc: 62.0, color: '#f59e0b', dx: -4, dy: 26, anchor: 'middle' as const },
              ].map((pt) => {
                const cx = 68 + (pt.wrong / 25) * 496;
                const cy = 248 - ((pt.acc - 20) / 60) * 212;
                return (
                  <g key={pt.name}>
                    <circle cx={cx} cy={cy} r="14" fill={pt.color} opacity="0.18" />
                    <circle cx={cx} cy={cy} r="7" fill={pt.color} stroke="var(--surface)" strokeWidth="2" />
                    <text
                      x={cx + pt.dx}
                      y={cy + pt.dy}
                      fontSize="11"
                      textAnchor={pt.anchor ?? 'start'}
                      fontFamily="var(--font-mono)"
                      fill="var(--text)"
                      fontWeight="700"
                    >
                      {pt.name}
                    </text>
                    <text
                      x={cx + pt.dx}
                      y={cy + pt.dy + 13}
                      fontSize="9.5"
                      textAnchor={pt.anchor ?? 'start'}
                      fontFamily="var(--font-mono)"
                      fill="var(--muted)"
                    >
                      {pt.wrong} wrong · {pt.acc}% acc
                    </text>
                  </g>
                );
              })}

              {/* Axis titles */}
              <text
                x="316"
                y="289"
                fontSize="11"
                textAnchor="middle"
                fontFamily="var(--font-mono)"
                fill="var(--muted)"
              >
                ← Better   |   Wrong Answers per 100   |   Worse →
              </text>
              <text
                x="18"
                y="136"
                fontSize="11"
                textAnchor="middle"
                fontFamily="var(--font-mono)"
                fill="var(--muted)"
                transform="rotate(-90 18 136)"
              >
                Accuracy (%)
              </text>
            </svg>
          </div>
          <p className="text-[11px] font-mono text-[var(--muted)]">
            Dashed vertical lines indicate verified wrong-answer counts where exact accuracy % was not included in the report snapshot.
          </p>
        </div>
      )}

      {tab === 'leap' && (
        <div className="space-y-4">
          <p className="text-xs text-[var(--muted)] leading-relaxed">
            This is the chart the hype <em>should</em> have led with: at the exact same <strong>560B / 25B parameter budget</strong>, inclusionAI doubled science &amp; diamond reasoning while slashing hallucinations by 40%.
          </p>

          <div className="space-y-3">
            {LEAP_ROWS.map((item) => {
              const bPct = (item.before / item.max) * 100;
              const aPct = (item.after / item.max) * 100;
              const left = Math.min(bPct, aPct);
              const span = Math.abs(aPct - bPct);
              const delta = item.after - item.before;
              const deltaLabel = item.lowerBetter
                ? `${delta.toFixed(1)}% (-40% rel)`
                : `+${delta.toFixed(1)}${item.unit}`;

              return (
                <div
                  key={item.label}
                  className="rounded-xl border border-[var(--line)] bg-[var(--bg)]/55 p-3.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                    <span className="font-mono text-xs font-semibold text-[var(--text)]">
                      {item.label}
                      {item.lowerBetter && (
                        <span className="ml-1.5 text-[10px] font-normal text-[var(--muted)]">
                          (lower is better)
                        </span>
                      )}
                    </span>
                    <span className="rounded-full border border-emerald-500/35 bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] font-bold text-[var(--badge-emerald-text)] tabular-nums">
                      {deltaLabel}
                    </span>
                  </div>

                  {/* Dumbbell track */}
                  <div className="relative h-6 flex items-center">
                    <div className="w-full h-1.5 rounded-full bg-[var(--line)]" />
                    <div
                      className={`absolute h-1.5 rounded-full ${
                        item.lowerBetter ? 'bg-emerald-500' : 'bg-[var(--accent)]'
                      }`}
                      style={{ left: `${left}%`, width: `${span}%` }}
                    />
                    {/* Before node */}
                    <div
                      title={`Ling-3.2-flash: ${item.before}${item.unit}`}
                      className="absolute -translate-x-1/2 w-3.5 h-3.5 rounded-full border-2 border-[var(--surface)] bg-[var(--muted)]"
                      style={{ left: `${bPct}%` }}
                    />
                    {/* After node */}
                    <div
                      title={`Ling-3.3-flash: ${item.after}${item.unit}`}
                      className={`absolute -translate-x-1/2 w-4 h-4 rounded-full border-2 border-[var(--surface)] ${
                        item.lowerBetter ? 'bg-emerald-500' : 'bg-[var(--accent)]'
                      }`}
                      style={{ left: `${aPct}%` }}
                    />
                  </div>

                  <div className="flex justify-between font-mono text-[10px] text-[var(--muted)] mt-1 tabular-nums">
                    <span>Ling-3.2-flash: {item.before}{item.unit}</span>
                    <span className="text-[var(--text)] font-semibold">
                      Ling-3.3-flash: {item.after}{item.unit}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </WidgetFrame>
  );
}

/* ============================================================================
   5. Verbosity Tax Simulator & VRAM Reality Check
   ============================================================================ */

type GpuPreset = 'laptop' | 'a100' | 'h200' | 'b300';

interface GpuProfile {
  id: GpuPreset;
  label: string;
  vramGb: number | null;
  vramText: string;
  verdict: string;
  tone: 'bad' | 'warn' | 'good';
  detail: string;
}

const GPU_PROFILES: Record<GpuPreset, GpuProfile> = {
  laptop: {
    id: 'laptop',
    label: '24 GB GPU / Mac',
    vramGb: 24,
    vramText: '24 GB VRAM',
    verdict: '28× short — GGUF only',
    tone: 'bad',
    detail: 'Cannot load FP8 weights natively. Use one of the 23 community quantizations degraded via llama.cpp/LM Studio — or just call DeepInfra.',
  },
  a100: {
    id: 'a100',
    label: '8× A100 (80 GB)',
    vramGb: 640,
    vramText: '640 GB aggregate',
    verdict: 'Just short of ~680 GB',
    tone: 'warn',
    detail: 'Even a full 8-GPU A100 node falls ~40 GB shy of the ~680 GB base footprint before allocating KV-cache for long contexts.',
  },
  h200: {
    id: 'h200',
    label: '8× H200 / B200 (TP8)',
    vramGb: 1128,
    vramText: '1,128 GB (8 × 141 GB)',
    verdict: 'Recommended · +448 GB headroom',
    tone: 'good',
    detail: 'Recommended TP8 deployment for full 1M-token context via SGLang (lmsysorg/sglang:ling-3.3-flash) or vLLM nightly (ling3 parsers).',
  },
  b300: {
    id: 'b300',
    label: '4× B300 / GB300 (TP4)',
    vramGb: null,
    vramText: 'TP4 Rack Node',
    verdict: 'Recommended · DSpark host',
    tone: 'good',
    detail: 'Half the GPU count with official TP4 support. Ant measured DSpark speculative decoding (~54.7% acceptance, ~3.74 tok/step) on 4× B300.',
  },
};

function EconomicsAndHardware() {
  const [tasks, setTasks] = useState<number>(1000);
  const [gpu, setGpu] = useState<GpuPreset>('h200');

  // Output tokens per AA task: Ling = 195k vs Median = 134k (+45.5%)
  const outPricePerM = 1.24; // USD approx for RMB 8.8/M
  const lingOutCost = (tasks * 0.195) * outPricePerM;
  const medianOutCost = (tasks * 0.134) * outPricePerM;
  const verbosityPremium = lingOutCost - medianOutCost;
  const activeGpu = GPU_PROFILES[gpu];
  const fitPct = activeGpu.vramGb === null ? 100 : Math.min(100, Math.round((activeGpu.vramGb / 680) * 100));

  const formatUsd = (n: number) =>
    n >= 1000
      ? `$${n.toLocaleString('en-US', { maximumFractionDigits: 0 })}`
      : `$${n.toFixed(2)}`;

  return (
    <WidgetFrame
      id="chart-economics-hardware"
      eyebrow="Production Reality // Cost per Solved Task & VRAM"
      title="The Verbosity Tax & Datacenter Hardware Check"
      subtitle="Cheap $/M tokens hides reasoning bloat. Drag the task slider and test whether your hardware can actually load a “flash” 560B model."
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Left: Verbosity Tax Calculator */}
        <div className="rounded-xl border border-[var(--line)] bg-[var(--bg)]/55 p-4 flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-[var(--text)]">
                <Coins className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
                Output Verbosity Tax
              </span>
              <span className="shrink-0 whitespace-nowrap rounded-full border border-amber-500/35 bg-amber-500/10 px-2.5 py-0.5 font-mono text-[10px] font-bold text-amber-700 dark:text-amber-300 tabular-nums">
                +45.5% tokens/task
              </span>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between font-mono text-[11px]">
                <label htmlFor="ling-task-slider" className="text-[var(--muted)]">
                  AA-style reasoning tasks / month
                </label>
                <span className="text-[var(--text)] font-bold tabular-nums">
                  {tasks.toLocaleString('en-US')}
                </span>
              </div>
              <input
                id="ling-task-slider"
                type="range"
                min={100}
                max={10000}
                step={100}
                value={tasks}
                onChange={(e) => setTasks(Number(e.target.value))}
                className="w-full accent-[var(--accent)] cursor-pointer"
              />
            </div>

            <div className="space-y-2.5 font-mono text-[11px]">
              <div>
                <div className="flex justify-between text-[var(--muted)] mb-1">
                  <span>At 134k median output / task</span>
                  <span className="tabular-nums text-[var(--text)]">{formatUsd(medianOutCost)}</span>
                </div>
                <div className="h-3 rounded-full bg-[var(--line)] overflow-hidden">
                  <div className="h-full rounded-full bg-cyan-500/80" style={{ width: `${(134 / 195) * 100}%` }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-[var(--text)] mb-1">
                  <span className="font-semibold">Ling-3.3-flash (195k out / task)</span>
                  <span className="tabular-nums font-bold">{formatUsd(lingOutCost)}</span>
                </div>
                <div className="h-3 rounded-full bg-[var(--line)] overflow-hidden flex">
                  <div className="h-full bg-cyan-500/80" style={{ width: `${(134 / 195) * 100}%` }} />
                  <div className="h-full bg-amber-500" style={{ width: `${(61 / 195) * 100}%` }} />
                </div>
                <div className="mt-1 flex justify-between text-[10px] text-[var(--muted)]">
                  <span>Base output (134k)</span>
                  <span className="text-amber-700 dark:text-amber-300 font-semibold">
                    Extra thinking tax: +{formatUsd(verbosityPremium)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <p className="text-[10px] font-mono text-[var(--muted)] border-t border-[var(--line)] pt-2.5">
            Output-only estimate at announced RMB 8.8/M (≈$1.24/M). Input: RMB 2.2/M (≈$0.31/M); cached: RMB 0.22/M.
          </p>
        </div>

        {/* Right: VRAM Fit Checker */}
        <div className="rounded-xl border border-[var(--line)] bg-[var(--bg)]/55 p-4 flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-[var(--text)]">
                <Server className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
                Will It Fit? (~680 GB base)
              </span>
              <Gauge className="w-3.5 h-3.5 text-[var(--muted)]" aria-hidden="true" />
            </div>

            <div className="grid grid-cols-2 gap-1.5">
              {(Object.keys(GPU_PROFILES) as GpuPreset[]).map((id) => {
                const p = GPU_PROFILES[id];
                const isSelected = gpu === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setGpu(id)}
                    aria-pressed={isSelected}
                    className={`rounded-lg border px-2.5 py-2 text-left font-mono text-[10px] transition-colors cursor-pointer ${
                      isSelected
                        ? 'border-[var(--accent)] bg-[var(--accent-muted)] text-[var(--text)] font-semibold'
                        : 'border-[var(--line)] bg-[var(--surface)] text-[var(--muted)] hover:text-[var(--text)]'
                    }`}
                  >
                    {p.label}
                  </button>
                );
              })}
            </div>

            <div className="rounded-lg border border-[var(--line)] bg-[var(--surface)] p-3 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-1 font-mono text-[11px]">
                <span className="text-[var(--text)] font-semibold">{activeGpu.vramText}</span>
                <span
                  className={`font-bold ${
                    activeGpu.tone === 'good'
                      ? 'text-[var(--badge-emerald-text)]'
                      : activeGpu.tone === 'warn'
                        ? 'text-amber-700 dark:text-amber-300'
                        : 'text-rose-700 dark:text-rose-300'
                  }`}
                >
                  {activeGpu.verdict}
                </span>
              </div>
              <div className="h-2.5 rounded-full bg-[var(--line)] overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    activeGpu.tone === 'good'
                      ? 'bg-emerald-500'
                      : activeGpu.tone === 'warn'
                        ? 'bg-amber-500'
                        : 'bg-rose-500'
                  }`}
                  style={{ width: `${Math.max(4, fitPct)}%` }}
                />
              </div>
              <p className="text-xs text-[var(--muted)] leading-relaxed">{activeGpu.detail}</p>
            </div>
          </div>

          <p className="text-[10px] font-mono text-[var(--muted)] border-t border-[var(--line)] pt-2.5">
            Practical path today: DeepInfra OpenAI-compatible API, or quantized community builds.
          </p>
        </div>
      </div>
    </WidgetFrame>
  );
}

/* ============================================================================
   Portal Host mounted once in src/pages/blog/[slug].astro for this post
   ============================================================================ */

const WIDGET_REGISTRY: Record<string, () => ReactNode> = {
  'verdict-hud': () => <VerdictHud />,
  'architecture-xray': () => <ArchitectureXRay />,
  'aa-index': () => <IntelligenceIndexChart />,
  'bench-matrix': () => <BenchmarkMatrix />,
  'economics-hardware': () => <EconomicsAndHardware />,
};

export function Ling33FlashVisuals() {
  const [targets, setTargets] = useState<Array<{ key: string; el: HTMLElement }>>([]);

  useEffect(() => {
    const found: Array<{ key: string; el: HTMLElement }> = [];
    Object.keys(WIDGET_REGISTRY).forEach((key) => {
      const el = document.querySelector<HTMLElement>(`[data-ling-widget="${key}"]`);
      if (el) {
        // Clear static loading placeholder & shell classes so portal owns the card cleanly
        el.textContent = '';
        el.className = 'not-prose my-8';
        found.push({ key, el });
      }
    });
    setTargets(found);
  }, []);

  return (
    <>
      {targets.map(({ key, el }) => createPortal(WIDGET_REGISTRY[key](), el, key))}
    </>
  );
}
