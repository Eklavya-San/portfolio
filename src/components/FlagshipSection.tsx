import { useState, useEffect, useRef, lazy, Suspense } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { ArrowRight, ExternalLink, Terminal } from 'lucide-react';
import type { Flagship } from '../types/portfolio';
import { FlagshipCard } from './FlagshipCard';
import { motionTokens } from '../lib/motion';

const CaseStudyView = lazy(() =>
  import('./CaseStudyView').then((mod) => ({ default: mod.CaseStudyView }))
);

const MachineWiseDiagram = lazy(() =>
  import('./diagrams/MachineWiseDiagram').then((mod) => ({ default: mod.MachineWiseDiagram }))
);

const MqttGoDiagram = lazy(() =>
  import('./diagrams/MqttGoDiagram').then((mod) => ({ default: mod.MqttGoDiagram }))
);

const CtqDiagram = lazy(() =>
  import('./diagrams/CtqDiagram').then((mod) => ({ default: mod.CtqDiagram }))
);

interface FlagshipSectionProps {
  flagships: Flagship[];
}

function LabFallback() {
  return (
    <div className="w-full min-h-[340px] rounded-2xl border border-[var(--line)] bg-[var(--bg)]/40 p-6 flex items-center justify-center font-mono text-xs text-[var(--muted)]">
      Initializing interactive lab...
    </div>
  );
}

