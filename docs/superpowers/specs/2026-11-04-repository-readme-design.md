# Repository README Design Specification

## Overview

This specification defines the content structure, visual hierarchy, metadata badges, technical documentation, and developer workflows for the root `README.md` of `portfolio` (`claudya.in`).

The repository is the open-source engineering platform and personal portfolio of **Eklavya Ghodake** (Software R&D Lead / Manager), showcasing factory-floor industrial software, real-time telemetry streaming, computer vision/multimodal AI, and an editorial technical blog.

---

## Goals & Target Audience

### Goals
- **Architect-Grade Presentation**: Present an authoritative, clean, and impressive front door for recruiters, engineering leaders, and open-source peers visiting the GitHub repository.
- **Accurate Project Representation**: Clearly communicate the domain focus (Industrial IoT, high-throughput Go telemetry, Computer Vision CAD blueprint extraction, distributed systems).
- **Comprehensive Developer Manual**: Provide unambiguous setup instructions, prerequisites (Node.js 24), local development, and the 6-stage automated verification pipeline (`npm run verify`).
- **Content Authoring Guide**: Document the frontmatter schema and conventions for contributing articles to the Astro Content Collection blog.

### Target Audience
1. **Engineering Leaders & Recruiters**: Evaluating technical depth, architectural rigor, code quality, and testing discipline.
2. **Open-Source Developers & Visitors**: Exploring the implementation of Astro 7 static rendering, Tailwind CSS v4, React 19 islands, and custom CLI terminal components.
3. **The Maintainer (Eklavya)**: Quick reference for local setup, running verification gates, publishing blog posts, and deployment configurations.

---

## Document Layout & Structure

The root `README.md` will be organized into the following logical sections:

### 1. Header & Quick Status Strip
* **Project Title**: `claudya.in — Personal Engineering Platform & Portfolio`
* **Tagline**: *"Software for the factory floor: high-throughput telemetry, distributed streaming pipelines, and AI that reads engineering drawings."*
* **Primary Live Link**: `[🌐 Live Site: claudya.in](https://claudya.in)`
* **Shields/Badges**:
  - `Astro 7`: Static Site Generator
  - `React 19`: UI Islands
  - `Tailwind CSS v4`: Utility Styling & Design Tokens
  - `TypeScript 6`: Static Type Safety
  - `Playwright`: End-to-End Test Suite
  - `Vitest`: Unit & Integration Tests
  - `Cloudflare Pages`: Deployment Target
  - `Lighthouse`: 100/100 Core Web Vitals Benchmark

### 2. Engineering Focus & Background
A concise overview of Eklavya Ghodake's engineering focus:
- Software R&D Lead / Manager specializing in industrial automation software and high-throughput data systems.
- Core domains:
  - High-throughput edge telemetry ingestion (`Go`, `MQTT`, `50,000+ packets/sec`).
  - Computer Vision & Vision-Language Models (`OpenCV`, `Python`, multi-modal LLMs for extracting nominal dimensions and tolerances from engineering drawings).
  - Distributed streaming architectures and industrial PLC telemetry pipelines.

### 3. Architecture & Core Principles
* **Static-First Performance**: Pre-rendered static HTML (`output: 'static'`) with zero required client JavaScript for reading prose, delivering instant Time-to-First-Byte (TTFB) and 100/100 Core Web Vitals.
* **Cyber-Industrial Editorial Aesthetics**: Dual-theme system (`src/styles/tokens.css`) supporting Obsidian Pitch-Dark and High-Contrast Warm Paper Light modes without visual flashes or layout shifts.
* **Strict Quality Gates**: Automated continuous verification enforcing 0 broken links, 0 pending TODO markers in production bundles, and 100% test pass rate.

### 4. Key Subsystems & Features
* **Flagship Case Studies (`/work/*`)**:
  - `MachineWise`: Industrial telemetry edge collector and shop-floor condition monitoring.
  - `MQTT-Go`: High-throughput message broker processing 50k+ packets/sec with zero-allocation buffer pools.
  - `CTQ Extraction`: Automated GD&T tolerance extraction from CAD blueprint PDFs combining morphological contour detection with vision-language models.
* **Technical Blog & SEO Engine (`/blog`)**:
  - Astro Content Collections (`src/content/blog/`) with Zod schema validation.
  - Built-in Shiki syntax highlighting matching design tokens.
  - Dynamic XML Sitemap (`/sitemap.xml`) and RSS 2.0 Feed (`/rss.xml`).
  - Schema.org `TechArticle` / `BlogPosting` JSON-LD structured data.
  - Table of Contents with scrollspy, code block copy button, and previous/next navigation.
* **Interactive UI Capabilities**:
  - Command Palette (`Cmd+K` quick switcher).
  - Cyber-industrial CLI Contact Terminal (`src/components/ContactTerminal.tsx`).
  - High-contrast light / obsidian dark theme toggle.

### 5. Repository Structure
An annotated tree of the repository:
```text
portfolio/
├── artifacts/            # Visual regression baseline screenshots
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

### 6. Local Development & Setup
* **Prerequisites**: Node.js `>=20.0.0` (Node.js `24.x` recommended), `npm >= 10.0.0`.
* **Commands**:
  ```bash
  # Clone the repository
  git clone https://github.com/Eklavya-San/portfolio.git
  cd portfolio

  # Install dependencies
  npm install

  # Start development server
  npm run dev          # Runs on http://localhost:4321

  # Build static production assets
  npm run build        # Outputs to dist/

  # Preview production build locally
  npm run preview      # Runs on http://localhost:4321
  ```

### 7. The 6-Stage Verification Pipeline (`npm run verify`)
Detailed explanation of the project's quality enforcement command:
```bash
npm run verify
```
1. `npm run build`: Static compilation to `dist/`.
2. `npm run check`: Strict TypeScript and Astro diagnostic check (`astro check`).
3. `vitest run`: Unit & integration tests for blog utilities, sitemap logic, and components.
4. `scripts/check-todos.mjs`: Scans `dist/` to assert zero leftover `TODO(eklavya)` markers.
5. `scripts/check-links.mjs`: Crawls all anchor links in built HTML files to verify internal targets and ensure no private repository references exist.
6. `playwright test`: Full browser E2E test suite covering accessibility (axe), zero horizontal overflow (360px–1920px), and interactive UI behaviors.

### 8. Publishing a Blog Post
Authoring instructions for adding articles to `src/content/blog/<slug>.md`:
```markdown
---
title: "Article Title"
description: "140–160 character summary optimized for Google search snippets."
pubDate: 2026-11-04
category: "tutorial" # tutorial | how-to | finding | architecture | notes
tags: ["go", "distributed-systems", "telemetry"]
draft: false
---

Your markdown prose and code snippets...
```

### 9. Docker & Production Deployment
* **Cloudflare Pages**: Automatic deployment upon pushing to `main`.
* **Docker Container**:
  ```bash
  docker compose up --build
  ```
  Spins up an Alpine-based Nginx container serving `dist/` on `http://localhost:8080`.

### 10. License & Author Info
* **Author**: Eklavya Ghodake ([GitHub](https://github.com/Eklavya-San) | [LinkedIn](https://linkedin.com/in/eklavya-ghodake-0bb604197) | [X](https://x.com/eghodake))
* **License**: MIT License.

---

## Verification
- Validate markdown rendering with no broken links or malformed markdown tables.
- Confirm that `npm run verify` passes cleanly after `README.md` is added.
