import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
    },
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
    rollupOptions: {
      output: {
        // Everything else is split automatically, so a page only loads what it uses
        manualChunks(id) {
          if (/node_modules\/(react|react-dom|scheduler)\//.test(id)) return 'react-core';
          if (/node_modules\/react-router(-dom)?\//.test(id)) return 'react-router';
          if (/node_modules\/(framer-motion|motion-dom|motion-utils)\//.test(id)) return 'ui-framer';
          if (/node_modules\/lucide-react\//.test(id)) return 'ui-icons';
        },
      },
    },
  },
})
