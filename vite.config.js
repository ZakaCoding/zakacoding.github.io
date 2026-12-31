import { existsSync, rmSync } from 'node:fs'
import path from 'node:path'
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { FONT_DEV_PATH, FONT_URL } from './scripts/fonts-config.mjs'

// The Timeless fonts never ship in dist (license: no public repository). Dev
// reads them from public/home/fonts; the build points the home page at R2.
function fontsFromR2() {
  return {
    name: 'fonts-from-r2',
    apply: 'build',
    enforce: 'pre',
    transform(code, id) {
      if (/\/(src\/home\/home|src\/notes\/notes|logo-motion\/motion)\.css$/.test(id.split('?')[0])) return code.replaceAll(FONT_DEV_PATH, FONT_URL);
      return null;
    },
    transformIndexHtml: { order: 'pre', handler: (html) => html.replaceAll(FONT_DEV_PATH, FONT_URL) },
    // Vite copies public/ into the build, fonts included. They may never ship
    // (Timeless licence, section 6), so every build drops them, not only npm run build.
    writeBundle(options) {
      const fonts = path.join(options.dir || 'dist', 'home', 'fonts');
      if (existsSync(fonts)) rmSync(fonts, { recursive: true, force: true });
    },
  };
}

// Each note has its own static page in the build (scripts/notes-pages.mjs).
// In dev, /notes/<slug>/ and /notes/<lang>/<slug>/ get the notes page, which reads the path itself.
function notesRoutes() {
  return {
    name: 'notes-routes',
    configureServer(server) {
      server.middlewares.use((req, _res, next) => {
        const [path, query] = req.url.split('?');
        if (/^\/notes\/[a-z0-9-]+(\/[a-z0-9-]+)?\/?$/.test(path)) req.url = `/notes/index.html${query ? `?${query}` : ''}`;
        next();
      });
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  return {
  base: '/',
  plugins: [fontsFromR2(), notesRoutes(), react()],
  build: {
    rollupOptions: { input: { home: 'index.html', portfolio: 'portfolio/index.html', operator: 'operator/index.html', logoMotion: 'logo-motion/index.html', notes: 'notes/index.html' } },
  },
  server: {
    proxy: {
      // The game's AI (game-ai/): `wrangler dev --port 8787` in that folder.
      '/play-api': { target: 'http://127.0.0.1:8787' },
      '/chat-api': {
        target: env.CHAT_PROXY_TARGET || env.VITE_CHAT_API_URL || 'https://chat.zakacoding.dev',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/chat-api/, ''),
      },
    },
  },
  };
})
