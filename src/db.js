/* Товары и заказы. Без настроек Firebase всё живёт в localStorage этого браузера (демо). */
import { useEffect, useMemo, useState } from 'react';
import { collection, deleteDoc, doc, getDocs, getFirestore, setDoc, writeBatch } from 'firebase/firestore/lite';
import { app, configured } from './firebase.js';
import { SEED } from './seed.js';
import { normalize } from './products.js';
import { demoOrders } from './demoOrders.js';

const db = configured ? getFirestore(app) : null;
const EVENT = 'kinderin-db';
const key = name => `kinderin2-${name}`;
const initial = { products: () => SEED, orders: () => demoOrders(SEED), 'my-orders': () => [] };

export function readLocal(name) {
  try { return JSON.parse(localStorage.getItem(key(name))) ?? initial[name](); } catch { return initial[name](); }
}
function writeLocal(name, list) {
  localStorage.setItem(key(name), JSON.stringify(list));
  window.dispatchEvent(new Event(EVENT));
}
const changed = () => window.dispatchEvent(new Event(EVENT));

function useCollection(name, remote = configured) {
  const [state, setState] = useState({ list: [], loading: true, error: null });
  useEffect(() => {
    const load = remote
      ? () => getDocs(collection(db, name)).then(
        snap => setState({ list: snap.docs.map(d => ({ ...d.data(), id: d.id })), loading: false, error: null }),
        error => setState({ list: [], loading: false, error }))
      : () => setState({ list: readLocal(name), loading: false, error: null });
    load();
    window.addEventListener(EVENT, load);
    window.addEventListener('storage', load);
    return () => { window.removeEventListener(EVENT, load); window.removeEventListener('storage', load); };
  }, [name, remote]);
  return state;
}

export function useProducts() {
  const { list, loading, error } = useCollection('products');
  const products = useMemo(() => list.map(normalize).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)), [list]);
  return { products, loading, error };
}
export function useOrders() {
  const { list, loading, error } = useCollection('orders');
  const orders = useMemo(() => [...list].sort((a, b) => b.createdAt - a.createdAt), [list]);
  return { orders, loading, error };
}
/* История покупателя: в демо берётся из общей базы (статусы обновляются), с Firebase — копия в браузере. */
export function useMyOrders(customer) {
  const { list } = useCollection(configured ? 'my-orders' : 'orders', false);
  return useMemo(() => (customer ? list.filter(o => o.customer.card === customer.card || (customer.phone && o.customer.phone === customer.phone)).sort((a, b) => b.createdAt - a.createdAt) : []), [list, customer]);
}

export async function save(name, { id, ...data }) {
  const docId = id || crypto.randomUUID();
  if (configured) return setDoc(doc(db, name, docId), data).then(changed);
  const list = readLocal(name);
  const item = { ...data, id: docId };
  writeLocal(name, list.some(x => x.id === docId) ? list.map(x => (x.id === docId ? item : x)) : [item, ...list]);
}
export async function remove(name, id) {
  if (configured) return deleteDoc(doc(db, name, id)).then(changed);
  writeLocal(name, readLocal(name).filter(x => x.id !== id));
}
export async function placeOrder(order) {
  await save('orders', order);
  if (configured) writeLocal('my-orders', [order, ...readLocal('my-orders')]);
  return order;
}
export async function importSeed() {
  if (!configured) return writeLocal('products', SEED);
  const batch = writeBatch(db);
  SEED.forEach(({ id, ...data }) => batch.set(doc(db, 'products', id), data));
  return batch.commit().then(changed);
}
export function resetDemo() {
  Object.keys(initial).forEach(name => localStorage.removeItem(key(name)));
  changed();
}
