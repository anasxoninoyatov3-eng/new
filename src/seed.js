/* Стартовые товары из постов Telegram-канала (декабрь 2026). */
const toy = (botId, art, name, price, ageFrom, ageTo, interests, shops, benefit, extra = {}) =>
  ({ id: botId, botId, art, name, price, ageFrom, ageTo, interests, shops: [...shops], benefit, salePrice: null, saleEnd: '', photo: '', inStock: true, featured: false, ...extra });

const sale = (id, saleEnd, name, price, salePrice, shops) =>
  ({ id, botId: '', art: '', name, price, salePrice, saleEnd, shops: [...shops], ageFrom: null, ageTo: null, interests: [], benefit: '', photo: '', inStock: true, featured: false });

/* Узбекские названия, бейджи и пол для квиза. */
const EXTRA = {
  'p-KN0738': { sku: 'KN0738', isNew: true, nameUz: 'Stilusli 12″ rasm chizish plansheti', benefitUz: 'Qog‘oz qoralamalarsiz rasm va harf mashqlari' },
  'p-25050': { isHit: true, nameUz: 'XJ-BLOCK «O‘t o‘chirish mashinasi» konstruktori', benefitUz: 'Bola mashinani o‘zi yig‘adi' },
  'p-30405': { isHit: true, gender: 'girl', nameUz: 'ZURU Mini Brands kapsulasi', benefitUz: 'Qavatma-qavat ochiladi, ichida mitti buyumlar' },
  'p-30092': { nameUz: 'Inersion tez yordam mashinasi', benefitUz: 'Doktor o‘yinlari uchun, batareyka kerak emas' },
  'p-29746': { gender: 'boy', nameUz: 'Cho‘ziluvchan Gudjitsu maxlugi', benefitUz: 'Cho‘ziladi va yana o‘z holiga qaytadi' },
  'p-94213': { gender: 'boy', nameUz: 'Ovozli va chiroqli blaster', benefitUz: 'Hovlidagi faol o‘yinlar uchun, o‘qsiz' },
  'p-30414': { isNew: true, nameUz: 'Mevali yumshoq antistress kubik', benefitUz: 'Qo‘lni band qiladigan tinch o‘yin' },
  'p-30420': { isNew: true, nameUz: '«Kruassan» antistress o‘yinchog‘i', benefitUz: 'Sekin asl holiga qaytadi, yo‘lga qulay' }
};

export const SEED = [
  toy('p-KN0738', 'tablet', 'Планшет для рисования 12″ со стилусом', 45000, 3, 12, ['art', 'tech'], 'ap', 'Рисунки и буквы без черновиков по всему дому', { featured: true }),
  toy('p-25050', 'fire', 'Конструктор XJ-BLOCK «Пожарная машина»', 75000, 3, null, ['tech', 'art'], 'cap', 'Ребёнок сам собирает машину с фигурками пожарных'),
  toy('p-30405', 'capsule', 'Капсула ZURU Mini Brands', 155000, 3, 8, ['art'], 'cap', 'Распаковка по слоям и миниатюры для кукольного дома'),
  toy('p-30092', 'ambulance', 'Инерционная скорая помощь', 85000, 3, 8, ['active', 'art'], 'a', 'Сюжетные игры в доктора, без батареек'),
  toy('p-29746', 'monster', 'Тянущийся монстр Гуджитсу Корраптагон', 60000, 4, 12, ['active'], 'cap', 'Тянется, скручивается и помогает выплеснуть энергию'),
  toy('p-94213', 'blaster', 'Бластер со звуком и подсветкой', 50000, 6, 12, ['active'], 'cap', 'Для активных дворовых игр, без пулек'),
  toy('p-30414', 'cube', 'Мягкий кубик-антистресс с фруктами', 25000, 3, 12, ['art'], 'ca', 'Спокойная игра: занять руки и разглядывать'),
  toy('p-30420', 'croissant', 'Сквиш-антистресс «Круассан»', 25000, 3, 12, ['art'], 'p', 'Медленно расправляется, удобно брать в дорогу'),
  sale('sale-mclaren', '2026-12-25', 'Радиоуправляемая «Формула 1» Макларен, арт. 39214', 740000, 444000, 'cap'),
  sale('sale-monster-truck', '2026-12-25', 'Metal Machines Monster Truck, арт. 6793', 585000, 351000, 'cap'),
  sale('sale-v22', '2026-12-25', 'Конструктор «Конвертоплан V-22 Osprey», 460 деталей', 425000, 255000, 'ca'),
  sale('sale-track', '2026-12-24', 'Трек ZURU Metal Machines «Побег из паутины»', 900000, 540000, 'ca'),
  sale('sale-piano', '2026-12-24', 'Пианино, арт. 328-26', 445000, 267000, 'cp'),
  sale('sale-tank300', '2026-12-24', 'Моделька Tank 300, арт. 53522-27A', 310000, 186000, 'ca')
]
  .map((p, i) => {
    const extra = EXTRA[p.id] || {};
    // Остатки и артикулы (кроме KN0738) — демонстрационные.
    const stock = Object.fromEntries(['a', 'p', 'c'].map((k, n) => [k, p.shops.includes(k) ? 3 + ((i + n * 2) % 6) : 0]));
    return { ...p, ...extra, stock, sku: extra.sku || `KN${2600 + i}`, createdAt: Date.UTC(2026, 11, 24) - i };
  });
