import { describe, it, expect, beforeEach, beforeAll, afterAll } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { getInitialTheme, setTheme, toggleTheme } from '../src/lib/theme';
import { motionTokens } from '../src/lib/motion';

const ROOT_DIR = process.cwd();

describe('Theme State and Toggle Invariants', () => {
  let mockStorage: Record<string, string> = {};
  const mockClassList = new Set<string>();

  const originalWindow = globalThis.window;
  const originalDocument = globalThis.document;
  const originalLocalStorage = globalThis.localStorage;

  beforeAll(() => {
    // @ts-ignore
    globalThis.localStorage = {
      getItem: (key: string) => mockStorage[key] || null,
      setItem: (key: string, val: string) => {
        mockStorage[key] = val;
      },
      removeItem: (key: string) => {
        delete mockStorage[key];
      },
      clear: () => {
        mockStorage = {};
      },
    };

    // @ts-ignore
    globalThis.document = {
      documentElement: {
        classList: {
          contains: (cls: string) => mockClassList.has(cls),
          add: (cls: string) => mockClassList.add(cls),
          remove: (cls: string) => mockClassList.delete(cls),
        } as unknown as DOMTokenList,
      } as unknown as HTMLElement,
    } as unknown as Document;

    // @ts-ignore
    globalThis.window = {
      dispatchEvent: () => true,
      addEventListener: () => {},
      removeEventListener: () => {},
    };
  });

  afterAll(() => {
    globalThis.window = originalWindow;
    globalThis.document = originalDocument;
    globalThis.localStorage = originalLocalStorage;
  });

  beforeEach(() => {
    mockStorage = {};
    mockClassList.clear();
  });

  it('defaults to dark mode when no preference is stored', () => {
    const theme = getInitialTheme();
    expect(theme).toBe('dark');
  });

  it('sets light theme and updates document classes and storage', () => {
    setTheme('light');
    expect(document.documentElement.classList.contains('light')).toBe(true);
    expect(document.documentElement.classList.contains('dark')).toBe(false);
    expect(localStorage.getItem('theme')).toBe('light');
    expect(getInitialTheme()).toBe('light');
  });

  it('sets dark theme and updates document classes and storage', () => {
    setTheme('light');
    setTheme('dark');
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(document.documentElement.classList.contains('light')).toBe(false);
    expect(localStorage.getItem('theme')).toBe('dark');
    expect(getInitialTheme()).toBe('dark');
  });

  it('toggles seamlessly between dark and light modes', () => {
    expect(getInitialTheme()).toBe('dark');
    const firstToggle = toggleTheme();
    expect(firstToggle).toBe('light');
    expect(document.documentElement.classList.contains('light')).toBe(true);

    const secondToggle = toggleTheme();
    expect(secondToggle).toBe('dark');
    expect(document.documentElement.classList.contains('dark')).toBe(true);
  });

  it('defines font-display with Bricolage Grotesque', () => {
    const css = readFileSync(join(ROOT_DIR, 'src/styles/tokens.css'), 'utf-8');
    expect(css).toContain('--font-display');
    expect(css).toContain('Bricolage Grotesque');
  });

  it('maps light mode palette to warm paper tokens', () => {
    const css = readFileSync(join(ROOT_DIR, 'src/styles/tokens.css'), 'utf-8');
    expect(css).toContain('--bg: #f2efe9');
    expect(css).toContain('--surface: #f8f6f1');
    expect(css).toContain('--accent: #2f3bff');
    expect(css).toContain('--line: #ddd8ce');
  });

  it('maps dark mode palette to deep midnight ink tokens', () => {
    const css = readFileSync(join(ROOT_DIR, 'src/styles/tokens.css'), 'utf-8');
    expect(css).toContain('--bg: #0e1217');
    expect(css).toContain('--surface: #141a22');
    expect(css).toContain('--accent: #808cff');
    expect(css).toContain('--line: rgba(255, 255, 255, 0.12)');
  });

  it('registers line and line-strong under @theme', () => {
    const css = readFileSync(join(ROOT_DIR, 'src/styles/tokens.css'), 'utf-8');
    expect(css).toContain('--color-line: var(--line)');
    expect(css).toContain('--color-line-strong: var(--line-strong)');
  });

  it('exports storyboard motion curves and duration tokens', () => {
    expect(motionTokens.ease.out).toEqual([0.22, 1, 0.36, 1]);
    expect(motionTokens.ease.inOut).toEqual([0.76, 0, 0.24, 1]);
    expect(motionTokens.ease.quick).toEqual([0.33, 1, 0.68, 1]);
    expect(motionTokens.duration.fast).toBe(0.35);
  });
});
