import { defineConfig } from '@playwright/test'

const PORT = 4174
const BASE_URL = `http://127.0.0.1:${PORT}`

/**
 * Budgets de performance et captures de référence, sur le site construit.
 * Lancer `npm run build` avant `npm run test:quality`.
 *
 * Un seul worker : les mesures de vitesse ne doivent pas se disputer le CPU.
 */
export default defineConfig({
  testDir: './tests/quality',
  fullyParallel: false,
  workers: 1,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  timeout: 120_000,
  expect: {
    timeout: 10_000,
    toHaveScreenshot: { maxDiffPixelRatio: 0.01, animations: 'disabled' },
  },
  reporter: process.env.CI
    ? [['github'], ['html', { open: 'never' }]]
    : [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: BASE_URL,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    reducedMotion: 'reduce',
  },
  projects: [
    {
      name: 'perf',
      testMatch: /perf\.spec\.ts/,
    },
    {
      name: 'visual-desktop',
      testMatch: /visual\.spec\.ts/,
      use: { viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 },
    },
    {
      name: 'visual-mobile',
      testMatch: /visual\.spec\.ts/,
      use: {
        viewport: { width: 390, height: 844 },
        deviceScaleFactor: 1,
        isMobile: true,
        hasTouch: true,
      },
    },
  ],
  webServer: {
    command: `npm run preview -- --host 127.0.0.1 --port ${PORT} --strictPort`,
    url: BASE_URL,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
})
