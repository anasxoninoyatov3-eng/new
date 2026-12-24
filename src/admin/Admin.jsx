import { useEffect, useState } from 'react';
import { ClipboardList, LayoutDashboard, Package, Send } from 'lucide-react';
import { api } from '../api.js';
import { useOrders, useProducts } from '../db.js';
import { useCustomer } from '../state/customer.jsx';
import Social from '../components/shop/Social.jsx';
import { Mascot } from '../components/ui.jsx';
import Dashboard from './Dashboard.jsx';
import Orders from './Orders.jsx';
import Catalog from './Catalog.jsx';
import TelegramImport from './TelegramImport.jsx';

const TABS = [['dashboard', 'Дашборд', LayoutDashboard], ['orders', 'Заказы', ClipboardList], ['catalog', 'Каталог', Package], ['telegram', 'Авто-импорт Telegram', Send]];

function Panel() {
  const [tab, setTab] = useState('dashboard');
  const { products, error } = useProducts();
  const { logout } = useCustomer();
  const { orders, error: ordersError } = useOrders();
  const [message, setMessage] = useState('');

  const run = async (action, done) => {
    try { await action(); setMessage(done); return true; }
    catch (e) { setMessage(e.status === 401 ? 'Сессия закончилась. Выйдите и войдите снова.' : `Не получилось: ${e.message}`); return false; }
  };
  const problem = error || ordersError;
  const fresh = orders.filter(o => o.status === 'new').length;

  return (
    <div className="mx-auto max-w-7xl px-4 py-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="flex items-center gap-2 font-display font-extrabold text-2xl"><Mascot className="w-10 h-10" />Kinderin CRM</h1>
        <div className="flex gap-2">
          <a className="btn-plain px-4 py-2" href="/#top" onClick={e => { if (location.pathname === '/') { e.preventDefault(); location.hash = 'top'; } }}>Открыть сайт</a>
          <button type="button" className="btn-plain px-4 py-2" onClick={logout}>Выйти</button>
        </div>
      </div>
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
      {tab === 'orders' && <Orders orders={orders} run={run} />}
      {tab === 'catalog' && <Catalog products={products} run={run} />}
      {tab === 'telegram' && <TelegramImport />}
    </div>
  );
}

function Gate({ children }) {
  return (
    <div className="card max-w-sm mx-auto mt-16 p-7 space-y-4 text-center">
      <Mascot className="w-20 h-20 mx-auto" />
      <h1 className="font-display font-extrabold text-2xl">Панель менеджера</h1>
      {children}
      <a className="block text-sm font-bold underline" href="/">На сайт</a>
    </div>
  );
}

export default function Admin() {
  const { customer, logout } = useCustomer();
  const [state, setState] = useState('check');
  const session = customer?.session;

  // Права проверяет сервер, а не отметка в браузере.
  useEffect(() => {
    if (!session) return setState(customer ? 'nosession' : 'login');
    setState('check');
    api('auth').then(
      data => setState(data.admin ? 'ok' : 'denied'),
      e => setState(e.status === 401 ? 'nosession' : 'nodb'));
  }, [session, !customer]);

  if (state === 'ok') return <Panel />;
  if (state === 'check') return <p className="p-8">Загрузка…</p>;
  if (state === 'login') return <Gate><Social /></Gate>;
  return (
    <Gate>
      <p className="font-bold">{state === 'denied' ? 'У этого аккаунта нет доступа.' : state === 'nodb' ? 'База данных ещё не подключена.' : 'Выйдите и войдите заново.'}</p>
      <button type="button" className="btn-plain w-full py-3" onClick={logout}>Выйти</button>
    </Gate>
  );
}
