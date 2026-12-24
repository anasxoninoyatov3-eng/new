export const BOT = 'https://t.me/Kinderin_bot?startapp=tg';
export const CATALOG = 'https://t.me/Kinderin_bot/catalog?startapp=';

export const SHOPS = { c: 'Чимган', a: 'Альфраганус', p: 'Паркент' };
export const AGES = [['all', 'Все игрушки'], ['0', '0–2 года'], ['3', '3–5 лет'], ['6', '6–9 лет'], ['10', '10+ лет']];
export const INTERESTS = { art: 'Творчество', tech: 'Техника и логика', active: 'Активные игры' };
export const BUDGETS = { low: 'до 200 000 сум', mid: '200 000 – 500 000 сум', high: '500 000+ сум' };

export const money = n => Number(n).toLocaleString('ru-RU').replace(/\s/g, ' ') + ' сум';
export const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Tashkent' }).format(new Date());
export const onSale = p => p.salePrice > 0 && p.salePrice < p.price && (!p.saleEnd || p.saleEnd >= today());
export const priceOf = p => (onSale(p) ? p.salePrice : p.price);
export const shopNames = p => (p.shops || []).map(k => SHOPS[k]).filter(Boolean).join(', ');
export const linkOf = p => (p.botId ? CATALOG + encodeURIComponent(p.botId) : BOT);
export const hasAge = p => p.ageFrom != null;

export function ageLabel(p) {
  if (!hasAge(p)) return '';
  if (p.ageTo == null) return `${p.ageFrom}+ лет`;
  const word = [2, 3, 4].includes(p.ageTo) ? 'года' : 'лет';
  return `${p.ageFrom}–${p.ageTo} ${word}`;
}

/* Группа подходит, только если её младший возраст входит в возраст игрушки. */
export function fitsAge(p, bucket) {
  if (!hasAge(p)) return false;
  if (bucket === '0') return p.ageFrom <= 1;
  const age = Number(bucket);
  return p.ageFrom <= age && (p.ageTo ?? 99) >= age;
}

/* Возраст — жёсткий фильтр (безопасность), бюджет и интерес только сортируют. */
export const budgetOf = n => (n < 200000 ? 'low' : n <= 500000 ? 'mid' : 'high');
export function pick(list, age, budget, interest) {
  const order = ['low', 'mid', 'high'];
  const score = p => Math.abs(order.indexOf(budgetOf(priceOf(p))) - order.indexOf(budget)) * 10
    + (p.interests?.[0] === interest ? 0 : p.interests?.includes(interest) ? 1 : 5);
  return list.filter(p => p.inStock && fitsAge(p, age)).sort((a, b) => score(a) - score(b) || priceOf(a) - priceOf(b))[0];
}
