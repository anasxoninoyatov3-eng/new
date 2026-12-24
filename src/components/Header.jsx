import { CreditCard, QrCode, ShoppingCart } from 'lucide-react';
import Logo from './Logo.jsx';
import { Mascot } from './ui.jsx';
import { useLang } from '../i18n.jsx';
import { useCart } from '../state/cart.jsx';
import { useCustomer } from '../state/customer.jsx';
import { useMyOrders } from '../db.js';
import { balanceOf } from '../orders.js';
import { money } from '../products.js';

function Profile({ onAccount }) {
  const { t, lang } = useLang();
  const { customer } = useCustomer();
  const balance = balanceOf(useMyOrders(customer));
  if (!customer) {
    return (
      <button type="button" className="btn-plain h-11 px-3 text-sm whitespace-nowrap" onClick={onAccount}>
        <CreditCard className="ico" />{t('Войти', 'Kirish')}
      </button>
    );
  }
  return (
    <button type="button" className="btn-plain h-12 pl-1.5 pr-2.5 gap-2" onClick={onAccount} aria-label={`${t('Карта покупателя', 'Xaridor kartasi')}, ${money(balance, lang)}`}>
      <span className="w-8 h-8 rounded-full bg-mandarin text-white font-extrabold flex items-center justify-center uppercase">{(customer.name || 'K')[0]}</span>
      <span className="text-left leading-none">
        <span className="block text-[10px] font-bold text-soft">{t('Бонусы', 'Bonuslar')}</span>
        <span className="block text-sm font-extrabold text-leaf-deep whitespace-nowrap">{balance.toLocaleString('ru-RU')}</span>
      </span>
      <QrCode className="w-5 h-5" />
    </button>
  );
}

export default function Header({ onAccount }) {
  const { t, lang, setLang } = useLang();
  const { count, setOpen } = useCart();
  return (
    <header className="sticky top-0 z-30 bg-milk border-b border-line">
      <div className="mx-auto max-w-7xl px-3 sm:px-6 h-16 md:h-[72px] flex items-center justify-between gap-2">
        <a href="#top" className="flex items-center gap-1.5 shrink-0" aria-label="kinderin">
          <Mascot className="hidden min-[440px]:block w-10 h-10" />
          <Logo className="text-[26px] sm:text-[30px]" />
        </a>
        <nav className="hidden xl:flex items-center gap-5 font-display font-semibold">
          <a className="hover:text-mandarin" href="#hits">{t('Хиты', 'Xitlar')}</a>
          <a className="hover:text-mandarin" href="#ages">{t('По возрасту', 'Yosh bo‘yicha')}</a>
          <a className="hover:text-mandarin" href="#quiz">{t('Подбор подарка', 'Sovg‘a tanlash')}</a>
          <a className="hover:text-mandarin" href="#stores">{t('Магазины', 'Do‘konlar')}</a>
        </nav>
        <div className="flex items-center gap-1.5 sm:gap-2">
          <div className="flex rounded-full border-2 border-line bg-white p-0.5 text-xs font-extrabold" role="group" aria-label="Til / Язык">
            {['ru', 'uz'].map(l => (
              <button key={l} type="button" aria-pressed={lang === l} onClick={() => setLang(l)} className={`rounded-full px-2.5 py-2 md:py-1 uppercase ${lang === l ? 'bg-mandarin text-white' : ''}`}>{l}</button>
            ))}
          </div>
          <Profile onAccount={onAccount} />
          <button type="button" className="btn-primary relative h-11 px-4 !hidden md:!inline-flex" onClick={() => setOpen(true)}>
            <ShoppingCart className="ico" />{t('Корзина', 'Savat')}
            {count > 0 && <span className="absolute -top-2 -right-2 min-w-6 h-6 rounded-full bg-leaf text-white text-xs font-extrabold flex items-center justify-center px-1">{count}</span>}
          </button>
        </div>
      </div>
    </header>
  );
}
