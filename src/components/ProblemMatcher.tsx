import { useMemo, useState } from 'react';
import { Search, X, ArrowUpRight, Sparkles, CheckCircle2 } from 'lucide-react';
import type { SkillGroup } from '../types/portfolio';

interface ChallengePreset {
  id: string;
  label: string;
  metric: string;
  summary: string;
  approach: string;
  proofHref: string;
  proofLabel: string;
  matchedSkills: string[];
}

const CHALLENGE_PRESETS: ChallengePreset[] = [
  {
    id: 'iot-storage',
    label: 'Cut IoT DB Storage',
    metric: '70% less storage · 0 data loss',
    summary:
      'Replace high-frequency polling writes with on-change event-driven ingestion and pre-aggregated time-series rollups.',
    approach:
      'Redis Pub/Sub change-detection + MongoDB replica-set time-series bucketing + NAS disaster recovery.',
    proofHref: '/work/machinewise',
    proofLabel: 'MachineWise Case Study',
    matchedSkills: [
      'Event-Driven Architecture',
      'Redis Pub/Sub',
      'Time-Series Aggregation',
      'MongoDB (Replica Sets)',
      'Core Java',
      'Spring Boot',
      'Node.js',
      'Disaster Recovery (NAS DR)',
    ],
  },
  {
    id: 'go-mqtt',
    label: 'Sub-100MB Go MQTT',
    metric: '< 100 MB RAM · 25k+ msg/s',
    summary:
      'Inspect and debug high-throughput factory MQTT streams without Electron bloat or dropped frames.',
    approach:
      'Go concurrency + lock-free ring buffer + SQLite time-travel replay + WebSocket UI bridge.',
    proofHref: '/work/mqtt-go',
    proofLabel: 'MQTT-GO Case Study',
    matchedSkills: [
      'Go',
      'MQTT / EMQX',
      'Edge Telemetry Ingestion',
      'Time-Travel Debugging',
      'SQLite',
      'WebSockets',
      'Sub-second Factory Telemetry',
      'React',
      'TypeScript',
    ],
  },
  {
    id: 'on-prem-rag',
    label: 'On-Prem Manufacturing RAG',
    metric: '100% air-gapped · Local LLMs',
    summary:
      'Query SOPs, machine manuals, and maintenance logs on-premise without sending proprietary shop-floor data to cloud APIs.',
    approach:
      'Ollama / llama.cpp inference + ChromaDB vector indexing + Docker Compose appliance + Nginx TLS.',
    proofHref: '/#applied-ai',
    proofLabel: 'Applied AI Section',
    matchedSkills: [
      'On-Prem RAG Pipelines',
      'Local LLMs (Ollama / llama.cpp)',
      'ChromaDB / Vector Embeddings',
      'Python Edge Daemons',
      'Docker & Docker Compose',
      'Linux / Edge Gateways',
      'Nginx (Reverse Proxy & TLS)',
    ],
  },
  {
    id: 'gdt-extraction',
    label: 'ASME GD&T Extraction',
    metric: 'ASME Y14.5 / ISO 1101 JSON',
    summary:
      'Extract Critical-to-Quality tolerances, datums, and feature control frames from complex engineering drawings.',
    approach:
      'Multimodal vision pipeline + strict JSON Schema validation + MCP-ready tooling for CAD/QA workflows.',
    proofHref: '/work/ctq-extraction',
    proofLabel: 'CTQ-Extraction Case Study',
    matchedSkills: [
      'Multimodal Vision (GD&T Extraction)',
      'ASME Y14.5 / ISO 1101 GD&T',
      'JSON Schema Validation',
      'TypeScript',
      'React',
      'Model Context Protocol (MCP)',
    ],
  },
  {
    id: 'lead-rnd',
    label: 'Lead R&D Team',
    metric: '99.9%+ platform uptime',
    summary:
      'Architect distributed industrial platforms, mentor engineers, and ship reliable on-prem & cloud deployments.',
    approach:
      'Microservice ownership across Java/Spring Boot, Node.js, Go & React with CI/CD and automated DR.',
    proofHref: '/#experience',
    proofLabel: 'Experience & Leadership',
    matchedSkills: [
      'Core Java',
      'Spring Boot',
      'Node.js',
      'Event-Driven Architecture',
      'CI/CD Automation',
      'Private Docker Registry',
      'Disaster Recovery (NAS DR)',
      'AI Agent Skills',
      'Autonomous Coding Agents',
    ],
  },
];

interface ProblemMatcherProps {
  skills: SkillGroup[];
}