export function FlagshipSection({ flagships }: FlagshipSectionProps) {
  const [selectedSlug, setSelectedSlug] = useState<string>(flagships[0]?.slug ?? 'machinewise');
  const [activeSlug, setActiveSlug] = useState<string | null>(null);
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [openedFromHome, setOpenedFromHome] = useState<boolean>(false);
  const lastTriggerRef = useRef<HTMLElement | null>(null);
  const defaultTitleRef = useRef<string>('');
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    defaultTitleRef.current = document.title || 'Eklavya Ghodake | Software R&D Lead — claudya.in';

    const checkCurrentRoute = () => {
      const path = window.location.pathname;
      const match = path.match(/^\/work\/([a-z0-9-]+)\/?$/);
      if (match) {
        const slug = match[1];
        const matchItem = flagships.find((f) => f.slug === slug);
        if (matchItem) {
          setSelectedSlug(slug);
          setActiveSlug(slug);
          setIsOpen(true);
          setOpenedFromHome(false);
          document.title = `${matchItem.title} — Case Study | Eklavya Ghodake`;
        }
      }
    };

    checkCurrentRoute();

    const handlePopState = () => {
      const path = window.location.pathname;
      const match = path.match(/^\/work\/([a-z0-9-]+)\/?$/);

      if (match) {
        const slug = match[1];
        const matchItem = flagships.find((f) => f.slug === slug);
        if (matchItem) {
          setSelectedSlug(slug);
          setActiveSlug(slug);
          setIsOpen(true);
          document.title = `${matchItem.title} — Case Study | Eklavya Ghodake`;
          return;
        }
      }

      setIsOpen(false);
      setActiveSlug(null);
      if (defaultTitleRef.current) {
        document.title = defaultTitleRef.current;
      }

      setTimeout(() => {
        if (lastTriggerRef.current) {
          lastTriggerRef.current.focus();
        }
      }, 50);
    };

    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, [flagships]);

  const handleOpenOverlay = (slug: string, triggerEl: HTMLElement) => {
    lastTriggerRef.current = triggerEl;
    setSelectedSlug(slug);
    setActiveSlug(slug);
    setIsOpen(true);
    setOpenedFromHome(true);

    const project = flagships.find((f) => f.slug === slug);
    if (project) {
      document.title = `${project.title} — Case Study | Eklavya Ghodake`;
    }

    window.history.pushState({ modal: slug }, '', `/work/${slug}`);
  };

  const handleCloseOverlay = () => {
    setIsOpen(false);
    setActiveSlug(null);

    if (openedFromHome && window.location.pathname.startsWith('/work/')) {
      window.history.back();
    } else {
      if (window.location.pathname.startsWith('/work/')) {
        window.history.pushState(null, '', '/#work');
      }
      if (defaultTitleRef.current) {
        document.title = defaultTitleRef.current;
      }
    }

    setTimeout(() => {
      if (lastTriggerRef.current) {
        lastTriggerRef.current.focus();
      }
    }, 50);
  };

  const selectedFlagship = flagships.find((f) => f.slug === selectedSlug) ?? flagships[0];
  const activeFlagship = flagships.find((f) => f.slug === activeSlug);
  const isEnterprise = selectedFlagship?.slug === 'machinewise';

  return (
    <div className="space-y-5">
      {/* Top Bento Selector */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-4" role="region" aria-label="Flagship project selector">
        {flagships.map((project) => (
          <FlagshipCard
            key={project.slug}
            flagship={project}
            isActive={project.slug === selectedFlagship?.slug}
            onSelect={(slug) => setSelectedSlug(slug)}
            onOpenOverlay={handleOpenOverlay}
          />
        ))}
      </div>

      {/* 2026 Interactive Split-Viewport Flagship Lab */}
      {selectedFlagship && (
        <div className="rounded-[24px] border border-[var(--line)] bg-[var(--surface)] p-4 sm:p-6 lg:p-7 shadow-xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-7 items-start">
            {/* Left Pane: Narrative, Verified Metrics & Case Study CTA */}
            <div className="lg:col-span-5 flex flex-col justify-between space-y-5">
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-mono font-medium border ${
                      isEnterprise
                        ? 'border-emerald-500/30 bg-emerald-500/10 text-[var(--badge-emerald-text)]'
                        : 'border-cyan-500/30 bg-cyan-500/10 text-[var(--badge-cyan-text)]'
                    }`}
                  >
                    {selectedFlagship.badge}
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-mono text-[var(--muted)]">
                    <Terminal className="w-3.5 h-3.5 text-[var(--accent)]" />
                    <span>INTERACTIVE LAB // {selectedFlagship.slug.toUpperCase()}</span>
                  </span>
                </div>

                <div className="space-y-2">
                  <h3 className="font-display font-medium text-2xl sm:text-3xl tracking-[-0.03em] text-[var(--text)]">
                    {selectedFlagship.title}
                  </h3>
                  <p className="text-sm text-[var(--text)]/90 leading-relaxed">
                    {selectedFlagship.tagline}
                  </p>
                  <p className="text-xs sm:text-sm text-[var(--muted)] leading-relaxed">
                    {selectedFlagship.caseStudy.decision}
                  </p>
                </div>

                {/* Verified Metrics Grid */}
                <div
                  className={`grid gap-2.5 ${
                    selectedFlagship.metrics.length >= 3 ? 'grid-cols-3' : 'grid-cols-2'
                  }`}
                >
                  {selectedFlagship.metrics.map((m) => (
                    <div
                      key={m.label}
                      className="rounded-xl border border-[var(--line)] bg-[var(--bg)]/50 p-3 space-y-0.5 min-w-0"
                    >
                      <div className="text-base sm:text-lg font-mono font-bold text-[var(--accent)] truncate">
                        {m.value}
                      </div>
                      <div className="text-[10px] font-mono text-[var(--muted)] truncate" title={m.label}>
                        {m.label}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Stack Pills */}
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {selectedFlagship.stack.map((tech) => (
                    <span
                      key={tech}
                      className="text-[10px] font-mono px-2.5 py-0.5 rounded-full bg-[var(--bg)]/50 border border-[var(--line)] text-[var(--muted)]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              {/* Actions */}
              <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-[var(--line)]">
                <a
                  href={`/work/${selectedFlagship.slug}`}
                  onClick={(e) => {
                    if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                      e.preventDefault();
                      handleOpenOverlay(selectedFlagship.slug, e.currentTarget);
                    }
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-mono font-semibold bg-[var(--accent)] text-[var(--on-accent)] hover:bg-[var(--accent-hover)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                >
                  <span>Read full case study</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </a>

                {selectedFlagship.repoUrl && !isEnterprise && (
                  <a
                    href={selectedFlagship.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-xs font-mono border border-[var(--line)] bg-[var(--bg)]/50 text-[var(--text)] hover:border-[var(--accent)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                  >
                    <span>GitHub</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            </div>

            {/* Right Pane: Playable Interactive Lab */}
            <div className="lg:col-span-7 min-w-0">
              <Suspense fallback={<LabFallback />}>
                {selectedFlagship.caseStudy.architectureKey === 'machinewise' && <MachineWiseDiagram />}
                {selectedFlagship.caseStudy.architectureKey === 'mqtt-go' && <MqttGoDiagram />}
                {selectedFlagship.caseStudy.architectureKey === 'ctq-extraction' && <CtqDiagram />}
              </Suspense>
            </div>
          </div>
        </div>
      )}

      {/* Accessible Radix Dialog Modal for Full Case Study */}
      <Dialog.Root
        open={isOpen && !!activeFlagship}
        onOpenChange={(open) => {
          if (!open) {
            handleCloseOverlay();
          }
        }}
      >
        <AnimatePresence>
          {isOpen && activeFlagship && (
            <Dialog.Portal forceMount>
              <Dialog.Overlay asChild forceMount>
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{
                    duration: shouldReduceMotion ? 0 : motionTokens.duration.fast,
                    ease: motionTokens.ease.out,
                  }}
                  className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md"
                />
              </Dialog.Overlay>

              <Dialog.Content
                forceMount
                className="fixed inset-0 z-50 overflow-y-auto p-4 sm:p-6 md:p-10 flex items-start justify-center outline-none"
                aria-describedby="case-study-description"
                onClick={(e) => {
                  if (e.target === e.currentTarget) {
                    handleCloseOverlay();
                  }
                }}
                onCloseAutoFocus={(e) => {
                  e.preventDefault();
                  if (lastTriggerRef.current) {
                    lastTriggerRef.current.focus();
                  }
                }}
              >
                <motion.div
                  initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 12, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.98 }}
                  transition={
                    shouldReduceMotion
                      ? { duration: 0 }
                      : { duration: motionTokens.duration.fast, ease: motionTokens.ease.out }
                  }
                  className="w-full max-w-4xl my-auto rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8 md:p-10 shadow-2xl relative focus:outline-none"
                >
                  <Dialog.Title className="sr-only">
                    {activeFlagship.title} Case Study
                  </Dialog.Title>
                  <Dialog.Description
                    id="case-study-description"
                    className="sr-only"
                  >
                    {activeFlagship.tagline}
                  </Dialog.Description>

                  <Suspense
                    fallback={
                      <div className="py-16 text-center text-sm font-mono text-[var(--muted)]">
                        Loading case study architecture...
                      </div>
                    }
                  >
                    <CaseStudyView
                      flagship={activeFlagship}
                      isStandalone={false}
                      onClose={handleCloseOverlay}
                    />
                  </Suspense>
                </motion.div>
              </Dialog.Content>
            </Dialog.Portal>
          )}
        </AnimatePresence>
      </Dialog.Root>
    </div>
  );
}
