import { expect, test } from '@playwright/test'

import { expectNoWcagViolations, expectTheme, setTheme } from './helpers'

const PAGES = [
  { name: 'accueil', path: '/', main: '#main' },
  { name: 'étude de cas', path: '/projets/le-plein/', main: '#case-study-content' },
  { name: '404', path: '/404.html', main: '#not-found-content' },
] as const

const THEMES = ['light', 'dark'] as const

for (const theme of THEMES) {
  test.describe(`pages — thème ${theme}`, () => {
    for (const target of PAGES) {
      test(`${target.name} : aucune violation WCAG A/AA`, async ({ page }) => {
        await setTheme(page, theme)
        await page.goto(target.path)
        await expect(page.locator(target.main)).toBeVisible()
        await expectTheme(page, theme)
        await page.evaluate(() => document.fonts.ready)

        await expectNoWcagViolations(page)
      })
    }
  })
}
