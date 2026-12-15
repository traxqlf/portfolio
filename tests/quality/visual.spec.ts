import { expect, test } from '@playwright/test'

/**
 * Captures de référence des pages clés, en clair et en sombre, sur bureau et
 * sur mobile. Une différence de mise en page au-delà de 1 % des pixels fait
 * échouer la CI.
 *
 * Les captures montrent le haut de chaque page : en-tête, titre et visuel
 * principal. La 404 est courte et capturée en entier.
 */
const PAGES = [
  { name: 'accueil', path: '/', fullPage: false },
  { name: 'fiche-le-plein', path: '/projets/le-plein/', fullPage: false },
  { name: '404', path: '/404.html', fullPage: true },
] as const

const THEMES = ['light', 'dark'] as const

for (const target of PAGES) {
  for (const theme of THEMES) {
    test(`${target.name} — ${theme}`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: theme })
      await page.addInitScript((value) => {
        localStorage.setItem('portfolio.theme', value)
      }, theme)

      await page.goto(target.path, { waitUntil: 'load' })
      await page.evaluate(() => document.fonts.ready)

      // Attend les images visibles ; les variantes cachées et les images sous
      // la ligne de flottaison ne bloquent pas la capture.
      await page.waitForFunction(() =>
        [...document.images].every(
          (image) =>
            image.complete ||
            image.getClientRects().length === 0 ||
            image.getBoundingClientRect().top > window.innerHeight,
        ),
      )
      await page.waitForTimeout(400)

      await expect(page).toHaveScreenshot(`${target.name}-${theme}.png`, {
        fullPage: target.fullPage,
      })
    })
  }
}
