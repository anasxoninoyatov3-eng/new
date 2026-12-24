export default function Stores() {
  return (
    <section id="stores" className="mx-auto max-w-7xl px-4 sm:px-6 pb-16 lg:pb-24">
  <div className="card overflow-hidden grid lg:grid-cols-2">
    <div className="p-7 sm:p-11">
      <h2 className="h2">Наши магазины в Ташкенте</h2>
      <p className="mt-4 text-soft text-lg">Приходите посмотреть и потрогать игрушки вживую или заберите заказ самовывозом.</p>
      <ul className="mt-6 divide-y divide-line border-y border-line">
        <li className="py-4 flex items-start gap-3">
          <svg className="ico text-mandarin !w-6 !h-6 mt-0.5"><use href="#i-pin"/></svg>
          <div className="flex-1 min-w-0">
            <p className="flex flex-wrap items-center gap-x-3 gap-y-1"><span className="font-display font-extrabold text-xl">Чимган</span><span className="rounded-full bg-leaf-tint text-leaf-deep text-xs font-extrabold px-2.5 py-1">Открыт до 22:00</span></p>
            <p className="text-sm text-soft mt-1">Atlas Chimgan, ул. Тимура Малика, 3А · 1 этаж</p>
          </div>
          <a className="btn-plain px-3.5 py-2 text-sm shrink-0" href="https://yandex.uz/maps/?text=%D0%A2%D0%B0%D1%88%D0%BA%D0%B5%D0%BD%D1%82%2C%20Atlas%20Chimgan%2C%20%D1%83%D0%BB%D0%B8%D1%86%D0%B0%20%D0%A2%D0%B8%D0%BC%D1%83%D1%80%D0%B0%20%D0%9C%D0%B0%D0%BB%D0%B8%D0%BA%D0%B0%2C%203%D0%90" target="_blank" rel="noopener" aria-label="Маршрут: Чимган">Маршрут</a>
        </li>
        <li className="py-4 flex items-start gap-3">
          <svg className="ico text-mandarin !w-6 !h-6 mt-0.5"><use href="#i-pin"/></svg>
          <div className="flex-1 min-w-0">
            <p className="flex flex-wrap items-center gap-x-3 gap-y-1"><span className="font-display font-extrabold text-xl">Альфраганус</span><span className="rounded-full bg-leaf-tint text-leaf-deep text-xs font-extrabold px-2.5 py-1">Открыт до 22:00</span></p>
            <p className="text-sm text-soft mt-1">Alfraganus, Кушкуприк, 30 · 2 этаж, у детской площадки</p>
          </div>
          <a className="btn-plain px-3.5 py-2 text-sm shrink-0" href="https://yandex.uz/maps/?text=%D0%A2%D0%B0%D1%88%D0%BA%D0%B5%D0%BD%D1%82%2C%20Alfraganus%2C%20%D0%9A%D1%83%D1%88%D0%BA%D1%83%D0%BF%D1%80%D0%B8%D0%BA%2C%2030" target="_blank" rel="noopener" aria-label="Маршрут: Альфраганус">Маршрут</a>
        </li>
        <li className="py-4 flex items-start gap-3">
          <svg className="ico text-mandarin !w-6 !h-6 mt-0.5"><use href="#i-pin"/></svg>
          <div className="flex-1 min-w-0">
            <p className="flex flex-wrap items-center gap-x-3 gap-y-1"><span className="font-display font-extrabold text-xl">Паркент</span><span className="rounded-full bg-leaf-tint text-leaf-deep text-xs font-extrabold px-2.5 py-1">Открыт до 18:00</span></p>
            <p className="text-sm text-soft mt-1">Паркентский базар · магазин 234</p>
          </div>
          <a className="btn-plain px-3.5 py-2 text-sm shrink-0" href="https://yandex.uz/maps/?text=%D0%A2%D0%B0%D1%88%D0%BA%D0%B5%D0%BD%D1%82%2C%20%D0%9F%D0%B0%D1%80%D0%BA%D0%B5%D0%BD%D1%82%D1%81%D0%BA%D0%B8%D0%B9%20%D0%B1%D0%B0%D0%B7%D0%B0%D1%80" target="_blank" rel="noopener" aria-label="Маршрут: Паркент">Маршрут</a>
        </li>
      </ul>

      <h3 className="mt-6 font-display font-extrabold text-lg">Также в других городах</h3>
      <ul className="mt-2 space-y-2 text-sm">
        <li><b>Наманган:</b> ул. Хотира, 42А · <a className="font-bold whitespace-nowrap hover:text-mandarin underline" href="tel:+998916836313">+998 91 683 63 13</a></li>
        <li><b>Коканд:</b> магазин и оптовые продажи, адрес по телефону <a className="font-bold whitespace-nowrap hover:text-mandarin underline" href="tel:+998908590303">+998 90 859 03 03</a></li>
      </ul>

      <div className="mt-6 flex flex-wrap gap-x-7 gap-y-3 font-bold">
        <a className="flex items-center gap-2 hover:text-mandarin" href="tel:+998998906565"><svg className="ico text-mandarin !w-6 !h-6"><use href="#i-phone"/></svg>+998 99 890 65 65</a>
        <a className="flex items-center gap-2 hover:text-mandarin" href="https://www.instagram.com/magazin_kinderin/" target="_blank" rel="noopener"><svg className="ico text-mandarin !w-6 !h-6"><use href="#i-insta"/></svg>@magazin_kinderin</a>
      </div>
      <div className="mt-7 flex flex-col sm:flex-row sm:flex-wrap gap-3">
        <a className="btn-primary px-6 py-3.5 whitespace-nowrap" href="https://t.me/Kinderin_bot?startapp=tg" target="_blank" rel="noopener"><svg className="ico"><use href="#i-send"/></svg>Открыть Telegram-бот</a>
        <a className="btn-plain px-6 py-3.5 whitespace-nowrap" href="tel:+998998906565">Позвонить в магазин</a>
      </div>
    </div>
    <div className="bg-mandarin-tint flex items-center justify-center p-6 min-h-[280px]">
      <svg className="w-full max-w-md" viewBox="0 0 400 300" role="img" aria-label="Витрина магазина игрушек kinderin">
        <rect x="40" y="70" width="320" height="210" rx="14" fill="#fff" stroke="#F0E4D4" strokeWidth="3"/>
        <rect x="90" y="36" width="220" height="62" rx="20" fill="#FFFDF9" stroke="#F0E4D4" strokeWidth="3"/>
        <text x="200" y="80" textAnchor="middle" fontFamily="Fredoka, sans-serif" fontWeight="700" fontSize="38" letterSpacing="-1" fill="#FF6B00">kinder<tspan fill="#009E3C">in</tspan></text>
        <path d="M34 108h332v24q-20.750 22-41.500 0-20.750 22-41.500 0-20.750 22-41.500 0-20.750 22-41.500 0-20.750 22-41.500 0-20.750 22-41.500 0-20.750 22-41.500 0-20.750 22-41.500 0z" fill="#FF6B00"/>
        <path d="M75.500 108H117v24q-20.750 22-41.500 0zm83 0H200v24q-20.750 22-41.500 0zm83 0H283v24q-20.750 22-41.500 0zm83 0H366v24q-20.750 22-41.500 0z" fill="#FFB84D"/>
        <rect x="62" y="164" width="164" height="94" rx="12" fill="#FFF4E6"/>
        <circle cx="100" cy="228" r="26" fill="url(#peel)"/>
        <circle cx="92" cy="224" r="3" fill="#1F1A17"/><circle cx="108" cy="224" r="3" fill="#1F1A17"/><path d="M94 233q6 6 12 0" fill="none" stroke="#1F1A17" strokeWidth="2.500" strokeLinecap="round"/>
        <rect x="138" y="224" width="32" height="32" rx="5" fill="#009E3C"/><rect x="172" y="224" width="32" height="32" rx="5" fill="#FFC94D"/><rect x="155" y="192" width="32" height="32" rx="5" fill="#FF6B00"/>
        <rect x="250" y="166" width="86" height="114" rx="12" fill="#009E3C"/>
        <rect x="264" y="180" width="58" height="50" rx="8" fill="#EBF8F0"/>
        <circle cx="320" cy="248" r="5" fill="#FFF4E6"/>
        <path d="M14 282h372" stroke="#1F1A17" strokeWidth="4" strokeLinecap="round"/>
      </svg>
    </div>
  </div>
</section>
  );
}
