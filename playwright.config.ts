import { defineConfig, devices } from '@playwright/test';
import { env, recordEvidence } from './config/env';
export default defineConfig({
  testDir: './tests', outputDir: 'reports/artifacts', timeout: 45_000,
  expect: { timeout: 10_000 }, fullyParallel: false, workers: 1,
  retries: 0, forbidOnly: !!process.env.CI,
  reporter: [['list'], ['html', { outputFolder: 'reports/html', open: 'never' }],
    ['json', { outputFile: 'reports/results.json' }], ['junit', { outputFile: 'reports/junit.xml' }],
    ['allure-playwright', { resultsDir: 'reports/allure-results' }]],
  use: { baseURL: env.baseURL, actionTimeout: 10_000, navigationTimeout: 20_000,
    trace: env.localEnabled && !recordEvidence ? 'off' : 'retain-on-failure',
    screenshot: env.localEnabled && !recordEvidence ? 'off' : 'only-on-failure', video: 'off' },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } }
  ]
});