export function ProblemMatcher({ skills }: ProblemMatcherProps) {
  const [selectedId, setSelectedId] = useState<string | null>('iot-storage');
  const [query, setQuery] = useState('');

  const activePreset = useMemo(
    () => CHALLENGE_PRESETS.find((p) => p.id === selectedId) ?? null,
    [selectedId]
  );

  const normalizedQuery = query.trim().toLowerCase();

  const isSkillMatched = (skillName: string, groupTitle: string): boolean => {
    if (normalizedQuery) {
      return (
        skillName.toLowerCase().includes(normalizedQuery) ||
        groupTitle.toLowerCase().includes(normalizedQuery)
      );
    }
    if (activePreset) {
      return activePreset.matchedSkills.includes(skillName);
    }
    return false;
  };

  const hasActiveFilter = Boolean(normalizedQuery || activePreset);

  const matchedCount = useMemo(() => {
    if (!hasActiveFilter) return 0;
    let count = 0;
    for (const group of skills) {
      for (const item of group.skills) {
        if (!item.name.toLowerCase().includes('todo') && isSkillMatched(item.name, group.title)) {
          count += 1;
        }
      }
    }
    return count;
  }, [skills, normalizedQuery, activePreset, hasActiveFilter]);

  const handlePresetClick = (id: string) => {
    setQuery('');
    setSelectedId((prev) => (prev === id ? null : id));
  };

  return (
    <div className="space-y-5">
      {/* Interactive Matcher Controls */}
      <div className="bento-card rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="space-y-0.5">
            <div className="flex items-center gap-2 text-xs font-mono text-[var(--accent)] uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Interactive Problem / Role Matcher</span>
            </div>
            <p className="text-xs sm:text-sm text-[var(--muted)]">
              Select an engineering challenge or filter by protocol &amp; stack to highlight verified capabilities.
            </p>
          </div>

          {/* Search / Filter Input */}
          <div className="relative w-full lg:w-80 shrink-0">
            <Search
              className="w-3.5 h-3.5 text-[var(--muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                if (e.target.value.trim()) {
                  setSelectedId(null);
                }
              }}
              placeholder="Filter stack (e.g. Go, MQTT, RAG, Java)..."
              aria-label="Filter technical skills by problem, protocol, or stack"
              className="w-full pl-8 pr-8 py-2 rounded-full text-xs font-mono bg-[var(--bg)] border border-[var(--border)] text-[var(--text)] placeholder-[var(--muted)] focus:outline-none focus:border-[var(--border-focus)] transition-colors"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear skill filter"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 rounded-full text-[var(--muted)] hover:text-[var(--text)]"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Challenge Preset Chips */}
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Engineering challenge presets">
          {CHALLENGE_PRESETS.map((preset) => {
            const isSelected = !normalizedQuery && selectedId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => handlePresetClick(preset.id)}
                className={`px-3 py-1.5 rounded-full text-xs font-mono transition-all cursor-pointer border ${
                  isSelected
                    ? 'bg-[var(--accent)] text-[var(--on-accent)] border-[var(--accent)] font-semibold shadow-xs'
                    : 'bg-[var(--surface-hover)] text-[var(--text)] border-[var(--border)] hover:border-[var(--border-focus)]'
                }`}
              >
                {preset.label}
              </button>
            );
          })}
          {hasActiveFilter && (
            <button
              type="button"
              onClick={() => {
                setSelectedId(null);
                setQuery('');
              }}
              className="px-2.5 py-1.5 rounded-full text-xs font-mono text-[var(--muted)] hover:text-[var(--text)] underline underline-offset-4 cursor-pointer"
            >
              Show all
            </button>
          )}
        </div>

        {/* Active Match Brief */}
        {activePreset && !normalizedQuery && (
          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)]/70 p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1.5 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 text-[11px] font-mono px-2.5 py-0.5 rounded-full bg-[var(--accent-muted)] text-[var(--accent)] border border-[var(--accent)]/30 font-semibold">
                  <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
                  {activePreset.metric}
                </span>
                <span className="text-[11px] font-mono text-[var(--muted)]">
                  {matchedCount} matching capabilities highlighted below
                </span>
              </div>
              <p className="text-xs sm:text-sm text-[var(--text)] leading-relaxed">
                {activePreset.summary}
              </p>
              <p className="text-xs font-mono text-[var(--muted)]">
                Architecture: {activePreset.approach}
              </p>
            </div>

            <a
              href={activePreset.proofHref}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-mono font-medium border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors shrink-0 self-start md:self-center"
            >
              <span>{activePreset.proofLabel}</span>
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          </div>
        )}

        {normalizedQuery && (
          <div className="text-xs font-mono text-[var(--muted)] px-1">
            {matchedCount > 0
              ? `Matched ${matchedCount} capability ${matchedCount === 1 ? 'item' : 'items'} for "${query.trim()}"`
              : `No exact stack match for "${query.trim()}" — try Go, MQTT, Java, RAG, or Docker.`}
          </div>
        )}
      </div>

      {/* Bento Capability Matrix */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {skills.map((group) => {
          const visibleSkills = group.skills.filter(
            (item) => !item.name.toLowerCase().includes('todo')
          );
          const groupHasMatch =
            hasActiveFilter &&
            visibleSkills.some((item) => isSkillMatched(item.name, group.title));

          return (
            <div
              key={group.title}
              className={`bento-card rounded-2xl p-4 sm:p-5 space-y-3 transition-opacity duration-200 ${
                hasActiveFilter && !groupHasMatch ? 'opacity-55' : 'opacity-100'
              } ${groupHasMatch ? 'border-[var(--accent)]/50' : ''}`}
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-[var(--accent)]">
                  {group.title}
                </h3>
                {groupHasMatch && (
                  <span className="w-2 h-2 rounded-full bg-[var(--accent)] shrink-0" aria-hidden="true" />
                )}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {visibleSkills.map((item) => {
                  const matched = isSkillMatched(item.name, group.title);
                  return (
                    <span
                      key={item.name}
                      className={`text-xs px-2.5 py-1 rounded-full font-mono transition-all duration-150 ${
                        matched
                          ? 'bg-[var(--accent-muted)] border border-[var(--accent)] text-[var(--accent)] font-semibold'
                          : hasActiveFilter
                            ? 'bg-[var(--surface-hover)]/50 border border-[var(--border-subtle)] text-[var(--muted)] opacity-55'
                            : item.highlight
                              ? 'bg-[var(--accent-muted)] border border-[var(--accent)]/35 text-[var(--accent)] font-medium'
                              : 'bg-[var(--surface-hover)] border border-[var(--border)] text-[var(--muted)]'
                      }`}
                    >
                      {item.name}
                    </span>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
