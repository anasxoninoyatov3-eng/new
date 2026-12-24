import { useState } from 'react';
import { Out, ToyImage } from './ui.jsx';
import { AGES, BOT, ageLabel, fitsAge, hasAge, linkOf, money, onSale, priceOf, shopNames } from '../products.js';

const PAGE = 12;
const BG = ['#FFF4E6', '#FFF0E0', '#EBF8F0'];

export default function Catalog({ products, loading }) {
  const [age, setAge] = useState('all');
  const [limit, setLimit] = useState(PAGE);
  // Акционные товары без возраста показываются только в блоке распродажи.
  const list = products.filter(p => p.inStock && (age === 'all' ? hasAge(p) || !onSale(p) : fitsAge(p, age)));

  return (
    <section id="ages" className="mx-auto max-w-7xl px-4 sm:px-6 py-16 lg:py-24">
      <h2 className="h2">Подбор по возрасту</h2>
      <p className="mt-3 text-lg text-soft max-w-2xl">Выберите, сколько лет ребёнку, и посмотрите новинки с наших полок. Полный каталог — в нашем Telegram-боте.</p>
      <div className="no-bar mt-7 -mx-4 px-4 sm:mx-0 sm:px-0 flex gap-2.5 overflow-x-auto pt-1 pb-2" role="group" aria-label="Фильтр по возрасту">
        {AGES.map(([key, label]) => (
          <button key={key} type="button" aria-pressed={age === key} onClick={() => { setAge(key); setLimit(PAGE); }}
            className={`${age === key ? 'btn-primary border-2 border-b-4' : 'btn-plain'} px-5 py-2.5 whitespace-nowrap`}>{label}</button>
        ))}
      </div>
      <p className="sr-only" aria-live="polite">Показано игрушек: {list.length}</p>
      <div className="mt-5 grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
        {list.slice(0, limit).map((p, i) => (
          <article key={p.id} className="card p-3.5 flex flex-col transition hover:-translate-y-1 hover:shadow-lift">
            <div className="relative rounded-[20px] aspect-[4/3] p-2" style={{ background: BG[i % 3] }}>
              <ToyImage product={p} />
              {hasAge(p) && <span className="absolute top-2.5 left-2.5 rounded-full bg-leaf text-white text-xs font-extrabold px-2.5 py-1">{ageLabel(p)}</span>}
            </div>
            <div className="px-1.5 pt-3.5 flex flex-col flex-1">
              <h3 className="font-display font-semibold text-xl leading-tight">{p.name}</h3>
              {p.benefit && <p className="mt-1.5 text-sm text-soft">{p.benefit}</p>}
              <div className="mt-auto pt-4">
                <p className="font-display font-bold text-[22px]">{money(priceOf(p))}{onSale(p) && <s className="ml-2 text-sm text-soft font-semibold">{money(p.price)}</s>}</p>
                <p className="mt-1 flex items-start gap-1.5 text-xs font-bold text-leaf-deep"><i className="w-2 h-2 mt-1 shrink-0 rounded-full bg-leaf" />В наличии{p.shops?.length ? `: ${shopNames(p)}` : ''}</p>
              </div>
              <Out className="btn-primary w-full mt-3 py-2.5" href={linkOf(p)}>Заказать в боте</Out>
            </div>
          </article>
        ))}
        {!list.length && (
          <div className="card p-7 sm:col-span-full text-center">
            <p className="font-display font-extrabold text-xl">{loading ? 'Загружаем игрушки…' : 'Подберём игрушку лично'}</p>
            {!loading && <><p className="mt-2 text-soft">Напишите возраст и бюджет — консультант предложит варианты.</p><Out className="btn-primary mt-4 px-5 py-3" href={BOT}>Спросить в боте</Out></>}
          </div>
        )}
      </div>
      {list.length > limit && <button type="button" className="btn-plain mt-6 px-6 py-3" onClick={() => setLimit(limit + PAGE)}>Показать ещё</button>}
      <p className="mt-5 text-sm text-soft">Перед визитом проверьте цену и наличие в боте @Kinderin_bot.</p>
    </section>
  );
}
