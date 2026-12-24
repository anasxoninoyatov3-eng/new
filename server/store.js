/* База сайта. На Vercel — Upstash Redis (Storage → Upstash), на компьютере — файл .data/db.json. */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';

/* Vercel может добавить к именам переменных свой префикс, например STORAGE_KV_REST_API_URL. */
const find = (...names) => Object.entries(process.env).find(([key, value]) => value && names.some(n => key === n || key.endsWith(`_${n}`)))?.[1];
const url = () => find('KV_REST_API_URL', 'UPSTASH_REDIS_REST_URL');
const token = () => find('KV_REST_API_TOKEN', 'UPSTASH_REDIS_REST_TOKEN');

export class HttpError extends Error {
  constructor(status, code) { super(code); this.status = status; this.code = code; }
}
export const hasStore = () => !!(url() && token()) || !process.env.VERCEL;

async function redis(...command) {
  const res = await fetch(url(), { method: 'POST', headers: { Authorization: `Bearer ${token()}` }, body: JSON.stringify(command) });
  const data = await res.json();
  if (!res.ok || data.error) throw new Error(data.error || `redis ${res.status}`);
  return data.result;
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
  if (url() && token()) return redis(...command);
  // Без базы на хостинге заказ принимать нельзя: он бы пропал.
  if (process.env.VERCEL) throw new HttpError(503, 'nodb');
  return local(command);
}
