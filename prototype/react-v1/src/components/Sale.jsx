import { Icon, Out } from './ui.jsx';
import { CATALOG, money, onSale, shopNames, today } from '../products.js';

export default function Sale({ products }) {
  const list = products.filter(p => p.inStock && onSale(p)).sort((a, b) => (b.saleEnd || '9').localeCompare(a.saleEnd || '9'));
  if (!list.length) return null;
  const off = p => Math.round((1 - p.salePrice / p.price) * 100);

  return (
    <section id="sale" className="bg-mandarin-tint border-y border-line">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-14">
        <h2 className="h2">Распродажа: скидки до <span className="text-mandarin">{Math.max(...list.map(off))}%</span></h2>
        <p className="mt-3 text-lg text-soft max-w-2xl">Скажите в магазине «видел акцию в Telegram-канале» — продавец применит эту цену.</p>
        <ul className="mt-8 grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {list.map(p => (
            <li key={p.id} className="card p-5 flex flex-col">
              {p.photo && <img src={p.photo} alt={p.name} className="w-full h-48 object-contain mb-3" loading="lazy" />}
              <p className="flex items-center gap-2 text-xs font-extrabold">
                <span className="rounded-full bg-mandarin text-white px-2.5 py-1">−{off(p)}%</span>
                {p.saleEnd && <span className="text-mandarin-deep">{p.saleEnd === today() ? 'Последний день' : `До ${p.saleEnd.slice(8)}.${p.saleEnd.slice(5, 7)}`}</span>}
              </p>
              <h3 className="mt-3 font-display font-extrabold text-lg leading-snug">{p.name}</h3>
              <div className="mt-auto pt-3">
                <p className="flex flex-wrap items-baseline gap-x-3"><span className="font-display font-extrabold text-2xl">{money(p.salePrice)}</span><s className="text-sm text-soft"><span className="sr-only">Было </span>{money(p.price)}</s></p>
                <p className="mt-1 text-xs font-bold text-leaf-deep">{shopNames(p)}</p>
              </div>
            </li>
          ))}
        </ul>
        <Out className="btn-primary mt-7 px-6 py-3.5" href={`${CATALOG}outlet`}>Вся распродажа в каталоге<Icon name="arrow" /></Out>
      </div>
    </section>
  );
}
