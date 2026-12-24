import { Icon, Mascot, ToyImage } from './ui.jsx';
import { useLang } from '../i18n.jsx';
import { useCart } from '../state/cart.jsx';
import { ageLabel, available, branchNames, money, nameOf, priceOf } from '../products.js';

export default function Hero({ products, onQuiz }) {
  const { t, lang } = useLang();
  const { add, setOpen } = useCart();
  const stock = products.filter(available);
  const hit = stock.find(p => p.featured) || stock[0];
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-milk to-sand">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-6 md:py-10 lg:py-16 grid lg:grid-cols-[1.05fr_.95fr] gap-12 items-center">
        <div>
          <p className="inline-flex rounded-full bg-leaf text-white text-[13px] sm:text-sm font-bold px-4 py-2">{t('Сеть магазинов игрушек в Ташкенте • Доставка за 60 минут', 'Toshkentdagi o‘yinchoq do‘konlari • 60 daqiqada yetkazamiz')}</p>
          <h1 className="font-display font-extrabold tracking-tight leading-[1.04] text-[32px] sm:text-6xl xl:text-[68px] mt-4 md:mt-5">
            {t('Игрушки, от которых у детей', 'Bolalarning ko‘zlarini')} <span className="text-mandarin">{t('горят глаза', 'porlatadigan o‘yinchoqlar')}</span>
          </h1>
          <p className="mt-3 md:mt-6 text-base sm:text-xl text-soft max-w-xl leading-relaxed">{t('Подберите подарок по возрасту и бюджету за минуту. Проверка игрушки перед оплатой и быстрый заказ.', 'Yosh va byudjetga mos sovg‘ani bir daqiqada tanlang. To‘lovdan oldin tekshirish va tez buyurtma.')}</p>
          <div className="mt-5 md:mt-8 flex flex-col sm:flex-row sm:flex-wrap gap-3">
            <a className="btn-primary px-6 min-h-14 text-base sm:text-lg" href="#ages"><Icon name="bag" />{t('Выбрать игрушку', 'O‘yinchoq tanlash')}</a>
            <button type="button" className="btn-leaf px-6 min-h-14 text-base sm:text-lg" onClick={onQuiz}><Icon name="gift" />{t('Подобрать подарок за 30 сек', '30 soniyada sovg‘a tanlash')}</button>
          </div>
        </div>
        <div id="hits" className="hidden md:block relative w-full max-w-[480px] mx-auto pt-28 scroll-mt-24">
          <Mascot className="bob absolute top-0 right-8 w-32 h-32 sm:w-36 sm:h-36" />
          <span className="bob-late absolute left-0 top-14 z-10 card !rounded-2xl flex items-center gap-2 px-3.5 py-2.5 text-sm font-extrabold"><Icon name="shield" className="text-leaf" />{t('100% оригинал', '100% original')}</span>
          {hit && (
            <article className="card relative p-5">
              <span className="rounded-full bg-mandarin text-white font-display font-bold px-3.5 py-1">{t('Выбор недели', 'Hafta tanlovi')}</span>
              <div className={`rounded-3xl mt-3 ${hit.photo ? 'aspect-[4/5] w-full max-w-xs mx-auto overflow-hidden' : 'bg-mandarin-tint aspect-[16/10] p-2'}`}><ToyImage product={hit} /></div>
              <h2 className="mt-4 font-display font-extrabold text-2xl leading-tight">{nameOf(hit, lang)}</h2>
              <p className="text-sm text-soft mt-1">{[ageLabel(hit, lang), branchNames(hit)].filter(Boolean).join(' • ')}</p>
              <p className="font-display font-extrabold text-2xl mt-2">{money(priceOf(hit), lang)}</p>
              <button type="button" className="btn-primary w-full mt-4 py-3" onClick={() => { add(hit); setOpen(true); }}>{t('В корзину', 'Savatga')}<Icon name="arrow" /></button>
            </article>
          )}
        </div>
      </div>
    </section>
  );
}
