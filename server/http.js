import { createHash } from 'node:crypto';
import { HttpError, db } from './store.js';

export const sha = text => createHash('sha256').update(String(text)).digest('hex');
export const bearer = req => (req.headers.authorization || '').replace(/^Bearer\s+/i, '');

export async function session(req) {
  const token = bearer(req);
  if (!token) return null;
  const saved = await db('GET', `session:${sha(token)}`);
  return saved ? JSON.parse(saved) : null;
}
export async function requireAdmin(req) {
  const user = await session(req);
  if (!user) throw new HttpError(401, 'login');
  if (!user.admin) throw new HttpError(403, 'forbidden');
  return user;
}

export const route = methods => async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const run = methods[req.method];
  if (!run) return res.status(405).json({ error: 'method' });
  try { return res.status(200).json(await run(req)); }
  catch (e) {
    if (!e.status) console.error(e);
    return res.status(e.status || 500).json({ error: e.code || 'server' });
  }
};
