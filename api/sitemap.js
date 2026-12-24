/* /sitemap.xml: главная и страницы всех товаров в наличии. Строится из базы, поэтому новые посты попадают сами. */
import { readCatalog } from '../server/catalog.js';
import { available, normalize } from '../src/products.js';

export default async function handler(req, res) {
  const site = `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL || req.headers.host}`;
  try {
    const pages = [`${site}/`, ...(await readCatalog()).map(normalize).filter(available).map(p => `${site}/product/${encodeURIComponent(p.id)}`)];
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader('Cache-Control', 'public, s-maxage=3600');
    res.end(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map(url => `  <url><loc>${url}</loc></url>`).join('\n')}\n</urlset>\n`);
  } catch (e) {
    // Лучше ошибка, чем пустая карта: поисковик зайдёт позже.
    console.error('sitemap', e.message);
    res.statusCode = 500;
    res.end();
  }
}
