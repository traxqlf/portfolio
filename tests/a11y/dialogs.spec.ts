import { expect, test } from '@playwright/test'
import type { Locator, Page } from '@playwright/test'

import { expectNoWcagViolations, expectTheme, setTheme } from './helpers'
import { HOMES } from './locales'

const THEMES = ['light', 'dark'] as const

async function openPalette(page: Page, expectedName: string) {
  await page.keyboard.press('Control+k')
  const dialog = page.getByRole('dialog')
  await expect(dialog).toBeVisible()
  await expect(dialog).toHaveAccessibleName(expectedName)
  await expect(dialog).toHaveCSS('opacity', '1')

  // Sur mobile, le focus part sur le panneau pour ne pas ouvrir le clavier.
  const coarse = await page.evaluate(() => window.matchMedia('(pointer: coarse)').matches)
  await expect(coarse ? dialog : page.getByRole('combobox')).toBeFocused()
}

async function focusInsideDialog(page: Page) {
  return page.evaluate(() => {
    const active = document.activeElement
    return Boolean(active && active.closest('[role="dialog"]'))
  })
}

/** Vérifie les deux extrémités du piège de focus. */
async function expectFocusTrap(page: Page, dialog: Locator) {
  const focusables = dialog.locator(
    'a[href]:visible, button:not([disabled]):visible, input:not([disabled]):visible, textarea:not([disabled]):visible, select:not([disabled]):visible, [tabindex]:not([tabindex="-1"]):visible',
  )
  const first = focusables.first()
  const last = focusables.last()

  await expect(first).toBeVisible()
  await expect(last).toBeVisible()

  await first.focus()
  await page.keyboard.press('Shift+Tab')
  await expect(last).toBeFocused()

  await page.keyboard.press('Tab')
  await expect(first).toBeFocused()
}

for (const theme of THEMES) {
  test.describe(`dialogues — thème ${theme}`, () => {
    for (const home of HOMES) {
      test(`palette ${home.name} : nom traduit, contraste et retour au contenu`, async ({
        page,
      }) => {
        await setTheme(page, theme)
        await page.goto(home.path)
        await expect(page.locator('#main')).toBeVisible()
        await expectTheme(page, theme)
        await expect(page.locator('html')).toHaveAttribute('lang', home.lang)

        await openPalette(page, home.paletteName)
        const themeAction =
          theme === 'dark'
            ? home.name === 'EN'
              ? 'Switch to light theme'
              : 'Passer en thème clair'
            : home.name === 'EN'
              ? 'Switch to dark theme'
              : 'Passer en thème sombre'
        await expect(page.getByRole('option', { name: themeAction })).toBeAttached()
        await expectNoWcagViolations(page)

        const dialog = page.getByRole('dialog')
        // Le conteneur est la cible du focus sur mobile : Tab doit rester dedans.
        await page.evaluate(() => {
          ;(document.querySelector('[role="dialog"]') as HTMLElement | null)?.focus()
        })
        await page.keyboard.press('Shift+Tab')
        expect(await focusInsideDialog(page)).toBe(true)
        await expectFocusTrap(page, dialog)

        await page.keyboard.press('Escape')
        await expect(page.getByRole('dialog')).toHaveCount(0)
        await expect(page.locator('#main')).toBeFocused()
      })

      test(`modale ${home.name} : nom traduit, contraste et retour au déclencheur`, async ({
        page,
      }) => {
        await setTheme(page, theme)
        await page.goto(home.path)
        await expect(page.locator('#main')).toBeVisible()
        await expectTheme(page, theme)
        await expect(page.locator('html')).toHaveAttribute('lang', home.lang)

        const trigger = page.locator('button[aria-haspopup="dialog"]').first()
        await trigger.click()
        const dialog = page.getByRole('dialog')
        await expect(dialog).toBeVisible()
        await expect(page.getByRole('button', { name: home.closeLabel })).toBeFocused()
        await expect(dialog).toHaveCSS('opacity', '1')
        await expectNoWcagViolations(page)

        await expectFocusTrap(page, dialog)

        await page.keyboard.press('Escape')
        await expect(page.getByRole('dialog')).toHaveCount(0)
        await expect(trigger).toBeFocused()
      })
    }
  })
}

test('Cap ingénieur : une preuve ouvre la fiche projet et mène à la note', async ({ page }) => {
  await page.goto('/')
  const section = page.locator('#cap-ingenieur')
  await section.scrollIntoViewIfNeeded()

  await section.getByRole('button', { name: 'Ouvrir la fiche : Le Plein.' }).first().click()
  const dialog = page.getByRole('dialog')
  await expect(dialog).toBeVisible()
  await expect(dialog.locator('#project-modal-title')).toHaveText('Le Plein.')
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveCount(0)

  await section.getByRole('link', { name: 'Lire la note accessibilité' }).click()
  await expect(page).toHaveURL(/\/notes\/accessibilite\/$/)
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Accessibilité')
})

for (const home of HOMES) {
  test(`palette ${home.name} vers modale : le focus revient au contenu principal`, async ({
    page,
  }) => {
    await setTheme(page, 'light')
    await page.goto(home.path)
    await expect(page.locator('#main')).toBeVisible()

    await openPalette(page, home.paletteName)
    await page.getByRole('option', { name: /Le Plein/ }).first().click()
    const modal = page.getByRole('dialog', { name: /Le Plein/ })
    await expect(modal).toBeVisible()
    await expect(modal).toHaveCSS('opacity', '1')
    await expect(page.getByRole('dialog', { name: home.paletteName })).toHaveCount(0)

    await page.keyboard.press('Escape')
    await expect(page.getByRole('dialog')).toHaveCount(0)
    await expect(page.locator('#main')).toBeFocused()
  })
}
