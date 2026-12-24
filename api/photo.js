/* Отдаёт фото товара. Адрес меняется вместе с фото, поэтому кешируется надолго. */
import { db, hasStore } from '../server/store.js';

export default async function handler(req, res) {
  try {
    const data = hasStore() && req.query?.id ? await db('HGET', 'photos', String(req.query.id)) : null;
    const match = data?.match(/^data:(image\/\w+);base64,(.+)$/);
    if (!match) return res.status(404).json({ error: 'missing' });
    res.setHeader('Content-Type', match[1]);
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    res.statusCode = 200;
    return res.end(Buffer.from(match[2], 'base64'));
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: 'server' });
  }
}
