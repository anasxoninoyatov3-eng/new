import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import auth from './api/auth.js';
import orders from './api/orders.js';
import products from './api/products.js';
import photo from './api/photo.js';
import telegram from './api/telegram.js';
import telegramWebhook from './api/telegram-webhook.js';

/* /api на локальном сервере — тот же код, что и на хостинге. */
function localApi() {
  const routes = { auth, orders, products, photo, telegram, 'telegram-webhook': telegramWebhook };
  const middleware = (req, res, next) => {
    const url = new URL(req.url, 'http://local');
    const handler = routes[url.pathname.slice(1)];
    if (!handler) return next();
    let body = '';
    req.on('data', chunk => { body += chunk; if (body.length > 1_200_000) req.destroy(); });
    req.on('end', () => {
      try { req.body = body ? JSON.parse(body) : {}; } catch { req.body = {}; }
      req.query = Object.fromEntries(url.searchParams);
      res.status = code => { res.statusCode = code; return res; };
      res.json = data => { res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify(data)); };
      handler(req, res);
    });
  };
  return {
    name: 'local-api',
    configureServer: server => { server.middlewares.use('/api', middleware); },
    configurePreviewServer: server => { server.middlewares.use('/api', middleware); }
  };
}

export default defineConfig({ plugins: [react(), localApi()], server: { watch: { ignored: ['**/.data/**'] } } });
