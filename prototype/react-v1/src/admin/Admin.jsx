import { useEffect, useState } from 'react';
import { getAuth, onAuthStateChanged, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { app, configured } from '../firebase.js';
import { importSeed, removeProduct, saveProduct, useProducts } from '../store.js';
import { INTERESTS, SHOPS, ageLabel, money, onSale, priceOf, shopNames } from '../products.js';
import { ToyImage, Mascot } from '../components/ui.jsx';
import ProductForm from './ProductForm.jsx';

const auth = configured ? getAuth(app) : null;

function Login() {
  const [error, setError] = useState('');
  const submit = async e => {
    e.preventDefault();
    setError('');
    const { email, password } = e.target.elements;
    try { await signInWithEmailAndPassword(auth, email.value, password.value); }
    catch { setError('Не получилось войти. Проверьте почту и пароль.'); }
  };
  return (
    <form onSubmit={submit} className="card max-w-sm mx-auto mt-16 p-7 space-y-4">
      <Mascot className="w-20 h-20 mx-auto" />
      <h1 className="font-display font-extrabold text-2xl text-center">Вход в панель</h1>
      <input className="field" name="email" type="email" placeholder="Почта" autoComplete="username" required />
      <input className="field" name="password" type="password" placeholder="Пароль" autoComplete="current-password" required />
      {error && <p className="text-sm font-bold text-mandarin-deep" role="alert">{error}</p>}
      <button className="btn-primary w-full py-3">Войти</button>
    </form>
  );
}

function Panel() {
  const { products, loading, error } = useProducts();
  const [editing, setEditing] = useState(null);
  const [search, setSearch] = useState('');
  const [message, setMessage] = useState('');

  const run = async (action, done) => {
    setMessage('');
    try { await action(); setMessage(done); return true; }
    catch (e) { setMessage(e.code === 'permission-denied' ? 'Нет прав на запись. Проверьте UID в правилах Firestore.' : `Не сохранилось: ${e.message}`); return false; }
  };
  const list = products.filter(p => p.name.toLowerCase().includes(search.trim().toLowerCase()));

  return (
    <div className="mx-auto max-w-6xl px-4 py-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display font-extrabold text-3xl">Товары <span className="text-soft">({products.length})</span></h1>
        <div className="flex flex-wrap gap-2">
          <a className="btn-plain px-4 py-2" href="#top">Открыть сайт</a>
          {configured && <button type="button" className="btn-plain px-4 py-2" onClick={() => signOut(auth)}>Выйти</button>}
          <button type="button" className="btn-primary px-5 py-2" onClick={() => setEditing({})}>Добавить товар</button>
        </div>
      </div>

      {!configured && <p className="mt-4 rounded-2xl bg-mandarin-tint border border-line p-4 font-semibold">Демо-режим: Firebase ещё не подключён, изменения сохраняются только в этом браузере. Как подключить — в файле README.md.</p>}
      {error && <p className="mt-4 rounded-2xl bg-mandarin-tint p-4 font-bold" role="alert">Не удалось загрузить товары: {error.message}</p>}
      {message && <p className="mt-4 font-bold text-leaf-deep" role="status">{message}</p>}

      {editing && (
        <ProductForm key={editing.id || 'new'} product={editing} onCancel={() => setEditing(null)}
          onSave={async data => { if (await run(() => saveProduct(data), 'Сохранено')) setEditing(null); }} />
      )}

      <input className="field mt-6" type="search" placeholder="Поиск по названию" value={search} onChange={e => setSearch(e.target.value)} />

      {!loading && !products.length && (
        <div className="card mt-4 p-7 text-center">
          <p className="font-semibold">Пока нет ни одного товара.</p>
          <button type="button" className="btn-leaf mt-4 px-5 py-3" onClick={() => run(importSeed, 'Стартовые товары загружены')}>Загрузить товары из Telegram-постов</button>
        </div>
      )}

      <ul className="mt-4 space-y-3">
        {list.map(p => (
          <li key={p.id} className="card !rounded-2xl p-3 flex flex-wrap items-center gap-4">
            <div className="w-20 h-16 shrink-0"><ToyImage product={p} /></div>
            <div className="flex-1 min-w-[180px]">
              <p className="font-display font-extrabold leading-tight">{p.name}</p>
              <p className="text-sm text-soft">{[money(priceOf(p)), onSale(p) && 'акция', ageLabel(p) || 'возраст не указан', shopNames(p)].filter(Boolean).join(' • ')}</p>
            </div>
            <label className="flex items-center gap-2 text-sm font-bold"><input type="checkbox" className="w-5 h-5 accent-[#009E3C]" checked={!!p.inStock} onChange={e => run(() => saveProduct({ ...p, inStock: e.target.checked }), 'Сохранено')} />В наличии</label>
            <button type="button" className="btn-plain px-4 py-2 text-sm" onClick={() => { setEditing(p); window.scrollTo(0, 0); }}>Изменить</button>
            <button type="button" className="btn-plain px-4 py-2 text-sm" onClick={() => window.confirm(`Удалить «${p.name}»? Вернуть будет нельзя.`) && run(() => removeProduct(p.id), 'Удалено')}>Удалить</button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function Admin() {
  const [user, setUser] = useState(configured ? undefined : null);
  useEffect(() => (configured ? onAuthStateChanged(auth, setUser) : undefined), []);
  if (!configured) return <Panel />;
  if (user === undefined) return <p className="p-8">Загрузка…</p>;
  return user ? <Panel /> : <Login />;
}
