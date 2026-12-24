export default function Bento() {
  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 py-16 lg:py-24">
  <h2 className="h2 max-w-2xl">Почему родители Ташкента выбирают <span className="text-mandarin">kinder</span><span className="text-leaf">in</span></h2>
  <div className="mt-9 grid md:grid-cols-12 gap-5">

    <article className="md:col-span-7 rounded-[32px] bg-mandarin-tint border border-line p-7 sm:p-9 flex flex-col sm:flex-row gap-6 sm:items-end overflow-hidden">
      <div className="flex-1">
        <h3 className="font-display font-bold text-2xl sm:text-3xl leading-tight">Проверка игрушки до оплаты</h3>
        <p className="mt-3 text-soft leading-relaxed">Откройте коробку в магазине или при курьере: посчитайте детали, включите звук, проверьте батарейки. Платите, когда всё в порядке.</p>
      </div>
      <svg className="w-44 sm:w-52 shrink-0 self-center" viewBox="0 0 200 180" aria-hidden="true">
        <path d="M34 80h132v84a8 8 0 0 1-8 8H42a8 8 0 0 1-8-8z" fill="#FF9E1B"/>
        <path d="M100 80h66v84a8 8 0 0 1-8 8h-58z" fill="#FF6B00"/>
        <path d="M34 80 14 50l64-10 22 40zM166 80l20-30-64-10-22 40z" fill="#FFB84D"/>
        <circle cx="100" cy="62" r="28" fill="url(#peel)"/>
        <circle cx="91" cy="59" r="3.500" fill="#1F1A17"/><circle cx="109" cy="59" r="3.500" fill="#1F1A17"/>
        <path d="M93 68q7 7 14 0" fill="none" stroke="#1F1A17" strokeWidth="3" strokeLinecap="round"/>
        <circle cx="100" cy="126" r="24" fill="#009E3C"/>
        <path d="M89 126l8 8 15-16" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    </article>

    <article className="md:col-span-5 rounded-[32px] bg-leaf-tint border border-line p-7 sm:p-9">
      <p className="font-display font-bold text-leaf-deep leading-none"><span className="text-7xl sm:text-8xl">60</span> <span className="text-2xl">минут</span></p>
      <h3 className="font-display font-bold text-2xl mt-4">Экспресс-доставка по Ташкенту</h3>
      <p className="mt-2 text-soft leading-relaxed">Привезём в день заказа за 60 минут. Удобно, когда праздник уже вечером, а подарка ещё нет.</p>
    </article>

    <article className="md:col-span-5 card p-7 sm:p-9 flex flex-col">
      <h3 className="font-display font-bold text-2xl">Удобный каталог в Telegram</h3>
      <p className="mt-2 text-soft leading-relaxed">Актуальные цены и наличие без установки лишних приложений.</p>
      <div className="mt-5 rounded-3xl bg-sand p-4 space-y-2 text-sm font-semibold" aria-label="Пример переписки с ботом">
        <p className="w-fit ml-auto rounded-2xl rounded-br-md bg-leaf-deep text-white px-3.5 py-2">Пожарная машина XJ-BLOCK есть?</p>
        <p className="w-fit rounded-2xl rounded-bl-md bg-white px-3.5 py-2">Да, во всех трёх магазинах</p>
      </div>
      <a className="mt-5 inline-flex items-center gap-2 font-display font-semibold text-mandarin-deep hover:underline" href="https://t.me/Kinderin_bot?startapp=tg" target="_blank" rel="noopener">@Kinderin_bot<svg className="ico"><use href="#i-arrow"/></svg></a>
    </article>

    <article className="md:col-span-7 rounded-[32px] bg-white border border-line shadow-toy p-7 sm:p-9 flex flex-col sm:flex-row gap-6 items-start sm:items-center">
      <svg className="w-32 h-32 shrink-0" aria-hidden="true"><use href="#mandarin"/></svg>
      <div>
        <h3 className="font-display font-bold text-2xl sm:text-3xl leading-tight">Помощь консультанта за 2 минуты</h3>
        <p className="mt-3 text-soft leading-relaxed">Подскажем, что точно понравится ребёнку на день рождения или праздник. Напишите возраст, бюджет и чем он увлекается.</p>
        <a className="btn-leaf mt-5 px-5 py-3" href="https://t.me/Kinderin_bot?startapp=tg" target="_blank" rel="noopener">Спросить консультанта</a>
      </div>
    </article>
  </div>
</section>
  );
}
