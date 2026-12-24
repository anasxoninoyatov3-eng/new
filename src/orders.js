/* Расчёты заказов — используются и в браузере, и на сервере. */
import { BRANCHES, inBranch, money, nameOf, priceOf } from './products.js';

export const STATUSES = {
  new: ['Новый', 'Yangi'],
  confirmed: ['Подтверждён менеджером', 'Menejer tasdiqladi'],
  courier: ['Передан курьеру', 'Kuryerga berildi'],
  done: ['Выполнен', 'Bajarildi'],
  cancelled: ['Отменён', 'Bekor qilindi']
};

export function totals(lines) {
  const total = lines.reduce((sum, l) => sum + priceOf(l.product) * l.qty, 0);
  return { subtotal: total, total };
}

/* Где есть каждая позиция. Хватает ли штук, менеджер уточняет по телефону. */
export const branchHas = (branch, lines) => lines.every(l => inBranch(l.product, branch));
export const fulfilmentBranch = lines => Object.keys(BRANCHES).find(k => branchHas(k, lines))
  || Object.keys(BRANCHES).sort((a, b) => lines.filter(l => inBranch(l.product, b)).length - lines.filter(l => inBranch(l.product, a)).length)[0];

export function buildOrder({ lines, customer, method, branch, address = '', channel = 'cart' }) {
  const sums = totals(lines);
  return {
    id: 'K-' + Date.now().toString(36).slice(-5).toUpperCase() + Math.floor(Math.random() * 90 + 10),
    createdAt: Date.now(), status: 'new', channel, customer, method, address,
    branch: branch || fulfilmentBranch(lines),
    items: lines.map(l => ({ id: l.product.id, sku: l.product.sku, name: l.product.name, price: priceOf(l.product), qty: l.qty })),
    ...sums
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
    `ИТОГО: ${money(o.total)}`,
    '',
    o.method === 'pickup' ? `Самовывоз: ${BRANCHES[o.branch]}` : `Доставка по Ташкенту: ${o.address}\nСобирает филиал: ${BRANCHES[o.branch]}`,
    `Клиент: ${o.customer.name || 'без имени'}, ${o.customer.phone}`,
    o.channel === 'quick' ? 'Быстрый заказ: перезвонить и уточнить детали' : null
  ].filter(x => x !== null).join('\n');
}

export const itemTitle = (item, products, lang) => {
  const p = products.find(x => x.id === item.id);
  return p ? nameOf(p, lang) : item.name;
};
