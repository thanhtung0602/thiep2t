import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const apiTarget = process.env.VITE_API_TARGET || 'http://127.0.0.1:3001';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    target: 'es2020',
    cssCodeSplit: true,
    modulePreload: false,
    rollupOptions: {
      output: {
        // Stable entry filenames so even a briefly cached index.html on Cloudflare CDN
        // always resolves to valid JS/CSS instead of 404 SPA text/html MIME errors.
        entryFileNames: 'assets/app.js',
        chunkFileNames: 'assets/chunks/[name]-[hash].js',
        assetFileNames(assetInfo) {
          const fileName = assetInfo.names?.[0] || assetInfo.name || '';
          if (fileName === 'index.css' || fileName === 'app.css') {
            return 'assets/app.css';
          }
          return 'assets/chunks/[name]-[hash][extname]';
        },
        manualChunks(id) {
          if (!id.includes('node_modules')) return undefined;
          if (id.includes('framer-motion')) return 'vendor-motion';
          if (id.includes('lucide-react')) return 'vendor-icons';
          if (id.includes('qrcode.react')) return 'vendor-qr';
          if (
            id.includes('react-router') ||
            id.includes('react-dom') ||
            id.includes('/react/') ||
            id.includes('\\react\\')
          ) {
            return 'vendor-react';
          }
          return 'vendor-misc';
        },
      },
    },
  },
  server: {
    watch: {
      ignored: ['**/server/**', '**/database/**', '**/*.db', '**/*.db-wal', '**/*.db-shm'],
    },
    proxy: {
      '/api': {
        target: apiTarget,
        changeOrigin: true,
      },
      '/uploads': {
        target: apiTarget,
        changeOrigin: true,
      },
    },
  },
});
