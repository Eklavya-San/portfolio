import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { generateSitemapXml, type SitemapPage } from '../lib/sitemap';

export const GET: APIRoute = async ({ site }) => {
  const baseUrl = site ? site.origin : 'https://claudya.in';

  const basePages: SitemapPage[] = [
    { url: '', changefreq: 'weekly', priority: '1.0' },
    { url: 'work/machinewise/', changefreq: 'monthly', priority: '0.8' },
    { url: 'work/mqtt-go/', changefreq: 'monthly', priority: '0.8' },
    { url: 'work/ctq-extraction/', changefreq: 'monthly', priority: '0.8' },
    // Note: /resume/ is excluded from sitemap URLs because it is a noindex redirect to the PDF
    { url: 'blog/', changefreq: 'weekly', priority: '0.9' },
  ];

  const posts = await getCollection('blog', ({ data }) => {
    return import.meta.env.PROD ? !data.draft : true;
  });

  const blogPages: SitemapPage[] = posts.map((post) => ({
    url: `blog/${post.id}/`,
    changefreq: 'monthly',
    priority: '0.8',
    lastmod: (post.data.updatedDate ?? post.data.pubDate).toISOString().split('T')[0],
  }));

  const allPages = [...basePages, ...blogPages];
  const sitemap = generateSitemapXml(baseUrl, allPages);

  return new Response(sitemap, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
    },
  });
};
