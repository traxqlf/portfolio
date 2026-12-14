import { defineConfig, devices } from '@playwright/test'

const productionUrl = (
  process.env.PRODUCTION_URL ?? 'https://thibaultreverger.vercel.app'
).replace(/\/+$/, '')

/**
 * Rejoue les 24 scans WCAG sur la production, sans serveur local.
 * Le workflow de production attend le marqueur de commit avant ce passage.
 */
export default defineConfig({
  testDir: './tests/a11y',
  testMatch: /pages\.spec\.ts/,
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 1 : undefined,
  timeout: 45_000,
  expect: { timeout: 10_000 },
  reporter: process.env.CI
    ? [['github'], ['html', { open: 'never' }]]
    : [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: productionUrl,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    reducedMotion: 'reduce',
  },
  projects: [
    {
      name: 'chromium-production',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
})
