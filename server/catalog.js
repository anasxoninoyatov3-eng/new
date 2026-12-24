import { SEED } from '../src/seed.js';
import { createHash } from 'node:crypto';
import { db, hasStore } from './store.js';

/* Пока панель ничего не меняла, каталог — это стартовые товары из кода. */
export async function readCatalog() {
  if (!hasStore() || !(await db('GET', 'catalog:ready'))) return SEED;
  return (await db('HVALS', 'products')).map(JSON.parse);
}
export async function prepareCatalog() {
  if (await db('GET', 'catalog:ready')) return;
  for (const p of SEED) await db('HSET', 'products', p.id, JSON.stringify(p));
  await db('SET', 'catalog:ready', '1');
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
