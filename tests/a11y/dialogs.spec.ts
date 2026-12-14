import { expect, test } from '@playwright/test'
import type { Locator, Page } from '@playwright/test'

import { expectNoWcagViolations, expectTheme, setTheme } from './helpers'

const THEMES = ['light', 'dark'] as const

async function openPalette(page: Page) {
  await page.keyboard.press('Control+k')
  const dialog = page.getByRole('dialog')
  await expect(dialog).toBeVisible()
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
    test('palette : contraste, piège de focus et retour au contenu', async ({ page }) => {
      await setTheme(page, theme)
      await page.goto('/')
      await expect(page.locator('#main')).toBeVisible()
      await expectTheme(page, theme)

      await openPalette(page)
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

    test('modale : contraste, piège de focus et retour au déclencheur', async ({ page }) => {
      await setTheme(page, theme)
      await page.goto('/')
      await expect(page.locator('#main')).toBeVisible()
      await expectTheme(page, theme)

      const trigger = page.locator('button[aria-haspopup="dialog"]').first()
      await trigger.click()
      const dialog = page.getByRole('dialog')
      await expect(dialog).toBeVisible()
      await expect(page.getByRole('button', { name: /fermer le détail/i })).toBeFocused()
      await expect(dialog).toHaveCSS('opacity', '1')
      await expectNoWcagViolations(page)

      await expectFocusTrap(page, dialog)

      await page.keyboard.press('Escape')
      await expect(page.getByRole('dialog')).toHaveCount(0)
      await expect(trigger).toBeFocused()
    })
  })
}

test('palette vers modale : le focus revient au contenu principal', async ({ page }) => {
  await setTheme(page, 'light')
  await page.goto('/')
  await expect(page.locator('#main')).toBeVisible()

  await openPalette(page)
  await page.getByRole('option', { name: /Le Plein/ }).first().click()
  const modal = page.getByRole('dialog', { name: /Le Plein/ })
  await expect(modal).toBeVisible()
  await expect(modal).toHaveCSS('opacity', '1')
  await expect(page.getByRole('dialog', { name: /Palette de commandes/ })).toHaveCount(0)

  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await expect(page.locator('#main')).toBeFocused()
})
