export interface SitemapPage {
  url: string;
  changefreq: string;
  priority: string;
  lastmod?: string;
}

export function generateSitemapXml(baseUrl: string, pages: SitemapPage[]): string {
  const defaultLastmod = new Date().toISOString().split('T')[0];
  const normalizedBase = baseUrl.replace(/\/+$/, '');

  const urlsXml = pages
    .map(
      (page) => `  <url>
    <loc>${normalizedBase}/${page.url.replace(/^\/+/, '')}</loc>
    <lastmod>${page.lastmod || defaultLastmod}</lastmod>
    <changefreq>${page.changefreq}</changefreq>
    <priority>${page.priority}</priority>
  </url>`
    )
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urlsXml}
</urlset>`;
}
