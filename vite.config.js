import { defineConfig } from 'vite';
import { resolve } from 'path';

// Rewrites /guide -> /guide/ so the documentation route works without a trailing slash.
function guideRedirect() {
  return {
    name: 'guide-redirect',
    configureServer(server) {
      server.middlewares.use((req, _res, next) => {
        if (req.url === '/guide') req.url = '/guide/';
        next();
      });
    },
  };
}

export default defineConfig(({ command }) => ({
  // GitHub Pages serwuje projekt pod /swiergula-wnetrza/; lokalny dev zostaje w /.
  base: command === 'build' ? '/swiergula-wnetrza/' : '/',
  plugins: [guideRedirect()],
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        guide: resolve(__dirname, 'guide/index.html'),
      },
    },
  },
  server: {
    port: 5173,
    strictPort: false,
  },
}));
