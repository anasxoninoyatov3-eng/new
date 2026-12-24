import { Link } from 'react-router-dom';
import { ShoppingCart, User } from 'lucide-react';
import Logo from './Logo.jsx';
import { Mascot } from './ui.jsx';
import { useLang } from '../i18n.jsx';
import { useCart } from '../state/cart.jsx';
import { useCustomer } from '../state/customer.jsx';

function Profile() {
  const { t } = useLang();
  const { customer } = useCustomer();
  if (!customer) {
    return (
      <Link to="/account" className="btn-plain h-11 px-3 text-sm whitespace-nowrap">
        <User className="ico" />{t('Войти', 'Kirish')}
      </Link>
    );
  }
  return (
    <Link to="/account" className="btn-plain h-12 pl-1.5 pr-3 gap-2" aria-label={t('Мои заказы', 'Buyurtmalarim')}>
      <span className="w-8 h-8 rounded-full bg-mandarin text-white font-extrabold flex items-center justify-center uppercase">{(customer.name || 'K')[0]}</span>
      <span className="text-sm font-extrabold max-w-[7rem] truncate">{(customer.name || 'Kinderin').split(' ')[0]}</span>
    </Link>
  );
}

export default function Header() {
  const { t, lang, setLang } = useLang();
  const { count, setOpen } = useCart();
  return (
    <header className="sticky top-0 z-30 bg-milk border-b border-line">
      <div className="mx-auto max-w-7xl px-3 sm:px-6 h-16 md:h-[72px] flex items-center justify-between gap-2">
        <Link to="/#top" className="flex items-center gap-1.5 shrink-0" aria-label="kinderin">
          <Mascot className="hidden min-[440px]:block w-10 h-10" />
          <Logo className="text-[26px] sm:text-[30px]" />
        </Link>
        <nav className="hidden xl:flex items-center gap-5 font-display font-semibold">
          <Link className="hover:text-mandarin" to="/#hits">{t('Хиты', 'Xitlar')}</Link>
          <Link className="hover:text-mandarin" to="/#ages">{t('По возрасту', 'Yosh bo‘yicha')}</Link>
          <Link className="hover:text-mandarin" to="/#quiz">{t('Подбор подарка', 'Sovg‘a tanlash')}</Link>
          <Link className="hover:text-mandarin" to="/#stores">{t('Магазины', 'Do‘konlar')}</Link>
        </nav>
        <div className="flex items-center gap-1.5 sm:gap-2">
          <div className="flex rounded-full border-2 border-line bg-white p-0.5 text-xs font-extrabold" role="group" aria-label="Til / Язык">
            {['ru', 'uz'].map(l => (
              <button key={l} type="button" aria-pressed={lang === l} onClick={() => setLang(l)} className={`rounded-full px-2.5 py-2 md:py-1 uppercase ${lang === l ? 'bg-mandarin text-white' : ''}`}>{l}</button>
            ))}
          </div>
          <Profile />
          <button type="button" className="btn-primary relative h-11 px-4 !hidden md:!inline-flex" onClick={() => setOpen(true)}>
            <ShoppingCart className="ico" />{t('Корзина', 'Savat')}
            {count > 0 && <span className="absolute -top-2 -right-2 min-w-6 h-6 rounded-full bg-leaf text-white text-xs font-extrabold flex items-center justify-center px-1">{count}</span>}
          </button>
        </div>
      </div>
    </header>
  );
}
