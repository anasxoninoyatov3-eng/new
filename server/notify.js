/* Новый заказ приходит менеджерам в Telegram. Подписка выдаётся только из панели. */
import { randomBytes } from 'node:crypto';
import { HttpError, db } from './store.js';
import { bot, hasToken, hookUrl, setHook } from './telegram.js';
import { receipt } from '../src/orders.js';

export async function subscribers() { return (await db('HVALS', 'tgnotify')).map(String); }

export async function notifyOrder(order) {
  if (!hasToken()) return;
  // Сбой Telegram не должен отменять уже сохранённый заказ.
  try {
    await Promise.all((await subscribers()).map(chat => bot('sendMessage', { chat_id: chat, text: `Новый заказ!\n\n${receipt(order)}` })
      .catch(e => console.error('notify', e.message))));
  } catch (e) { console.error('notify', e.message); }
}

export async function subscribeLink(req) {
  const url = hookUrl(req);
  const hook = await bot('getWebhookInfo');
  if (hook.url !== url) throw new HttpError(409, 'connect');
  if (hook.allowed_updates && !hook.allowed_updates.includes('message')) await setHook(url);
  const code = randomBytes(16).toString('hex');
  await db('SET', `notify:${code}`, '1', 'EX', 600);
  return `https://t.me/${(await bot('getMe')).username}?start=notify_${code}`;
}

export async function unsubscribeAll() {
  for (const chat of await subscribers()) await db('HDEL', 'tgnotify', chat);
}

export async function onMessage(message) {
  if (message.chat?.type !== 'private') return;
  const code = message.text?.match(/^\/start\s+notify_([a-f0-9]{32})$/)?.[1];
  if (!code || !await db('GET', `notify:${code}`)) return;
  await db('DEL', `notify:${code}`);
  await db('HSET', 'tgnotify', String(message.chat.id), String(message.chat.id));
  await bot('sendMessage', { chat_id: message.chat.id, text: 'Готово: новые заказы kinderin будут приходить сюда.' });
}
