import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'

/**
 * Cibles tactiles : sur mobile (`pointer: coarse`), chaque contrôle visible
 * mesure au moins 44 × 44 px. Les liens rédigés dans le corps d'un texte
 * restent exclus, comme le prévoit l'exception WCAG pour les liens en ligne.
 */
test.skip(({ hasTouch }) => !hasTouch, 'Cibles tactiles vérifiées sur le projet mobile')

const PAGES = [
  '/',
  '/en/',
  '/projets/le-plein/',
  '/notes/',
  '/notes/tbt-mobile/',
  '/mentions-legales/',
  '/politique-de-confidentialite/',
  '/en/legal-notice/',
  '/en/privacy-policy/',
  '/404.html',
] as const

/** Contrôles visibles sous 44 × 44 px dans `scope` (ou dans toute la page). */
async function undersizedControls(page: Page, scope?: string) {
  return page.evaluate((scopeSelector) => {
    // Les sections basses diffèrent leur mise en page : on la force pour
    // mesurer les contrôles qu'elles contiennent.
    for (const element of document.querySelectorAll<HTMLElement>('.defer-render')) {
      element.style.contentVisibility = 'visible'
    }

    const root = scopeSelector ? document.querySelector(scopeSelector) : document
    if (!root) return []

    const selector = 'a[href], button, input, textarea, select, [role="button"]'
    const results: { tag: string; label: string; width: number; height: number }[] = []

    for (const element of root.querySelectorAll<HTMLElement>(selector)) {
      const rect = element.getBoundingClientRect()
      const style = getComputedStyle(element)
      if (rect.width === 0 || rect.height === 0) continue
      if (style.display === 'none' || style.visibility === 'hidden') continue
      if (element.closest('[aria-hidden="true"], [inert], .sr-only')) continue
      if (element.matches('input[type="hidden"]')) continue
      if (
        element.tagName === 'A' &&
        !element.classList.contains('btn') &&
        !element.classList.contains('tap-target')
      ) {
        const display = style.display
        if (element.closest('p') || (element.closest('li') && display === 'inline')) continue
      }

      if (rect.width < 43.5 || rect.height < 43.5) {
        results.push({
          tag: element.tagName.toLowerCase(),
          label: (element.getAttribute('aria-label') ?? element.textContent ?? '')
            .trim()
            .replace(/\s+/g, ' ')
            .slice(0, 60),
          width: Math.round(rect.width * 10) / 10,
          height: Math.round(rect.height * 10) / 10,
        })
      }
    }

    return results
  }, scope)
}

for (const path of PAGES) {
  test(`cibles tactiles d'au moins 44 px : ${path}`, async ({ page }) => {
    await page.goto(path)
    await page.evaluate(() => document.fonts.ready)
    await page.waitForTimeout(200)

    const undersized = await undersizedControls(page)
    expect(undersized).toEqual([])
  })
}

for (const home of ['/', '/en/'] as const) {
  test(`palette ${home} : cibles tactiles d'au moins 44 px`, async ({ page }) => {
    await page.goto(home)
    await page.evaluate(() => document.fonts.ready)
    await page.keyboard.press('Control+k')

    const dialog = page.getByRole('dialog')
    await expect(dialog).toBeVisible()
    await expect(dialog).toHaveCSS('opacity', '1')

    // Le ressort d'ouverture met brièvement les boutons à l'échelle : on attend
    // leur taille finale avant de mesurer.
    await expect
      .poll(() => undersizedControls(page, '[role="dialog"]'))
      .toEqual([])
  })
}

test('modale projet : cibles tactiles d’au moins 44 px', async ({ page }) => {
  await page.goto('/')
  await page.evaluate(() => document.fonts.ready)
  await page.locator('button[aria-haspopup="dialog"]').first().click()

  const dialog = page.getByRole('dialog')
  await expect(dialog).toBeVisible()
  await expect(dialog).toHaveCSS('opacity', '1')

  await expect
    .poll(() => undersizedControls(page, '[role="dialog"]'))
    .toEqual([])
})
