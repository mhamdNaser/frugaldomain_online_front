import { execFileSync } from 'node:child_process'
import { resolve } from 'node:path'

/** Fresh schema + tool catalog in the dedicated E2E database before every run. */
export default function globalSetup() {
  execFileSync('php', ['artisan', 'migrate:fresh', '--seed', '--force'], {
    cwd: resolve(import.meta.dirname, '../../backend'),
    env: { ...process.env, DB_DATABASE: 'fdonline_e2e' },
    stdio: 'inherit',
  })
}
