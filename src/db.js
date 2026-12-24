/* Товары и заказы лежат на сервере, общие для всех покупателей и панели. */
import { useEffect, useMemo, useState } from 'react';
import { api } from './api.js';
import { SEED } from './seed.js';
import { PHONE, normalize } from './products.js';

const EVENT = 'kinderin-db';
const changed = () => window.dispatchEvent(new Event(EVENT));

/* Перечитывает список после изменений, при возврате на вкладку и, если задано, по таймеру. */
function useRemote(path, field, initial, every = 0) {
  const [state, setState] = useState({ list: initial, loading: true, error: null });
  useEffect(() => {
    if (!path) return setState({ list: initial, loading: false, error: null });
    let alive = true;
    const load = () => api(path).then(
      data => alive && setState({ list: data[field], loading: false, error: null }),
      error => alive && setState(old => ({ ...old, loading: false, error })));
    load();
    const timer = every && setInterval(() => !document.hidden && load(), every);
    window.addEventListener(EVENT, load);
    window.addEventListener('focus', load);
    return () => { alive = false; clearInterval(timer); window.removeEventListener(EVENT, load); window.removeEventListener('focus', load); };
  }, [path, field, every]);
  return state;
}

const NONE = [];

export function useProducts() {
  const { list, loading, error } = useRemote('products', 'products', SEED);
  const products = useMemo(() => list.map(normalize).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)), [list]);
  return { products, loading, error };
}
export function useOrders() {
  const { list, loading, error } = useRemote('orders', 'orders', NONE, 8000);
  return { orders: list, loading, error };
}
export function useMyOrders(customer) {
  return useRemote(customer?.session ? 'orders?mine=1' : '', 'orders', NONE).list;
}

export const saveProduct = product => api('products', { method: 'PUT', body: { product } }).then(changed);
export const removeProduct = id => api('products', { method: 'DELETE', body: { id } }).then(changed);
export const setStatus = (id, status) => api('orders', { method: 'PATCH', body: { id, status } }).then(changed);
export async function placeOrder(request) {
  const { order } = await api('orders', { method: 'POST', body: request });
  changed();
  return order;
}

export function orderError(e, t) {
  if (e.code === 'stock') { changed(); return t('Какого-то товара уже не хватает. Проверьте корзину.', 'Ba’zi tovarlar yetarli emas. Savatni tekshiring.'); }
  if (e.code === 'limit') return t('Слишком много заказов подряд. Подождите 10 минут.', 'Juda ko‘p buyurtma. 10 daqiqa kuting.');
  if (e.code === 'phone') return t('Проверьте номер телефона.', 'Telefon raqamini tekshiring.');
  const call = PHONE.replace(/(\+998)(\d\d)(\d{3})(\d\d)(\d\d)/, '$1 $2 $3 $4 $5');
  return t(`Заказ не отправлен. Позвоните нам: ${call}`, `Buyurtma yuborilmadi. Qo‘ng‘iroq qiling: ${call}`);
}
