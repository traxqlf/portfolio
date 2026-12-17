import { defineConfig, devices } from '@playwright/test'

const productionUrl = (
  process.env.PRODUCTION_URL ?? 'https://thibaultreverger.vercel.app'
).replace(/\/+$/, '')

const fallbackProjects = [
  {
    name: 'iphone',
    device: devices['iPhone 13'],
    viewports: [
      { width: 360, height: 780 },
      { width: 390, height: 844 },
    ],
  },
  {
    name: 'desktop',
    device: devices['Desktop Safari'],
    viewports: [
      { width: 360, height: 800 },
      { width: 390, height: 844 },
    ],
  },
].flatMap(({ name, device, viewports }) =>
  viewports.map((viewport) => ({
    name: `webkit-fallback-${name}-${viewport.width}`,
    testMatch: /production\/fallback\.spec\.ts$/,
    use: { ...device, browserName: 'webkit' as const, viewport },
  })),
)

/**
 * Rejoue les scans WCAG et le repli sans React sur la production, sans serveur local.
 * Le repli est contrôlé dans WebKit à 360 et 390 px, sur iPhone et sur bureau,
 * avec le bundle JavaScript bloqué, en thème clair et sombre.
 * Le workflow de production attend le marqueur de commit avant ce passage.
 */
export default defineConfig({
  testDir: './tests',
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
      testMatch: /a11y\/pages\.spec\.ts$/,
      use: { ...devices['Desktop Chrome'] },
    },
    ...fallbackProjects,
  ],
})
