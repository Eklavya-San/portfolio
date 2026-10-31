import { test, expect } from '@playwright/test';

test.describe('Blog & SEO Features', () => {
  test('navigates to /blog and verifies category filtering and cards', async ({ page }) => {
    await page.goto('/blog');
    await expect(page).toHaveTitle(/Blog & Tutorials/i);

    // Verify header and articles render
    const cards = page.locator('.post-card');
    await expect(cards).toHaveCount(2);

    // Verify category filter tab changes active cards
    const tutorialTab = page.locator('button[data-category="tutorial"]');
    await tutorialTab.click();

    const visibleCards = page.locator('.post-card:visible');
    await expect(visibleCards).toHaveCount(1);
    await expect(visibleCards.first()).toContainText('Extracting Critical-to-Quality');
  });

  test('verifies single post page has valid TechArticle schema and TOC', async ({ page }) => {
    await page.goto('/blog/architecting-high-throughput-mqtt-broker-go/');
    await expect(page.locator('h1')).toContainText('Architecting a High-Throughput MQTT Broker');

    // Verify TOC links exist
    const tocLinks = page.locator('.toc-link');
    await expect(tocLinks).toHaveCount(4);

    // Verify Schema.org JSON-LD exists in head
    const schemaScript = page.locator('script[type="application/ld+json"]');
    const schemaText = await schemaScript.textContent();
    expect(schemaText).toContain('TechArticle');
    expect(schemaText).toContain('Eklavya Ghodake');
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
