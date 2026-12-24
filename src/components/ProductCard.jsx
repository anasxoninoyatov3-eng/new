import { Link } from 'react-router-dom';
import { Plus, Zap } from 'lucide-react';
import { ToyImage } from './ui.jsx';
import { useLang } from '../i18n.jsx';
import { useCart } from '../state/cart.jsx';
import { BRANCHES, ageLabel, available, benefitOf, hasAge, money, nameOf, onSale, priceOf, MAX_QTY, inBranch } from '../products.js';

export default function ProductCard({ product: p, onQuick, tint = '#FFF4E6' }) {
  const { t, lang } = useLang();
  const { items, add } = useCart();
  const can = available(p);
  const full = (items[p.id] || 0) >= MAX_QTY;
  const page = `/product/${encodeURIComponent(p.id)}`;
  return (
    <article className="card !rounded-[20px] sm:!rounded-[28px] p-2 sm:p-3.5 flex flex-col min-w-0 transition md:hover:-translate-y-1 md:hover:shadow-lift">
      {/* Фото постов вертикальные (4:5) и занимают всю рамку; цветной фон нужен только рисункам. */}
      <div className={`relative rounded-2xl sm:rounded-[20px] overflow-hidden ${p.photo ? 'aspect-[4/5]' : 'aspect-square sm:aspect-[4/3] p-1.5 sm:p-2'}`} style={p.photo ? undefined : { background: tint }}>
        <Link to={page} className="block w-full h-full" aria-label={nameOf(p, lang)}><ToyImage product={p} /></Link>
        {/* На фото сверху логотип, поэтому метки снизу. */}
        <div className={`absolute left-1.5 sm:left-2.5 ${p.photo ? 'bottom-1.5 sm:bottom-2.5' : 'top-1.5 sm:top-2.5'} flex flex-wrap gap-1 text-[10px] sm:text-xs font-extrabold text-white`}>
          {hasAge(p) && <span className="rounded-full bg-leaf px-2 py-0.5 sm:py-1">{ageLabel(p, lang)}</span>}
          {p.isHit && <span className="rounded-full bg-mandarin px-2 py-0.5 sm:py-1">{t('Хит', 'Xit')}</span>}
          {p.isNew && <span className="rounded-full bg-ink px-2 py-0.5 sm:py-1">{t('Новинка', 'Yangi')}</span>}
        </div>
      </div>
      <div className="px-0.5 sm:px-1.5 pt-2 sm:pt-3 flex flex-col flex-1">
        <p className="font-display font-extrabold text-base sm:text-[22px] leading-tight">{money(priceOf(p), lang)}</p>
        {onSale(p) && <s className="text-xs sm:text-sm text-soft font-semibold">{money(p.price, lang)}</s>}
        <h3 className="mt-1 font-display font-bold text-[13px] sm:text-xl leading-tight line-clamp-2 sm:line-clamp-none"><Link to={page} className="hover:text-mandarin">{nameOf(p, lang)}</Link></h3>
        {benefitOf(p, lang) && <p className="hidden sm:block mt-1.5 text-sm text-soft">{benefitOf(p, lang)}</p>}
        <div className="mt-auto pt-2">
          <p className="text-[10px] sm:text-xs font-bold text-soft">{t('Арт.', 'Art.')} {p.sku || '—'}</p>
          <ul className="mt-1 flex flex-wrap gap-1" aria-label={t('Наличие в магазинах', 'Do‘konlardagi mavjudligi')}>
            {Object.entries(BRANCHES).map(([k, name]) => (
              <li key={k} className={`rounded-md px-1 sm:px-2 py-0.5 text-[10px] sm:text-[11px] font-bold ${inBranch(p, k) ? 'bg-leaf-tint text-leaf-deep' : 'bg-sand text-soft line-through'}`}>{name}</li>
            ))}
          </ul>
        </div>
        <button type="button" className="btn-primary !rounded-xl sm:!rounded-2xl w-full mt-2 sm:mt-3 min-h-11 text-sm sm:text-base !gap-1 px-1 disabled:opacity-50" disabled={!can || full} onClick={() => add(p)}>
          <Plus className="ico" />{!can ? t('Нет в наличии', 'Mavjud emas') : full ? t('Уже в корзине', 'Savatda') : t('В корзину', 'Savatga')}
        </button>
        <button type="button" className="btn-plain !rounded-xl sm:!rounded-2xl w-full mt-1.5 sm:mt-2 min-h-10 text-xs sm:text-sm !gap-1 px-1 disabled:opacity-50" disabled={!can} onClick={() => onQuick(p)}>
          <Zap className="ico" /><span className="sm:hidden">{t('В 1 клик', '1 bosishda')}</span><span className="hidden sm:inline">{t('Быстрый заказ в 1 клик', '1 bosishda buyurtma')}</span>
        </button>
      </div>
    </article>
  );
}
