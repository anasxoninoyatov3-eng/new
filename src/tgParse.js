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

/* Узбекский текст стоит до 🇷🇺: берётся его первое содержательное предложение. */
function uzBenefit(lines) {
  const end = lines.findIndex(l => l.includes('🇷🇺'));
  const uz = lines.slice(0, Math.max(0, end)).map(l => clean(l.replace('🇺🇿', ''))).filter(Boolean);
  const line = uz[1] || uz[0] || '';
  if (line.length <= 160) return line;
  // Обрезаем по концу предложения, а если его нет — по слову.
  const cut = line.slice(0, 160);
  const stop = cut.lastIndexOf('. ');
  return stop > 40 ? cut.slice(0, stop + 1) : `${cut.slice(0, cut.lastIndexOf(' '))}…`;
}

/* «Монстр Гуджитсу … для детей от 4 лет.» → «Монстр Гуджитсу …» */
function titleFrom(lines) {
  const first = clean(lines[0] || '');
  const sentence = first.split(/(?<=[.!?])\s/)[0].replace(/[.!?]+$/, '');
  const short = sentence.replace(/\s+(для (детей|тех|возраста|малышей)|детям|от \d).*$/i, '').replace(/[,;:]+$/, '');
  return (short.length >= 4 ? short : sentence).replace(/[\s,]+арт$/i, '').slice(0, 90);
}

export function parsePost({ text = '', links = [], date = Date.now(), title = '' }) {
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
      branches: after.includes('📍') ? branchesIn(after) : [], ...ageOf(title), benefit: '', benefitUz: '', soldOut: SOLD_OUT.test(title) });
  });
  if (items.length) return items;

  // Одна игрушка.
  const priceMatch = body.match(/(?:💰|цена|narxi?)\D{0,12}(\d[\d  .]{2,})/i) || body.match(/(\d[\d  .]{3,})\s*(?:сум|so[‘'’]?m)/i);
  const price = priceMatch ? number(priceMatch[1]) : 0;
  const botId = botIdOf(links);
  const sku = skuOf(body) || (/^p-KN\d+$/i.test(botId) ? botId.slice(2).toUpperCase() : '');
  if (!(price >= 1000)) return [];

  const ruStart = lines.findIndex(l => l.includes('🇷🇺'));
  const ru = (ruStart >= 0 ? lines.slice(ruStart) : lines).map(l => l.replace('🇷🇺', '').trim()).filter(l => l && !/^[💰📍👉📞🛍🔥]/u.test(l));
  const name = clean(title).slice(0, 90) || titleFrom(ru);
  if (!name) return [];
  const where = lines.find(l => l.includes('📍')) || '';
  return [{ name, sku, botId, price, salePrice: null, saleEnd: '', branches: branchesIn(where), ...ageOf(body), benefit: clean(ru[1] || '').slice(0, 160), benefitUz: uzBenefit(lines), soldOut: SOLD_OUT.test(body) }];
}

/* Новый формат постов («rich message»): текст и фото лежат в блоках.
   В экспорте и в Bot API он устроен почти одинаково. */
function plain(t) {
  if (typeof t === 'string') return t;
  if (Array.isArray(t)) return t.map(plain).join('');
  return t ? plain(t.text ?? t.alternative_text ?? '') : '';
}

function richContent(blocks) {
  const lines = [], links = [], photos = [];
  const linksIn = t => {
    if (Array.isArray(t)) return t.forEach(linksIn);
    if (!t || typeof t !== 'object') return;
    const url = t.href || t.url;
    if (url) links.push({ url, label: plain(t.text) });
    linksIn(t.text);
  };
  const walk = block => {
    if (!block) return;
    if (block.type === 'photo' && block.photo) photos.push(block.photo);
    for (const t of [block.summary, block.text]) if (t) { const s = plain(t); if (s) lines.push(s); linksIn(t); }
    // slideshow/collage: в экспорте items, в Bot API blocks; у списка — items с blocks.
    for (const child of [...(block.items || []), ...(block.blocks || [])]) walk(child);
  };
  (blocks || []).forEach(walk);
  return { text: lines.join('\n'), links, photos };
}

/* Сообщение из result.json (Telegram Desktop) → { id, date, text, links }. */
export function fromExport(m) {
  const date = m.date_unixtime ? Number(m.date_unixtime) * 1000 : Date.parse(m.date);
  if (m.rich_message) {
    const { text, links, photos } = richContent(m.rich_message.blocks);
    return { id: m.id, date, text, links: links.map(l => l.url), photos: photos.filter(p => typeof p === 'string') };
  }
  const parts = Array.isArray(m.text) ? m.text : [m.text || ''];
  return {
    id: m.id,
    date,
    text: parts.map(p => (typeof p === 'string' ? p : p.text)).join(''),
    links: parts.filter(p => typeof p === 'object').map(p => p.href || (p.type === 'link' ? p.text : '')).filter(Boolean),
    photos: m.photo ? [m.photo] : []
  };
}

/* Названия игрушек из ссылок «А ещё в тему»: в самом посте названия может не быть. */
export function catalogNames(messages) {
  const names = new Map();
  for (const m of messages) {
    const links = m.rich_message ? richContent(m.rich_message.blocks).links
      : (Array.isArray(m.text) ? m.text : []).filter(p => p.href).map(p => ({ url: p.href, label: p.text }));
    for (const { url, label } of links) {
      const botId = url.match(/startapp=(p-[\w-]+)/)?.[1];
      const name = clean(label || '').replace(/\s*(?:арт\.?)\s*[A-ZА-Я0-9/-]+\s*$/i, '');
      if (botId && name && !/каталог|katalog/i.test(name)) names.set(botId, name.slice(0, 90));
    }
  }
  return names;
}

/* В распродаже фото идут по порядку товаров: если их поровну, у каждого своё, иначе берётся первое. */
export const photosFor = (photos, items) => (items > 1 && photos.length === items ? photos : photos.slice(0, 1));

export const botIdOf = links => links.map(u => u.match(/startapp=(p-[\w-]+)/)?.[1]).find(Boolean) || '';

/* Пост из Bot API (вебхук). photos — по списку размеров на каждое фото. */
export function fromBot(post) {
  const date = post.date * 1000;
  if (post.rich_message) {
    const { text, links, photos } = richContent(post.rich_message.blocks);
    return { id: post.message_id, date, text, links: links.map(l => l.url), photos };
  }
  const text = post.caption || post.text || '';
  const entities = post.caption_entities || post.entities || [];
  return {
    id: post.message_id, date, text,
    links: entities.map(e => e.url || (e.type === 'url' ? text.slice(e.offset, e.offset + e.length) : '')).filter(Boolean),
    photos: post.photo ? [post.photo] : []
  };
}
