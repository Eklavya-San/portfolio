# Repository README Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Author an architect-grade, comprehensive `README.md` for `claudya.in` documenting the engineering background, industrial IoT and computer vision case studies, architecture, blog engine, local development workflows, and the 6-stage automated verification pipeline.

**Architecture:** Single root Markdown file (`README.md`) formatted with GitHub Flavored Markdown, SVG status badges, code fences, and an annotated project tree. Backed by an automated test in `test/readme.test.ts` that enforces documentation integrity, required headings, valid internal links, and presence of all verification stages.

**Tech Stack:** Markdown (GFM), SVG shields, Astro 7, Vitest, Playwright, Node.js 24.

## Global Constraints

- `README.md` must be placed at the repository root.
- All badge links and external links must be valid and operational.
- Must accurately represent the current tech stack: Astro 7, React 19, Tailwind CSS v4, TypeScript 6.
- Must document all 6 verification gates executed by `npm run verify`.
- Must pass `npm run verify` cleanly with 0 errors, 0 broken links, and 0 TODO markers.

---

### Task 1: Author Comprehensive `README.md` with Validation Test

**Files:**
- Create: `README.md`
- Create: `test/readme.test.ts`

**Interfaces:**
- Consumes: Repository root structure, `package.json` scripts, `docs/superpowers/specs/2026-11-04-repository-readme-design.md`
- Produces: 
  - `README.md`: Authoritative repository documentation
  - `test/readme.test.ts`: Automated test asserting README existence and required sections

- [ ] **Step 1: Write failing unit test for README existence and required sections**

Create `test/readme.test.ts`:
```typescript
import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

describe('Repository README', () => {
  const readmePath = join(process.cwd(), 'README.md');

  it('exists at the repository root', () => {
    expect(existsSync(readmePath)).toBe(true);
  });

  it('contains core badges, live links, and performance metrics', () => {
    const content = readFileSync(readmePath, 'utf-8');
    expect(content).toContain('https://claudya.in');
    expect(content).toContain('img.shields.io/badge/Astro-7');
    expect(content).toContain('img.shields.io/badge/React-19');
    expect(content).toContain('img.shields.io/badge/Tailwind-v4');
    expect(content).toContain('img.shields.io/badge/TypeScript-6');
    expect(content).toContain('100/100');
  });

  it('documents all 6 verification stages for npm run verify', () => {
    const content = readFileSync(readmePath, 'utf-8');
    expect(content).toContain('npm run verify');
    expect(content).toContain('npm run build');
    expect(content).toContain('npm run check');
    expect(content).toContain('vitest');
    expect(content).toContain('check:todos');
    expect(content).toContain('check:links');
    expect(content).toContain('playwright');
  });

  it('documents the technical blog frontmatter and content collections', () => {
    const content = readFileSync(readmePath, 'utf-8');
    expect(content).toContain('src/content/blog');
    expect(content).toContain('category:');
    expect(content).toContain('tutorial');
    expect(content).toContain('/rss.xml');
    expect(content).toContain('/sitemap.xml');
  });

  it('documents the 3 flagship case studies', () => {
    const content = readFileSync(readmePath, 'utf-8');
    expect(content).toContain('MachineWise');
    expect(content).toContain('MQTT-Go');
    expect(content).toContain('CTQ Extraction');
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run:
```bash
npx vitest run test/readme.test.ts
```
Expected: FAIL with "expected false to be true" (README.md does not exist).

- [ ] **Step 3: Author root `README.md`**

Create `README.md`:
```markdown
# claudya.in — Personal Engineering Platform & Portfolio

<p align="center">
  <strong>Software for the factory floor: high-throughput telemetry, distributed streaming pipelines, and AI that reads engineering drawings.</strong>
</p>

<p align="center">
  <a href="https://claudya.in"><strong>🌐 Explore Live Platform (claudya.in) »</strong></a>
</p>

