/* Bot API. Токен берётся только из настроек хостинга и в браузер не передаётся. */
import { createHash } from 'node:crypto';
import { HttpError } from './store.js';

const token = () => process.env.TELEGRAM_BOT_TOKEN || '';
export const hasToken = () => !!token();
export const channel = () => (process.env.TELEGRAM_CHANNEL || 'kinderinuz').replace(/^@/, '').toLowerCase();
/* Секрет, по которому вебхук отличает запросы Telegram от чужих. */
export const webhookSecret = () => createHash('sha256').update(`webhook:${token()}`).digest('hex');

export async function bot(method, body) {
  if (!token()) throw new HttpError(400, 'notoken');
  const res = await fetch(`https://api.telegram.org/bot${token()}/${method}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body || {}) });
  const data = await res.json();
  if (!data.ok) throw new HttpError(502, data.description || 'telegram');
  return data.result;
}

/* Самое большое фото, которое помещается в документ базы. */
export async function photoOf(photo) {
  const sizes = (photo || []).filter(s => (s.file_size || 0) < 650000).sort((a, b) => b.width - a.width);
  if (!sizes.length) return '';
  const file = await bot('getFile', { file_id: sizes[0].file_id });
  const res = await fetch(`https://api.telegram.org/file/bot${token()}/${file.file_path}`);
  if (!res.ok) throw new Error(`photo ${res.status}`);
  return `data:image/jpeg;base64,${Buffer.from(await res.arrayBuffer()).toString('base64')}`;
}

/* Адрес, на который Telegram шлёт обновления, — основной адрес проекта. */
export const hookUrl = req => `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL || req.headers.host}/api/telegram-webhook`;
export const setHook = url => bot('setWebhook', { url, secret_token: webhookSecret(), allowed_updates: ['message', 'channel_post', 'edited_channel_post'] });
