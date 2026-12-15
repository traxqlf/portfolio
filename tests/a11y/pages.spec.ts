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

const CASE_STUDY_COPY = {
  fr: {
    back: 'Retour aux projets',
    switchLanguage: 'Lire cette étude de cas en anglais — EN',
    skip: 'Aller au contenu',
    switchToDark: 'Passer en thème sombre',
    switchToLight: 'Passer en thème clair',
  },
  en: {
    back: 'Back to projects',
    switchLanguage: 'Read this case study in French — FR',
    skip: 'Skip to content',
    switchToDark: 'Switch to dark theme',
    switchToLight: 'Switch to light theme',
  },
} as const

function caseStudyTarget(name: string, path: string, lang: 'fr' | 'en'): PageTarget {
  const copy = CASE_STUDY_COPY[lang]

  return {
    name,
    path,
    main: '#case-study-content',
    lang,
    skipLabel: copy.skip,
    check: async (page, theme) => {
      await expect(page.getByRole('link', { name: copy.back })).toBeVisible()
      await expect(page.getByRole('link', { name: copy.switchLanguage })).toBeVisible()
      await expect(
        page.getByRole('button', {
          name: theme === 'light' ? copy.switchToDark : copy.switchToLight,
        }),
      ).toBeVisible()
    },
  }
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
  caseStudyTarget('étude de cas Le Plein FR', '/projets/le-plein/', 'fr'),
  {
    name: 'notes FR',
    path: '/notes/',
    main: '#notes-content',
    lang: 'fr',
    skipLabel: 'Aller au contenu',
    check: async (page: Page) => {
      await expect(page.getByRole('heading', { level: 1 })).toHaveText('Notes techniques')
      await expect(page.getByRole('link', { name: /Réduire le TBT mobile/ })).toBeVisible()
    },
  },
  {
    name: 'note TBT FR',
    path: '/notes/tbt-mobile/',
    main: '#notes-content',
    lang: 'fr',
    skipLabel: 'Aller au contenu',
    check: async (page: Page) => {
      await expect(page.getByRole('heading', { level: 1 })).toContainText(
        'Réduire le TBT mobile',
      )
      await expect(page.getByRole('link', { name: /CSP/ }).first()).toBeVisible()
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
  caseStudyTarget('case study Le Plein EN', '/en/projects/le-plein/', 'en'),
  caseStudyTarget('étude de cas PulsePS4 FR', '/projets/pulseps4/', 'fr'),
  caseStudyTarget('case study PulsePS4 EN', '/en/projects/pulseps4/', 'en'),
  caseStudyTarget('étude de cas cactMD FR', '/projets/cactmd/', 'fr'),
  caseStudyTarget('case study cactMD EN', '/en/projects/cactmd/', 'en'),
  caseStudyTarget(
    'étude de cas trxqlf AutoClicker FR',
    '/projets/trxqlf-autoclicker/',
    'fr',
  ),
  caseStudyTarget(
    'case study trxqlf AutoClicker EN',
    '/en/projects/trxqlf-autoclicker/',
    'en',
  ),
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
