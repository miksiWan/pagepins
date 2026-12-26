import { defineConfig } from '@playwright/test'
export default defineConfig({
  testDir: 'tests',
  testMatch: '**/*.spec.ts',
  fullyParallel: false,
  workers: 1,
  timeout: 60000,
  expect: { timeout: 5000 },
  reporter: [['list'], ['json', { outputFile: 'reports/e2e.json' }]],
  use: { channel: 'chromium', viewport: { width: 1440, height: 900 } },
  webServer: { command: 'node scripts/demo.mjs', url: 'http://127.0.0.1:4173/', reuseExistingServer: false },
})
