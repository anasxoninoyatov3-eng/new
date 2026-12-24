import Logo from './Logo.jsx';

export default function Footer() {
  return (
    <footer className="bg-sand border-t border-line">
  <div className="mx-auto max-w-7xl px-4 sm:px-6 py-12 flex flex-col md:flex-row md:items-center md:justify-between gap-7">
    <div>
      <div className="flex items-center gap-2">
        <svg className="w-12 h-12" aria-hidden="true"><use href="#mandarin"/></svg>
        <Logo className="text-[38px]" />
      </div>
      <p className="mt-2 text-soft">Магазины игрушек в Ташкенте, офлайн и онлайн.</p>
    </div>
    <div className="flex flex-wrap gap-x-6 gap-y-2 font-bold">
      <a className="hover:text-mandarin" href="tel:+998998906565">+998 99 890 65 65</a>
      <a className="hover:text-mandarin" href="https://www.instagram.com/magazin_kinderin/" target="_blank" rel="noopener">Instagram</a>
      <a className="hover:text-mandarin" href="https://t.me/Kinderin_bot?startapp=tg" target="_blank" rel="noopener">Telegram-бот</a>
    </div>
  </div>
</footer>
  );
}
