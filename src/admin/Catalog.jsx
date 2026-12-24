import { useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { BRANCHES, ageLabel, money, onSale, priceOf } from '../products.js';
import { importSeed, remove, save } from '../db.js';
import { ToyImage } from '../components/ui.jsx';
import ProductForm from './ProductForm.jsx';

export default function Catalog({ products, loading, run }) {
  const [editing, setEditing] = useState(null);
  const [search, setSearch] = useState('');
  const list = products.filter(p => `${p.name} ${p.sku}`.toLowerCase().includes(search.trim().toLowerCase()));
  return (
    <div>
      <div className="flex flex-col sm:flex-row gap-3">
        <input className="field" type="search" placeholder="Название или артикул" value={search} onChange={e => setSearch(e.target.value)} />
        <button type="button" className="btn-primary px-5 py-2.5 whitespace-nowrap" onClick={() => setEditing({})}><Plus className="ico" />Добавить товар</button>
      </div>
      {editing && (
        <ProductForm key={editing.id || 'new'} product={editing} onCancel={() => setEditing(null)}
          onSave={async data => { if (await run(() => save('products', data), 'Товар сохранён')) setEditing(null); }} />
      )}
      {!loading && !products.length && <button type="button" className="btn-leaf mt-4 px-5 py-3" onClick={() => run(importSeed, 'Стартовые товары загружены')}>Загрузить стартовые товары</button>}
      <ul className="mt-4 space-y-3">
        {list.map(p => (
          <li key={p.id} className="card !rounded-2xl p-3 flex flex-wrap items-center gap-4">
            <div className="w-20 h-16 shrink-0"><ToyImage product={p} /></div>
            <div className="flex-1 min-w-[200px]">
              <p className="font-display font-extrabold leading-tight">{p.name}</p>
              <p className="text-sm text-soft">{[p.sku, money(priceOf(p)), onSale(p) && 'акция', ageLabel(p) || 'возраст не указан', p.isHit && 'Хит', p.isNew && 'Новинка'].filter(Boolean).join(' • ')}</p>
              <p className="text-sm font-bold">{Object.entries(BRANCHES).map(([k, n]) => `${n}: ${p.stock[k] || 0}`).join(' · ')}</p>
            </div>
            <label className="flex items-center gap-2 text-sm font-bold"><input type="checkbox" className="w-5 h-5 accent-[#009E3C]" checked={p.inStock} onChange={e => run(() => save('products', { ...p, inStock: e.target.checked }), 'Сохранено')} />На сайте</label>
            <button type="button" className="btn-plain w-10 h-10" aria-label="Изменить" onClick={() => { setEditing(p); window.scrollTo(0, 0); }}><Pencil className="ico" /></button>
            <button type="button" className="btn-plain w-10 h-10" aria-label="Удалить" onClick={() => window.confirm(`Удалить «${p.name}»? Вернуть будет нельзя.`) && run(() => remove('products', p.id), 'Удалено')}><Trash2 className="ico" /></button>
          </li>
        ))}
      </ul>
    </div>
  );
}
