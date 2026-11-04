import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

describe('Repository README & License', () => {
  const readmePath = join(process.cwd(), 'README.md');
  const licensePath = join(process.cwd(), 'LICENSE');

  it('exists at the repository root', () => {
    expect(existsSync(readmePath)).toBe(true);
    expect(existsSync(licensePath)).toBe(true);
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
