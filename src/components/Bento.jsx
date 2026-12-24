import { Clock, PackageCheck, Send, MessagesSquare } from 'lucide-react';
import { Out } from './ui.jsx';
import { useLang } from '../i18n.jsx';
import { BOT } from '../products.js';

export default function Bento() {
  const { t } = useLang();
  const cards = [
    [PackageCheck, 'md:col-span-7 bg-mandarin-tint', t('Проверка игрушки до оплаты', 'To‘lovdan oldin tekshirish'), t('Откройте коробку в магазине или при курьере: посчитайте детали, включите звук. Платите, когда всё в порядке.', 'Qutini do‘konda yoki kuryer oldida oching: qismlarini sanang, ovozini yoqing. Hammasi joyida bo‘lsa to‘lang.')],
    [Clock, 'md:col-span-5 bg-leaf-tint', t('Экспресс-доставка по Ташкенту', 'Toshkent bo‘ylab tezkor yetkazish'), t('Привезём в день заказа за 60 минут.', 'Buyurtma kuni 60 daqiqada yetkazamiz.')],
    [Send, 'md:col-span-5 bg-white', t('Удобный каталог в Telegram', 'Telegramdagi qulay katalog'), t('Актуальные цены и наличие без установки лишних приложений.', 'Ortiqcha ilovasiz dolzarb narx va mavjudlik.')],
    [MessagesSquare, 'md:col-span-7 bg-white', t('Помощь консультанта за 2 минуты', '2 daqiqada maslahatchi yordami'), t('Подскажем, что точно понравится ребёнку на день рождения или праздник.', 'Tug‘ilgan kun yoki bayramga bolaga nima yoqishini aytib beramiz.')]
  ];
  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 py-8 md:py-16 lg:py-20">
      <h2 className="h2 max-w-2xl">{t('Почему родители Ташкента выбирают', 'Toshkentlik ota-onalar nega tanlaydi')} <span className="text-mandarin">kinder</span><span className="text-leaf">in</span></h2>
      <div className="mt-8 grid md:grid-cols-12 gap-5">
        {cards.map(([C, cls, title, text]) => (
          <article key={title} className={`${cls} rounded-[32px] border border-line p-7 sm:p-9`}>
            <C className="w-12 h-12 text-mandarin" strokeWidth={2.2} />
            <h3 className="mt-5 font-display font-extrabold text-2xl sm:text-3xl leading-tight">{title}</h3>
            <p className="mt-3 text-soft leading-relaxed">{text}</p>
            {C === Send && <Out className="mt-4 inline-block font-bold text-mandarin-deep underline" href={BOT}>@Kinderin_bot</Out>}
          </article>
        ))}
      </div>
    </section>
  );
}