<p align="center">
  <a href="https://astro.build"><img src="https://img.shields.io/badge/Astro-7.4-BC52EE?style=flat-square&logo=astro&logoColor=white" alt="Astro 7" /></a>
  <a href="https://react.dev"><img src="https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black" alt="React 19" /></a>
  <a href="https://tailwindcss.com"><img src="https://img.shields.io/badge/Tailwind-v4-38B2AC?style=flat-square&logo=tailwind-css&logoColor=white" alt="Tailwind CSS v4" /></a>
  <a href="https://www.typescriptlang.org"><img src="https://img.shields.io/badge/TypeScript-6.0-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript 6" /></a>
  <a href="https://playwright.dev"><img src="https://img.shields.io/badge/Playwright-E2E-45BA4B?style=flat-square&logo=playwright&logoColor=white" alt="Playwright" /></a>
  <a href="https://vitest.dev"><img src="https://img.shields.io/badge/Vitest-Unit_Tests-FCC72B?style=flat-square&logo=vitest&logoColor=black" alt="Vitest" /></a>
  <a href="https://pages.cloudflare.com"><img src="https://img.shields.io/badge/Cloudflare-Pages-F38020?style=flat-square&logo=cloudflare&logoColor=white" alt="Cloudflare Pages" /></a>
  <img src="https://img.shields.io/badge/Lighthouse-100%2F100-00CC66?style=flat-square&logo=lighthouse&logoColor=white" alt="Lighthouse 100/100" />
</p>

---

## Overview

