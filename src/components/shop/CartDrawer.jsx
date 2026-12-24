import { useState } from 'react';
import { Minus, Plus, Trash2 } from 'lucide-react';
import { Modal, ToyImage } from '../ui.jsx';
import Receipt from './Receipt.jsx';
import { useLang } from '../../i18n.jsx';
import { useCart } from '../../state/cart.jsx';
import { formatPhone, useCustomer, validPhone } from '../../state/customer.jsx';
import { placeOrder, useMyOrders } from '../../db.js';
import { BRANCHES, BRANCH_INFO, available, money, nameOf, priceOf, stockTotal } from '../../products.js';
import { PROMOS, balanceOf, branchHas, buildOrder, discountFor, totals } from '../../orders.js';

export default function CartDrawer({ products }) {
  const { t, lang } = useLang();
  const { items, setQty, open, setOpen, clear } = useCart();
  const { customer } = useCustomer();
  const balance = balanceOf(useMyOrders(customer));
  const [form, setForm] = useState({ name: '', phone: '', method: 'delivery', branch: '', address: '' });
  const [code, setCode] = useState('');
  const [useBonus, setUseBonus] = useState(false);
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const lines = Object.entries(items)
    .map(([id, qty]) => { const product = products.find(p => p.id === id); return product && available(product) ? { product, qty: Math.min(qty, stockTotal(product)) } : null; })
    .filter(Boolean);
  const promo = code.trim().toUpperCase();
  const sums = totals(lines, promo, useBonus && !!customer, balance);
  const name = form.name || customer?.name || '';
  const phone = form.phone || customer?.phone || '';
  const set = key => e => setForm(f => ({ ...f, [key]: e.target.value }));
  const pickupOk = form.branch && branchHas(form.branch, lines);

  const close = () => { setOpen(false); setOrder(null); setError(''); };

  const submit = async e => {
    e.preventDefault();
    if (!validPhone(phone)) return setError(t('Введите номер полностью: +998 XX XXX XX XX', 'Raqamni to‘liq kiriting: +998 XX XXX XX XX'));
    if (form.method === 'pickup' && !pickupOk) return setError(t('Выберите филиал, где есть все товары.', 'Barcha tovarlar bor filialni tanlang.'));
    if (form.method === 'delivery' && !form.address.trim()) return setError(t('Укажите адрес доставки.', 'Yetkazish manzilini kiriting.'));
    setBusy(true);
    try {
      const next = buildOrder({
        lines, code: promo, useBonus: useBonus && !!customer, balance,
        customer: { name: name.trim(), phone, card: customer?.card || '' },
        method: form.method, branch: form.method === 'pickup' ? form.branch : '', address: form.method === 'delivery' ? form.address.trim() : ''
      });
      setOrder(await placeOrder(next));
      clear(); setError(''); setCode(''); setUseBonus(false);
    } catch { setError(t('Не получилось отправить заказ. Попробуйте ещё раз.', 'Buyurtma yuborilmadi. Qayta urinib ko‘ring.')); }
    setBusy(false);
  };

  return (
    <Modal side open={open} onClose={close} title={order ? t('Заказ оформлен', 'Buyurtma qabul qilindi') : t('Корзина', 'Savat')}>
      {order ? <Receipt order={order} /> : !lines.length ? (
        <p className="text-soft font-semibold text-center py-10">{t('В корзине пока пусто.', 'Savat hozircha bo‘sh.')}</p>
      ) : (
        <form onSubmit={submit} noValidate className="space-y-5">
          <ul className="space-y-3">
            {lines.map(({ product: p, qty }) => (
              <li key={p.id} className="flex gap-2 sm:gap-3 items-center rounded-2xl border border-line p-2">
                <div className="w-12 h-12 sm:w-16 sm:h-14 shrink-0"><ToyImage product={p} /></div>
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-sm leading-tight">{nameOf(p, lang)}</p>
                  <p className="text-sm text-soft">{money(priceOf(p) * qty, lang)}</p>
                </div>
                <div className="flex items-center gap-1">
                  <button type="button" className="btn-plain w-11 h-11 md:w-9 md:h-9" onClick={() => setQty(p.id, qty - 1)} aria-label="−">{qty === 1 ? <Trash2 className="ico" /> : <Minus className="ico" />}</button>
                  <span className="w-6 text-center font-extrabold">{qty}</span>
                  <button type="button" className="btn-plain w-11 h-11 md:w-9 md:h-9 disabled:opacity-40" disabled={qty >= stockTotal(p)} onClick={() => setQty(p.id, qty + 1)} aria-label="+"><Plus className="ico" /></button>
                </div>
              </li>
            ))}
          </ul>

          <fieldset>
            <legend className="font-display font-extrabold mb-2">{t('Как получить', 'Qanday olasiz')}</legend>
            {[['delivery', t('Экспресс-доставка за 60 минут по Ташкенту', 'Toshkent bo‘ylab 60 daqiqada yetkazish')], ['pickup', t('Самовывоз из филиала', 'Filialdan olib ketish')]].map(([value, label]) => (
              <label key={value} className={`flex items-center gap-3 rounded-2xl border-2 p-3 mb-2 font-bold text-sm cursor-pointer ${form.method === value ? 'border-mandarin bg-mandarin-tint' : 'border-line'}`}>
                <input type="radio" name="method" className="accent-[#FF6B00] w-4 h-4" checked={form.method === value} onChange={() => setForm(f => ({ ...f, method: value }))} />{label}
              </label>
            ))}
            {form.method === 'delivery' ? (
              <>
                <input className="field" value={form.address} onChange={set('address')} placeholder={t('Адрес: район, улица, дом', 'Manzil: tuman, ko‘cha, uy')} />
                <p className="text-xs text-soft mt-1">{t('Стоимость доставки по тарифу такси, менеджер уточнит.', 'Yetkazish narxi taksi tarifi bo‘yicha, menejer aniqlaydi.')}</p>
              </>
            ) : (
              <ul className="space-y-2">
                {Object.entries(BRANCHES).map(([k, branch]) => {
                  const ok = branchHas(k, lines);
                  return (
                    <li key={k}>
                      <label className={`flex gap-3 rounded-2xl border-2 p-3 text-sm ${ok ? 'cursor-pointer' : 'opacity-60'} ${form.branch === k ? 'border-leaf bg-leaf-tint' : 'border-line'}`}>
                        <input type="radio" name="branch" className="accent-[#009E3C] w-4 h-4 mt-0.5" disabled={!ok} checked={form.branch === k} onChange={() => setForm(f => ({ ...f, branch: k }))} />
                        <span><b>{branch}</b> · {t(`до ${BRANCH_INFO[k].until}`, `${BRANCH_INFO[k].until} gacha`)}<br />
                          {lines.map(({ product: p, qty }) => (
                            <span key={p.id} className={`block text-xs ${(p.stock[k] || 0) >= qty ? 'text-leaf-deep' : 'text-mandarin-deep'}`}>{nameOf(p, lang)}: {p.stock[k] || 0} {t('шт.', 'dona')}</span>
                          ))}
                        </span>
                      </label>
                    </li>
                  );
                })}
              </ul>
            )}
          </fieldset>

          <div className="space-y-2">
            <input className="field" value={name} onChange={set('name')} placeholder={t('Ваше имя', 'Ismingiz')} />
            <input className="field" type="tel" value={phone} onChange={e => setForm(f => ({ ...f, phone: formatPhone(e.target.value) }))} placeholder="+998 __ ___ __ __" />
            <input className="field uppercase" value={code} onChange={e => setCode(e.target.value)} placeholder={t('Промокод', 'Promokod')} />
            {promo && <p className={`text-xs font-bold ${discountFor(promo, sums.subtotal) ? 'text-leaf-deep' : 'text-mandarin-deep'}`}>{discountFor(promo, sums.subtotal) ? t('Промокод применён', 'Promokod qo‘llandi') : PROMOS[promo]?.from ? t(`Действует от ${money(PROMOS[promo].from)}`, `${money(PROMOS[promo].from, 'uz')}dan boshlab`) : t('Такого промокода нет', 'Bunday promokod yo‘q')}</p>}
            <p className="text-xs text-soft">{t('Демо-промокоды', 'Demo promokodlar')}: KINDER10, PODAROK</p>
            {customer
              ? <label className="flex items-center gap-2 text-sm font-bold"><input type="checkbox" className="w-5 h-5 accent-[#009E3C]" checked={useBonus} onChange={e => setUseBonus(e.target.checked)} />{t('Списать бонусы', 'Bonuslarni ishlatish')} ({money(balance, lang)}, {t('до 30% чека', 'chekning 30% gacha')})</label>
              : <p className="text-xs text-soft">{t('Войдите по номеру телефона, чтобы копить и тратить бонусы.', 'Bonus yig‘ish uchun telefon raqami bilan kiring.')}</p>}
          </div>

          <dl className="rounded-2xl bg-sand p-4 space-y-1 text-sm">
            <div className="flex justify-between"><dt>{t('Товары', 'Tovarlar')}</dt><dd className="font-bold">{money(sums.subtotal, lang)}</dd></div>
            {sums.discount > 0 && <div className="flex justify-between text-leaf-deep"><dt>{t('Скидка', 'Chegirma')}</dt><dd>−{money(sums.discount, lang)}</dd></div>}
            {sums.bonusUsed > 0 && <div className="flex justify-between text-leaf-deep"><dt>{t('Бонусы', 'Bonuslar')}</dt><dd>−{money(sums.bonusUsed, lang)}</dd></div>}
            <div className="flex justify-between text-lg font-display font-extrabold"><dt>{t('Итого', 'Jami')}</dt><dd>{money(sums.total, lang)}</dd></div>
            {customer && <p className="text-xs text-soft">{t('Начислим после выполнения', 'Bajarilgach qo‘shiladi')}: +{money(sums.cashback, lang)}</p>}
          </dl>
          {error && <p className="font-bold text-mandarin-deep text-sm" role="alert">{error}</p>}
          <button className="btn-primary w-full py-4 text-lg" disabled={busy}>{t('Оформить заказ', 'Buyurtma berish')}</button>
        </form>
      )}
    </Modal>
  );
}
