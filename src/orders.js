/* Расчёты и правила заказов. Условия бонусов и промокоды — демонстрационные. */
import { BRANCHES, money, nameOf, priceOf } from './products.js';

export const RULES = { cashback: 0.05, maxBonusShare: 0.3, welcome: 25000 };
export const PROMOS = { KINDER10: { percent: 10 }, PODAROK: { fixed: 30000, from: 200000 } };

export const STATUSES = {
  new: ['Новый', 'Yangi'],
  confirmed: ['Подтверждён менеджером', 'Menejer tasdiqladi'],
  courier: ['Передан курьеру', 'Kuryerga berildi'],
  done: ['Выполнен', 'Bajarildi'],
  cancelled: ['Отменён', 'Bekor qilindi']
};

export function discountFor(code, subtotal) {
  const promo = PROMOS[code];
  if (!promo || subtotal < (promo.from || 0)) return 0;
  return promo.percent ? Math.round(subtotal * promo.percent / 100) : Math.min(promo.fixed, subtotal);
}

export function totals(lines, code, useBonus, balance) {
  const subtotal = lines.reduce((sum, l) => sum + priceOf(l.product) * l.qty, 0);
  const discount = discountFor(code, subtotal);
  const bonusUsed = useBonus ? Math.max(0, Math.min(balance, Math.floor((subtotal - discount) * RULES.maxBonusShare))) : 0;
  const total = subtotal - discount - bonusUsed;
  return { subtotal, discount, bonusUsed, total, cashback: Math.round(total * RULES.cashback) };
}

export const balanceOf = orders => RULES.welcome
  + orders.filter(o => o.status === 'done').reduce((s, o) => s + o.cashback, 0)
  - orders.filter(o => o.status !== 'cancelled').reduce((s, o) => s + o.bonusUsed, 0);

/* Где хватает остатка на каждую позицию. */
export const branchHas = (branch, lines) => lines.every(l => (l.product.stock?.[branch] || 0) >= l.qty);
export const fulfilmentBranch = lines => Object.keys(BRANCHES).find(k => branchHas(k, lines))
  || Object.keys(BRANCHES).sort((a, b) => lines.filter(l => l.product.stock?.[b] > 0).length - lines.filter(l => l.product.stock?.[a] > 0).length)[0];

export function buildOrder({ lines, code = '', useBonus = false, balance = 0, customer, method, branch, address = '', channel = 'cart' }) {
  const sums = totals(lines, code, useBonus, balance);
  return {
    id: 'K-' + Date.now().toString(36).slice(-5).toUpperCase() + Math.floor(Math.random() * 90 + 10),
    createdAt: Date.now(), status: 'new', channel, customer, method, address,
    branch: branch || fulfilmentBranch(lines),
    promo: sums.discount ? code : '',
    items: lines.map(l => ({ id: l.product.id, sku: l.product.sku, name: l.product.name, price: priceOf(l.product), qty: l.qty })),
    taken: null, ...sums
  };
}

export function receipt(o) {
  return [
    `Заказ ${o.id} — kinderin`,
    new Date(o.createdAt).toLocaleString('ru-RU', { timeZone: 'Asia/Tashkent' }),
    '',
    ...o.items.map(i => `${i.sku}  ${i.name}\n      ${i.qty} × ${money(i.price)} = ${money(i.qty * i.price)}`),
    '',
    `Товары: ${money(o.subtotal)}`,
    o.discount ? `Промокод ${o.promo}: −${money(o.discount)}` : null,
    o.bonusUsed ? `Бонусы: −${money(o.bonusUsed)}` : null,
    `ИТОГО: ${money(o.total)}`,
    '',
    o.method === 'pickup' ? `Самовывоз: ${BRANCHES[o.branch]}` : `Доставка по Ташкенту: ${o.address}\nСобирает филиал: ${BRANCHES[o.branch]}`,
    `Клиент: ${o.customer.name || 'без имени'}, ${o.customer.phone}`,
    o.customer.card ? `Карта: ${o.customer.card}` : null,
    o.channel === 'quick' ? 'Быстрый заказ: перезвонить и уточнить детали' : null
  ].filter(x => x !== null).join('\n');
}

/* Остатки списываются, когда менеджер подтверждает заказ, и возвращаются при отмене. */
export function stockChange(order, status, products) {
  const shouldTake = ['confirmed', 'courier', 'done'].includes(status);
  if (shouldTake === Boolean(order.taken)) return { taken: order.taken, changed: [] };
  const taken = shouldTake ? {} : null;
  const changed = [];
  for (const item of order.items) {
    const product = products.find(p => p.id === item.id);
    if (!product) continue;
    const stock = { ...product.stock };
    if (shouldTake) {
      let left = item.qty;
      taken[item.id] = {};
      for (const k of [order.branch, ...Object.keys(BRANCHES).filter(b => b !== order.branch)]) {
        const n = Math.min(left, stock[k] || 0);
        if (n) { stock[k] -= n; taken[item.id][k] = n; left -= n; }
        if (order.method === 'pickup') break;
      }
    } else {
      for (const [k, n] of Object.entries(order.taken[item.id] || {})) stock[k] = (stock[k] || 0) + n;
    }
    changed.push({ ...product, stock });
  }
  return { taken, changed };
}

export const itemTitle = (item, products, lang) => {
  const p = products.find(x => x.id === item.id);
  return p ? nameOf(p, lang) : item.name;
};
