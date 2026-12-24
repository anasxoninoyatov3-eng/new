import ProductCard from './ProductCard.jsx';
import { Icon, Out } from './ui.jsx';
import { useLang } from '../i18n.jsx';
import { CATALOG, available, onSale } from '../products.js';

export default function Sale({ products, onQuick }) {
  const { t } = useLang();
  const list = products.filter(p => available(p) && onSale(p));
  if (!list.length) return null;
  const top = Math.max(...list.map(p => Math.round((1 - p.salePrice / p.price) * 100)));
  return (
    <section id="sale" className="bg-mandarin-tint border-y border-line">
      <div className="mx-auto max-w-7xl px-3 sm:px-6 py-8 md:py-14">
        <h2 className="h2">{t('Распродажа: скидки до', 'Chegirmalar:')} <span className="text-mandarin">{top}%</span>{t('', ' gacha')}</h2>
        <div className="no-bar mt-5 md:mt-7 -mx-3 px-3 scroll-px-3 flex gap-3 md:gap-4 overflow-x-auto pb-4 snap-x">
          {list.map(p => <div key={p.id} className="snap-start shrink-0 w-[172px] sm:w-[270px] flex *:w-full"><ProductCard product={p} onQuick={onQuick} /></div>)}
        </div>
        <Out className="btn-primary mt-3 px-6 py-3.5" href={`${CATALOG}outlet`}>{t('Вся распродажа в боте', 'Barcha chegirmalar botda')}<Icon name="arrow" /></Out>
      </div>
    </section>
  );
}
