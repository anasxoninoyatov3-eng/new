/* База сайта. На Vercel — Firebase Firestore (переменная FIREBASE_SERVICE_ACCOUNT), на компьютере — .data/db.json. */
import { createHash, createSign, randomUUID } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';

export class HttpError extends Error {
  constructor(status, code) { super(code); this.status = status; this.code = code; }
}

/* Ключ сервисного аккаунта — секрет: только в настройках хостинга, не в коде и не в чатах. */
function account() {
  try {
    const key = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);
    return key.project_id && key.client_email && key.private_key ? key : null;
  } catch { return null; }
}
export const hasStore = () => !!account() || !process.env.VERCEL;

let cached = { token: '', until: 0 };
async function accessToken(key) {
  if (cached.until > Date.now()) return cached.token;
  const now = Math.floor(Date.now() / 1000);
  const part = o => Buffer.from(JSON.stringify(o)).toString('base64url');
  const unsigned = `${part({ alg: 'RS256', typ: 'JWT' })}.${part({ iss: key.client_email, scope: 'https://www.googleapis.com/auth/datastore', aud: 'https://oauth2.googleapis.com/token', iat: now, exp: now + 3600 })}`;
  const assertion = `${unsigned}.${createSign('RSA-SHA256').update(unsigned).sign(key.private_key, 'base64url')}`;
  const res = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion }) });
  const data = await res.json();
  if (!res.ok) throw new Error(`firebase auth: ${data.error_description || data.error}`);
  cached = { token: data.access_token, until: Date.now() + (data.expires_in - 60) * 1000 };
  return cached.token;
}

async function rest(key, path, { method = 'GET', body } = {}) {
  const res = await fetch(`https://firestore.googleapis.com/v1/projects/${key.project_id}/databases/(default)/documents${path}`, {
    method, body: body && JSON.stringify(body),
    headers: { Authorization: `Bearer ${await accessToken(key)}`, 'Content-Type': 'application/json' }
  });
  if (res.status === 404 && method === 'GET') return null;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`firestore ${res.status}: ${data.error?.message}`);
  return data;
}

/* Идентификаторы из запросов не должны менять путь документа. */
const docId = id => (/^[\w:-]{1,200}$/.test(id) ? id : createHash('sha256').update(String(id)).digest('hex'));
const lists = new Map();

async function firestore(key, [op, name, ...args]) {
  const kv = `/kv/${docId(name)}`;
  const read = async path => {
    const doc = await rest(key, path);
    const until = Number(doc?.fields?.until?.integerValue || 0);
    return doc && (!until || until > Date.now()) ? doc : null;
  };
  const write = (path, value, until = 0) => rest(key, path, { method: 'PATCH', body: { fields: { v: { stringValue: value }, until: { integerValue: String(until) } } } });
  const item = () => `/${name}/${docId(args[0])}`;
  // Метка версии позволяет не перечитывать весь список, пока он не менялся (бережёт лимит чтений).
  const touch = async (field, value) => {
    const cache = lists.get(name);
    const current = cache && (await read(`/kv/version:${name}`))?.fields.v.stringValue;
    const next = randomUUID();
    await write(`/kv/version:${name}`, next);
    if (!cache || cache.version !== current) return lists.delete(name);
    if (value === null) cache.values.delete(field); else cache.values.set(field, value);
    cache.version = next;
  };

  if (op === 'GET') return (await read(kv))?.fields.v?.stringValue ?? null;
  if (op === 'SET') return write(kv, args[0], args[1] === 'EX' ? Date.now() + args[2] * 1000 : 0);
  if (op === 'DEL') return rest(key, kv, { method: 'DELETE' });
  if (op === 'HGET') return (await read(item()))?.fields.v.stringValue ?? null;
  if (op === 'HSET') { await write(item(), args[1]); return touch(docId(args[0]), args[1]); }
  if (op === 'HDEL') { await rest(key, item(), { method: 'DELETE' }); return touch(docId(args[0]), null); }
  if (op === 'HVALS') {
    const version = (await read(`/kv/version:${name}`))?.fields.v.stringValue;
    if (version && lists.get(name)?.version === version) return [...lists.get(name).values.values()];
    const values = new Map();
    let page = '';
    do {
      const data = await rest(key, `/${name}?pageSize=300${page && `&pageToken=${encodeURIComponent(page)}`}`);
      for (const d of data?.documents || []) values.set(d.name.split('/').pop(), d.fields.v.stringValue);
      page = data?.nextPageToken || '';
    } while (page);
    lists.set(name, { version, values });
    return [...values.values()];
  }
  if (op === 'INCR') {
    // Firestore сам не удаляет просроченное: старый счётчик убираем перед увеличением.
    const old = await rest(key, kv);
    const until = Number(old?.fields?.until?.integerValue || 0);
    if (until && until <= Date.now()) await rest(key, kv, { method: 'DELETE' });
    const document = `projects/${key.project_id}/databases/(default)/documents${kv}`;
    const data = await rest(key, ':commit', { method: 'POST', body: { writes: [{ transform: { document, fieldTransforms: [{ fieldPath: 'n', increment: { integerValue: '1' } }] } }] } });
    return Number(data.writeResults[0].transformResults[0].integerValue);
  }
  if (op === 'EXPIRE') return rest(key, `${kv}?updateMask.fieldPaths=until`, { method: 'PATCH', body: { fields: { until: { integerValue: String(Date.now() + args[0] * 1000) } } } });
  throw new Error(`unknown ${op}`);
}

const FILE = '.data/db.json';
const readFile = () => (existsSync(FILE) ? JSON.parse(readFileSync(FILE, 'utf8')) : {});
function local([op, key, ...args]) {
  const db = readFile();
  const alive = db[key] && (!db[key].until || db[key].until > Date.now()) ? db[key] : null;
  let result = null;
  if (op === 'GET') result = alive?.value ?? null;
  if (op === 'SET') { db[key] = { value: args[0], until: args[1] === 'EX' ? Date.now() + args[2] * 1000 : 0 }; result = 'OK'; }
  if (op === 'DEL') delete db[key];
  if (op === 'HGET') result = alive?.value[args[0]] ?? null;
  if (op === 'HVALS') result = Object.values(alive?.value || {});
  if (op === 'HSET') db[key] = { value: { ...alive?.value, [args[0]]: args[1] } };
  if (op === 'HDEL' && alive) delete alive.value[args[0]];
  if (op === 'INCR') { db[key] = { value: (alive?.value || 0) + 1, until: alive?.until || 0 }; result = db[key].value; }
  if (op === 'EXPIRE' && alive) alive.until = Date.now() + args[0] * 1000;
  mkdirSync('.data', { recursive: true });
  writeFileSync(FILE, JSON.stringify(db));
  return result;
}

export async function db(...command) {
  const key = account();
  if (key) return firestore(key, command);
  // Без базы на хостинге заказ принимать нельзя: он бы пропал.
  if (process.env.VERCEL) throw new HttpError(503, 'nodb');
  return local(command);
}
