import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Modal } from '../ui.jsx';
import Social from './Social.jsx';
import { useLang } from '../../i18n.jsx';
import { formatPhone, useCustomer, validPhone } from '../../state/customer.jsx';
import { useMyOrders } from '../../db.js';
import { money } from '../../products.js';
import { RULES, STATUSES, balanceOf, itemTitle } from '../../orders.js';

function Login() {
  const { t } = useLang();
  const { login } = useCustomer();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [sent, setSent] = useState('');
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const submit = e => {
    e.preventDefault();
    setError('');
    if (!sent) {
      if (!validPhone(phone)) return setError(t('Введите номер полностью: +998 XX XXX XX XX', 'Raqamni to‘liq kiriting: +998 XX XXX XX XX'));
      return setSent(String(Math.floor(1000 + Math.random() * 9000)));
    }
    if (code !== sent) return setError(t('Неверный код.', 'Kod noto‘g‘ri.'));
    login({ id: phone, phone, name: name.trim() });
  };
  return (
    <form onSubmit={submit} noValidate className="space-y-3 max-w-sm mx-auto [&_.btn-primary]:min-h-14">
      {!sent && <Social />}
      {!sent ? (
        <>
          <input className="field" value={name} onChange={e => setName(e.target.value)} placeholder={t('Ваше имя', 'Ismingiz')} />
          <input className="field" type="tel" value={phone} onChange={e => setPhone(formatPhone(e.target.value))} placeholder="+998 __ ___ __ __" />
          <button className="btn-primary w-full py-3">{t('Получить код', 'Kod olish')}</button>
        </>
      ) : (
        <>
          <p className="rounded-2xl bg-leaf-tint p-3 text-sm font-bold text-center">{t('Демо: SMS не отправляется. Ваш код', 'Demo: SMS yuborilmaydi. Kodingiz')} <span className="text-lg">{sent}</span></p>
          <input className="field text-center text-2xl tracking-[.4em]" inputMode="numeric" maxLength={4} value={code} onChange={e => setCode(e.target.value.replace(/\D/g, ''))} placeholder="••••" autoFocus />
          <button className="btn-primary w-full py-3">{t('Войти', 'Kirish')}</button>
          <button type="button" className="w-full text-sm font-bold underline" onClick={() => { setSent(''); setCode(''); setError(''); }}>{t('Изменить номер', 'Raqamni o‘zgartirish')}</button>
        </>
      )}
      {error && <p className="font-bold text-mandarin-deep text-sm text-center" role="alert">{error}</p>}
    </form>
  );
}

function Cabinet({ products }) {
  const { t, lang } = useLang();
  const { customer, logout } = useCustomer();
  const orders = useMyOrders(customer);
  const [qr, setQr] = useState('');
  useEffect(() => { QRCode.toDataURL(customer.card, { margin: 1, width: 360, color: { dark: '#1F1A17' } }).then(setQr); }, [customer.card]);
  return (
    <div>
      <div className="rounded-3xl bg-mandarin text-white p-5 flex flex-col sm:flex-row items-center gap-5">
        {qr && <img src={qr} alt={`QR ${customer.card}`} className="w-44 h-44 rounded-2xl bg-white p-2" />}
        <div className="text-center sm:text-left">
          <p className="font-bold">{customer.name || customer.phone}{customer.demo && ' (демо)'}</p>
          {customer.username && <p className="text-sm">{customer.username}</p>}
          <p className="font-display font-extrabold text-xl">{customer.card}</p>
          <p className="mt-3 text-sm">{t('Бонусы', 'Bonuslar')}</p>
          <p className="font-display font-extrabold text-3xl">{money(balanceOf(orders), lang)}</p>
          <p className="text-xs mt-1">{t(`Кешбэк ${RULES.cashback * 100}% с выполненных заказов`, `Bajarilgan buyurtmalardan ${RULES.cashback * 100}% keshbek`)}</p>
        </div>
      </div>
      <p className="mt-3 text-sm text-soft text-center">{t('Покажите QR-код на кассе: Альфраганус, Паркент, Чимган.', 'QR-kodni kassada ko‘rsating: Alfraganus, Parkent, Chimgan.')}</p>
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

export default function Account({ open, onClose, products }) {
  const { t } = useLang();
  const { customer } = useCustomer();
  return (
    <Modal open={open} onClose={onClose} title={customer ? t('Карта покупателя', 'Xaridor kartasi') : t('Вход', 'Kirish')}>
      {customer ? <Cabinet products={products} /> : <Login />}
    </Modal>
  );
}
