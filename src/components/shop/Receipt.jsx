import { useState } from 'react';
import { Check, Copy, Send } from 'lucide-react';
import { receipt } from '../../orders.js';
import { useLang } from '../../i18n.jsx';

export default function Receipt({ order }) {
  const { t } = useLang();
  const [copied, setCopied] = useState(false);
  const text = receipt(order);
  const copy = () => navigator.clipboard?.writeText(text).then(() => setCopied(true), () => {});
  return (
    <div>
      <p className="font-bold text-leaf-deep">{t(`Заказ ${order.id} попал в панель менеджера.`, `${order.id} buyurtmasi menejer paneliga tushdi.`)}</p>
      <pre className="mt-3 whitespace-pre-wrap rounded-2xl bg-sand p-4 text-xs leading-relaxed font-sans select-all">{text}</pre>
      <button type="button" className="btn-plain w-full mt-3 py-3" onClick={copy}>{copied ? <Check className="ico" /> : <Copy className="ico" />}{copied ? t('Скопировано', 'Nusxalandi') : t('Скопировать чек', 'Chekni nusxalash')}</button>
      <a className="btn-primary w-full mt-2 py-3" href="https://t.me/magazin_kinderin" target="_blank" rel="noopener" onClick={copy}><Send className="ico" />{t('Отправить менеджеру в Telegram', 'Menejerga Telegramda yuborish')}</a>
      <p className="mt-2 text-xs text-soft text-center">{t('Чек копируется — вставьте его в чат.', 'Chek nusxalanadi — chatga qo‘ying.')}</p>
    </div>
  );
}
