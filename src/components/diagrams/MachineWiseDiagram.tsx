import { useState, useEffect } from 'react';
import { AlertTriangle, CheckCircle2, RefreshCw, ShieldCheck, Activity, Database } from 'lucide-react';
import { useReducedMotion } from 'motion/react';

interface TopologyNode {
  id: string;
  title: string;
  subtitle: string;
  tech: string;
  metric: string;
  details: string;
}

const TOPOLOGY_NODES: Record<string, TopologyNode> = {
  cnc: {
    id: 'cnc',
    title: 'CNC Machine Fleet',
    subtitle: 'Edge Controllers & PLCs',
    tech: 'Fanuc FOCAS • Siemens • Modbus TCP',
    metric: '100ms Ticks',
    details: 'Samples spindle load, axis position, feed rate, and cycle state over isolated shop-floor LAN.',
  },
  'java-redis': {
    id: 'java-redis',
    title: 'Java / Redis Delta Engine',
    subtitle: 'On-Change Compression',
    tech: 'Java 17 • Spring Boot • Redis Pub/Sub',
    metric: '-70% DB Storage',
    details: 'Filters steady-state sensor noise and writes only state transitions + rolling OEE aggregations.',
  },
  replica: {
    id: 'replica',
    title: 'MongoDB 3-Node Replica Set',
    subtitle: 'Automated Quorum Failover',
    tech: 'MongoDB WiredTiger • Oplog Replication',
    metric: '0 Data Loss',
    details: 'Automatic Raft-like primary election promotes Secondary-01 within <2s while preserving write durability.',
  },
  nas: {
    id: 'nas',
    title: 'Archive DR Pipeline',
    subtitle: 'Automated NAS Snapshots',
    tech: 'Daily Dump • WiredTiger Audit',
    metric: '0 Corrupted Clusters',
    details: 'Scheduled archive backups with version compatibility checks and verified point-in-time restoration.',
  },
  oee: {
    id: 'oee',
    title: 'React OEE & Capacity UI',
    subtitle: 'Live Shop-Floor Dashboards',
    tech: 'React • WebSockets • MUI DataGrid',
    metric: '99.9%+ Uptime',
    details: 'Sub-50ms WebSocket push updates for live machine state, OEE KPIs, and shift scheduling.',
  },
};

