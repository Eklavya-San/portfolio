import { useEffect, useState } from 'react';
import { Search, FileText, ArrowRight } from 'lucide-react';
import { ThemeToggle } from './ThemeToggle';

interface NavProps {
  resumeUrl?: string;
}

const NAV_LINKS = [
  { id: 'work', label: 'Work', desktopLabel: 'Open source', href: '/#work', mobile: true },
  { id: 'profile', label: 'Profile', desktopLabel: 'Profile', href: '/#profile', mobile: false },
  { id: 'experience', label: 'Exp', desktopLabel: 'Experience', href: '/#experience', mobile: true },
  { id: 'applied-ai', label: 'AI', desktopLabel: 'Applied AI', href: '/#applied-ai', mobile: false },
  { id: 'skills', label: 'Skills', desktopLabel: 'Skills', href: '/#skills', mobile: true },
  { id: 'blog', label: 'Blog', desktopLabel: 'Blog', href: '/blog', mobile: true },
] as const;

export function Nav({ resumeUrl = '/Eklavya_Ghodake_Resume.pdf' }: NavProps) {
  const [activeSection, setActiveSection] = useState<string>('');
  const [isScrolled, setIsScrolled] = useState<boolean>(false);
  const [isMac, setIsMac] = useState<boolean>(true);

  useEffect(() => {
    if (typeof navigator !== 'undefined') {
      setIsMac(/(Mac|iPhone|iPod|iPad)/i.test(navigator.platform || navigator.userAgent));
    }

    if (typeof window !== 'undefined' && window.location.pathname.startsWith('/blog')) {
      setActiveSection('blog');
      const handleScroll = () => {
        setIsScrolled(window.scrollY > 30);
      };
      window.addEventListener('scroll', handleScroll, { passive: true });
      handleScroll();
      return () => window.removeEventListener('scroll', handleScroll);
    }

    const handleScroll = () => {
      setIsScrolled(window.scrollY > 30);

      // Scrollspy calculation
      const sectionIds = ['work', 'profile', 'experience', 'applied-ai', 'workshop', 'skills', 'contact'];
      const scrollPosition = window.scrollY + 200;

      // Check sections from bottom up
      for (let i = sectionIds.length - 1; i >= 0; i--) {
        const id = sectionIds[i];
        const el = document.getElementById(id);
        if (el && el.offsetTop <= scrollPosition) {
          setActiveSection(id);
          return;
        }
      }

      if (window.scrollY < 200) {
        setActiveSection('');
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const openCommandPalette = () => {
    window.dispatchEvent(new CustomEvent('open-command-palette'));
  };

  return (
    <>
      {/* Desktop & Tablet Top Nav */}
      <header
        className={`fixed left-1/2 -translate-x-1/2 z-40 transition-[top] duration-300 w-[calc(100%-2rem)] max-w-5xl ${
          isScrolled ? 'top-3' : 'top-5'
        }`}
      >
        <nav
          aria-label="Main Navigation"
          className="flex items-center justify-between px-3.5 sm:px-4 py-2 rounded-full border border-[var(--border)] bg-[var(--surface)]/90 backdrop-blur-md shadow-lg shadow-black/10 dark:shadow-black/40 transition-colors duration-200"
        >
          {/* Brand Identity / Home Link */}
          <a
            href="/"
            className="flex items-center gap-2 group px-2 py-1 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
          >
            <span
              className="grid place-items-center w-7 h-7 rounded-lg bg-[var(--accent)] text-[var(--on-accent)] text-xs font-mono font-bold tracking-tight shadow-xs group-hover:scale-105 transition-transform"
              aria-hidden="true"
            >
              EG.
            </span>
            <span className="flex flex-col leading-none">
              <span className="font-mono text-xs sm:text-sm font-bold tracking-tight text-[var(--text)] group-hover:text-[var(--accent)] transition-colors">
                claudya.in
              </span>
              <span className="text-[9px] font-mono text-[var(--muted)] uppercase tracking-wider hidden sm:inline">
                Software · Systems · AI
              </span>
            </span>
          </a>

          {/* Center Navigation Links (Hidden on small mobile) */}
          <div className="hidden md:flex items-center gap-1" role="menubar">
            {NAV_LINKS.map((link) => {
              const isActive = activeSection === link.id;
              return (
                <a
                  key={link.id}
                  href={link.href}
                  role="menuitem"
                  aria-current={isActive ? 'page' : undefined}
                  className={`px-3 py-1.5 rounded-full text-xs transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] ${
                    isActive
                      ? 'bg-[var(--surface-elevated)] text-[var(--text)] font-medium shadow-xs'
                      : 'text-[var(--muted)] hover:text-[var(--text)] hover:bg-[var(--surface-hover)]'
                  }`}
                >
                  {link.desktopLabel}
                </a>
              );
            })}
          </div>

          <span className="hidden sm:block w-px h-4 bg-[var(--border)] mx-0.5" aria-hidden="true" />

          {/* Cmd+K Quick Search Trigger */}
          <button
            type="button"
            onClick={openCommandPalette}
            aria-label={`${isMac ? 'Cmd+K' : 'Ctrl+K'}: Open Command Palette`}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs text-[var(--muted)] hover:text-[var(--text)] bg-[var(--surface-hover)] border border-[var(--border-subtle)] hover:border-[var(--border)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] cursor-pointer"
          >
            <Search className="w-3.5 h-3.5 text-[var(--muted)]" aria-hidden="true" />
            <span className="sr-only sm:not-sr-only text-[11px] font-mono text-[var(--muted-dark)]">
              {isMac ? 'Cmd+K' : 'Ctrl+K'}
            </span>
            <kbd aria-hidden="true" className="hidden font-mono text-[10px] px-1 py-0.2 rounded bg-black/50 text-[var(--muted)] border border-white/10">
              {isMac ? '⌘K' : 'Ctrl+K'}
            </kbd>
          </button>

          {/* Theme Toggle (Light / Dark Mode Switch) */}
          <ThemeToggle />

          {/* Résumé Link */}
          <a
            href={resumeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-medium text-[var(--muted)] hover:text-[var(--text)] hover:bg-[var(--surface-hover)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
            aria-label="Download Résumé (opens in new tab)"
          >
            <FileText className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Résumé</span>
          </a>

          {/* Primary CTA */}
          <a
            href="/#contact"
            className="hidden sm:flex items-center gap-1 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-[var(--accent)] text-[var(--on-accent)] hover:bg-[var(--accent-hover)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface)] shadow-xs ml-1"
          >
            <span>Let's talk</span>
            <ArrowRight className="w-3 h-3" aria-hidden="true" />
          </a>
        </nav>
      </header>

      {/* Mobile Bottom Capsule Nav */}
      <nav
        className="fixed bottom-[calc(1rem+env(safe-area-inset-bottom,0px))] left-1/2 -translate-x-1/2 z-40 flex md:hidden items-center justify-between gap-0.5 w-[calc(100%-1.5rem)] max-w-md px-2.5 py-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)]/95 backdrop-blur-lg shadow-2xl shadow-black/25 dark:shadow-black/80"
        aria-label="Mobile Navigation"
      >
        {NAV_LINKS.filter((l) => l.mobile).map((link) => {
          const isActive = activeSection === link.id;
          return (
            <a
              key={link.id}
              href={link.href}
              aria-current={isActive ? 'page' : undefined}
              className={`px-2.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap shrink-0 transition-colors min-h-[36px] flex items-center justify-center ${
                isActive
                  ? 'bg-[var(--surface-elevated)] text-[var(--text)] font-semibold shadow-xs'
                  : 'text-[var(--muted)] hover:text-[var(--text)]'
              }`}
            >
              {link.label}
            </a>
          );
        })}

        <span className="w-px h-4 bg-[var(--border)] shrink-0 mx-0.5" aria-hidden="true" />

        {/* Cmd+K trigger on mobile */}
        <button
          type="button"
          onClick={openCommandPalette}
          aria-label="Open command palette"
          className="p-2 rounded-full text-[var(--muted)] hover:text-[var(--text)] hover:bg-[var(--surface-hover)] transition-colors min-h-[40px] min-w-[40px] shrink-0 flex items-center justify-center cursor-pointer"
        >
          <Search className="w-4 h-4" aria-hidden="true" />
        </button>

        {/* Theme Toggle on mobile */}
        <ThemeToggle className="min-h-[40px] min-w-[40px] shrink-0 border-none bg-transparent hover:bg-[var(--surface-hover)]" />

        {/* Résumé button on mobile with accessible text */}
        <a
          href={resumeUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Download résumé"
          className="p-2 rounded-full text-[var(--accent)] hover:text-[var(--accent-hover)] transition-colors min-h-[40px] min-w-[40px] shrink-0 flex items-center justify-center"
        >
          <FileText className="w-4 h-4" aria-hidden="true" />
          <span className="sr-only">Résumé</span>
        </a>
      </nav>
    </>
  );
}
