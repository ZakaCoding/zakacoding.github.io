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
      if (id.split('?')[0].endsWith('/src/home/home.css')) return code.replaceAll(FONT_DEV_PATH, FONT_URL);
      return null;
    },
    transformIndexHtml: { order: 'pre', handler: (html) => html.replaceAll(FONT_DEV_PATH, FONT_URL) },
  };
}

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  return {
  base: '/',
  plugins: [fontsFromR2(), react()],
  build: {
    rollupOptions: { input: { home: 'index.html', portfolio: 'portfolio/index.html', operator: 'operator/index.html' } },
  },
  server: {
    proxy: {
      '/chat-api': {
        target: env.CHAT_PROXY_TARGET || env.VITE_CHAT_API_URL || 'https://chat.zakacoding.dev',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/chat-api/, ''),
      },
    },
  },
  };
})
