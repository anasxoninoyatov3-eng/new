import { SEED } from '../src/seed.js';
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
export const saveProduct = product => db('HSET', 'products', product.id, JSON.stringify(product));
