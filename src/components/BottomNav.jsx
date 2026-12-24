import { Link } from 'react-router-dom';
import { House, LayoutGrid, ShoppingCart, User } from 'lucide-react';
import { useLang } from '../i18n.jsx';
import { useCart } from '../state/cart.jsx';

export default function BottomNav() {
  const { t } = useLang();
  const { count, setOpen } = useCart();
  const item = 'flex flex-col items-center justify-center gap-0.5 h-16 text-[11px] font-extrabold active:bg-sand';
  return (
    <nav className="md:hidden fixed inset-x-0 bottom-0 z-40 grid grid-cols-4 bg-white border-t border-line pb-[env(safe-area-inset-bottom)]" aria-label={t('Основная навигация', 'Asosiy menyu')}>
      <Link className={item} to="/#top"><House className="w-6 h-6" />{t('Главная', 'Bosh sahifa')}</Link>
      <Link className={item} to="/#ages"><LayoutGrid className="w-6 h-6" />{t('Каталог', 'Katalog')}</Link>
      <button type="button" className={item} onClick={() => setOpen(true)}>
        <span className="relative">
          <ShoppingCart className="w-6 h-6" />
          {count > 0 && <span className="absolute -top-2 -right-3 min-w-5 h-5 rounded-full bg-mandarin text-white text-[11px] flex items-center justify-center px-1">{count}</span>}
        </span>
        {t('Корзина', 'Savat')}
      </button>
      <Link className={item} to="/account"><User className="w-6 h-6" />{t('Профиль', 'Profil')}</Link>
    </nav>
  );
}
