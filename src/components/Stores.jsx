import { Icon, Out } from './ui.jsx';
import { useLang } from '../i18n.jsx';
import { BOT, BRANCHES, BRANCH_INFO, PHONE } from '../products.js';

export default function Stores() {
  const { t } = useLang();
  return (
    <section id="stores" className="mx-auto max-w-7xl px-4 sm:px-6 pb-8 md:pb-16 lg:pb-20">
      <h2 className="h2">{t('Наши магазины в Ташкенте', 'Toshkentdagi do‘konlarimiz')}</h2>
      <ul className="mt-8 grid md:grid-cols-3 gap-5">
        {Object.entries(BRANCHES).map(([k, name]) => (
          <li key={k} className="card p-6 flex flex-col items-start">
            <Icon name="pin" className="text-mandarin !w-8 !h-8" />
            <h3 className="mt-3 font-display font-extrabold text-2xl">{name}</h3>
            <p className="mt-1 text-soft">{t(...BRANCH_INFO[k].address)}</p>
            <p className="mt-2 rounded-full bg-leaf-tint text-leaf-deep text-xs font-extrabold px-2.5 py-1">{t(`Открыт до ${BRANCH_INFO[k].until}`, `${BRANCH_INFO[k].until} gacha ochiq`)}</p>
            <Out className="btn-plain mt-4 px-4 py-2" href={'https://yandex.uz/maps/?text=' + encodeURIComponent(BRANCH_INFO[k].map)}>{t('Маршрут', 'Yo‘nalish')}</Out>
          </li>
        ))}
      </ul>
      <p className="mt-6 text-sm"><b>{t('Наманган', 'Namangan')}:</b> {t('ул. Хотира, 42А', 'Xotira ko‘chasi, 42A')} · <a className="underline font-bold" href="tel:+998916836313">+998 91 683 63 13</a></p>
      <p className="mt-1 text-sm"><b>{t('Коканд', 'Qo‘qon')}:</b> {t('адрес по телефону', 'manzil telefon orqali')} <a className="underline font-bold" href="tel:+998908590303">+998 90 859 03 03</a></p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Out className="btn-primary px-6 py-3.5" href={BOT}><Icon name="send" />{t('Открыть Telegram-бот', 'Telegram-botni ochish')}</Out>
        <a className="btn-plain px-6 py-3.5" href={`tel:${PHONE}`}><Icon name="phone" />+998 99 890 65 65</a>
        <Out className="btn-plain px-6 py-3.5" href="https://www.instagram.com/magazin_kinderin/"><Icon name="insta" />@magazin_kinderin</Out>
      </div>
    </section>
  );
}
