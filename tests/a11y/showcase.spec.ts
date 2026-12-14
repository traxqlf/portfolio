import { expect, test } from '@playwright/test'

import { expectNoWcagViolations, setTheme } from './helpers'
import { HOMES } from './locales'

/**
 * Le projet `showcase` force le mouvement normal. Il couvre la vitrine React,
 * que le mode « mouvement réduit » remplace par une grille statique.
 */
for (const home of HOMES) {
  test(`accueil ${home.name} en mouvement normal : vitrine sans violation WCAG A/AA`, async ({
    page,
  }) => {
    await setTheme(page, 'light')
    await page.goto(home.path)
    await expect(page.locator('#projects')).toBeVisible()
    await expect(page.locator('html')).toHaveAttribute('lang', home.lang)

    // Se placer au début de la scène épinglée, puis laisser le ressort se poser.
    await page.evaluate(() => {
      const projects = document.getElementById('projects')
      if (!projects) return
      document.documentElement.style.scrollBehavior = 'auto'
      window.scrollTo(0, projects.offsetTop + 2)
    })
    await page.waitForFunction(() => {
      const parent = document.querySelector('#projects .showcase-layer')?.parentElement
      return Boolean(parent && getComputedStyle(parent).opacity === '1')
    })

    // L'îlot de la navbar apparaît avec la vitrine : son nom doit rester aligné
    // sur le texte visible et sur la langue active.
    const island = page.locator('.showcase-island')
    await expect(island).toBeVisible()
    await expect(island).toHaveCSS('opacity', '1')
    await expect(island).toHaveAccessibleName(home.islandAction)
    await expectNoWcagViolations(page, '.showcase-island')

    // Le hero est volontairement estompé quand la vitrine est en vue : on
    // contrôle uniquement la section visible.
    await expectNoWcagViolations(page, '#projects')
  })
}
