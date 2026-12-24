/* Демонстрационные заказы за 7 дней — чтобы дашборд было на чём показать. Не настоящие продажи. */
import { buildOrder } from './orders.js';

export function demoOrders(products) {
  const names = ['Дилноза', 'Азиз', 'Мадина', 'Тимур', 'Шахло', 'Бекзод', 'Нигора', 'Руслан'];
  const branches = ['a', 'p', 'c', 'a', 'c'];
  const stocked = products.filter(p => p.price < 200000);
  if (!stocked.length) return [];
  return Array.from({ length: 24 }, (_, i) => {
    const lines = [{ product: stocked[i % stocked.length], qty: 1 + (i % 3 === 0 ? 1 : 0) }];
    if (i % 2) lines.push({ product: stocked[(i + 3) % stocked.length], qty: 1 });
    const order = buildOrder({
      lines, method: i % 3 ? 'delivery' : 'pickup', branch: branches[i % branches.length],
      address: i % 3 ? 'Демо-адрес' : '', customer: { name: names[i % names.length], phone: '+998 90 000 00 ' + String(10 + i), card: '' }
    });
    const age = Math.floor(i / 4);
    return {
      ...order, id: 'DEMO-' + (101 + i), demo: true,
      createdAt: Date.now() - age * 86400000 - (i % 4) * 60000 * 7,
      status: i < 2 ? 'new' : i < 4 ? 'confirmed' : i < 6 ? 'courier' : 'done',
      taken: i < 2 ? null : {}
    };
  });
}