export function MachineWiseDiagram() {
  const [isFailover, setIsFailover] = useState(false);
  const [isElecting, setIsElecting] = useState(false);
  const [selectedId, setSelectedId] = useState<string>('replica');
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    if (!isFailover) {
      setIsElecting(false);
      return;
    }
    if (shouldReduceMotion) {
      setIsElecting(false);
      return;
    }
    setIsElecting(true);
    const timer = setTimeout(() => setIsElecting(false), 650);
    return () => clearTimeout(timer);
  }, [isFailover, shouldReduceMotion]);

  const activeNode = TOPOLOGY_NODES[selectedId] ?? TOPOLOGY_NODES.replica;

  return (
    <div className="w-full rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4 sm:p-5 space-y-4">
      {/* Lab Header + Failover Simulator Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--line)] pb-3">
        <div className="flex items-center gap-2 min-w-0">
          <span
            className={`w-2 h-2 rounded-full shrink-0 ${
              isFailover
                ? isElecting
                  ? 'bg-amber-400'
                  : 'bg-emerald-400'
                : 'bg-[var(--accent)]'
            }`}
          />
          <h3 className="text-xs sm:text-sm font-mono font-semibold text-[var(--text)] truncate">
            Factory-Node Topology &amp; Replica-Set Failover
          </h3>
        </div>

        <button
          type="button"
          onClick={() => setIsFailover((prev) => !prev)}
          aria-pressed={isFailover}
          className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-mono font-semibold border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] ${
            isFailover
              ? 'border-amber-500/50 bg-amber-500/15 text-amber-600 dark:text-amber-300'
              : 'border-[var(--line-strong)] bg-[var(--surface-hover)] text-[var(--text)] hover:border-[var(--accent)]'
          }`}
        >
          {isFailover ? (
            <>
              <RefreshCw className={`w-3.5 h-3.5 ${isElecting && !shouldReduceMotion ? 'animate-spin' : ''}`} />
              <span>Restore Primary Node</span>
            </>
          ) : (
            <>
              <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
              <span>Simulate Primary Failure</span>
            </>
          )}
        </button>
      </div>

      {/* Status Banner */}
      <div
        role="status"
        aria-live="polite"
        className={`flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-xl border text-[11px] font-mono ${
          isFailover
            ? isElecting
              ? 'border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300'
              : 'border-emerald-500/40 bg-emerald-500/10 text-[var(--badge-emerald-text)]'
            : 'border-[var(--line)] bg-[var(--bg)]/60 text-[var(--muted)]'
        }`}
      >
        <span className="flex items-center gap-1.5">
          {isFailover ? (
            isElecting ? (
              <>
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                <span>PRIMARY (:27017) HEARTBEAT LOST — ELECTING SECONDARY-01...</span>
              </>
            ) : (
              <>
                <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                <span>FAILOVER COMPLETE — SECONDARY-01 (:27018) PROMOTED TO PRIMARY (0 WRITES LOST)</span>
              </>
            )
          ) : (
            <>
              <CheckCircle2 className="w-3.5 h-3.5 text-[var(--accent)] shrink-0" />
              <span>QUORUM HEALTHY — 3/3 REPLICA NODES ONLINE • DELTA COMPRESSION ACTIVE</span>
            </>
          )}
        </span>
        <span className="font-semibold">
          {isFailover ? (isElecting ? 'ELECTION: 1.2s' : 'RPO: 0 • RTO: 1.8s') : 'SLA: 99.9%+'}
        </span>
      </div>

      {/* Interactive SVG Factory Topology */}
      <div className="relative w-full overflow-hidden rounded-xl border border-[var(--line)] bg-[var(--bg)]/70 p-2 sm:p-3">
        <svg viewBox="0 0 760 255" className="w-full h-auto block select-none" role="group" aria-label="MachineWise interactive factory-node topology diagram">
          <defs>
            <style>{`
              @keyframes mwPulse {
                from { stroke-dashoffset: 24; }
                to { stroke-dashoffset: 0; }
              }
              .mw-flow {
                animation: mwPulse 1.2s linear infinite;
              }
              @media (prefers-reduced-motion: reduce) {
                .mw-flow {
                  animation: none !important;
                  stroke-dashoffset: 0 !important;
                }
              }
            `}</style>
          </defs>

          {/* Static Connector Rails */}
          <g stroke="var(--line-strong)" strokeWidth="2" fill="none">
            <line x1="145" y1="125" x2="195" y2="125" />
            <line x1="355" y1="125" x2="405" y2="125" />
            <path d="M 495 190 L 495 215 L 595 215" />
            <path d="M 580 125 L 620 125" />
          </g>

          {/* Animated Telemetry Flow */}
          <g strokeWidth="2.5" fill="none" strokeLinecap="round">
            <line
              x1="145"
              y1="125"
              x2="195"
              y2="125"
              stroke="var(--accent-2)"
              strokeDasharray="6 6"
              className="mw-flow"
            />
            <line
              x1="355"
              y1="125"
              x2="405"
              y2="125"
              stroke={isFailover && isElecting ? '#f59e0b' : 'var(--accent)'}
              strokeDasharray="6 6"
              className="mw-flow"
            />
            <line
              x1="580"
              y1="125"
              x2="620"
              y2="125"
              stroke="#10b981"
              strokeDasharray="6 6"
              className="mw-flow"
            />
          </g>

          {/* Node 1: CNC Fleet */}
          <g
            role="button"
            tabIndex={0}
            onClick={() => setSelectedId('cnc')}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setSelectedId('cnc');
              }
            }}
            className="cursor-pointer focus:outline-none"
          >
            <rect
              x="15"
              y="85"
              width="130"
              height="80"
              rx="12"
              fill="var(--surface)"
              stroke={selectedId === 'cnc' ? 'var(--accent)' : 'var(--line-strong)'}
              strokeWidth={selectedId === 'cnc' ? 2 : 1.2}
            />
            <text x="27" y="108" fill="var(--accent-2)" fontSize="10" fontFamily="var(--font-mono)" fontWeight="600">
              EDGE // 100ms
            </text>
            <text x="27" y="128" fill="var(--text)" fontSize="12.5" fontFamily="var(--font-sans)" fontWeight="600">
              CNC Fleet
            </text>
            <text x="27" y="146" fill="var(--muted)" fontSize="10" fontFamily="var(--font-mono)">
              FOCAS / Modbus
            </text>
          </g>

          {/* Node 2: Java/Redis Delta Compression */}
          <g
            role="button"
            tabIndex={0}
            onClick={() => setSelectedId('java-redis')}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setSelectedId('java-redis');
              }
            }}
            className="cursor-pointer focus:outline-none"
          >
            <rect
              x="195"
              y="80"
              width="160"
              height="90"
              rx="12"
              fill="var(--surface)"
              stroke={selectedId === 'java-redis' ? 'var(--accent)' : 'var(--line-strong)'}
              strokeWidth={selectedId === 'java-redis' ? 2 : 1.2}
            />
            <text x="208" y="103" fill="var(--accent)" fontSize="10" fontFamily="var(--font-mono)" fontWeight="600">
              INGEST // -70% DB
            </text>
            <text x="208" y="123" fill="var(--text)" fontSize="12.5" fontFamily="var(--font-sans)" fontWeight="600">
              Java + Redis
            </text>
            <text x="208" y="141" fill="var(--muted)" fontSize="10" fontFamily="var(--font-mono)">
              On-Change Delta
            </text>
            <text x="208" y="156" fill="var(--badge-emerald-text)" fontSize="9.5" fontFamily="var(--font-mono)">
              142GB → 42.6GB
            </text>
          </g>

          {/* Node 3: MongoDB 3-Node Replica Set Cluster */}
          <g
            role="button"
            tabIndex={0}
            onClick={() => setSelectedId('replica')}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setSelectedId('replica');
              }
            }}
            className="cursor-pointer focus:outline-none"
          >
            <rect
              x="405"
              y="22"
              width="175"
              height="168"
              rx="14"
              fill="var(--surface)"
              stroke={selectedId === 'replica' ? 'var(--accent)' : 'var(--line-strong)'}
              strokeWidth={selectedId === 'replica' ? 2 : 1.2}
            />
            <text x="418" y="42" fill="var(--text)" fontSize="11" fontFamily="var(--font-mono)" fontWeight="700">
              MongoDB Replica Set
            </text>

            {/* Primary Node (:27017) */}
            <rect
              x="418"
              y="54"
              width="149"
              height="36"
              rx="8"
              fill={isFailover ? 'rgba(244, 63, 94, 0.12)' : 'var(--accent-muted)'}
              stroke={isFailover ? '#f43f5e' : 'var(--accent)'}
              strokeDasharray={isFailover ? '4 3' : undefined}
              strokeWidth="1.3"
            />
            <circle cx="430" cy="72" r="4" fill={isFailover ? '#f43f5e' : '#10b981'} />
            <text x="440" y="70" fill="var(--text)" fontSize="10.5" fontFamily="var(--font-mono)" fontWeight="600">
              {isFailover ? 'Node-01 (:27017)' : 'PRIMARY (:27017)'}
            </text>
            <text x="440" y="83" fill={isFailover ? '#fb7185' : 'var(--muted)'} fontSize="9" fontFamily="var(--font-mono)">
              {isFailover ? 'FAULT // OFFLINE' : 'W: majority • Oplog'}
            </text>

            {/* Secondary-01 (:27018) */}
            <rect
              x="418"
              y="98"
              width="149"
              height="36"
              rx="8"
              fill={isFailover ? 'rgba(16, 185, 129, 0.14)' : 'var(--bg)'}
              stroke={isFailover ? '#10b981' : 'var(--line)'}
              strokeWidth={isFailover ? '1.6' : '1'}
            />
            <circle cx="430" cy="116" r="4" fill={isFailover ? (isElecting ? '#f59e0b' : '#10b981') : '#38bdf8'} />
            <text x="440" y="114" fill="var(--text)" fontSize="10.5" fontFamily="var(--font-mono)" fontWeight="600">
              {isFailover ? (isElecting ? 'ELECTING (:27018)' : 'NEW PRIMARY (:27018)') : 'SEC-01 (:27018)'}
            </text>
            <text x="440" y="127" fill={isFailover ? 'var(--badge-emerald-text)' : 'var(--muted)'} fontSize="9" fontFamily="var(--font-mono)">
              {isFailover ? 'PROMOTED • 0 LOSS' : 'Syncing • Hot Standby'}
            </text>

            {/* Secondary-02 (:27019) */}
            <rect
              x="418"
              y="142"
              width="149"
              height="36"
              rx="8"
              fill="var(--bg)"
              stroke="var(--line)"
              strokeWidth="1"
            />
            <circle cx="430" cy="160" r="4" fill="#38bdf8" />
            <text x="440" y="158" fill="var(--text)" fontSize="10.5" fontFamily="var(--font-mono)" fontWeight="600">
              SEC-02 (:27019)
            </text>
            <text x="440" y="171" fill="var(--muted)" fontSize="9" fontFamily="var(--font-mono)">
              {isFailover ? 'Synced to :27018' : 'Read-Pref Secondary'}
            </text>
          </g>

          {/* Node 4: Archive DR NAS */}
          <g
            role="button"
            tabIndex={0}
            onClick={() => setSelectedId('nas')}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setSelectedId('nas');
              }
            }}
            className="cursor-pointer focus:outline-none"
          >
            <rect
              x="595"
              y="192"
              width="150"
              height="48"
              rx="10"
              fill="var(--surface)"
              stroke={selectedId === 'nas' ? 'var(--accent)' : 'var(--line-strong)'}
              strokeWidth={selectedId === 'nas' ? 2 : 1.2}
            />
            <text x="607" y="212" fill="var(--text)" fontSize="11" fontFamily="var(--font-sans)" fontWeight="600">
              Archive DR (NAS)
            </text>
            <text x="607" y="228" fill="var(--badge-emerald-text)" fontSize="9.5" fontFamily="var(--font-mono)">
              0 Data Loss Verified
            </text>
          </g>

          {/* Node 5: React OEE Dashboard */}
          <g
            role="button"
            tabIndex={0}
            onClick={() => setSelectedId('oee')}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setSelectedId('oee');
              }
            }}
            className="cursor-pointer focus:outline-none"
          >
            <rect
              x="620"
              y="85"
              width="125"
              height="80"
              rx="12"
              fill="var(--surface)"
              stroke={selectedId === 'oee' ? 'var(--accent)' : 'var(--line-strong)'}
              strokeWidth={selectedId === 'oee' ? 2 : 1.2}
            />
            <text x="632" y="108" fill="var(--badge-emerald-text)" fontSize="10" fontFamily="var(--font-mono)" fontWeight="600">
              WS // &lt;50ms
            </text>
            <text x="632" y="128" fill="var(--text)" fontSize="12" fontFamily="var(--font-sans)" fontWeight="600">
              OEE Dashboard
            </text>
            <text x="632" y="146" fill="var(--muted)" fontSize="10" fontFamily="var(--font-mono)">
              99.9%+ Uptime
            </text>
          </g>
        </svg>
      </div>

      {/* Live Readout + Selected Node Inspector */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        <div className="rounded-xl border border-[var(--line)] bg-[var(--bg)]/50 px-3 py-2.5 flex items-center justify-between">
          <div>
            <div className="text-[10px] font-mono uppercase text-[var(--muted)]">DB Storage</div>
            <div className="text-sm font-mono font-bold text-[var(--accent)]">-70%</div>
          </div>
          <Database className="w-4 h-4 text-[var(--muted)]" />
        </div>
        <div className="rounded-xl border border-[var(--line)] bg-[var(--bg)]/50 px-3 py-2.5 flex items-center justify-between">
          <div>
            <div className="text-[10px] font-mono uppercase text-[var(--muted)]">DR Data Loss</div>
            <div className="text-sm font-mono font-bold text-[var(--badge-emerald-text)]">0 docs</div>
          </div>
          <ShieldCheck className="w-4 h-4 text-[var(--badge-emerald-text)]" />
        </div>
        <div className="rounded-xl border border-[var(--line)] bg-[var(--bg)]/50 px-3 py-2.5 flex items-center justify-between">
          <div>
            <div className="text-[10px] font-mono uppercase text-[var(--muted)]">OEE Availability</div>
            <div className="text-sm font-mono font-bold text-[var(--text)]">99.9%+</div>
          </div>
          <Activity className="w-4 h-4 text-[var(--accent-2)]" />
        </div>
      </div>

      {/* Active Node Details */}
      <div className="rounded-xl border border-[var(--line)] bg-[var(--bg)]/40 p-3 text-xs space-y-1">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-semibold text-[var(--text)]">
            {activeNode.title} <span className="font-mono font-normal text-[var(--muted)]">• {activeNode.subtitle}</span>
          </span>
          <span className="font-mono text-[11px] text-[var(--accent)]">{activeNode.tech}</span>
        </div>
        <p className="text-[var(--muted)] leading-relaxed">{activeNode.details}</p>
      </div>
    </div>
  );
}
