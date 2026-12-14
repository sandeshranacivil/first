/**
 * Runs the Node.js functions in /api during `npm run dev` and `npm run preview`,
 * exactly as Vercel runs them in production — one command, one port, no separate server.
 */
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { loadEnv, type Connect, type Plugin } from 'vite';

export default function apiPlugin(): Plugin {
  let root = process.cwd();

  const middleware: Connect.NextHandleFunction = async (req, res, next) => {
    const match = req.url?.match(/^\/api\/([\w-]+)\/?(?:\?.*)?$/);
    if (!match) return next();
    const file = path.join(root, 'api', `${match[1]}.js`);
    if (!fs.existsSync(file)) return next();
    try {
      // the ?t= query re-imports the file after you edit it
      const mod = await import(`${pathToFileURL(file).href}?t=${fs.statSync(file).mtimeMs}`);
      await mod.default(req, res);
    } catch (err) {
      console.error(err);
      res.statusCode = 500;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ error: 'Server error' }));
    }
  };

  return {
    name: 'local-api',
    configResolved(config) {
      root = config.root;
      // make the values from .env available to the API functions (process.env), like on Vercel
      for (const [key, value] of Object.entries(loadEnv(config.mode, root, ''))) {
        if (process.env[key] === undefined) process.env[key] = value;
      }
    },
    configureServer: (server) => { server.middlewares.use(middleware); },
    configurePreviewServer: (server) => { server.middlewares.use(middleware); },
  };
}
