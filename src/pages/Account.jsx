import { useOutletContext } from 'react-router-dom';
import Social from '../components/shop/Social.jsx';
import { useLang } from '../i18n.jsx';
import { useCustomer } from '../state/customer.jsx';
import { useMyOrders } from '../db.js';
import { money } from '../products.js';
import { STATUSES, itemTitle } from '../orders.js';

function Login() {
  const { t } = useLang();
  return (
    <div className="max-w-sm mx-auto space-y-3">
      <p className="text-center text-sm text-soft">{t('Войдите, чтобы видеть свои заказы.', 'Buyurtmalaringizni ko‘rish uchun kiring.')}</p>
      <Social />
    </div>
  );
}

function Cabinet() {
  const { t, lang } = useLang();
  const { customer, logout } = useCustomer();
  const { products } = useOutletContext();
  const orders = useMyOrders(customer);
  return (
    <div>
      <p className="font-bold text-lg">{customer.name || customer.phone}</p>
      {customer.username && <p className="text-sm text-soft">{customer.username}</p>}
      <h3 className="mt-5 font-display font-extrabold text-lg">{t('История заказов', 'Buyurtmalar tarixi')}</h3>
      {!orders.length && <p className="text-soft text-sm mt-2">{t('Заказов пока нет.', 'Hozircha buyurtma yo‘q.')}</p>}
      <ul className="mt-2 space-y-2">
        {orders.map(o => (
          <li key={o.id} className="rounded-2xl border border-line p-3 text-sm">
            <p className="flex justify-between gap-2 font-bold"><span>{o.id} · {new Date(o.createdAt).toLocaleDateString('ru-RU')}</span><span>{money(o.total, lang)}</span></p>
            <p className="text-soft">{o.items.map(i => `${itemTitle(i, products, lang)} × ${i.qty}`).join(', ')}</p>
            <p className="text-leaf-deep font-bold">{t(...STATUSES[o.status])}</p>
          </li>
        ))}
      </ul>
      <button type="button" className="btn-plain mt-5 px-5 py-2.5" onClick={logout}>{t('Выйти', 'Chiqish')}</button>
    </div>
  );
}

export default function Account() {
  const { t } = useLang();
  const { customer } = useCustomer();
  return (
    <section className="mx-auto max-w-2xl px-4 py-8 min-h-[60vh]">
      <h1 className="font-display font-extrabold text-3xl mb-5">{customer ? t('Мои заказы', 'Buyurtmalarim') : t('Вход', 'Kirish')}</h1>
      <div className="card p-4 sm:p-7">{customer ? <Cabinet /> : <Login />}</div>
    </section>
  );
}
