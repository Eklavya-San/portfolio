# Editorial Warm Paper & Bricolage Grotesque Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Transform the portfolio UI into the "Warm Paper & Ink" editorial design system featuring `Bricolage Grotesque` display typography, electric cobalt accents, band-head rule dividers, and storyboard-inspired visual rhythm, while preserving zero-error WCAG accessibility and technical integrity across light and dark modes.

**Architecture:** Integrate self-hosted `@fontsource-variable/bricolage-grotesque` into the Astro font pipeline, establish new editorial color and motion tokens in `tokens.css`, refactor section headers into editorial band-heads with horizontal rules, upgrade Hero and Case Study cards with storyboard frames and tabular metrics, and preserve strict verification gates via Playwright and axe-core.

**Tech Stack:** Astro 5, React 19, Tailwind CSS v4, `@fontsource-variable/bricolage-grotesque`, `@fontsource/inter`, `@fontsource/jetbrains-mono`, Motion (Framer Motion), Vitest, Playwright, axe-core.

## Global Constraints

- Preserve all verified portfolio metrics (70% storage reduction, 0 data loss, <100MB RAM, 99.9%+ uptime).
- Zero public exposure or leaks of private employer repository names.
- Zero broken internal anchors or links (`npm run check:links` must pass with 0 errors).
- Zero accessibility violations in axe-core across both light and dark modes (WCAG 2.1 AA/AAA compliance).
- Zero horizontal layout scroll across all viewport widths (`360px`, `768px`, `1024px`, `1280px`, `1920px`).
- Retain all unit tests (`vitest run`) and E2E suites (`playwright test`).

---

### Task 1: Self-Hosted Typography Pipeline (Bricolage Grotesque)

**Files:**
- Modify: `package.json`
- Modify: `src/layouts/Base.astro`
- Modify: `src/styles/tokens.css`
- Test: `test/theme.test.ts`

**Interfaces:**
- Consumes: `@fontsource-variable/bricolage-grotesque` npm package
- Produces: CSS custom property `--font-display: 'Bricolage Grotesque', 'Inter', sans-serif;` exposed through Tailwind theme as `font-display`.

- [ ] **Step 1: Write test asserting display font token and family presence**

In `test/theme.test.ts`, add a test verifying the display font token:

```typescript
it('defines font-display with Bricolage Grotesque', () => {
  const css = readFileSync(join(ROOT_DIR, 'src/styles/tokens.css'), 'utf-8');
  expect(css).toContain('--font-display');
  expect(css).toContain('Bricolage Grotesque');
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run test/theme.test.ts`
Expected: FAIL ("--font-display not found").

- [ ] **Step 3: Install font package and import in layout**

Run: `npm install @fontsource-variable/bricolage-grotesque`

In `src/layouts/Base.astro`, import the variable font at the top:
```astro
---
import '@fontsource-variable/bricolage-grotesque';
import '@fontsource/inter/latin-400.css';
import '@fontsource/inter/latin-500.css';
import '@fontsource/inter/latin-600.css';
import '@fontsource/jetbrains-mono/latin-400.css';
import '@fontsource/jetbrains-mono/latin-500.css';
import '../styles/tokens.css';
---
```

In `src/styles/tokens.css`, define `--font-display` under `:root` and `@theme`:
```css
:root {
  --font-display: 'Bricolage Grotesque', 'Inter', system-ui, sans-serif;
  --font-sans: 'Inter', system-ui, -apple-system, sans-serif;
  --font-mono: 'JetBrains Mono', ui-monospace, SFMono-Regular, monospace;
}

@theme {
  --font-display: var(--font-display);
  --font-sans: var(--font-sans);
  --font-mono: var(--font-mono);
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run test/theme.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit changes**

```bash
git add package.json package-lock.json src/layouts/Base.astro src/styles/tokens.css test/theme.test.ts
git commit -m "feat(typography): add self-hosted Bricolage Grotesque display font"
```

---

### Task 2: Warm Paper & Ink Palette Architecture

**Files:**
- Modify: `src/styles/tokens.css`
- Test: `test/theme.test.ts`

**Interfaces:**
- Consumes: Palette values from `storyboard.html`: `--paper: #f2efe9`, `--surface: #f8f6f1`, `--ink: #141311`, `--muted: #6a665e`, `--line: #ddd8ce`, `--accent: #2f3bff`
- Produces: Cohesive dual-mode token mappings for `html.light` (Warm Paper) and `html.dark` (Deep Midnight Ink).

- [ ] **Step 1: Write test verifying token mappings for paper palette**

