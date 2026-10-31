import { describe, it, expect } from 'vitest';
import { generateSitemapXml, type SitemapPage } from '../src/lib/sitemap';

describe('sitemap generator', () => {
  it('generates valid sitemap XML including static and dynamic blog entries', () => {
    const pages: SitemapPage[] = [
      { url: '', changefreq: 'weekly', priority: '1.0' },
      { url: 'blog/', changefreq: 'weekly', priority: '0.9' },
      { url: 'blog/test-post/', changefreq: 'monthly', priority: '0.8', lastmod: '2026-10-31' },
    ];

    const xml = generateSitemapXml('https://claudya.in', pages);
    expect(xml).toContain('<loc>https://claudya.in/</loc>');
    expect(xml).toContain('<loc>https://claudya.in/blog/</loc>');
    expect(xml).toContain('<loc>https://claudya.in/blog/test-post/</loc>');
    expect(xml).toContain('<priority>0.9</priority>');
    expect(xml).toContain('<lastmod>2026-10-31</lastmod>');
  });
});
