# Technical Blog & SEO Engine Design

## Overview

This specification defines the architecture, content model, user experience, and SEO infrastructure for adding an engineering-focused technical blog to `claudya.in`.

The blog is designed for high organic search discoverability (Google SEO, AI citation/crawling), zero runtime performance overhead, and seamless developer authoring using Astro's native Content Collections, Markdown/MDX, and build-time Shiki syntax highlighting.

---

## Goals & Non-Goals

### Goals
- **Organic Search Discoverability**: Full Google search indexing with `TechArticle` / `BlogPosting` JSON-LD structured data, automatic OpenGraph/Twitter social cards, dynamic XML sitemap updates, and an RSS 2.0 feed (`/rss.xml`).
- **Unified Content Architecture**: Host tutorials, how-to guides, engineering findings, and architectural deep-dives under a single unified `/blog` route with client-side category and tag filtering.
- **Developer-Grade Reader Experience**: Sticky Table of Contents (TOC) with scrollspy, reading time estimation, syntax-highlighted code blocks with discrete copy-to-clipboard functionality, and previous/next article navigation.
- **Internal Link Equity & Discoverability**: Add "Blog" to the site navigation (`src/components/Nav.tsx`), integrate with the `Cmd+K` Command Palette (`src/components/CommandPalette.tsx`), and showcase a "Latest Insights & Tutorials" section on the homepage (`/`).
- **Zero Performance Degradation**: Static Site Generation (SSG) with zero required client JavaScript for reading prose; 100/100 Core Web Vitals and Lighthouse scores.

### Non-Goals
- External Headless CMS (Notion, Sanity, Contentful) integration (authoring is strictly local Markdown/MDX in Git).
- Dynamic server-side comment systems (Disqus, Giscus) for initial release (kept minimal and clutter-free).
- Separate isolated `/docs` route hierarchy (all long-form documentation and tutorials share the `/blog` engine with category filters).

---

## Architecture & Data Model

### 1. Astro Content Collections

Posts are stored as Markdown (`.md`) or MDX (`.mdx`) files inside `src/content/blog/`.

The collection is registered and validated in `src/content/config.ts`:

```typescript
import { defineCollection, z } from 'astro:content';

const blog = defineCollection({
  type: 'content',
  schema: z.object({
    title: z.string().min(5).max(120),
    description: z.string().min(20).max(250),
    pubDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    category: z.enum(['tutorial', 'how-to', 'finding', 'architecture', 'notes']),
    tags: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
    ogImage: z.string().optional(),
    canonicalURL: z.string().url().optional(),
  }),
});

export const collections = { blog };
```

### 2. Reading Time & Table of Contents Processing

* **Reading Time**: A helper utility computes word count and estimated reading time (assuming an average technical reading speed of 200 words per minute, plus code block inspection weighting).
* **Headings & TOC**: Astro's markdown parser extracts headings (`h2`, `h3`) with slugified IDs. The article template uses these headings to render a sticky Table of Contents sidebar with active scrollspy highlighting.

---

## Routing & Pages

### 1. Blog Index (`/blog` — `src/pages/blog/index.astro`)
* **Header**:
  * Title: *"Engineering Notes, Tutorials & Findings"*
  * Subtitle explaining topics (Industrial IoT, Go telemetry, distributed streaming, Computer Vision / AI).
  * Direct RSS feed link button (`/rss.xml`) and search hint.
* **Category Filter Bar**:
  * Filter pills: `All`, `Tutorials`, `How-To`, `Findings`, `Architecture`, `Notes`.
  * Instant, layout-shift-free filtering using URL query parameters (`?category=tutorial`) or client state.
* **Tag Cloud**:
  * Popular tags displayed as compact badges.
* **Post List / Grid**:
  * Clean card design styled with the site's editorial warm paper / deep pine palette.
  * Card elements: Published Date, Category pill, Title, Description snippet, Tags, and Reading Time.
* **SEO Metadata**:
  * Title: `Blog & Technical Tutorials | Eklavya Ghodake`
  * Description: Technical guides, tutorials, and research notes on high-throughput telemetry, MQTT, industrial AI, and distributed systems.
  * Canonical link: `https://claudya.in/blog/`.
  * Schema: `CollectionPage` and `Blog` JSON-LD.

### 2. Blog Post Page (`/blog/[slug]` — `src/pages/blog/[slug].astro`)
* **Static Generation**: Uses `getCollection('blog')` filtering out drafts in production (`import.meta.env.PROD && post.data.draft`).
* **Header Area**:
  * "← Back to Articles" breadcrumb link.
  * Category badge, Published Date, Optional Last Updated Date, and Reading Time estimate.
  * Main Headline (`h1`).
  * Tag list badges.
* **Desktop Two-Column Grid**:
  * **Main Content Column (Left/Center)**:
    * Markdown content rendered with typography styles matching `tokens.css`.
    * Code syntax highlighting via Astro's built-in Shiki highlighter.
    * Inline code block "Copy" button in top-right of code fences.
    * Responsive tables, blockquotes, callout blocks, and diagrams.
  * **Sidebar Column (Right)**:
    * Sticky Table of Contents (TOC) with links to all `h2` and `h3` sections.
    * IntersectionObserver scrollspy highlighting the currently visible heading.
