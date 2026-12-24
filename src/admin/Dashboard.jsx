import { Banknote, Receipt, ShoppingBag, TrendingUp } from 'lucide-react';
import { BRANCHES, dayKey, money } from '../products.js';

const PAID = ['confirmed', 'courier', 'done'];
const sum = list => list.reduce((s, o) => s + o.total, 0);

function Bars({ title, rows, format }) {
  const max = Math.max(1, ...rows.map(r => r[1]));
  return (
    <section className="card p-5">
      <h3 className="font-display font-extrabold text-lg mb-3">{title}</h3>
      {!rows.length && <p className="text-soft text-sm">Пока нет данных.</p>}
      {rows.map(([label, value]) => (
        <div key={label} className="mb-2.5">
          <p className="flex justify-between gap-3 text-sm font-bold"><span className="truncate">{label}</span><span className="whitespace-nowrap">{format(value)}</span></p>
          <div className="h-2.5 rounded-full bg-sand"><div className="h-full rounded-full bg-mandarin" style={{ width: `${value / max * 100}%` }} /></div>
        </div>
      ))}
    </section>
  );
}

export default function Dashboard({ orders }) {
  const today = dayKey();
  const weekStart = dayKey(Date.now() - 6 * 86400000);
  const week = orders.filter(o => o.status !== 'cancelled' && dayKey(o.createdAt) >= weekStart);
  const paid = week.filter(o => PAID.includes(o.status));
  const stats = [
    [Banknote, 'Выручка сегодня', money(sum(paid.filter(o => dayKey(o.createdAt) === today)))],
    [TrendingUp, 'Выручка за 7 дней', money(sum(paid))],
    [ShoppingBag, 'Заказов сегодня / за 7 дней', `${week.filter(o => dayKey(o.createdAt) === today).length} / ${week.length}`],
    [Receipt, 'Средний чек', money(paid.length ? sum(paid) / paid.length : 0)]
  ];
  const toys = {};
  paid.forEach(o => o.items.forEach(i => { toys[i.name] = (toys[i.name] || 0) + i.qty; }));
  const top = Object.entries(toys).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const branches = Object.entries(BRANCHES).map(([k, name]) => [name, sum(paid.filter(o => o.branch === k))]);
  const days = Array.from({ length: 7 }, (_, i) => dayKey(Date.now() - (6 - i) * 86400000))
    .map(d => [`${d.slice(8)}.${d.slice(5, 7)}`, sum(paid.filter(o => dayKey(o.createdAt) === d))]);

  return (
    <div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(([C, label, value]) => (
          <div key={label} className="card p-5"><C className="w-7 h-7 text-mandarin" /><p className="mt-2 text-sm text-soft font-bold">{label}</p><p className="font-display font-extrabold text-2xl">{value}</p></div>
        ))}
      </div>
      <p className="mt-3 text-xs text-soft">Выручка считается по подтверждённым, переданным курьеру и выполненным заказам.</p>
      <div className="mt-4 grid lg:grid-cols-3 gap-4">
        <Bars title="Продажи по филиалам, 7 дней" rows={branches} format={money} />
        <Bars title="Топ игрушек, 7 дней" rows={top} format={v => `${v} шт.`} />
        <Bars title="Выручка по дням" rows={days} format={money} />
      </div>
    </div>
  );
}
