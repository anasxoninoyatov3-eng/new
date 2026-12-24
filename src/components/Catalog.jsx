import { useState } from 'react';
import { Search } from 'lucide-react';
import ProductCard from './ProductCard.jsx';
import { Out } from './ui.jsx';
import { useLang } from '../i18n.jsx';
import { AGES, BOT, BRANCHES, BUDGETS, budgetOf, fitsAge, hasAge, inBranch, nameOf, onSale, priceOf } from '../products.js';

const PAGE = 12;
const TINTS = ['#FFF4E6', '#FFF0E0', '#EBF8F0'];
const START = { age: 'all', branch: '', budget: '', sort: 'new', search: '', limit: PAGE };
// Фильтры не сбрасываются, когда покупатель открывает игрушку и возвращается.
let saved = START;

export default function Catalog({ products, loading, onQuick }) {
  const { t, lang } = useLang();
  const [filters, setFilters] = useState(() => saved);
  const { age, branch, budget, sort, search, limit } = filters;
  // Любое изменение фильтра начинает список сначала.
  const set = (key, value) => setFilters(old => (saved = { ...old, [key]: value, limit: key === 'limit' ? value : PAGE }));
  const query = search.trim().toLowerCase();
  const list = products.filter(p => p.inStock
    && (age === 'all' ? hasAge(p) || !onSale(p) : fitsAge(p, age))
    && (!branch || inBranch(p, branch))
    && (!budget || budgetOf(priceOf(p)) === budget)
    && (!query || `${nameOf(p, lang)} ${p.sku}`.toLowerCase().includes(query)));
  // Без сортировки порядок «сначала новые» приходит из useProducts.
  if (sort !== 'new') list.sort((a, b) => (sort === 'cheap' ? 1 : -1) * (priceOf(a) - priceOf(b)));

  return (
    <section id="ages" className="mx-auto max-w-7xl px-3 sm:px-6 py-8 md:py-16 lg:py-20">
      <h2 className="h2">{t('Каталог игрушек', 'O‘yinchoqlar katalogi')}</h2>
      <div className="no-bar mt-6 -mx-4 px-4 sm:mx-0 sm:px-0 flex gap-2.5 overflow-x-auto pt-1 pb-2" role="group" aria-label={t('Возраст', 'Yosh')}>
        {AGES.map(([key, ru, uz]) => (
          <button key={key} type="button" aria-pressed={age === key} onClick={() => set('age', key)}
            className={`${age === key ? 'btn-primary border-2 border-b-4' : 'btn-plain'} px-4 sm:px-5 py-2.5 min-h-11 whitespace-nowrap`}>{t(ru, uz)}</button>
        ))}
      </div>
      <div className="mt-3 flex flex-col lg:flex-row gap-3">
        <label className="relative flex-1">
          <Search className="ico absolute left-4 top-1/2 -translate-y-1/2 text-soft" />
          <input className="field !pl-11" type="search" value={search} onChange={e => set('search', e.target.value)} placeholder={t('Название или артикул', 'Nomi yoki artikuli')} />
        </label>
        <select className="field sm:w-52" value={branch} onChange={e => set('branch', e.target.value)} aria-label={t('Филиал', 'Filial')}>
          <option value="">{t('Все филиалы', 'Barcha filiallar')}</option>
          {Object.entries(BRANCHES).map(([k, name]) => <option key={k} value={k}>{name}</option>)}
        </select>
        <div className="flex gap-3">
          <select className="field sm:w-52" value={budget} onChange={e => set('budget', e.target.value)} aria-label={t('Цена', 'Narx')}>
            <option value="">{t('Любая цена', 'Istalgan narx')}</option>
            {Object.entries(BUDGETS).map(([k, [ru, uz]]) => <option key={k} value={k}>{t(ru, uz)}</option>)}
          </select>
          <select className="field sm:w-52" value={sort} onChange={e => set('sort', e.target.value)} aria-label={t('Сортировка', 'Saralash')}>
            <option value="new">{t('Сначала новые', 'Avval yangilari')}</option>
            <option value="cheap">{t('Сначала дешёвые', 'Avval arzonlari')}</option>
            <option value="costly">{t('Сначала дорогие', 'Avval qimmatlari')}</option>
          </select>
        </div>
      </div>
      <p className="mt-3 text-sm font-bold text-soft" aria-live="polite">{loading ? '' : t(`Найдено: ${list.length}`, `Topildi: ${list.length}`)}</p>
      <div className="mt-5 grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-5">
        {list.slice(0, limit).map((p, i) => <ProductCard key={p.id} product={p} onQuick={onQuick} tint={TINTS[i % 3]} />)}
        {!list.length && (
          <div className="card p-7 col-span-full text-center">
            <p className="font-display font-extrabold text-xl">{loading ? t('Загружаем…', 'Yuklanmoqda…') : t('Подберём игрушку лично', 'O‘yinchoqni shaxsan tanlab beramiz')}</p>
            {!loading && <Out className="btn-primary mt-4 px-5 py-3" href={BOT}>{t('Спросить в боте', 'Botda so‘rash')}</Out>}
          </div>
        )}
      </div>
      {list.length > limit && <button type="button" className="btn-plain mt-6 px-6 py-3" onClick={() => set('limit', limit + PAGE)}>{t('Показать ещё', 'Yana ko‘rsatish')}</button>}
    </section>
  );
}
