import { useState } from 'react';
import { BRANCHES, GENDERS, INTERESTS } from '../products.js';
import { ToyImage } from '../components/ui.jsx';
import { compress } from './photo.js';

const number = v => (v === '' || v == null ? null : Number(v));

function Checks({ legend, options, value, onChange }) {
  return (
    <fieldset>
      <legend className="font-bold mb-1.5">{legend}</legend>
      <div className="flex flex-wrap gap-x-5 gap-y-2">
        {Object.entries(options).map(([key, label]) => (
          <label key={key} className="flex items-center gap-2 font-semibold">
            <input type="checkbox" className="w-5 h-5 accent-[#FF6B00]" checked={value.includes(key)}
              onChange={e => onChange(e.target.checked ? [...value, key] : value.filter(k => k !== key))} />
            {label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export default function ProductForm({ product, onSave, onCancel }) {
  const [f, setF] = useState(() => ({
    name: '', price: '', salePrice: '', saleEnd: '', ageFrom: '', ageTo: '', benefit: '', botId: '', photo: '', art: '',
    interests: [], stock: { a: 0, p: 0, c: 0 }, sku: '', nameUz: '', benefitUz: '', gender: 'any', isHit: false, isNew: false, inStock: true, featured: false,
    ...Object.fromEntries(Object.entries(product).map(([k, v]) => [k, v ?? '']))
  }));
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = key => e => setF(old => ({ ...old, [key]: e.target.value }));
  const setValue = key => value => setF(old => ({ ...old, [key]: value }));

  const addPhoto = async file => {
    if (!file) return;
    try {
      const photo = await compress(file);
      if (photo.length > 900000) return setError('Фото слишком большое, выберите другое.');
      setF(old => ({ ...old, photo }));
      setError('');
    } catch { setError('Не удалось прочитать фото. Подойдут JPG, PNG или WEBP.'); }
  };

  const submit = async e => {
    e.preventDefault();
    const price = number(f.price), salePrice = number(f.salePrice), ageFrom = number(f.ageFrom), ageTo = number(f.ageTo);
    if (!(price > 0)) return setError('Укажите цену больше нуля.');
    if (salePrice != null && !(salePrice > 0 && salePrice < price)) return setError('Цена по акции должна быть меньше обычной.');
    if (ageFrom != null && ageTo != null && ageTo < ageFrom) return setError('Возраст «до» меньше возраста «от».');
    if (ageFrom == null && ageTo != null) return setError('Укажите возраст «от».');
    setBusy(true);
    await onSave({
      ...f, name: f.name.trim(), nameUz: f.nameUz.trim(), benefitUz: f.benefitUz.trim(), sku: f.sku.trim().toUpperCase(),
      stock: Object.fromEntries(Object.keys(BRANCHES).map(k => [k, Math.max(0, Math.floor(Number(f.stock[k]) || 0))])),
      shops: Object.keys(BRANCHES).filter(k => Number(f.stock[k]) > 0), benefit: f.benefit.trim(), botId: f.botId.trim().replace(/^.*startapp=/, ''),
      price, salePrice, saleEnd: salePrice == null ? '' : f.saleEnd, ageFrom, ageTo, createdAt: f.createdAt || Date.now()
    });
    setBusy(false);
  };

  return (
    <form onSubmit={submit} onPaste={e => addPhoto([...e.clipboardData.files][0])} className="card mt-5 p-5 sm:p-7 grid md:grid-cols-[240px_1fr] gap-6">
      <div>
        <div className="aspect-square rounded-2xl bg-sand p-2"><ToyImage product={f} /></div>
        <label className="btn-leaf w-full mt-3 py-2.5 cursor-pointer">Выбрать фото
          <input type="file" accept="image/*" className="sr-only" onChange={e => addPhoto(e.target.files[0])} />
        </label>
        <p className="text-xs text-soft mt-2">Можно скопировать картинку и нажать Ctrl+V.</p>
        {f.photo && <button type="button" className="text-sm font-bold underline mt-2" onClick={() => setValue('photo')('')}>Убрать фото</button>}
      </div>
      <div className="space-y-4">
        <div className="grid sm:grid-cols-[1fr_180px] gap-3">
          <label className="block font-bold">Название<input className="field mt-1" value={f.name} onChange={set('name')} required maxLength={120} /></label>
          <label className="block font-bold">Артикул<input className="field mt-1 uppercase" value={f.sku} onChange={set('sku')} placeholder="KN2629" required /></label>
        </div>
        <label className="block font-bold">Название на узбекском<input className="field mt-1" value={f.nameUz} onChange={set('nameUz')} maxLength={120} /></label>
        <div className="grid sm:grid-cols-3 gap-3">
          <label className="block font-bold">Цена, сум<input className="field mt-1" type="number" min="1" value={f.price} onChange={set('price')} required /></label>
          <label className="block font-bold">Цена по акции<input className="field mt-1" type="number" min="1" value={f.salePrice} onChange={set('salePrice')} placeholder="нет акции" /></label>
          <label className="block font-bold">Акция до<input className="field mt-1" type="date" value={f.saleEnd} onChange={set('saleEnd')} /></label>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <label className="block font-bold">Возраст от<input className="field mt-1" type="number" min="0" max="16" value={f.ageFrom} onChange={set('ageFrom')} /></label>
          <label className="block font-bold">Возраст до<input className="field mt-1" type="number" min="0" max="16" value={f.ageTo} onChange={set('ageTo')} placeholder="без ограничения" /></label>
        </div>
        <label className="block font-bold">Чем полезна (одна строка)<input className="field mt-1" value={f.benefit} onChange={set('benefit')} maxLength={160} /></label>
        <label className="block font-bold">Польза на узбекском<input className="field mt-1" value={f.benefitUz} onChange={set('benefitUz')} maxLength={160} /></label>
        <label className="block font-bold">Ссылка на товар в боте<input className="field mt-1" value={f.botId} onChange={set('botId')} placeholder="вставьте ссылку или код, например p-30405" /></label>
        <Checks legend="Интересы" options={INTERESTS} value={f.interests || []} onChange={setValue('interests')} />
        <fieldset>
          <legend className="font-bold mb-1.5">Есть в филиалах</legend>
          <div className="flex flex-wrap gap-5">
            {Object.entries(BRANCHES).map(([k, name]) => (
              <label key={k} className="flex items-center gap-2 font-semibold"><input type="checkbox" className="w-5 h-5 accent-[#009E3C]" checked={Number(f.stock[k]) > 0} onChange={e => setValue('stock')({ ...f.stock, [k]: e.target.checked ? 1 : 0 })} />{name}</label>
            ))}
          </div>
        </fieldset>
        <label className="block font-bold">Кому подходит
          <select className="field mt-1" value={f.gender} onChange={set('gender')}>{Object.entries(GENDERS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
        </label>
        <div className="flex flex-wrap gap-5 font-semibold">
          <label className="flex items-center gap-2"><input type="checkbox" className="w-5 h-5 accent-[#009E3C]" checked={f.inStock} onChange={e => setValue('inStock')(e.target.checked)} />Показывать на сайте</label>
          <label className="flex items-center gap-2"><input type="checkbox" className="w-5 h-5 accent-[#FF6B00]" checked={!!f.isHit} onChange={e => setValue('isHit')(e.target.checked)} />Бейдж «Хит»</label>
          <label className="flex items-center gap-2"><input type="checkbox" className="w-5 h-5 accent-[#FF6B00]" checked={!!f.isNew} onChange={e => setValue('isNew')(e.target.checked)} />Бейдж «Новинка»</label>
          <label className="flex items-center gap-2"><input type="checkbox" className="w-5 h-5 accent-[#FF6B00]" checked={f.featured} onChange={e => setValue('featured')(e.target.checked)} />Показать на первом экране</label>
        </div>
        {error && <p className="font-bold text-mandarin-deep" role="alert">{error}</p>}
        <div className="flex gap-3">
          <button className="btn-primary px-7 py-3" disabled={busy}>{busy ? 'Сохраняем…' : 'Сохранить'}</button>
          <button type="button" className="btn-plain px-5 py-3" onClick={onCancel}>Отмена</button>
        </div>
      </div>
    </form>
  );
}
