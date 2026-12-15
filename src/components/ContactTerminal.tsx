import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { Copy, Check, ExternalLink } from 'lucide-react';

interface ContactTerminalProps {
  email?: string;
  phone?: string;
  location?: string;
}

interface TerminalEntry {
  id: number;
  command: string;
  lines: Array<{ text: string; tone?: 'default' | 'accent' | 'cyan' | 'amber' | 'muted' | 'error' }>;
}

const SUPPORTED_COMMANDS = [
  'help',
  'whoami',
  'metrics',
  'stack',
  'mqtt tail',
  'contact',
  'clear',
] as const;

const PROMPT_PREFIX = 'eklavya@maharashtra:~$';

export function ContactTerminal({
  email = 'eklavyaghodake@gmail.com',
  phone = '+91 77219 01494',
  location = 'Maharashtra, India',
}: ContactTerminalProps) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [inputValue, setInputValue] = useState('');
  const [commandHistory, setCommandHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState<number>(-1);
  const [entries, setEntries] = useState<TerminalEntry[]>([
    {
      id: 1,
      command: 'whoami',
      lines: [
        {
          text: 'Senior Software Engineer — Software R&D Lead / Manager',
          tone: 'muted',
        },
      ],
    },
    {
      id: 2,
      command: 'cat contact.json',
      lines: [
        { text: `{`, tone: 'default' },
        { text: `  "email": "${email}",`, tone: 'amber' },
        { text: `  "phone": "${phone}",`, tone: 'amber' },
        { text: `  "location": "${location}",`, tone: 'amber' },
        { text: `  "specialization": "High-Throughput Streaming & Telemetry",`, tone: 'cyan' },
        { text: `  "status": "listening on all interfaces"`, tone: 'accent' },
        { text: `}`, tone: 'default' },
      ],
    },
    {
      id: 3,
      command: './open_to --roles --collabs',
      lines: [
        {
          text: '[OK] Available for engineering leadership & distributed system design.',
          tone: 'accent',
        },
      ],
    },
  ]);

  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const nextIdRef = useRef(4);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [entries]);

  const handleCopy = (key: string, value: string) => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(value).then(() => {
        setCopiedKey(key);
        setTimeout(() => setCopiedKey(null), 1800);
      });
    }
  };

  const buildOutputForCommand = (rawCmd: string): TerminalEntry['lines'] | 'CLEAR' => {
    const cmd = rawCmd.trim().toLowerCase();

    if (cmd === 'clear') {
      return 'CLEAR';
    }

    if (cmd === 'help') {
      return [
        { text: 'Available commands (Tab to autocomplete, ↑/↓ for history):', tone: 'cyan' },
        { text: '  whoami      Role, leadership scope, and domain background', tone: 'default' },
        { text: '  metrics     Verified production & open-source impact', tone: 'default' },
        { text: '  stack       Languages, distributed systems, IoT & AI tools', tone: 'default' },
        { text: '  mqtt tail   Sample industrial edge telemetry stream', tone: 'default' },
        { text: '  contact     JSON contact card & direct channels', tone: 'default' },
        { text: '  clear       Clear terminal output', tone: 'default' },
      ];
    }

    if (cmd === 'whoami') {
      return [
        { text: 'Eklavya Ghodake — Software R&D Lead / Manager @ Yantramedhavi India', tone: 'accent' },
        { text: 'Foundation: Mechanical Engineering + CDAC PG-DAC', tone: 'muted' },
        { text: 'Focus: High-throughput telemetry, distributed backends & applied industrial AI', tone: 'default' },
      ];
    }

    if (cmd === 'metrics') {
      return [
        { text: '[VERIFIED IMPACT]', tone: 'cyan' },
        { text: '  • 70%      less DB storage (event-driven + aggregated time-series)', tone: 'accent' },
        { text: '  • 0        data loss recovering corrupted production MongoDB clusters', tone: 'accent' },
        { text: '  • < 100 MB RAM footprint of MQTT-GO (vs Electron-based tools)', tone: 'default' },
        { text: '  • 99.9%+   platform uptime across enterprise deployments', tone: 'default' },
      ];
    }

    if (cmd === 'stack') {
      return [
        { text: 'Backend & Streaming : Core Java · Spring Boot · Go · Node.js · Redis Pub/Sub', tone: 'default' },
        { text: 'Data & Persistence  : MongoDB (Replica Sets) · PostgreSQL · SQLite', tone: 'default' },
        { text: 'Industrial & Edge   : MQTT / EMQX · Python Daemons · Linux · Docker · Nginx', tone: 'cyan' },
        { text: 'Applied AI & Tooling: On-Prem RAG · Ollama · ASME GD&T Vision · MCP', tone: 'amber' },
      ];
    }

    if (cmd === 'mqtt tail') {
      return [
        { text: '[SUB] emqx://factory-floor/v1/# (qos=1, on-change compression=ON)', tone: 'cyan' },
        { text: '  17:42:01.014  cnc/vmc-04/spindle   {"rpm":11840,"load_pct":64.2,"state":"CUT"}', tone: 'default' },
        { text: '  17:42:01.219  cnc/vmc-04/coolant   {"delta_only":true,"flow_lpm":18.4,"ok":true}', tone: 'accent' },
        { text: '  17:42:01.502  edge/gw-02/buffer    {"ring_used_mb":42.8,"dropped":0,"lag_ms":1.4}', tone: 'default' },
        { text: '  17:42:01.890  qa/ctq-vision/frame  {"datum":"A|B","tol":"0.05","schema":"valid"}', tone: 'amber' },
      ];
    }

    if (cmd === 'contact' || cmd === 'cat contact.json') {
      return [
        { text: `{`, tone: 'default' },
        { text: `  "email": "${email}",`, tone: 'amber' },
        { text: `  "phone": "${phone}",`, tone: 'amber' },
        { text: `  "location": "${location}",`, tone: 'amber' },
        { text: `  "status": "listening on all interfaces"`, tone: 'accent' },
        { text: `}`, tone: 'default' },
      ];
    }

    return [
      {
        text: `zsh: command not found: ${rawCmd.trim()} — type 'help' for available commands.`,
        tone: 'error',
      },
    ];
  };

  const runCommand = (rawCmd: string) => {
    const trimmed = rawCmd.trim();
    if (!trimmed) return;

    const result = buildOutputForCommand(trimmed);
    setCommandHistory((prev) => [...prev, trimmed]);
    setHistoryIndex(-1);
    setInputValue('');

    if (result === 'CLEAR') {
      setEntries([]);
      return;
    }

    const id = nextIdRef.current++;
    setEntries((prev) => [...prev, { id, command: trimmed, lines: result }]);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      runCommand(inputValue);
      return;
    }

    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (commandHistory.length === 0) return;
      const nextIdx = historyIndex === -1 ? commandHistory.length - 1 : Math.max(0, historyIndex - 1);
      setHistoryIndex(nextIdx);
      setInputValue(commandHistory[nextIdx]);
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (commandHistory.length === 0 || historyIndex === -1) return;
      const nextIdx = historyIndex + 1;
      if (nextIdx >= commandHistory.length) {
        setHistoryIndex(-1);
        setInputValue('');
      } else {
        setHistoryIndex(nextIdx);
        setInputValue(commandHistory[nextIdx]);
      }
      return;
    }

    if (e.key === 'Tab') {
      e.preventDefault();
      const partial = inputValue.trim().toLowerCase();
      if (!partial) {
        setInputValue('help');
        return;
      }
      const matches = SUPPORTED_COMMANDS.filter((c) => c.startsWith(partial));
      if (matches.length === 1) {
        setInputValue(matches[0]);
      } else if (matches.length > 1) {
        const id = nextIdRef.current++;
        setEntries((prev) => [
          ...prev,
          {
            id,
            command: inputValue,
            lines: [{ text: `completions: ${matches.join('  ')}`, tone: 'cyan' }],
          },
        ]);
      }
    }
  };

  const getToneClass = (tone?: TerminalEntry['lines'][number]['tone']) => {
    switch (tone) {
      case 'accent':
        return 'text-emerald-400';
      case 'cyan':
        return 'text-cyan-300';
      case 'amber':
        return 'text-amber-300';
      case 'muted':
        return 'text-slate-400';
      case 'error':
        return 'text-rose-400';
      default:
        return 'text-slate-300';
    }
  };

  return (
    <div className="brk rounded-2xl border border-[var(--border)] bg-[#05080a] dark:bg-[#05080a] text-slate-200 p-0 shadow-2xl overflow-hidden font-mono text-xs sm:text-sm focus-within:border-[var(--border-focus)]">
      {/* Terminal Title Bar */}
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/10 bg-black/50">
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-red-500/80 inline-block" />
          <span className="w-3 h-3 rounded-full bg-amber-500/80 inline-block" />
          <span className="w-3 h-3 rounded-full bg-emerald-500/80 inline-block" />
          <span className="ml-2 text-xs text-slate-400 font-mono hidden sm:inline">
            ~/eklavya-ghodake/handshake.sh
          </span>
        </div>

        <div className="flex items-center gap-2 text-[11px] text-emerald-400">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
          <span className="hidden sm:inline">TCP THREE-WAY READY</span>
          <span className="sm:hidden">READY</span>
        </div>
      </div>

      {/* Interactive Terminal Body */}
      <div
        ref={scrollRef}
        onClick={() => {
          const selection = typeof window !== 'undefined' ? window.getSelection()?.toString() : '';
          if (!selection) {
            inputRef.current?.focus();
          }
        }}
        className="p-4 sm:p-5 space-y-3.5 leading-relaxed max-h-[380px] overflow-y-auto text-slate-300 cursor-text"
      >
        {entries.map((entry) => (
          <div key={entry.id} className="space-y-1">
            <div className="flex flex-wrap items-baseline gap-x-2">
              <span className="text-emerald-400">{PROMPT_PREFIX}</span>
              <span className="text-white font-medium">{entry.command}</span>
            </div>
            <div className="pl-2 sm:pl-4 space-y-0.5 whitespace-pre-wrap break-words">
              {entry.lines.map((line, lineIdx) => (
                <div key={lineIdx} className={getToneClass(line.tone)}>
                  {line.text}
                </div>
              ))}
            </div>
          </div>
        ))}

        {/* Live Typed Input Prompt */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            runCommand(inputValue);
          }}
          className="flex items-center gap-2 pt-1"
        >
          <label htmlFor="contact-terminal-input" className="text-emerald-400 shrink-0 select-none">
            {PROMPT_PREFIX}
          </label>
          <div className="relative flex-1 flex items-center min-w-0">
            <input
              ref={inputRef}
              id="contact-terminal-input"
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="type 'help' or press Tab..."
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
              aria-label="Interactive shell command input"
              className="w-full bg-transparent text-white placeholder-slate-500 outline-none focus:outline-none focus-visible:outline-none caret-emerald-400 font-mono text-xs sm:text-sm"
            />
            {!inputValue && <span className="terminal-cursor shrink-0 ml-1" aria-hidden="true" />}
          </div>
        </form>
      </div>

      {/* Terminal Interactive Quick Actions & Command Chips */}
      <div className="px-4 py-3 bg-black/60 border-t border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => handleCopy('email', email)}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-emerald-500/40 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20 transition-colors cursor-pointer"
          >
            {copiedKey === 'email' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
            <span>{copiedKey === 'email' ? 'EMAIL COPIED' : 'COPY EMAIL'}</span>
          </button>

          <button
            type="button"
            onClick={() => handleCopy('phone', phone)}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-white/15 bg-white/5 text-slate-300 hover:bg-white/10 transition-colors cursor-pointer"
          >
            {copiedKey === 'phone' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
            <span>{copiedKey === 'phone' ? 'PHONE COPIED' : 'COPY PHONE'}</span>
          </button>

          <a
            href={`mailto:${email}`}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-cyan-500/40 bg-cyan-500/10 text-cyan-300 hover:bg-cyan-500/20 transition-colors"
          >
            <ExternalLink className="w-3 h-3" />
            <span>SEND EMAIL</span>
          </a>
        </div>

        {/* Quick-Run Command Chips */}
        <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-400">
          <span className="hidden md:inline">Run:</span>
          {(['help', 'metrics', 'stack', 'mqtt tail', 'contact', 'clear'] as const).map((cmd) => (
            <button
              key={cmd}
              type="button"
              onClick={() => runCommand(cmd)}
              className="px-2 py-0.5 rounded bg-white/5 hover:bg-white/15 text-slate-300 hover:text-white transition-colors cursor-pointer"
            >
              {cmd}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
