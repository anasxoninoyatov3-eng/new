/* Пост канала → товары в базе. Повторный или изменённый пост обновляет те же товары. */
import { parsePost } from '../src/tgParse.js';
import { readCatalog, saveProduct, savePhoto } from './catalog.js';

const same = (a, b) => a && b && a.toLowerCase() === b.toLowerCase();

export async function importPost({ id, date, text, links, title }, { photos = [], show = true } = {}) {
  const items = parsePost({ text, links, date, title });
  if (!items.length) return { saved: [], skipped: 0 };
  const catalog = await readCatalog();
  const urls = [];
  for (const [n, data] of photos.entries()) urls.push(data ? await savePhoto(n ? `tg-${id}-${n + 1}` : `tg-${id}`, data) : '');
  const saved = [];
  let skipped = 0;

  for (const [index, item] of items.entries()) {
    const ownId = `tg-${id}${items.length > 1 ? `-${index + 1}` : ''}`;
    const old = catalog.find(p => p.id === ownId)
      || catalog.find(p => (item.botId && p.botId === item.botId) || same(p.sku, item.sku))
      // Пост без артикула и ссылки: та же игрушка узнаётся по названию.
      || (!item.botId && !item.sku ? catalog.find(p => same(p.name, item.name)) : undefined);
    // Более старый пост не должен перетирать цену из более нового.
    if (old?.tgMessageId > id) { skipped++; continue; }

    const branches = item.branches;
    const stock = Object.fromEntries(['a', 'p', 'c'].map(k => [k, branches.length
      ? (branches.includes(k) ? old?.stock?.[k] || 1 : 0)
      : old?.stock?.[k] || 0]));
    const { soldOut, branches: _, name, benefit, benefitUz, ageFrom, ageTo, sku, botId, ...prices } = item;
    const product = {
      art: '', photo: '', interests: [], gender: 'any', featured: false,
      ...old,
      ...prices,
      // Название и описание, поправленные в панели, из канала не перезаписываются.
      id: old?.id || ownId,
      name: old?.name || name,
      benefit: old?.benefit || benefit,
      benefitUz: old?.benefitUz || benefitUz,
      sku: old?.sku || sku || botId || `TG${id}${items.length > 1 ? `-${index + 1}` : ''}`,
      botId: old?.botId || botId,
      ageFrom: ageFrom ?? old?.ageFrom ?? null,
      ageTo: ageFrom == null ? old?.ageTo ?? null : ageTo,
      stock, shops: Object.keys(stock).filter(k => stock[k] > 0),
      inStock: !soldOut && (old ? old.inStock !== false : show),
      tgMessageId: id,
      createdAt: old?.createdAt || date
    };
    const photoUrl = urls[index] || urls[0];
    if (photoUrl && (!product.photo || product.photo.includes(`id=tg-`))) product.photo = photoUrl;
    await saveProduct(product);
    saved.push(product.name);
  }
  return { saved, skipped };
}