* **Article Footer**:
  * Author bio card linking to GitHub (`@Eklavya-San`), LinkedIn, and X (`@eghodake`).
  * "Share this article" buttons (Copy Link, Share on X, Share on LinkedIn).
  * Previous / Next article navigation cards.

---

## SEO & Syndication Infrastructure

### 1. Schema.org Structured Data
Every article embeds a `TechArticle` / `BlogPosting` JSON-LD script tag in `<head>`:

```json
{
  "@context": "https://schema.org",
  "@type": "TechArticle",
  "headline": "Post Title",
  "description": "Post Description",
  "image": "https://claudya.in/og/default.png",
  "datePublished": "2026-11-01T00:00:00.000Z",
  "dateModified": "2026-11-02T00:00:00.000Z",
  "author": {
    "@type": "Person",
    "name": "Eklavya Ghodake",
    "url": "https://claudya.in",
    "sameAs": [
      "https://github.com/Eklavya-San",
      "https://linkedin.com/in/eklavya-ghodake-0bb604197",
      "https://x.com/eghodake"
    ]
  },
  "publisher": {
    "@type": "Person",
    "name": "Eklavya Ghodake"
  },
  "mainEntityOfPage": {
    "@type": "WebPage",
    "@id": "https://claudya.in/blog/post-slug/"
  },
  "keywords": "go, mqtt, distributed-systems"
}
```

### 2. Dynamic Sitemap (`src/pages/sitemap.xml.ts`)
Update the existing sitemap endpoint to dynamically query all published posts from `getCollection('blog')`:
- `/blog/` included with priority `0.9` and `changefreq: 'weekly'`.
- Each `/blog/[slug]/` included with priority `0.8`, `changefreq: 'monthly'`, and `lastmod` set to the post's `updatedDate ?? pubDate`.

### 3. RSS 2.0 Feed (`src/pages/rss.xml.ts`)
Using `@astrojs/rss`:
- Exports standard RSS XML at `https://claudya.in/rss.xml`.
- Includes channel title, site description, site URL, and `<item>` entries for all published articles.

### 4. OpenGraph & Meta Tags
- Full OpenGraph metadata (`og:type="article"`, `article:published_time`, `article:modified_time`, `article:section`, `article:tag`).
- Twitter card tags (`twitter:card="summary_large_image"`, `twitter:creator="@eghodake"`).

---

## Site-Wide Integration

### 1. Header Navigation (`src/components/Nav.tsx`)
* Add a `Blog` item to `NAV_LINKS`:
  ```typescript
  { id: 'blog', label: 'Blog', desktopLabel: 'Blog', href: '/blog' }
  ```
* Support active state highlighting on both `/` and sub-routes like `/blog`.

### 2. Command Palette (`src/components/CommandPalette.tsx`)
* Add a direct navigation shortcut: `Go to Blog (/blog)`.
* Register published blog posts into the Command Palette search list so visitors can search for topics and jump straight to articles.

### 3. Homepage Teaser Section (`src/components/BlogTeaserSection.astro`)
* Add a "Latest Insights & Tutorials" section to `src/pages/index.astro` displaying the 2–3 latest published articles.
* Direct link to `/blog` for complete archives, establishing high-PageRank internal links to new posts.

---

## Initial Content Seeding

To validate the engine end-to-end, two comprehensive technical articles will be seeded:
1. `architecting-high-throughput-mqtt-broker-go.md`: In-depth tutorial with Go code snippets, architectural diagrams, benchmark tables, and how-to guidance on broker clustering.
2. `extracting-ctq-dimensions-engineering-drawings-cv-llm.md`: Deep technical walkthrough on computer vision preprocessing, bounding box extraction, and multi-modal LLM structured output for manufacturing blueprints.

---

## Verification & Testing Plan

1. **Static Analysis & Types**:
   - `npm run check` (Astro type checking passes with zero errors on all blog routes and content schemas).
2. **Link & Asset Integrity**:
   - `npm run check:links` (Verifies all internal links from `/`, `/blog`, and `/blog/[slug]` resolve with HTTP 200).
   - `npm run check:todos` (Ensures no leftover placeholders).
3. **Unit Tests (Vitest)**:
   - Verify reading time calculator produces accurate values for text and code blocks.
   - Verify dynamic sitemap and RSS feed generation correctly include non-draft posts and exclude drafts.
4. **End-to-End Tests (Playwright)**:
   - Verify `/blog` renders cards and filters by category correctly.
   - Verify `/blog/[slug]` renders the TOC, and clicking TOC items scrolls to headings.
   - Verify code block "Copy" button copies code text to clipboard.
   - Verify `TechArticle` JSON-LD schema is present and valid in `<head>`.
   - Verify `/rss.xml` returns valid XML with `Content-Type: application/xml`.
5. **Full Production Build**:
   - `npm run build` succeeds cleanly and generates static HTML files in `dist/`.
   - `npm run verify` passes completely.
