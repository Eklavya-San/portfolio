import { test, expect } from '@playwright/test';

test.describe('Blog & SEO Features', () => {
  test('navigates to /blog and verifies category filtering and cards', async ({ page }) => {
    await page.goto('/blog');
    await expect(page).toHaveTitle(/Blog & Tutorials/i);

    // Verify header and articles render
    const cards = page.locator('.post-card');
    await expect(cards).toHaveCount(5);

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
    await expect(archCards).toHaveCount(3);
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
    expect(sitemapText).toContain('https://claudya.in/blog/ling-3-3-flash-fact-check-benchmarks-hybrid-moe/');
  });

  test('verifies Ling-3.3-flash post interactive UI graphs, tabs, toggles, and screenshots', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto('/blog/ling-3-3-flash-fact-check-benchmarks-hybrid-moe/');
    await expect(page.locator('h1')).toContainText('Ling-3.3-flash Fact-Checked');

    // All 5 interactive widget portals should hydrate
    for (const id of [
      '#chart-verdict-hud',
      '#chart-architecture-xray',
      '#chart-aa-index',
      '#chart-bench-matrix',
      '#chart-economics-hardware',
    ]) {
      await expect(page.locator(id)).toBeVisible();
    }

    // 1. Verdict HUD toggle
    await page.getByRole('button', { name: 'Tweet view' }).click();
    await expect(page.locator('#chart-verdict-hud')).toContainText('CROPPED OUT');
    await page.getByRole('button', { name: 'Reality view' }).click();

    // 2. Architecture X-Ray interaction
    await page.getByRole('button', { name: /DSpark Speculative Draft/i }).click();
    await expect(page.locator('#chart-architecture-xray')).toContainText('54.7% draft token acceptance');

    // 3. AA Index filter & stale-baseline toggle
    await page.getByRole('button', { name: 'Open Weights' }).click();
    await expect(page.locator('#chart-aa-index')).not.toContainText('GPT-6.2 Sol');
    await page.getByRole('button', { name: 'All' }).click();

    // 4. Benchmark Matrix tabs (Coding -> Abstention 2D -> Leap)
    await page.getByRole('tab', { name: 'Abstention 2D' }).click();
    await page.waitForTimeout(250);
    await expect(page.locator('#chart-bench-matrix svg')).toBeVisible();
    await page.locator('#chart-bench-matrix').screenshot({
      path: 'artifacts/screenshots/ling-abstention-dark.png',
    });

    await page.getByRole('tab', { name: '3.2 → 3.3 Leap' }).click();
    await page.waitForTimeout(250);
    await expect(page.locator('#chart-bench-matrix')).toContainText('HLE-Diamond');
    await page.locator('#chart-bench-matrix').screenshot({
      path: 'artifacts/screenshots/ling-leap-dark.png',
    });

    // 5. Economics & Hardware calculator
    await page.locator('#ling-task-slider').fill('5000');
    await page.getByRole('button', { name: /8× A100/i }).click();
    await expect(page.locator('#chart-economics-hardware')).toContainText('Just short of ~680 GB');

    // Capture full dark & light section screenshots
    await page.locator('#chart-verdict-hud').screenshot({
      path: 'artifacts/screenshots/ling-verdict-dark.png',
    });
    await page.locator('#chart-architecture-xray').screenshot({
      path: 'artifacts/screenshots/ling-arch-dark.png',
    });
    await page.locator('#chart-aa-index').screenshot({
      path: 'artifacts/screenshots/ling-aa-dark.png',
    });
    await page.locator('#chart-economics-hardware').screenshot({
      path: 'artifacts/screenshots/ling-econ-dark.png',
    });

    // Switch to light mode and verify visual readability snapshot
    await page.evaluate(() => {
      document.documentElement.classList.remove('dark');
      document.documentElement.classList.add('light');
    });
    await page.waitForTimeout(250);
    await page.getByRole('tab', { name: 'Abstention 2D' }).click();
    await page.waitForTimeout(250);
    await page.locator('#chart-bench-matrix').screenshot({
      path: 'artifacts/screenshots/ling-abstention-light.png',
    });
    await page.locator('#chart-verdict-hud').screenshot({
      path: 'artifacts/screenshots/ling-verdict-light.png',
    });
  });
});
