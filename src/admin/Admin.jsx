import { useEffect, useState } from 'react';
import { getAuth, onAuthStateChanged, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { ClipboardList, LayoutDashboard, Package } from 'lucide-react';
import { app, configured } from '../firebase.js';
import { resetDemo, useOrders, useProducts } from '../db.js';
import { Mascot } from '../components/ui.jsx';
import Dashboard from './Dashboard.jsx';
import Orders from './Orders.jsx';
import Catalog from './Catalog.jsx';

const auth = configured ? getAuth(app) : null;
const TABS = [['dashboard', 'Дашборд', LayoutDashboard], ['orders', 'Заказы', ClipboardList], ['catalog', 'Каталог', Package]];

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
      <h1 className="font-display font-extrabold text-2xl text-center">Вход для менеджера</h1>
      <input className="field" name="email" type="email" placeholder="Почта" autoComplete="username" required />
      <input className="field" name="password" type="password" placeholder="Пароль" autoComplete="current-password" required />
      {error && <p className="text-sm font-bold text-mandarin-deep" role="alert">{error}</p>}
      <button className="btn-primary w-full py-3">Войти</button>
    </form>
  );
}

function Panel() {
  const [tab, setTab] = useState('dashboard');
  const { products, loading, error } = useProducts();
  const { orders, error: ordersError } = useOrders();
  const [message, setMessage] = useState('');

  const run = async (action, done) => {
    try { await action(); setMessage(done); return true; }
    catch (e) { setMessage(e.code === 'permission-denied' ? 'Нет прав на запись. Проверьте UID в правилах Firestore.' : `Не получилось: ${e.message}`); return false; }
  };
  const problem = error || ordersError;
  const fresh = orders.filter(o => o.status === 'new').length;

  return (
    <div className="mx-auto max-w-7xl px-4 py-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="flex items-center gap-2 font-display font-extrabold text-2xl"><Mascot className="w-10 h-10" />Kinderin CRM</h1>
        <div className="flex gap-2">
          <a className="btn-plain px-4 py-2" href="/#top" onClick={e => { if (location.pathname === '/') { e.preventDefault(); location.hash = 'top'; } }}>Открыть сайт</a>
          {configured
            ? <button type="button" className="btn-plain px-4 py-2" onClick={() => signOut(auth)}>Выйти</button>
            : <button type="button" className="btn-plain px-4 py-2" onClick={() => window.confirm('Вернуть демо-данные? Все изменения в этом браузере пропадут.') && resetDemo()}>Сбросить демо</button>}
        </div>
      </div>
      {!configured && <p className="mt-3 rounded-2xl bg-mandarin-tint border border-line px-4 py-3 text-sm font-bold">Демо-данные: заказы DEMO-… и остатки придуманы для показа. Всё хранится только в этом браузере.</p>}
      <nav className="mt-4 flex gap-2 overflow-x-auto pb-1">
        {TABS.map(([key, label, C]) => (
          <button key={key} type="button" aria-pressed={tab === key} onClick={() => { setTab(key); setMessage(''); }} className={`${tab === key ? 'btn-primary' : 'btn-plain'} px-5 py-2.5 whitespace-nowrap`}>
            <C className="ico" />{label}{key === 'orders' && fresh > 0 && <span className="rounded-full bg-leaf text-white text-xs px-2 py-0.5">{fresh}</span>}
          </button>
        ))}
      </nav>
      {problem && <p className="mt-3 rounded-2xl bg-mandarin-tint p-4 font-bold" role="alert">Не удалось загрузить: {problem.message}</p>}
      <p className="h-6 mt-2 font-bold text-leaf-deep text-sm" role="status">{message}</p>
      {tab === 'dashboard' && <Dashboard orders={orders} />}
      {tab === 'orders' && <Orders orders={orders} products={products} run={run} />}
      {tab === 'catalog' && <Catalog products={products} loading={loading} run={run} />}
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
