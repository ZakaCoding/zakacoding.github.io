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
      if (/\/(src\/home\/home|logo-motion\/motion)\.css$/.test(id.split('?')[0])) return code.replaceAll(FONT_DEV_PATH, FONT_URL);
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

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  return {
  base: '/',
  plugins: [fontsFromR2(), react()],
  build: {
    rollupOptions: { input: { home: 'index.html', portfolio: 'portfolio/index.html', operator: 'operator/index.html', logoMotion: 'logo-motion/index.html' } },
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
