import { test, expect } from '@playwright/test';

test.describe('Blog & SEO Features', () => {
  test('navigates to /blog and verifies category filtering and cards', async ({ page }) => {
    await page.goto('/blog');
    await expect(page).toHaveTitle(/Blog & Tutorials/i);

    // Verify header and articles render
    const cards = page.locator('.post-card');
    await expect(cards).toHaveCount(3);

    // Verify category filter tab changes active cards and syncs URL & ARIA
    const tutorialTab = page.locator('button[data-category="tutorial"]');
    await tutorialTab.click();

    const visibleCards = page.locator('.post-card:visible');
    await expect(visibleCards).toHaveCount(1);
    await expect(visibleCards.first()).toContainText('Extracting Critical-to-Quality');
    await expect(page).toHaveURL(/category=tutorial/);
    await expect(tutorialTab).toHaveAttribute('aria-selected', 'true');

    // Visiting directly with category query activates the tab
    await page.goto('/blog?category=architecture');
    const architectureTab = page.locator('button[data-category="architecture"]');
    await expect(architectureTab).toHaveAttribute('aria-selected', 'true');
    const archCards = page.locator('.post-card:visible');
    await expect(archCards).toHaveCount(2);
    await expect(archCards.filter({ hasText: 'Architecting a High-Throughput MQTT Broker' })).toHaveCount(1);
  });

  test('verifies single post page has valid TechArticle schema, TOC, and Prev/Next nav', async ({ page }) => {
    await page.goto('/blog/architecting-high-throughput-mqtt-broker-go/');
    await expect(page.locator('h1')).toContainText('Architecting a High-Throughput MQTT Broker');

    // Verify TOC links exist
    const tocLinks = page.locator('.toc-link');
    await expect(tocLinks).toHaveCount(5);

    // Verify Schema.org JSON-LD exists in head
    const schemaScript = page.locator('script[type="application/ld+json"]');
    const schemaText = await schemaScript.textContent();
    expect(schemaText).toContain('TechArticle');
    expect(schemaText).toContain('Eklavya Ghodake');

    // Verify Next Article navigation link
    const nextLink = page.locator('a[rel="next"]');
    await expect(nextLink).toContainText('Next Article');
    await nextLink.click();
    await expect(page).toHaveURL(/extracting-ctq-dimensions-engineering-drawings-cv-llm/);

    // Verify Previous Article navigation link on subsequent post
    const prevLink = page.locator('a[rel="prev"]');
    await expect(prevLink).toContainText('Previous Article');
  });

  test('verifies RSS and Sitemap XML endpoints return valid XML', async ({ request }) => {
    const rssRes = await request.get('/rss.xml');
    expect(rssRes.status()).toBe(200);
    expect(rssRes.headers()['content-type']).toContain('xml');
    const rssText = await rssRes.text();
    expect(rssText).toContain('<rss version="2.0"');
    expect(rssText).toContain('Architecting a High-Throughput MQTT Broker');

    const sitemapRes = await request.get('/sitemap.xml');
    expect(sitemapRes.status()).toBe(200);
    const sitemapText = await sitemapRes.text();
    expect(sitemapText).toContain('https://claudya.in/blog/');
    expect(sitemapText).toContain('https://claudya.in/blog/architecting-high-throughput-mqtt-broker-go/');
  });
});
