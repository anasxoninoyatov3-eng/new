/* Страница товара с превью для мессенджеров: тот же index.html, но со своими заголовком, ценой и фото.
   Telegram и другие не выполняют JavaScript, поэтому теги подставляются на сервере. */
import { readCatalog } from '../server/catalog.js';
import { money, normalize, priceOf, branchNames } from '../src/products.js';

const escape = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

export function withPreview(html, product, site) {
  const title = `${product.name} — ${money(priceOf(product))}`;
  const description = [product.benefit, branchNames(product) && `Есть в филиалах: ${branchNames(product)}`].filter(Boolean).join(' ');
  const url = `${site}/product/${encodeURIComponent(product.id)}`;
  const image = product.photo?.startsWith('/') ? `${site}${product.photo}` : `${site}/mascot.png`;
  const tags = [['og:type', 'product'], ['og:site_name', 'kinderin'], ['og:title', title], ['og:description', description], ['og:url', url], ['og:image', image]]
    .map(([name, value]) => `<meta property="${name}" content="${escape(value)}" />`).join('\n    ');
  return html
    .replace(/\s*<meta property="og:[^>]*>/g, '')
    .replace(/<title>[^<]*<\/title>/, () => `<title>${escape(title)} | kinderin</title>`)
    .replace(/<meta name="description"[^>]*>/, () => `<meta name="description" content="${escape(description)}" />`)
    .replace('</head>', () => `  <meta name="twitter:card" content="summary_large_image" />\n    ${tags}\n  </head>`);
}

export default async function handler(req, res) {
  const site = `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL || req.headers.host}`;
  let html;
  try {
    const page = await fetch(`${site}/index.html`);
    if (!page.ok) throw new Error(`index ${page.status}`);
    html = await page.text();
  } catch (e) {
    console.error('page', e.message);
    res.statusCode = 302;
    res.setHeader('Location', '/');
    return res.end();
  }
  // Если база не ответила, покупатель всё равно получает обычную страницу.
  try {
    const product = (await readCatalog()).map(normalize).find(p => p.id === req.query?.id);
    if (product) html = withPreview(html, product, site);
  } catch (e) { console.error('page', e.message); }
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=300');
  res.end(html);
}
