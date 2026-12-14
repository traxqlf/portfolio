import { expect, test } from '@playwright/test'

const projects = ['Le Plein.', 'PulsePS4', 'cactMD', 'trxqlf AutoClicker'] as const

for (const project of projects) {
  test(`fiche projet : un seul défilement, un aperçu compact et une fermeture accessible — ${project}`, async ({
    page,
  }) => {
    await page.goto('/')
    await expect(page.locator('#main')).toBeVisible()

    const trigger = page.getByRole('button', { name: `Voir le projet : ${project}` }).first()
    await trigger.click()
    const dialog = page.getByRole('dialog')
    await expect(dialog).toBeVisible()
    await expect(dialog.locator('#project-modal-title')).toHaveText(project)
    await expect(dialog.locator('.project-modal-preview img:visible').first()).toHaveAttribute(
      'alt',
      `Aperçu du projet ${project}`,
    )

    // La capture visible peut être la variante claire ou sombre : on attend
    // celle qui est réellement affichée, pas seulement son élément dans le DOM.
    await expect
      .poll(() =>
        dialog.evaluate((element) => {
          const image = Array.from(
            element.querySelectorAll<HTMLImageElement>('.project-modal-preview img'),
          ).find((candidate) => candidate.getClientRects().length > 0)
          return Boolean(image?.complete && image.naturalWidth > 0)
        }),
      )
      .toBe(true)

    const scroller = dialog.locator('.project-modal-scroll')
    const metrics = await dialog.evaluate((element) => {
      const scrollArea = element.querySelector<HTMLElement>('.project-modal-scroll')
      const content = element.querySelector<HTMLElement>('.project-modal-content')
      const preview = element.querySelector<HTMLElement>('.project-modal-preview')
      const image = Array.from(
        element.querySelectorAll<HTMLImageElement>('.project-modal-preview img'),
      ).find((candidate) => candidate.getClientRects().length > 0)
      const close = element.querySelector<HTMLElement>('button[aria-label]')
      const closeRect = close?.getBoundingClientRect()
      const scrollRect = scrollArea?.getBoundingClientRect()
      const imageRect = image?.getBoundingClientRect()

      return {
        dialogOverflow: getComputedStyle(element).overflowY,
        scrollerOverflow: scrollArea ? getComputedStyle(scrollArea).overflowY : null,
        contentOverflow: content ? getComputedStyle(content).overflowY : null,
        scrollable: scrollArea ? scrollArea.scrollHeight > scrollArea.clientHeight : false,
        previewHeight: Math.round(preview?.getBoundingClientRect().height ?? 0),
        pageOverflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
        closeInsideScroller: Boolean(close?.closest('.project-modal-scroll')),
        closeAboveScroller:
          closeRect && scrollRect ? closeRect.bottom <= scrollRect.top + 1 : false,
        imageFit: image ? getComputedStyle(image).objectFit : null,
        imagePosition: image ? getComputedStyle(image).objectPosition : null,
        imageWidth: Math.round(imageRect?.width ?? 0),
        imageHeight: Math.round(imageRect?.height ?? 0),
        imageNaturalWidth: image?.naturalWidth ?? 0,
        imageNaturalHeight: image?.naturalHeight ?? 0,
      }
    })

    // Le corps de la fiche est le seul conteneur de défilement ; le texte n'a pas le sien.
    expect(metrics.dialogOverflow).toBe('hidden')
    expect(metrics.scrollerOverflow).toBe('auto')
    expect(metrics.contentOverflow).toBe('visible')
    expect(metrics.scrollable).toBe(true)
    expect(metrics.previewHeight).toBeGreaterThanOrEqual(150)
    expect(metrics.previewHeight).toBeLessThanOrEqual(240)
    expect(metrics.pageOverflow).toBe(false)

    // La capture garde le cadrage compact : elle remplit le bandeau et reste
    // ancrée en haut, quel que soit le format du projet.
    expect(metrics.imageFit).toBe('cover')
    expect(metrics.imagePosition).toMatch(/^50% 0(?:%|px)$/)
    expect(metrics.imageWidth).toBeGreaterThan(0)
    expect(metrics.imageHeight).toBeGreaterThan(0)
    expect(metrics.imageNaturalWidth).toBeGreaterThan(0)
    expect(metrics.imageNaturalHeight).toBeGreaterThan(0)

    // La fermeture est dans l'en-tête, au-dessus de la zone qui défile.
    expect(metrics.closeInsideScroller).toBe(false)
    expect(metrics.closeAboveScroller).toBe(true)

    await scroller.evaluate((element) => element.scrollTo(0, 120))
    await expect.poll(() => scroller.evaluate((element) => element.scrollTop)).toBeGreaterThan(0)

    // La fermeture reste visible et cliquable une fois la fiche défilée jusqu'en bas.
    const close = dialog.getByRole('button', { name: 'Fermer le détail' })
    await scroller.evaluate((element) => element.scrollTo(0, element.scrollHeight))
    await expect(close).toBeInViewport({ ratio: 1 })
    await close.click()
    await expect(dialog).toBeHidden()
    await expect(trigger).toBeFocused()
  })
}

test('échec temporaire volontaire pour vérifier le téléversement du rapport', () => {
  expect('artefact').toBe('échec attendu')
})

test('lire l’étude de cas : navigation React sans rechargement', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('#main')).toBeVisible()
  await page.evaluate(() => {
    ;(window as Window & { __spaMarker?: string }).__spaMarker = 'kept'
  })

  await page.getByRole('button', { name: 'Voir le projet : Le Plein.' }).first().click()
  await page.getByRole('link', { name: 'Lire l’étude de cas' }).click()

  await expect(page).toHaveURL(/\/projets\/le-plein\/$/)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Le Plein.')
  await expect(page.locator('#case-study-content')).toBeFocused()
  await expect(page.locator('html')).toHaveAttribute('lang', 'fr')
  const marker = await page.evaluate(
    () => (window as Window & { __spaMarker?: string }).__spaMarker,
  )
  expect(marker).toBe('kept')
})
