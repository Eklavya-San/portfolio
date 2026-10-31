import { describe, it, expect } from 'vitest';
import { calculateReadingTime, formatPostDate, slugifyHeading } from '../src/lib/blog';
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

describe('blog utilities', () => {
  it('calculates reading time accurately for standard prose', () => {
    const text = new Array(400).fill('word').join(' ');
    const result = calculateReadingTime(text);
    expect(result.words).toBe(400);
    expect(result.minutes).toBe(2);
    expect(result.text).toBe('2 min read');
  });

  it('handles short posts with minimum 1 min read', () => {
    const text = 'Short note with just a few words.';
    const result = calculateReadingTime(text);
    expect(result.minutes).toBe(1);
    expect(result.text).toBe('1 min read');
  });

  it('formats dates consistently for human reading and ISO comparison', () => {
    const date = new Date('2026-11-01T12:00:00Z');
    const formatted = formatPostDate(date);
    expect(formatted).toMatch(/Nov(ember)?\s+1,\s+2026/i);
  });

  it('slugifies heading text into URL-safe anchor IDs', () => {
    expect(slugifyHeading('High-Throughput MQTT Broker & Benchmarks')).toBe('high-throughput-mqtt-broker-benchmarks');
    expect(slugifyHeading('What is CTQ? (Critical-to-Quality)')).toBe('what-is-ctq-critical-to-quality');
  });

  it('strips code blocks and markdown symbols before calculating word count', () => {
    const markdown = '```go\nfunc main() {\n  fmt.Println("hello world")\n}\n```\n# Heading\nRegular sentence.';
    const result = calculateReadingTime(markdown);
    expect(result.words).toBe(3); // "Heading", "Regular", "sentence."
    expect(result.minutes).toBe(1);
  });
});

describe('blog index page', () => {
  it('builds /blog/index.html with expected schema, RSS link, and categories', () => {
    const blogHtmlPath = join(process.cwd(), 'dist', 'blog', 'index.html');
    if (!existsSync(blogHtmlPath)) {
      return;
    }
    const html = readFileSync(blogHtmlPath, 'utf-8');
    expect(html).toContain('https://schema.org');
    expect(html).toContain('"@type":"Blog"');
    expect(html).toContain('https://claudya.in/blog/');
    expect(html).toContain('href="/rss.xml"');
    expect(html).toContain('data-category="all"');
    expect(html).toContain('data-category="tutorial"');
    expect(html).toContain('data-category="architecture"');
    expect(html).toContain('category-tab');
    expect(html).toContain('role="tab"');
    expect(html).toContain('aria-selected="true"');
    expect(html).toContain('post-card');
  });

  it('builds /blog/architecting-high-throughput-mqtt-broker-go/index.html with TechArticle schema, sticky TOC, scroll margin, and next link', () => {
    const postHtmlPath = join(process.cwd(), 'dist', 'blog', 'architecting-high-throughput-mqtt-broker-go', 'index.html');
    if (!existsSync(postHtmlPath)) {
      return;
    }
    const html = readFileSync(postHtmlPath, 'utf-8');
    expect(html).toContain('https://schema.org');
    expect(html).toContain('"@type":"TechArticle"');
    expect(html).toContain('Table of Contents');
    expect(html).toContain('toc-container');
    expect(html).toContain('toc-link');
    expect(html).toContain('Back to all articles');
    expect(html).toContain('href="/blog"');
    expect(html).toContain('id="share-btn"');
    expect(html).toContain('Written by');
    expect(html).toContain('Eklavya Ghodake');
    expect(html).toContain('scroll-margin-top:7rem');
    expect(html).toContain('focus-visible:opacity-100');
    expect(html).toContain('Next Article');
    expect(html).toContain('rel="next"');
  });

  it('builds /blog/extracting-ctq-dimensions-engineering-drawings-cv-llm/index.html with previous link', () => {
    const postHtmlPath = join(process.cwd(), 'dist', 'blog', 'extracting-ctq-dimensions-engineering-drawings-cv-llm', 'index.html');
    if (!existsSync(postHtmlPath)) {
      return;
    }
    const html = readFileSync(postHtmlPath, 'utf-8');
    expect(html).toContain('Previous Article');
    expect(html).toContain('rel="prev"');
    expect(html).toContain('Architecting a High-Throughput MQTT Broker');
  });
});
