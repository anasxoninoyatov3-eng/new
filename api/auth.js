/* Проверяет ID-токен Google или Telegram на сервере. Секреты не нужны: подпись
   проверяется открытыми ключами провайдера. В разработке подключается из vite.config.js. */
import { createPublicKey, verify } from 'node:crypto';
import { GOOGLE_CLIENT_ID, TELEGRAM_CLIENT_ID } from '../src/authIds.js';

export const PROVIDERS = {
  google: { jwks: 'https://www.googleapis.com/oauth2/v3/certs', issuers: ['https://accounts.google.com', 'accounts.google.com'], audience: GOOGLE_CLIENT_ID },
  telegram: { jwks: 'https://oauth.telegram.org/.well-known/jwks.json', issuers: ['https://oauth.telegram.org'], audience: TELEGRAM_CLIENT_ID }
};

const decode = part => JSON.parse(Buffer.from(part, 'base64url').toString('utf8'));

export function verifyJwt(token, keys, { issuers, audience, now = Date.now() }) {
  const [head, body, signature, extra] = String(token).split('.');
  if (!signature || extra !== undefined) throw new Error('format');
  const header = decode(head);
  if (header.alg !== 'RS256') throw new Error('alg');
  const jwk = keys.find(k => k.kid === header.kid && k.kty === 'RSA');
  if (!jwk) throw new Error('key');
  const key = createPublicKey({ key: jwk, format: 'jwk' });
  if (!verify('RSA-SHA256', Buffer.from(`${head}.${body}`), key, Buffer.from(signature, 'base64url'))) throw new Error('signature');
  const claims = decode(body);
  if (!issuers.includes(claims.iss)) throw new Error('issuer');
  if (!audience || String(claims.aud) !== String(audience)) throw new Error('audience');
  if (!(claims.exp * 1000 > now)) throw new Error('expired');
  return claims;
}

export async function identify(provider, token) {
  const config = PROVIDERS[provider];
  if (!config) throw new Error('provider');
  const { keys } = await (await fetch(config.jwks)).json();
  const c = verifyJwt(token, keys, { issuers: config.issuers, audience: config.audience });
  return provider === 'google'
    ? { id: `google:${c.sub}`, name: c.name || c.email, username: c.email || '' }
    : { id: `tg:${c.sub}`, name: c.name || c.preferred_username || 'Telegram', username: c.preferred_username ? `@${c.preferred_username}` : '', phone: c.phone_number || '' };
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  try {
    return res.status(200).json(await identify(req.body?.provider, req.body?.token));
  } catch (e) {
    console.warn('auth rejected:', e.message);
    return res.status(401).json({ error: 'rejected' });
  }
}
