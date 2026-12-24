export const BOT = 'https://t.me/Kinderin_bot?startapp=tg';
export const CATALOG = 'https://t.me/Kinderin_bot/catalog?startapp=';
export const PHONE = '+998998906565';

export const BRANCHES = { a: 'Альфраганус', p: 'Паркент', c: 'Чимган' };
export const BRANCH_INFO = {
  a: { address: ['Alfraganus, Кушкуприк, 30 · 2 этаж', 'Alfraganus, Qushko‘prik, 30 · 2-qavat'], until: '22:00', map: 'Ташкент, Alfraganus, Кушкуприк, 30' },
  p: { address: ['Паркентский базар · магазин 234', 'Parkent bozori · 234-do‘kon'], until: '18:00', map: 'Ташкент, Паркентский базар' },
  c: { address: ['Atlas Chimgan, ул. Тимура Малика, 3А', 'Atlas Chimgan, Temur Malik ko‘chasi, 3A'], until: '22:00', map: 'Ташкент, Atlas Chimgan, улица Тимура Малика, 3А' }
};
export const AGES = [['all', 'Все игрушки', 'Barchasi'], ['0', '0–2 года', '0–2 yosh'], ['3', '3–5 лет', '3–5 yosh'], ['6', '6–9 лет', '6–9 yosh'], ['10', '10+ лет', '10+ yosh']];
export const INTERESTS = { art: 'Творчество', tech: 'Техника и логика', active: 'Активные игры' };
export const GENDERS = { any: 'Любому', boy: 'Мальчику', girl: 'Девочке' };
export const BUDGETS = { low: ['до 200 000 сум', '200 000 so‘mgacha'], mid: ['200 000 – 500 000 сум', '200 000 – 500 000 so‘m'], high: ['500 000+ сум', '500 000+ so‘m'] };

export const money = (n, lang = 'ru') => Math.round(Number(n) || 0).toLocaleString('ru-RU').replace(/\s/g, ' ') + (lang === 'uz' ? ' so‘m' : ' сум');
export const dayKey = (date = new Date()) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Tashkent' }).format(new Date(date));

/* Приводит товар к единому виду — в том числе сохранённые прежней версией панели. */
export function normalize(p) {
  const legacy = Object.fromEntries(Object.keys(BRANCHES).map(k => [k, p.shops?.includes(k) ? 3 : 0]));
  return { ...p, sku: p.sku || p.botId || '', stock: p.stock || legacy, gender: p.gender || 'any', interests: p.interests || [], inStock: p.inStock !== false };
}
/* Штуки не считаются: в stock по филиалам важно только «есть» (больше 0) или «нет». */
export const MAX_QTY = 20;
export const inBranch = (p, k) => Number(p.stock?.[k]) > 0;
export const available = p => p.inStock && Object.keys(BRANCHES).some(k => inBranch(p, k));
export const branchNames = p => Object.keys(BRANCHES).filter(k => p.stock?.[k] > 0).map(k => BRANCHES[k]).join(', ');

export const onSale = p => p.salePrice > 0 && p.salePrice < p.price && (!p.saleEnd || p.saleEnd >= dayKey());
export const priceOf = p => (onSale(p) ? p.salePrice : p.price);
export const nameOf = (p, lang) => (lang === 'uz' && p.nameUz) || p.name;
export const benefitOf = (p, lang) => (lang === 'uz' && p.benefitUz) || p.benefit;
export const hasAge = p => p.ageFrom != null;

export function ageLabel(p, lang = 'ru') {
  if (!hasAge(p)) return '';
  if (p.ageTo == null) return `${p.ageFrom}+ ${lang === 'uz' ? 'yosh' : 'лет'}`;
  const word = lang === 'uz' ? 'yosh' : [2, 3, 4].includes(p.ageTo) ? 'года' : 'лет';
  return `${p.ageFrom}–${p.ageTo} ${word}`;
}

/* Группа подходит, только если её младший возраст входит в возраст игрушки. */
export function fitsAge(p, bucket) {
  if (!hasAge(p)) return false;
  if (bucket === '0') return p.ageFrom <= 1;
  const age = Number(bucket);
  return p.ageFrom <= age && (p.ageTo ?? 99) >= age;
}

/* Возраст — жёсткий фильтр (безопасность). Бюджет и пол только сортируют. */
export const budgetOf = n => (n < 200000 ? 'low' : n <= 500000 ? 'mid' : 'high');
export function recommend(list, { gender, age, budget }, count = 3) {
  const order = ['low', 'mid', 'high'];
  const score = p => Math.abs(order.indexOf(budgetOf(priceOf(p))) - order.indexOf(budget)) * 10
    + (p.gender === gender ? 0 : p.gender === 'any' ? 1 : 5);
  return list.filter(p => available(p) && fitsAge(p, age)).sort((a, b) => score(a) - score(b) || priceOf(a) - priceOf(b)).slice(0, count);
}
