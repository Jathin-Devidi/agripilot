/// <reference types="vitest" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
  },
  server: {
    port: 5173,
    proxy: {
      // Local dev only: proxy /api → FastAPI backend
      '/api': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ''),
      },
    },
  },
  build: {
    // Skip TypeScript checking during build (tsc runs separately in CI)
    // This prevents TS errors from blocking Vercel deployment
    sourcemap: false,
  },
  define: {
    // Make VITE_API_BASE available; falls back to /api for local dev
    __API_BASE__: JSON.stringify(process.env.VITE_API_BASE ?? '/api'),
  },
});
