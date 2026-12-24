import { useEffect, useRef, useState } from 'react';
import { Modal } from '../ui.jsx';
import Receipt from './Receipt.jsx';
import { useLang } from '../../i18n.jsx';
import { formatPhone, useCustomer, validPhone } from '../../state/customer.jsx';
import { orderError, placeOrder } from '../../db.js';
import { BRANCHES, money, nameOf, priceOf } from '../../products.js';

export default function QuickOrder({ product, onClose }) {
  const { t, lang } = useLang();
  const { customer } = useCustomer();
  const [phone, setPhone] = useState('');
  const [branch, setBranch] = useState('');
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');
  const requestId = useRef('');
  useEffect(() => { setOrder(null); setError(''); setBranch(''); requestId.current = crypto.randomUUID(); }, [product?.id]);

  const value = phone || customer?.phone || '';
  const branches = product ? Object.keys(BRANCHES).filter(k => product.stock[k] > 0) : [];
  const submit = async e => {
    e.preventDefault();
    if (!validPhone(value)) return setError(t('Введите номер полностью.', 'Raqamni to‘liq kiriting.'));
    const chosen = branch || branches[0];
    try {
      setOrder(await placeOrder({
        requestId: requestId.current,
        items: [{ id: product.id, qty: 1 }], method: 'pickup', branch: chosen, channel: 'quick',
        customer: { name: customer?.name || '', phone: value }
      }));
    } catch (e) { setError(orderError(e, t)); }
  };

  return (
    <Modal open={!!product} onClose={onClose} title={t('Быстрый заказ', 'Tez buyurtma')}>
      {product && (order ? <Receipt order={order} /> : (
        <form onSubmit={submit} noValidate className="space-y-3">
          <p className="font-bold">{nameOf(product, lang)} — {money(priceOf(product), lang)}</p>
          <input className="field" type="tel" value={value} onChange={e => setPhone(formatPhone(e.target.value))} placeholder="+998 __ ___ __ __" />
          <select className="field" value={branch || branches[0] || ''} onChange={e => setBranch(e.target.value)} aria-label={t('Филиал', 'Filial')}>
            {branches.map(k => <option key={k} value={k}>{BRANCHES[k]}</option>)}
          </select>
          <p className="text-sm text-soft">{t('Менеджер перезвонит и уточнит получение.', 'Menejer qo‘ng‘iroq qilib aniqlashtiradi.')}</p>
          {error && <p className="font-bold text-mandarin-deep text-sm" role="alert">{error}</p>}
          <button className="btn-primary w-full py-3.5">{t('Заказать', 'Buyurtma berish')}</button>
        </form>
      ))}
    </Modal>
  );
}
