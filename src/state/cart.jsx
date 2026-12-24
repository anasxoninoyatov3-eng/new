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
  const count = Object.values(items).reduce((a, b) => a + b, 0);
  return <Ctx.Provider value={{ items, add, setQty, count, open, setOpen, clear: () => setItems({}) }}>{children}</Ctx.Provider>;
}
export const useCart = () => useContext(Ctx);
