import { useEffect, useState } from 'react';
import { Link, useOutletContext, useParams } from 'react-router-dom';
import { ArrowLeft, Check, Plus, Share2, X, Zap } from 'lucide-react';
import ProductCard from '../components/ProductCard.jsx';
import { ToyImage } from '../components/ui.jsx';
import { useLang } from '../i18n.jsx';
import { useCart } from '../state/cart.jsx';
import { BRANCHES, BRANCH_INFO, MAX_QTY, ageLabel, available, benefitOf, hasAge, inBranch, money, nameOf, onSale, priceOf } from '../products.js';

/* Игрушки того же возраста, ближайшие по цене. */
const similar = (list, p) => list
  .filter(x => x.id !== p.id && available(x) && (!hasAge(p) || (hasAge(x) && x.ageFrom <= (p.ageTo ?? p.ageFrom + 2) && (x.ageTo ?? 99) >= p.ageFrom)))
  .sort((a, b) => Math.abs(priceOf(a) - priceOf(p)) - Math.abs(priceOf(b) - priceOf(p)))
  .slice(0, 4);

export default function Product() {
  const { id } = useParams();
  const { products, loading, openQuick } = useOutletContext();
  const { t, lang } = useLang();
  const { items, add, setOpen } = useCart();
  const [copied, setCopied] = useState(false);
  const p = products.find(x => x.id === id);
  const name = p ? nameOf(p, lang) : '';

  useEffect(() => {
    if (!name) return;
    const before = document.title;
    document.title = `${name} — kinderin`;
    return () => { document.title = before; };
  }, [name]);
  useEffect(() => setCopied(false), [id]);

  if (!p) {
    return (
      <section className="mx-auto max-w-xl px-4 py-16 text-center min-h-[60vh]">
        <p className="font-display font-extrabold text-2xl">{loading ? t('Загружаем…', 'Yuklanmoqda…') : t('Такой игрушки больше нет', 'Bunday o‘yinchoq endi yo‘q')}</p>
        {!loading && <Link to="/#ages" className="btn-primary inline-flex mt-5 px-6 py-3">{t('В каталог', 'Katalogga')}</Link>}
      </section>
    );
  }

  const can = available(p);
  const inCart = items[p.id] || 0;
  const share = async () => {
    const data = { title: name, text: `${name} — ${money(priceOf(p), lang)}`, url: location.href };
    try {
      if (navigator.share) await navigator.share(data);
      else { await navigator.clipboard.writeText(data.url); setCopied(true); }
    } catch { /* покупатель закрыл окно «Поделиться» */ }
  };
  const more = similar(products, p);

  return (
    <section className="mx-auto max-w-6xl px-3 sm:px-6 py-5 md:py-10">
      <Link to="/#ages" className="inline-flex items-center gap-1.5 font-bold text-soft hover:text-mandarin"><ArrowLeft className="ico" />{t('Каталог', 'Katalog')}</Link>
      <div className="mt-4 grid md:grid-cols-2 gap-6 md:gap-10 items-start">
        <div className={`card overflow-hidden w-full max-w-md mx-auto ${p.photo ? 'aspect-[4/5]' : 'aspect-square p-4'}`}><ToyImage product={p} /></div>
        <div>
          <div className="flex flex-wrap gap-1.5 text-xs font-extrabold text-white">
            {hasAge(p) && <span className="rounded-full bg-leaf px-3 py-1">{ageLabel(p, lang)}</span>}
            {p.isHit && <span className="rounded-full bg-mandarin px-3 py-1">{t('Хит', 'Xit')}</span>}
            {p.isNew && <span className="rounded-full bg-ink px-3 py-1">{t('Новинка', 'Yangi')}</span>}
          </div>
          <h1 className="mt-3 font-display font-extrabold text-2xl sm:text-4xl leading-tight">{name}</h1>
          <p className="mt-3 flex flex-wrap items-baseline gap-3">
            <span className="font-display font-extrabold text-3xl">{money(priceOf(p), lang)}</span>
            {onSale(p) && <s className="text-lg text-soft font-semibold">{money(p.price, lang)}</s>}
          </p>
          {benefitOf(p, lang) && <p className="mt-3 text-base sm:text-lg text-soft leading-relaxed">{benefitOf(p, lang)}</p>}
          <p className="mt-2 text-sm font-bold text-soft">{t('Арт.', 'Art.')} {p.sku || '—'}</p>

          <div className="mt-5 flex flex-col sm:flex-row gap-2.5">
            <button type="button" className="btn-primary flex-1 min-h-14 text-lg disabled:opacity-50" disabled={!can || inCart >= MAX_QTY} onClick={() => add(p)}>
              <Plus className="ico" />{!can ? t('Нет в наличии', 'Mavjud emas') : t('В корзину', 'Savatga')}
            </button>
            <button type="button" className="btn-plain flex-1 min-h-14 disabled:opacity-50" disabled={!can} onClick={() => openQuick(p)}><Zap className="ico" />{t('Заказать в 1 клик', '1 bosishda buyurtma')}</button>
          </div>
          {inCart > 0 && <button type="button" className="mt-2 text-sm font-bold underline" onClick={() => setOpen(true)}>{t(`В корзине: ${inCart}. Открыть`, `Savatda: ${inCart}. Ochish`)}</button>}

          <h2 className="mt-6 font-display font-extrabold text-lg">{t('Где есть', 'Qayerda bor')}</h2>
          <ul className="mt-2 space-y-2">
            {Object.entries(BRANCHES).map(([k, branch]) => (
              <li key={k} className={`flex items-center gap-2.5 rounded-2xl border p-3 text-sm ${inBranch(p, k) ? 'border-leaf bg-leaf-tint' : 'border-line text-soft'}`}>
                {inBranch(p, k) ? <Check className="ico text-leaf" /> : <X className="ico" />}
                <span><b>{branch}</b> · {BRANCH_INFO[k].address[lang === 'uz' ? 1 : 0]} · {t(`до ${BRANCH_INFO[k].until}`, `${BRANCH_INFO[k].until} gacha`)}</span>
              </li>
            ))}
          </ul>
          <button type="button" className="btn-plain mt-4 px-5 py-2.5" onClick={share}><Share2 className="ico" />{copied ? t('Ссылка скопирована', 'Havola nusxalandi') : t('Поделиться', 'Ulashish')}</button>
        </div>
      </div>
      {more.length > 0 && (
        <>
          <h2 className="h2 mt-10">{t('Похожие игрушки', 'O‘xshash o‘yinchoqlar')}</h2>
          <div className="mt-4 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">{more.map(x => <ProductCard key={x.id} product={x} onQuick={openQuick} />)}</div>
        </>
      )}
    </section>
  );
}
