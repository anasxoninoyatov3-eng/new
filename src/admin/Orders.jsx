import { useState } from 'react';
import { Copy, Phone } from 'lucide-react';
import { BRANCHES, money } from '../products.js';
import { STATUSES, receipt, stockChange } from '../orders.js';
import { save } from '../db.js';

export default function Orders({ orders, products, run }) {
  const [search, setSearch] = useState('');
  const [busy, setBusy] = useState('');
  const query = search.trim().toLowerCase();
  const list = orders.filter(o => !query || `${o.id} ${o.customer.name} ${o.customer.phone} ${o.customer.card}`.toLowerCase().includes(query));

  const move = async (order, status) => {
    setBusy(order.id);
    await run(async () => {
      const { taken, changed } = stockChange(order, status, products);
      for (const product of changed) await save('products', product);
      await save('orders', { ...order, status, taken });
    }, `${order.id}: ${STATUSES[status][0]}`);
    setBusy('');
  };

  return (
    <div>
      <input className="field mb-4" type="search" placeholder="Номер заказа, телефон, имя или карта покупателя" value={search} onChange={e => setSearch(e.target.value)} />
      <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-4 items-start">
        {Object.entries(STATUSES).filter(([k]) => k !== 'cancelled' || list.some(o => o.status === 'cancelled')).map(([status, [title]]) => {
          const column = list.filter(o => o.status === status);
          return (
            <section key={status} className="rounded-3xl bg-sand p-3">
              <h3 className="font-display font-extrabold px-1 mb-3">{title} <span className="text-soft">({column.length})</span></h3>
              <ul className="space-y-3 max-h-[70vh] overflow-y-auto">
                {column.map(o => (
                  <li key={o.id} className="rounded-2xl bg-white border border-line p-3 text-sm">
                    <p className="flex justify-between gap-2 font-extrabold"><span>{o.id}</span><span>{money(o.total)}</span></p>
                    <p className="text-xs text-soft">{new Date(o.createdAt).toLocaleString('ru-RU', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })} · {o.method === 'pickup' ? 'Самовывоз' : 'Доставка'} · {BRANCHES[o.branch]}{o.channel === 'quick' ? ' · 1 клик' : ''}</p>
                    <ul className="mt-2">{o.items.map(i => <li key={i.id}>{i.qty} × {i.name} <span className="text-soft">({i.sku})</span></li>)}</ul>
                    <p className="mt-2 font-bold">{o.customer.name || 'Без имени'}{o.customer.card && <span className="text-soft"> · {o.customer.card}</span>}</p>
                    <a className="inline-flex items-center gap-1 underline" href={`tel:${o.customer.phone.replace(/\s/g, '')}`}><Phone className="w-3.5 h-3.5" />{o.customer.phone}</a>
                    {o.address && <p className="text-soft">{o.address}</p>}
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {Object.entries(STATUSES).filter(([k]) => k !== o.status).map(([k, [label]]) => (
                        <button key={k} type="button" disabled={busy === o.id} onClick={() => move(o, k)}
                          className={`rounded-xl border px-2 py-1 text-xs font-bold disabled:opacity-40 ${k === 'cancelled' ? 'border-line text-soft' : 'border-leaf text-leaf-deep hover:bg-leaf-tint'}`}>{label}</button>
                      ))}
                      <button type="button" className="rounded-xl border border-line px-2 py-1" title="Скопировать чек" aria-label="Скопировать чек" onClick={() => run(() => navigator.clipboard.writeText(receipt(o)), 'Чек скопирован')}><Copy className="w-4 h-4" /></button>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </div>
  );
}
