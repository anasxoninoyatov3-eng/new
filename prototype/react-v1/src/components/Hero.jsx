import { Icon, Mascot, Out, ToyImage } from './ui.jsx';
import { BOT, ageLabel, linkOf, money, onSale, priceOf, shopNames } from '../products.js';
import { ART } from '../art.js';

const CATS = [['tablet', 'Рисование'], ['fire', 'Конструкторы'], ['ambulance', 'Машинки'], ['cube', 'Антистресс']];

export default function Hero({ products, onQuiz }) {
  const stock = products.filter(p => p.inStock);
  const hit = stock.find(p => p.featured) || stock[0];

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-milk to-sand">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10 lg:py-16 grid lg:grid-cols-[1.05fr_.95fr] gap-12 lg:gap-10 items-center">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full bg-leaf text-white text-[13px] sm:text-sm font-bold px-4 py-2">Сеть магазинов игрушек в Ташкенте • Доставка за 60 минут</p>
          <h1 className="font-display font-bold tracking-tight leading-[1.02] text-[42px] sm:text-6xl xl:text-[72px] mt-5">
            Игрушки, от которых у детей{' '}
            <span className="relative inline-block text-mandarin">горят глаза
              <svg className="absolute left-0 -bottom-2 w-full h-3" viewBox="0 0 200 12" preserveAspectRatio="none" aria-hidden="true"><path d="M3 8.500Q60 2 110 6t87-2" fill="none" stroke="#009E3C" strokeWidth="4" strokeLinecap="round" /></svg>
            </span>
          </h1>
          <p className="mt-6 text-lg sm:text-xl text-soft max-w-xl leading-relaxed">Подберите идеальный подарок по возрасту и бюджету за 1 минуту. Оригинальные бренды, проверка перед оплатой и быстрый заказ через Telegram-каталог.</p>
          <div className="mt-8 flex flex-col sm:flex-row sm:flex-wrap gap-3">
            <Out className="btn-primary px-6 py-4 text-lg sm:whitespace-nowrap" href={BOT}><Icon name="send" />Перейти в каталог в Telegram</Out>
            <button type="button" className="btn-leaf px-6 py-4 text-lg sm:whitespace-nowrap" onClick={onQuiz}><Icon name="gift" />Подобрать подарок за 30 сек</button>
          </div>
          <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold">
            <li className="flex items-center gap-1.5"><Icon name="check" className="text-leaf" />Без установки приложений</li>
            <li className="flex items-center gap-1.5"><Icon name="check" className="text-leaf" />Ежедневно 09:00 – 22:00</li>
          </ul>
        </div>

        <div id="hits" className="relative w-full max-w-[520px] mx-auto pt-28 scroll-mt-24">
          <Mascot className="bob absolute top-0 right-6 sm:right-10 w-32 h-32 sm:w-36 sm:h-36" />
          <span className="bob-late absolute -left-1 sm:-left-8 top-14 z-10 card !rounded-2xl !shadow-lift flex items-center gap-2 px-3.5 py-2.5 text-sm font-extrabold"><Icon name="shield" className="text-leaf !w-6 !h-6" />100% оригинал</span>
          <article className="card relative p-4 sm:p-5">
            <div className="flex items-center gap-3 whitespace-nowrap">
              <span className="rounded-full bg-mandarin text-white font-display font-semibold px-3.5 py-1">Новинка</span>
              {hit && <span className="flex items-center gap-1.5 text-sm font-bold text-leaf-deep"><i className="w-2 h-2 rounded-full bg-leaf" />В наличии</span>}
            </div>
            <div className="relative mt-3">
              <div className="rounded-3xl bg-mandarin-tint aspect-[16/10] p-2">{hit ? <ToyImage product={hit} /> : null}</div>
              <span className="bob absolute -right-3 sm:-right-10 -bottom-3 z-10 card !rounded-2xl !shadow-lift flex items-center gap-2 px-3.5 py-2.5 text-sm font-extrabold"><Icon name="wallet" className="text-mandarin !w-6 !h-6" />Оплата при получении</span>
            </div>
            {hit && (
              <div className="mt-4">
                <h2 className="font-display font-bold text-xl sm:text-2xl leading-tight">{hit.name}</h2>
                <p className="text-sm text-soft mt-1">{[ageLabel(hit), shopNames(hit)].filter(Boolean).join(' • ')}</p>
                <p className="font-display font-extrabold text-2xl mt-2 whitespace-nowrap">{money(priceOf(hit))}{onSale(hit) && <s className="ml-3 text-sm text-soft font-semibold">{money(hit.price)}</s>}</p>
              </div>
            )}
            <Out className="btn-primary w-full mt-4 py-3" href={hit ? linkOf(hit) : BOT}>Заказать в боте<Icon name="arrow" /></Out>
          </article>
          <div className="mt-4">
            <p className="text-sm font-bold text-soft mb-2">Популярные разделы</p>
            <div className="grid grid-cols-4 gap-2">
              {CATS.map(([art, label]) => (
                <a key={art} href="#ages" className="card !rounded-2xl p-1.5 text-center hover:-translate-y-0.5 transition min-w-0">
                  <span className="block h-14" dangerouslySetInnerHTML={{ __html: ART[art] }} />
                  <span className="block text-[11px] sm:text-xs font-bold truncate">{label}</span>
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
