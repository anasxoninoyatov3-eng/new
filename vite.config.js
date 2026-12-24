import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { identify } from './api/auth.js';

/* /api/auth на локальном сервере — тот же код, что и на хостинге. */
function localAuth(env) {
  const middleware = (req, res, next) => {
    if (req.method !== 'POST') return next();
    let body = '';
    req.on('data', chunk => { body += chunk; if (body.length > 20000) req.destroy(); });
    req.on('end', async () => {
      res.setHeader('Content-Type', 'application/json');
      try {
        const { provider, token } = JSON.parse(body);
        res.end(JSON.stringify(await identify(provider, token, env)));
      } catch (e) {
        console.warn('auth rejected:', e.message);
        res.statusCode = 401;
        res.end('{"error":"rejected"}');
      }
    });
  };
  return {
    name: 'local-auth',
    configureServer: server => { server.middlewares.use('/api/auth', middleware); },
    configurePreviewServer: server => { server.middlewares.use('/api/auth', middleware); }
  };
}

export default defineConfig(({ mode }) => ({ plugins: [react(), localAuth(loadEnv(mode, process.cwd(), ''))] }));
