/* Сюда Telegram присылает новые и изменённые посты канала. */
import { importPost } from '../server/import.js';
import { onMessage } from '../server/notify.js';
import { route } from '../server/http.js';
import { HttpError, db } from '../server/store.js';
import { channel, hasToken, photoOf, webhookSecret } from '../server/telegram.js';
import { fromBot, parsePost, photosFor } from '../src/tgParse.js';

export default route({
  async POST(req) {
    if (!hasToken() || req.headers['x-telegram-bot-api-secret-token'] !== webhookSecret()) throw new HttpError(401, 'secret');
    if (req.body?.message) { await onMessage(req.body.message); return {}; }
    const post = req.body?.channel_post || req.body?.edited_channel_post;
    if (!post) return {};
    const note = result => db('SET', 'tg:last', JSON.stringify({ at: Date.now(), post: post.message_id, result }));

    // Бота может добавить в свой канал кто угодно — товары берём только из нашего.
    if ((post.chat?.username || '').toLowerCase() !== channel()) {
      await note(`пропущен чужой канал @${post.chat?.username || post.chat?.id}`);
      return {};
    }
    const message = fromBot(post);
    if (!message.text || !message.photos.length) return {};
    // Ошибка здесь вернёт 500, и Telegram пришлёт пост ещё раз.
    const { saved } = await importPost(message, { photos: await Promise.all(photosFor(message.photos, parsePost(message).length).map(photoOf)) });
    await note(saved.length ? `сохранено: ${saved.join(', ')}` : 'товаров в посте не найдено');
    return {};
  }
});
