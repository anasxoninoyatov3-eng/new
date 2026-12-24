import { createContext, useContext, useEffect, useState } from 'react';
import { stockTotal } from '../products.js';

const Ctx = createContext(null);
const KEY = 'kinderin2-cart';

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } });
  const [open, setOpen] = useState(false);
  useEffect(() => localStorage.setItem(KEY, JSON.stringify(items)), [items]);

  const setQty = (id, qty) => setItems(old => {
    const next = { ...old };
    if (qty > 0) next[id] = qty; else delete next[id];
    return next;
  });
  const add = product => setQty(product.id, Math.min((items[product.id] || 0) + 1, stockTotal(product)));
  // Товары, которых в каталоге больше нет, убираются из корзины.
  const keep = ids => setItems(old => {
    const next = Object.fromEntries(Object.entries(old).filter(([id]) => ids.has(id)));
    return Object.keys(next).length === Object.keys(old).length ? old : next;
  });
  const count = Object.values(items).reduce((a, b) => a + b, 0);
  return <Ctx.Provider value={{ items, add, setQty, keep, count, open, setOpen, clear: () => setItems({}) }}>{children}</Ctx.Provider>;
}
export const useCart = () => useContext(Ctx);
