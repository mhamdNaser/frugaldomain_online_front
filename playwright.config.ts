import { defineConfig } from '@playwright/test'

// E2E against the production build (vite preview serves ../build, proxies /api)
// and the real Laravel API on a dedicated MariaDB database.
const backendEnv = {
  ...process.env,
  APP_ENV: 'local',
  APP_URL: 'http://localhost:5173',
  DB_DATABASE: 'fdonline_e2e',
  SANCTUM_STATEFUL_DOMAINS: 'localhost:5173',
  SESSION_DRIVER: 'database',
  MAIL_MAILER: 'log',
} as Record<string, string>

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: false, // shared database and per-IP rate limits
  workers: 1,
  retries: 0,
  globalSetup: './e2e/global-setup.ts',
  use: {
    baseURL: 'http://localhost:5173',
    channel: 'msedge', // installed Edge; no browser download needed
    trace: 'retain-on-failure',
  },
  webServer: [
    {
      // php -S directly: `artisan serve` drops custom env vars like DB_DATABASE.
      command:
        'php -S 127.0.0.1:8010 ../vendor/laravel/framework/src/Illuminate/Foundation/resources/server.php',
      cwd: '../backend/public', // Laravel dev router serves from the public dir
      env: backendEnv,
      url: 'http://127.0.0.1:8010/up',
      reuseExistingServer: false,
    },
    {
      command: 'npx vite preview --port 5173 --strictPort',
      env: { ...process.env, API_PROXY: 'http://127.0.0.1:8010' } as Record<
        string,
        string
      >,
      url: 'http://localhost:5173/favicon.svg',
      reuseExistingServer: false,
    },
  ],
})