This repository powers **[claudya.in](https://claudya.in)**, the personal engineering platform and technical portfolio of **Eklavya Ghodake** (Software R&D Lead / Manager).

The platform showcases production systems engineered for industrial shop floors, alongside an editorial technical blog covering high-throughput telemetry, distributed architectures, and applied computer vision.

### Engineering Focus
- **High-Throughput Edge Telemetry**: Low-latency ingestion layers handling `50,000+` packets/second from factory PLCs, CNC cells, and vibration sensors via Go and MQTT.
- **Computer Vision & Multimodal AI**: Extraction of nominal dimensions, upper/lower tolerances, and GD&T features from 300 DPI CAD blueprint PDFs using OpenCV and vision-language models.
- **Distributed Streaming Pipelines**: Real-time message brokering, backpressure management, and zero-allocation buffer pools for mission-critical industrial manufacturing.

---

## Architectural Principles

1. **Static-First Performance (SSG)**: Built with Astro in static output mode (`output: 'static'`). Zero client-side JavaScript is required for reading prose, case studies, or blog articles, guaranteeing instant TTFB and 100/100 Core Web Vitals.
2. **Cyber-Industrial Editorial Aesthetics**: Custom design tokens (`src/styles/tokens.css`) supporting both **Obsidian Pitch-Dark** and **High-Contrast Warm Paper Light** modes with zero layout shift and fluid typography (`clamp`).
3. **Strict Verification Gates**: Six automated release gates enforcing zero broken links, zero pending TODO markers in production bundles, and 100% test coverage.

---

## Key Subsystems & Features

### 1. Flagship Industrial Case Studies (`/work/*`)
Interactive deep-dives into production systems engineered for industrial environments:
- **`MachineWise`**: Edge telemetry ingestion and shop-floor condition monitoring platform.
- **`MQTT-Go`**: High-throughput message broker processing 50,000+ msgs/sec with zero-allocation buffer pools.
- **`CTQ Extraction`**: Automated GD&T tolerance extraction pipeline combining morphological contour detection with multimodal LLMs.

### 2. Technical Blog & SEO Engine (`/blog`)
- **Astro Content Layer**: Native Content Collections in `src/content/blog/` with strict Zod frontmatter validation.
- **Interactive Filtering**: Client-side category tabs (`tutorial`, `how-to`, `finding`, `architecture`, `notes`) with URL query synchronization (`?category=...`) and ARIA accessibility.
- **Developer Reader Experience**: Sticky Table of Contents with `IntersectionObserver` scrollspy, code block syntax highlighting via Shiki, and keyboard-accessible copy buttons.
- **Complete SEO Suite**: Automated `TechArticle` / `BlogPosting` Schema.org JSON-LD structured data, dynamic XML sitemap (`/sitemap.xml`), and RSS 2.0 feed (`/rss.xml`).

### 3. Interactive Platform Features
- **Command Palette (`Cmd+K` / `Ctrl+K`)**: Keyboard-driven modal for instant navigation across sections, case studies, and blog articles.
- **CLI Contact Terminal**: Interactive terminal emulator for direct messaging and system diagnostics.
- **Bidirectional Article Navigation**: Sequential Previous / Next reading cards with full metadata.

---

## Project Structure

```text
portfolio/
├── artifacts/            # Visual regression test baseline screenshots
├── docs/                 # Architectural specifications, plans, and deployment runbooks
├── e2e/                  # Playwright end-to-end tests (desktop, mobile, a11y)
├── scripts/              # Automated verification gate scripts
│   ├── check-links.mjs   # Crawls built HTML for broken links & forbidden keywords
│   └── check-todos.mjs   # Asserts absence of leftover TODO markers in dist/
├── src/
│   ├── components/       # Astro components and React 19 interactive islands
│   ├── content/blog/     # Technical blog articles (Markdown/MDX)
│   ├── content.config.ts # Content Layer collection definition & Zod schema
│   ├── data/             # Structured static data (experience, projects, skills)
│   ├── layouts/          # Base HTML layout with SEO metadata & JSON-LD
│   ├── lib/              # Blog utilities, sitemap generator, and helpers
│   ├── pages/            # File-based routes (/, /blog, /work/[slug], /resume)
│   └── styles/           # Design tokens and themes (tokens.css)
├── test/                 # Vitest unit and integration test suites
├── astro.config.mjs      # Astro static configuration & plugins
├── Dockerfile            # Multi-stage production Nginx container build
├── docker-compose.yml    # Local container orchestration
└── nginx.conf            # Production web server configuration with gzip/caching
```

---

## Local Development

### Prerequisites
- **Node.js**: `>=20.0.0` (Node.js `24.x` recommended, matching CI)
- **npm**: `>=10.0.0`

### Quickstart

```bash
# 1. Clone repository
git clone https://github.com/Eklavya-San/portfolio.git
cd portfolio

# 2. Install dependencies
npm install

# 3. Start local development server
npm run dev
# Server running at http://localhost:4321
```

### Build & Preview

```bash
# Build static production assets to dist/
npm run build

# Preview static production build locally
npm run preview
```

---

## Automated Verification Pipeline (`npm run verify`)

The project enforces a strict 6-stage verification gate before any code is committed or deployed:

```bash
npm run verify
```

The pipeline executes sequentially:
1. **`npm run build`**: Compiles all static routes to `dist/` via Astro SSG.
2. **`npm run check`**: Runs `astro check` with strict TypeScript diagnostics (0 errors, 0 warnings).
3. **`vitest run`**: Executes unit test suites covering blog utilities, sitemap generation, components, and documentation.
4. **`node scripts/check-todos.mjs`**: Audits `dist/` to assert zero leftover `TODO(eklavya)` markers in production output.
5. **`node scripts/check-links.mjs`**: Crawls every built HTML page in `dist/` verifying that all internal anchors resolve and no forbidden private repository keywords are leaked.
6. **`playwright test`**: Runs full end-to-end browser tests across viewports (360px–1920px), asserting zero horizontal scroll and running axe-core accessibility audits.

---

## Publishing a Blog Post

To add a new article, create a Markdown file in `src/content/blog/<slug>.md`:

```markdown
---
title: "Your Article Title"
description: "A 140–160 character summary optimized for Google search snippets."
pubDate: 2026-11-04
category: "tutorial" # tutorial | how-to | finding | architecture | notes
tags: ["go", "distributed-systems", "telemetry"]
draft: false
---

Your technical prose, code fences, and architectural diagrams go here...
```

Run `npm run verify` to validate frontmatter schemas and static build compilation.

---

## Deployment & Containerization

### Cloudflare Pages (Production)
The production site is deployed on **Cloudflare Pages** with automatic Git integration on every push to `main`:
- **Build command**: `npm run build`
- **Build output directory**: `dist`
- **Node version**: `24.x`

### Docker Container (Self-Hosted / Local)
A multi-stage `Dockerfile` and `docker-compose.yml` are provided for containerized Nginx hosting:

```bash
# Build and run with Docker Compose
docker compose up --build

# Access containerized site at http://localhost:8080
```

---

## Author & Contact

**Eklavya Ghodake**  
Software R&D Lead / Manager  

- **Website**: [claudya.in](https://claudya.in)
- **GitHub**: [@Eklavya-San](https://github.com/Eklavya-San)
- **LinkedIn**: [eklavya-ghodake-0bb604197](https://linkedin.com/in/eklavya-ghodake-0bb604197)
- **X / Twitter**: [@eghodake](https://x.com/eghodake)

---

## License

This project is licensed under the [MIT License](LICENSE).
```

- [ ] **Step 4: Run tests to verify they pass**

Run:
```bash
npx vitest run test/readme.test.ts
```
Expected: PASS with 5 passing tests.

- [ ] **Step 5: Run full verification pipeline**

Run:
```bash
npm run verify
```
Expected: All 6 stages PASS cleanly.

- [ ] **Step 6: Commit**

```bash
git add README.md test/readme.test.ts
git commit -m "docs: add comprehensive repository readme and verification tests"
```
