// @ts-check
import { defineConfig } from 'astro/config';
import { loadEnv } from 'vite';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

// Папка с данными клиента. По умолчанию client/, пример: CLIENT_DIR=examples/klining npm run dev
const clientDir = path.resolve(process.env.CLIENT_DIR || 'client');
const { settings } = await import(pathToFileURL(path.join(clientDir, 'client.ts')).href);
const vercelUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL;

// На своём компьютере функции Vercel нет, поэтому в режиме npm run dev заявку принимает этот обработчик.
const localLeadApi = () => {
  /** @param {any} server */
  const use = (server) => {
    Object.assign(process.env, { ...loadEnv('', process.cwd(), ''), ...process.env });
    server.middlewares.use('/api/lead', async (/** @type {any} */ req, /** @type {any} */ res) => {
      const { default: handler } = await import('./api/lead.js');
      let raw = '';
      for await (const chunk of req) raw += chunk;
      try { req.body = JSON.parse(raw || '{}'); } catch { req.body = {}; }
      res.status = (/** @type {number} */ code) => { res.statusCode = code; return res; };
      res.json = (/** @type {unknown} */ data) => { res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify(data)); };
      await handler(req, res);
    });
  };
  return { name: 'local-lead-api', configureServer: use };
};

export default defineConfig({
  site: settings.domain ? `https://${settings.domain}` : vercelUrl ? `https://${vercelUrl}` : 'https://example.kz',
  outDir: process.env.OUT_DIR || 'dist',
  build: { inlineStylesheets: 'always' },
  vite: {
    resolve: { alias: { '@client': clientDir } },
    plugins: [localLeadApi()],
  },
});
