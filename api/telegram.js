/* Панель: состояние вебхука, его подключение и импорт старых постов. */
import { importPost } from '../server/import.js';
import { requireAdmin, route } from '../server/http.js';
import { HttpError, db } from '../server/store.js';
import { bot, channel, hasToken, hookUrl, setHook } from '../server/telegram.js';
import { subscribeLink, subscribers, unsubscribeAll } from '../server/notify.js';

export default route({
  async GET(req) {
    await requireAdmin(req);
    const last = JSON.parse((await db('GET', 'tg:last')) || 'null');
    if (!hasToken()) return { hasToken: false, channel: channel(), last };
    const [me, hook] = await Promise.all([bot('getMe'), bot('getWebhookInfo')]);
    return {
      hasToken: true, channel: channel(), last, bot: me.username,
      connected: hook.url === hookUrl(req), otherUrl: hook.url && hook.url !== hookUrl(req) ? hook.url : '',
      pending: hook.pending_update_count, error: hook.last_error_message || '', subscribers: (await subscribers()).length
    };
  },
  async POST(req) {
    await requireAdmin(req);
    const { action, post, photos = [], show } = req.body || {};
    if (action === 'connect') {
      if (/^(localhost|127\.)/.test(req.headers.host)) throw new HttpError(400, 'local');
      await setHook(hookUrl(req));
      return {};
    }
    if (action === 'notify-link') return { url: await subscribeLink(req) };
    if (action === 'notify-off') { await unsubscribeAll(); return {}; }
    if (action === 'import') {
      if (!Number.isInteger(post?.id) || typeof post.text !== 'string' || !(post.date > 0)) throw new HttpError(400, 'post');
      if (!Array.isArray(photos) || photos.length > 10 || photos.some(p => typeof p !== 'string' || (p && !/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(p)))) throw new HttpError(400, 'photo');
      if (photos.some(p => p.length > 900000)) throw new HttpError(413, 'large');
      return importPost({ id: post.id, date: post.date, text: post.text.slice(0, 5000), title: String(post.title || '').slice(0, 90), links: Array.isArray(post.links) ? post.links.map(String).slice(0, 20) : [] }, { photos, show: show !== false });
    }
    throw new HttpError(400, 'action');
  }
});
