/// <reference types="vitest" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom', 'zustand'],
          charts: ['recharts'],
          icons: ['lucide-react'],
          db: ['idb'],
        },
      },
    },
  },
  test: {
    globals: true,
    environment: 'jsdom',
  },
});