Add tests in `test/theme.test.ts`:
```typescript
it('maps light mode palette to warm paper tokens', () => {
  const css = readFileSync(join(ROOT_DIR, 'src/styles/tokens.css'), 'utf-8');
  expect(css).toContain('--bg: #f2efe9');
  expect(css).toContain('--surface: #f8f6f1');
  expect(css).toContain('--accent: #2f3bff');
  expect(css).toContain('--line: #ddd8ce');
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run test/theme.test.ts`
Expected: FAIL.

- [ ] **Step 3: Update tokens.css with Warm Paper & Ink specification**

In `src/styles/tokens.css`:

```css
:root,
html.dark {
  --bg: #0e1217;
  --surface: #141a22;
  --surface-hover: #1c2430;
  --surface-elevated: #1f2837;
  --border: rgba(255, 255, 255, 0.1);
  --border-subtle: rgba(255, 255, 255, 0.06);
  --border-focus: #5b68ff;
  --line: rgba(255, 255, 255, 0.12);
  --line-strong: rgba(255, 255, 255, 0.2);
  --text: #f3f5f8;
  --muted: #9aa5b6;
  --muted-dark: #6e798a;
  --faint: #525c6c;

  /* Accent: Electric Cobalt / Ultraviolet */
  --accent: #5b68ff;
  --on-accent: #ffffff;
  --accent-hover: #7581ff;
  --accent-muted: rgba(91, 104, 255, 0.16);
  --accent-highlight: #5b68ff;
  --accent-2: #22d3ee;
  --accent-2-hover: #38bdf8;
  --accent-2-muted: rgba(34, 211, 238, 0.14);

  --badge-emerald-text: #34d399;
  --badge-cyan-text: #22d3ee;

  --card-shadow: 0 4px 24px -2px rgba(0, 0, 0, 0.6);
  color-scheme: dark;
}

html.light {
  /* Storyboard Warm Paper & Ink Palette */
  --bg: #f2efe9;
  --surface: #f8f6f1;
  --surface-hover: #eae6dd;
  --surface-elevated: #e2ddd3;
  --border: #ddd8ce;
  --border-subtle: rgba(221, 216, 206, 0.7);
  --border-focus: #2f3bff;
  --line: #ddd8ce;
  --line-strong: #c9c3b7;
  --text: #141311;
  --muted: #6a665e;
  --muted-dark: #8c877e;
  --faint: #9c978d;

  /* Accent: Cobalt Blue */
  --accent: #2f3bff;
  --on-accent: #ffffff;
  --accent-hover: #1f2bcc;
  --accent-muted: rgba(47, 59, 255, 0.08);
  --accent-highlight: #2f3bff;
  --accent-2: #0284c7;
  --accent-2-hover: #0369a1;
  --accent-2-muted: rgba(2, 132, 199, 0.1);

  --badge-emerald-text: #065f46;
  --badge-cyan-text: #155e75;

  --card-shadow: 0 4px 20px -2px rgba(20, 19, 17, 0.05);
  color-scheme: light;
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run test/theme.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit changes**

```bash
git add src/styles/tokens.css test/theme.test.ts
git commit -m "feat(design-system): implement Warm Paper & Ink palette tokens"
```

---

### Task 3: Editorial Masthead, Display Typography & Stats Strip

**Files:**
- Modify: `src/components/Hero.astro`
- Modify: `src/components/ProofStrip.astro`
- Test: `test/components.test.ts`

**Interfaces:**
- Consumes: `--font-display`, `kicker`, and `stats` patterns from `storyboard.html`.
- Produces: Bricolage Grotesque headline with `-0.04em` tracking, uppercase kicker dot, and tabular numeric stat counters.

- [ ] **Step 1: Write test for hero display styling and kicker**

In `test/components.test.ts`:
```typescript
it('hero renders with Bricolage Grotesque display styling and kicker pattern', () => {
  const content = readFileSync(join(ROOT_DIR, 'src/components/Hero.astro'), 'utf-8');
  expect(content).toContain('font-display');
  expect(content).toContain('tracking-[-0.04em]');
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run test/components.test.ts`
Expected: FAIL.

- [ ] **Step 3: Refactor Hero.astro with Storyboard Masthead patterns**

Update `src/components/Hero.astro`:
- Kicker: `<p class="inline-flex items-center gap-2 text-[11.5px] font-mono tracking-[0.16em] uppercase text-[var(--muted)]"><i class="w-1.5 h-1.5 rounded-full bg-[var(--accent)] not-italic"></i>Software · Distributed Systems · Applied AI</p>`
- Headline `<h1>`:
```html
<h1
  id="hero-heading"
  class="font-display font-medium text-5xl sm:text-7xl lg:text-8xl tracking-[-0.04em] text-[var(--text)] leading-[0.96]"
>
  I build software for <span class="text-[var(--accent)] underline decoration-[var(--border)] underline-offset-8">complex worlds.</span>
</h1>
```
- Lede paragraph: `max-w-2xl text-base sm:text-lg text-[var(--muted)] leading-relaxed font-sans`
- Action CTAs styled as pill capsules with `font-sans font-medium text-xs sm:text-sm`.

Update `src/components/ProofStrip.astro`:
- Transform metric numbers into `font-display font-medium tracking-[-0.03em] tabular-nums` in the style of `storyboard.html`.

- [ ] **Step 4: Run tests to verify they pass**

Run: `npx vitest run test/components.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit changes**

```bash
git add src/components/Hero.astro src/components/ProofStrip.astro test/components.test.ts
git commit -m "feat(hero): align Hero and stats strip with storyboard masthead aesthetic"
```

---

### Task 4: Editorial Band Dividers and Section Headers

**Files:**
- Modify: `src/pages/index.astro`
- Modify: `src/components/AppliedAiSection.astro`
- Modify: `src/components/Workshop.astro`
- Modify: `src/components/OperatorProfile.astro`
- Test: `test/components.test.ts`

**Interfaces:**
- Consumes: Storyboard `.band-head` pattern (`<h2>Title</h2><span>annotation</span><div class="rule"></div>`).
- Produces: Architectural section transitions with continuous horizontal rules across all 7 sections.

- [ ] **Step 1: Write test for band-head structure**

In `test/components.test.ts`:
```typescript
it('sections render editorial band-head rule pattern', () => {
  const index = readFileSync(join(ROOT_DIR, 'src/pages/index.astro'), 'utf-8');
  expect(index).toContain('band-head');
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run test/components.test.ts`
Expected: FAIL.

- [ ] **Step 3: Update section headers in index.astro and subsections**

Add a reusable CSS class or component snippet in `src/styles/tokens.css`:
```css
.band-head {
  display: flex;
  align-items: baseline;
  gap: 12px;
  margin-bottom: 24px;
}
.band-head h2 {
  font-family: var(--font-mono);
  font-size: 11.5px;
  font-weight: 600;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--muted);
  margin: 0;
}
.band-head span {
  font-size: 12px;
  color: var(--faint);
  font-family: var(--font-mono);
}
.band-head .rule {
  flex: 1;
  height: 1px;
  background: var(--line);
}
```

Update sections in `src/pages/index.astro`:
- Work:
```html
<div class="band-head">
  <h2>01 // Selected Work</h2>
  <span>Open-Source &amp; Distributed Systems</span>
  <div class="rule"></div>
</div>
```
- Experience:
```html
<div class="band-head">
  <h2>03 // Professional Experience</h2>
  <span>Leadership &amp; R&amp;D</span>
  <div class="rule"></div>
</div>
```
- Technical Arsenal:
```html
<div class="band-head">
  <h2>06 // Technical Arsenal</h2>
  <span>Stack &amp; Protocols</span>
  <div class="rule"></div>
</div>
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `npx vitest run test/components.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit changes**

```bash
git add src/styles/tokens.css src/pages/index.astro src/components/AppliedAiSection.astro src/components/Workshop.astro src/components/OperatorProfile.astro test/components.test.ts
git commit -m "feat(layout): apply storyboard band-head rule pattern to all major sections"
```

---

### Task 5: Storyboard Wireframe & Scene Architecture for Flagships

**Files:**
- Modify: `src/components/FlagshipCard.tsx`
- Modify: `src/components/CaseStudyView.tsx`
- Test: `test/work.test.ts`

**Interfaces:**
- Consumes: Aspect ratio wireframe frame (`aspect-ratio: 16/10`, `border-radius: 20px`), chips, and timed beats from `storyboard.html`.
- Produces: Editorial project cards and case study overlays with split wireframe + architectural beats layout.

- [ ] **Step 1: Write test for flagship card display title & aspect ratio**

In `test/work.test.ts`:
```typescript
it('flagship cards use font-display and storyboard chip styling', () => {
  const content = readFileSync(join(ROOT_DIR, 'src/components/FlagshipCard.tsx'), 'utf-8');
  expect(content).toContain('font-display');
  expect(content).toContain('aspect-');
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run test/work.test.ts`
Expected: FAIL.

- [ ] **Step 3: Update FlagshipCard.tsx and CaseStudyView.tsx**

In `src/components/FlagshipCard.tsx`:
- Card container: `border border-[var(--line)] bg-[var(--surface)] rounded-[20px] p-6 hover:border-[var(--accent)] transition-colors duration-200`
- Top row: index chip (`<span class="font-mono text-xs text-[var(--accent)] font-semibold">01</span>`) and category tag.
- Title: `<h3 class="font-display font-medium text-2xl tracking-[-0.03em] text-[var(--text)] group-hover:text-[var(--accent)] transition-colors">{flagship.title}</h3>`
- Wireframe badge preview box with `aspect-[16/9]` containing the dynamic schematic/glyph.

In `src/components/CaseStudyView.tsx`:
- Header: `<h1 class="font-display font-medium text-4xl sm:text-5xl tracking-[-0.04em] text-[var(--text)]">{flagship.title}</h1>`
- Section titles: `<h2 class="font-display font-medium text-xl text-[var(--text)]">...</h2>`
- Add storyboard flow labels (`<span class="px-2 py-0.5 rounded font-mono text-[10px] uppercase border border-[var(--line)] text-[var(--faint)]">in</span>` / `<span class="px-2 py-0.5 rounded font-mono text-[10px] uppercase border border-[var(--line)] text-[var(--faint)]">out</span>`).

- [ ] **Step 4: Run tests to verify they pass**

Run: `npx vitest run test/work.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit changes**

```bash
git add src/components/FlagshipCard.tsx src/components/CaseStudyView.tsx test/work.test.ts
git commit -m "feat(work): refactor FlagshipCard and CaseStudyView with storyboard framing"
```

---

### Task 6: Motion System Tokens (Storyboard Easing & Spring Physics)

**Files:**
- Create: `src/lib/motion.ts`
- Modify: `src/components/FlagshipSection.tsx`
- Modify: `src/components/Experience.tsx`
- Test: `test/theme.test.ts`

**Interfaces:**
- Consumes: Cubic bezier curves from `storyboard.html`: `ease.out` `[0.22, 1, 0.36, 1]`, `ease.inOut` `[0.76, 0, 0.24, 1]`, `ease.quick` `[0.33, 1, 0.68, 1]`.
- Produces: Exported transition constants `easeOut`, `easeQuick`, `easeInOut`, and `springMagnetic` for Framer Motion components.

- [ ] **Step 1: Write test for motion tokens module**

In `test/theme.test.ts`:
```typescript
import { motionTokens } from '../src/lib/motion';

it('exports storyboard motion curves and duration tokens', () => {
  expect(motionTokens.ease.out).toEqual([0.22, 1, 0.36, 1]);
  expect(motionTokens.ease.inOut).toEqual([0.76, 0, 0.24, 1]);
  expect(motionTokens.ease.quick).toEqual([0.33, 1, 0.68, 1]);
  expect(motionTokens.duration.fast).toBe(0.35);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run test/theme.test.ts`
Expected: FAIL ("cannot find module '../src/lib/motion'").

- [ ] **Step 3: Implement src/lib/motion.ts and integrate with Framer Motion**

Create `src/lib/motion.ts`:
```typescript
export const motionTokens = {
  ease: {
    out: [0.22, 1, 0.36, 1] as const,
    inOut: [0.76, 0, 0.24, 1] as const,
    quick: [0.33, 1, 0.68, 1] as const,
  },
  duration: {
    fast: 0.35,
    base: 0.7,
    slow: 1.1,
  },
  stagger: {
    line: 0.1,
    card: 0.1,
  },
  spring: {
    magnetic: { stiffness: 220, damping: 18, mass: 0.4 },
    follow: { stiffness: 300, damping: 30 },
  },
};
```

In `src/components/FlagshipSection.tsx` and `src/components/FlagshipCard.tsx`, import `motionTokens` and apply `ease: motionTokens.ease.out` to entrance and modal transitions.

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run test/theme.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit changes**

```bash
git add src/lib/motion.ts src/components/FlagshipSection.tsx src/components/FlagshipCard.tsx test/theme.test.ts
git commit -m "feat(motion): establish storyboard easing curves and transition tokens"
```

---

### Task 7: Full Verification & E2E Validation

**Files:**
- Modify: `e2e/portfolio.spec.ts`
- Test: All suites

**Interfaces:**
- Consumes: The entire built static site in `dist/`.
- Produces: 100% clean check across build, check, todos, links, and Playwright tests.

- [ ] **Step 1: Run comprehensive verification command**

Run: `npm run verify`
Expected:
- `astro check`: 0 errors, 0 warnings
- `vitest run`: 100% passing
- `check:todos`: 0 TODO markers
- `check:links`: 0 broken internal links
- `playwright test`: 12/12 passing

- [ ] **Step 2: Run dual-mode axe-core accessibility audit**

Run the node script auditing `/`, `/work/mqtt-go`, `/blog`, and single post across both light and dark modes.
Expected: 0 critical or serious violations.

- [ ] **Step 3: Commit final plan verification**

```bash
git add .
git commit -m "chore: complete Warm Paper & Bricolage Grotesque redesign verification"
```
