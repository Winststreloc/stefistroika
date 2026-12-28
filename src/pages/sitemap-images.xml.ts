import type { APIRoute } from 'astro';
import { portfolio } from '../data/portfolio';
import { site } from '../data/site';
import { fullPortfolioImage } from '../lib/portfolio';

export const GET: APIRoute = async () => {
  const images = await Promise.all(portfolio.map(([name]) => fullPortfolioImage(name)));
  const entries = images.map((image) =>
    `<image:image><image:loc>${new URL(image.src, site.url).href}</image:loc></image:image>`,
  ).join('');
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
  <url><loc>${site.url}/raboty/</loc>${entries}</url>
</urlset>`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
