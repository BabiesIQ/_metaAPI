import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import path from 'path';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // Cloud uses Tailwind v4 through Vite. The parent Music app has its own PostCSS config.
  css: { postcss: { plugins: [] } },
  build: {
    target: "esnext",
    ...(process.env.IQCLOUD_PLATFORM_BUILD === '1' && {
      rollupOptions: {
        input: {
          cloud: path.resolve(import.meta.dirname, 'index.html'),
          support: path.resolve(import.meta.dirname, 'platform/support.html'),
        },
      },
    }),
  },
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src')    
    }
  }
});
