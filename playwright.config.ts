import { defineConfig, devices } from '@playwright/test'

const PORT = 4173
const BASE_URL = `http://127.0.0.1:${PORT}`

/**
 * Tests d'accessibilité sur le site construit. Le serveur de prévisualisation
 * sert `dist/` : lancer `npm run build` avant `npm run test:a11y`.
 */
export default defineConfig({
  testDir: './tests/a11y',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 1 : undefined,
  timeout: 30_000,
  expect: { timeout: 7_000 },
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
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
      testIgnore: /showcase\.spec\.ts/,
    },
    {
      // Projet Chromium mobile : `browserName` est explicite pour le
      // distinguer du projet WebKit mobile ci-dessous.
      name: 'mobile',
      use: {
        browserName: 'chromium',
        viewport: { width: 390, height: 844 },
        deviceScaleFactor: 3,
        isMobile: true,
        hasTouch: true,
      },
      testIgnore: /showcase\.spec\.ts/,
    },
    // La fiche projet est vérifiée dans WebKit, sur bureau et mobile, en plus
    // des projets Chromium ci-dessus. Les autres tests restent sur Chromium.
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
      testMatch: /app\.spec\.ts/,
    },
    {
      name: 'webkit-mobile',
      use: { ...devices['iPhone 13'] },
      testMatch: /app\.spec\.ts/,
    },
    {
      name: 'showcase',
      use: { ...devices['Desktop Chrome'], reducedMotion: 'no-preference' },
      testMatch: /showcase\.spec\.ts/,
    },
  ],
  webServer: {
    command: `npm run preview -- --host 127.0.0.1 --port ${PORT} --strictPort`,
    url: BASE_URL,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
})
