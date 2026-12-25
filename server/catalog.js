import { createHash } from 'node:crypto';
import { db, hasStore } from './store.js';
import { BENEFITS_UZ, NAMES_UZ } from './uz.js';

/* Старые придуманные товары из стартового набора: их больше не показываем.
   Если такой товар пришёл из канала (есть tgMessageId), он настоящий. */
const PLACEHOLDERS = new Set(['p-25050', 'p-30420', 'p-94213', 'p-KN0738', 'sale-mclaren', 'sale-monster-truck', 'sale-piano', 'sale-tank300', 'sale-track', 'sale-v22']);

export async function readCatalog() {
  if (!hasStore()) return [];
  return (await db('HVALS', 'products')).map(JSON.parse).filter(p => p.tgMessageId || !PLACEHOLDERS.has(p.id))
    .map(p => ({ ...p, nameUz: p.nameUz || NAMES_UZ[p.id] || '', benefitUz: p.benefitUz || BENEFITS_UZ[p.id] || '' }));
}
/* Фото лежат отдельно от товаров, иначе список каталога станет слишком тяжёлым. */
export async function savePhoto(id, data) {
  await db('HSET', 'photos', id, data);
  return `/api/photo?id=${encodeURIComponent(id)}&v=${createHash('sha256').update(data).digest('hex').slice(0, 8)}`;
}
export async function saveProduct(product) {
  if (product.photo?.startsWith('data:')) product.photo = await savePhoto(product.id, product.photo);
  await db('HSET', 'products', product.id, JSON.stringify(product));
}
