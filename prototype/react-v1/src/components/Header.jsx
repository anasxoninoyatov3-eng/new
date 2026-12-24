import Logo from './Logo.jsx';
import { Icon, Mascot, Out } from './ui.jsx';
import { BOT } from '../products.js';

export default function Header() {
  return (
    <header className="sticky top-0 z-40 bg-milk border-b border-line">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 h-[72px] flex items-center justify-between gap-4">
        <a href="#top" className="flex items-center gap-2 shrink-0" aria-label="kinderin, на главную">
          <Mascot className="w-11 h-11" />
          <Logo className="text-[32px]" />
        </a>
        <nav className="hidden lg:flex items-center gap-5 xl:gap-7 font-display font-semibold text-[17px]" aria-label="Разделы">
          <a className="hover:text-mandarin" href="#hits">Хиты продаж</a>
          <a className="hover:text-mandarin" href="#ages">По возрасту</a>
          <a className="hover:text-mandarin" href="#quiz">30-сек подбор</a>
          <a className="hover:text-mandarin" href="#stores">Магазины в Ташкенте</a>
        </nav>
        <div className="flex items-center gap-3">
          <span className="hours items-center gap-1.5 rounded-full bg-leaf-tint text-leaf-deep text-sm font-bold px-3 py-1.5 whitespace-nowrap"><Icon name="clock" />09:00 – 22:00</span>
          <Out className="btn-primary px-4 sm:px-5 py-2.5 text-[15px] sm:text-base whitespace-nowrap" href={BOT}>Открыть каталог</Out>
        </div>
      </div>
    </header>
  );
}
