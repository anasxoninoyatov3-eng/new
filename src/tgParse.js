/* Разбор постов канала. Один и тот же код для вебхука и для импорта истории.
   Два формата: пост об одной игрушке (💰 цена, 📍 наличие) и пост распродажи (несколько «❌ было → ✅ стало»). */
const BRANCH_WORDS = [['a', /альфраг|alfrag/i], ['p', /паркент|parkent/i], ['c', /чимг[ао]н|chimg|chimgan/i]];
const SOLD_OUT = /нет в наличии|распродано|продано|sotildi|tugadi/i;
const SKU = /(?:арт(?:икул)?\.?|art\.?)\s*[:№]?\s*([A-ZА-Я0-9][A-ZА-Я0-9/-]{1,19})|\b(KN\d{3,6})\b/i;

const number = s => Number(String(s).replace(/\D/g, ''));
const branchesIn = line => BRANCH_WORDS.filter(([, re]) => re.test(line)).map(([k]) => k);
const clean = s => s.replace(/[\p{Extended_Pictographic}️]/gu, '').replace(/\s+/g, ' ').trim();

export function skuOf(text) {
  const m = text.match(SKU);
  return m ? (m[1] || m[2]).toUpperCase().replace(/[-/]+$/, '') : '';
}

export function ageOf(text) {
  let m = text.match(/от\s*(\d{1,2})\s*(?:лет\s*)?до\s*(\d{1,2})\s*(?:лет|года)/i) || text.match(/\b(\d{1,2})\s*[–-]\s*(\d{1,2})\s*(?:лет|года|yosh)/i)
    || text.match(/(\d{1,2})\s*yoshdan\s*(\d{1,2})\s*yosh/i);
  if (m) return { ageFrom: Number(m[1]), ageTo: Number(m[2]) };
  m = text.match(/(?:от\s*(\d{1,2})\s*(?:лет|года))|\b(\d{1,2})\s*\+(?!\d)|(\d{1,2})\s*yoshdan/i);
  return { ageFrom: m ? Number(m[1] || m[2] || m[3]) : null, ageTo: null };
}

function saleEndOf(text, date) {
  const months = ['январ', 'феврал', 'март', 'апрел', 'ма[яй]', 'июн', 'июл', 'август', 'сентябр', 'октябр', 'ноябр', 'декабр'];
  let day, month;
  const short = text.match(/до\s+(\d{1,2})\.(\d{1,2})(?:\.\d{2,4})?/i);
  const long = text.match(new RegExp(`до\\s+(\\d{1,2})\\s+(${months.join('|')})`, 'i'));
  if (short) { day = +short[1]; month = +short[2]; } else if (long) { day = +long[1]; month = months.findIndex(m => new RegExp(m, 'i').test(long[2])) + 1; } else return '';
  if (!(day >= 1 && day <= 31 && month >= 1 && month <= 12)) return '';
  const posted = new Date(date);
  const year = posted.getUTCFullYear() + (month < posted.getUTCMonth() + 1 ? 1 : 0);
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

/* «Монстр Гуджитсу … для детей от 4 лет.» → «Монстр Гуджитсу …» */
function titleFrom(lines) {
  const first = clean(lines[0] || '');
  const sentence = first.split(/(?<=[.!?])\s/)[0].replace(/[.!?]+$/, '');
  const short = sentence.replace(/\s+(для (детей|тех|возраста|малышей)|детям|от \d).*$/i, '').replace(/[,;:]+$/, '');
  return (short.length >= 4 ? short : sentence).slice(0, 90);
}

export function parsePost({ text = '', links = [], date = Date.now() }) {
  const body = text.split(/А ещё в тему|А ещ[её] в тему/i)[0];
  const lines = body.split('\n').map(l => l.trim()).filter(Boolean);
  const saleEnd = saleEndOf(body, date);
  const items = [];

  // Распродажа: название — строка над ценой, филиалы — строка под ценой.
  lines.forEach((line, i) => {
    const m = line.match(/(\d[\d\s.,]{2,})\s*(?:сум|so[‘'’]?m)?\s*(?:→|->|➡️|=>)\s*(?:✅\s*)?(\d[\d\s.,]{2,})/);
    if (!m || i === 0) return;
    const [price, salePrice] = [number(m[1]), number(m[2])];
    const title = clean(lines[i - 1]);
    if (!title || !(salePrice > 0 && salePrice < price)) return;
    const after = lines[i + 1] || '';
    items.push({ name: title.replace(/\s*(?:арт\.?)\s*[A-ZА-Я0-9/-]+/i, '').replace(/[,\s]+$/, '') || title, sku: skuOf(title), botId: '', price, salePrice, saleEnd,
      branches: after.includes('📍') ? branchesIn(after) : [], ...ageOf(title), benefit: '', soldOut: SOLD_OUT.test(title) });
  });
  if (items.length) return items;

  // Одна игрушка.
  const priceMatch = body.match(/(?:💰|цена|narxi?)\D{0,12}(\d[\d  .]{2,})/i) || body.match(/(\d[\d  .]{3,})\s*(?:сум|so[‘'’]?m)/i);
  const price = priceMatch ? number(priceMatch[1]) : 0;
  const botId = links.map(u => u.match(/startapp=(p-[\w-]+)/)?.[1]).find(Boolean) || '';
  const sku = skuOf(body) || (/^p-KN\d+$/i.test(botId) ? botId.slice(2).toUpperCase() : '');
  if (!(price >= 1000)) return [];

  const ruStart = lines.findIndex(l => l.includes('🇷🇺'));
  const ru = (ruStart >= 0 ? lines.slice(ruStart) : lines).map(l => l.replace('🇷🇺', '').trim()).filter(l => l && !/^[💰📍👉📞🛍🔥]/u.test(l));
  const name = titleFrom(ru);
  if (!name) return [];
  const where = lines.find(l => l.includes('📍')) || '';
  return [{ name, sku, botId, price, salePrice: null, saleEnd: '', branches: branchesIn(where), ...ageOf(body), benefit: clean(ru[1] || '').slice(0, 160), soldOut: SOLD_OUT.test(body) }];
}

/* Сообщение из result.json (Telegram Desktop) или из Bot API → { id, date, text, links }. */
export function fromExport(m) {
  const parts = Array.isArray(m.text) ? m.text : [m.text || ''];
  return {
    id: m.id,
    date: m.date_unixtime ? Number(m.date_unixtime) * 1000 : Date.parse(m.date),
    text: parts.map(p => (typeof p === 'string' ? p : p.text)).join(''),
    links: parts.filter(p => typeof p === 'object').map(p => p.href || (p.type === 'link' ? p.text : '')).filter(Boolean)
  };
}
export function fromBot(post) {
  const text = post.caption || post.text || '';
  const entities = post.caption_entities || post.entities || [];
  return {
    id: post.message_id, date: post.date * 1000, text,
    links: entities.map(e => e.url || (e.type === 'url' ? text.slice(e.offset, e.offset + e.length) : '')).filter(Boolean)
  };
}
