/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  define: { BUILD_YEAR: JSON.stringify(new Date().getUTCFullYear()) },
  plugins: [react()],
  build: {
    // Deploy artefact lives beside frontend/, see /README.md
    outDir: '../build',
    emptyOutDir: true,
  },
  server: {
    // Dev only: same-origin API through Vite, like production (Laravel: php artisan serve).
    proxy: { '/api': process.env.API_PROXY ?? 'http://127.0.0.1:8000' },
  },
  test: {
    environment: 'jsdom',
    globals: true, // lets Testing Library unmount between tests
    exclude: ['e2e/**', 'node_modules/**'],
  },
})
