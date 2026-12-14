import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'

import { expectNoWcagViolations, expectTheme, setTheme } from './helpers'

type Theme = 'light' | 'dark'
type PageCheck = (page: Page, theme: Theme) => Promise<void>

interface PageTarget {
  name: string
  path: string
  main: string
  lang: string
  skipLabel: string
  check: PageCheck
}

const PAGES: PageTarget[] = [
  {
    name: 'accueil FR',
    path: '/',
    main: '#main',
    lang: 'fr',
    skipLabel: 'Aller au contenu',
    check: async (page: Page) => {
      await expect(page.getByRole('button', { name: 'Projet phare Le Plein.' })).toBeVisible()
      await expect(page.getByRole('button', { name: 'Voir le projet : Le Plein.' })).toBeVisible()
      // Le bloc contact utilise le même nom : le premier lien est celui du hero.
      await expect(
        page.getByRole('link', { name: /^(Télécharger le CV|Mon CV) \(PDF\)$/ }).first(),
      ).toBeVisible()
      await expect(page.getByRole('button', { name: 'Thème clair / sombre' })).toBeVisible()
    },
  },
  {
    name: 'étude de cas FR',
    path: '/projets/le-plein/',
    main: '#case-study-content',
    lang: 'fr',
    skipLabel: 'Aller au contenu',
    check: async (page: Page, theme: Theme) => {
      await expect(page.getByRole('link', { name: 'Retour aux projets' })).toBeVisible()
      await expect(
        page.getByRole('link', { name: 'Lire cette étude de cas en anglais — EN' }),
      ).toBeVisible()
      await expect(
        page.getByRole('button', {
          name: theme === 'light' ? 'Passer en thème sombre' : 'Passer en thème clair',
        }),
      ).toBeVisible()
    },
  },
  {
    name: '404 FR',
    path: '/404.html',
    main: '#not-found-content',
    lang: 'fr',
    skipLabel: 'Aller au contenu',
    check: async (page: Page, theme: Theme) => {
      await expect(page.getByRole('heading', { level: 1 })).toContainText(
        'Cette page n’existe pas',
      )
      await expect(
        page.getByRole('link', { name: 'Ouvrir l’accueil en anglais — EN' }),
      ).toBeVisible()
      await expect(
        page.getByRole('button', {
          name: theme === 'light' ? 'Passer en thème sombre' : 'Passer en thème clair',
        }),
      ).toBeVisible()
    },
  },
  {
    name: 'home EN',
    path: '/en/',
    main: '#main',
    lang: 'en',
    skipLabel: 'Skip to content',
    check: async (page: Page) => {
      await expect(page.getByRole('button', { name: 'Featured project Le Plein.' })).toBeVisible()
      await expect(page.getByRole('button', { name: 'View project : Le Plein.' })).toBeVisible()
      // Le bloc contact utilise le même nom : le premier lien est celui du hero.
      await expect(
        page.getByRole('link', { name: /^(Download CV|My CV) \(PDF\)$/ }).first(),
      ).toBeVisible()
      await expect(page.getByRole('button', { name: 'Light / dark theme' })).toBeVisible()
    },
  },
  {
    name: 'case study EN',
    path: '/en/projects/le-plein/',
    main: '#case-study-content',
    lang: 'en',
    skipLabel: 'Skip to content',
    check: async (page: Page, theme: Theme) => {
      await expect(page.getByRole('link', { name: 'Back to projects' })).toBeVisible()
      await expect(
        page.getByRole('link', { name: 'Read this case study in French — FR' }),
      ).toBeVisible()
      await expect(
        page.getByRole('button', {
          name: theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme',
        }),
      ).toBeVisible()
    },
  },
  {
    name: '404 EN',
    // Une vraie adresse anglaise inconnue, pas seulement le document 404 statique.
    path: '/en/does-not-exist/',
    main: '#not-found-content',
    lang: 'en',
    skipLabel: 'Skip to content',
    check: async (page: Page, theme: Theme) => {
      await expect(page.getByRole('heading', { level: 1 })).toContainText(
        'This page does not exist.',
      )
      await expect(
        page.getByRole('link', { name: 'Open the French home page — FR' }),
      ).toBeVisible()
      await expect(
        page.getByRole('button', {
          name: theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme',
        }),
      ).toBeVisible()
    },
  },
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
        await expect(page.locator('html')).toHaveAttribute('lang', target.lang)
        await expect(page.getByRole('link', { name: target.skipLabel })).toBeAttached()
        await page.evaluate(() => document.fonts.ready)

        await target.check(page, theme)
        await expectNoWcagViolations(page)
      })
    }
  })
}
