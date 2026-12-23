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
      await expect(
        page.getByText(
          'BTS SIO SLAM en alternance · objectif école d’ingénieurs CTI en alternance · mobilité Montpellier/Nice/Paris · disponible',
          { exact: true },
        ),
      ).toBeVisible()
      await expect(page.getByRole('heading', { level: 2, name: 'Cap ingénieur' })).toBeVisible()
      // La grille des preuves est différée hors écran : on la rend pour axe-core.
      await page.evaluate(() => {
        const grid = document.querySelector<HTMLElement>('#cap-ingenieur .defer-render')
        if (grid) grid.style.contentVisibility = 'visible'
      })
      await expect(
        page.getByRole('heading', { level: 3, name: 'Des logiciels livrés, testés et mesurés' }),
      ).toBeVisible()
      await expect(
        page.getByRole('heading', { level: 3, name: 'Apprendre en entreprise' }),
      ).toBeVisible()
      await expect(
        page.locator('#cap-ingenieur').getByRole('button', { name: 'Ouvrir la fiche : Tri Factures' }).first(),
      ).toBeVisible()
      await expect(
        page.locator('#cap-ingenieur').getByRole('link', { name: /Lire l’algorithme/ }),
      ).toHaveAttribute('href', 'https://github.com/traxqlf/le-plein-app/blob/main/src/lib/fill-plan.ts')
      await expect(
        page.locator('#cap-ingenieur').getByRole('link', { name: /Voir les tests/ }),
      ).toHaveAttribute(
        'href',
        'https://github.com/traxqlf/le-plein-app/blob/main/src/lib/fill-plan.test.ts',
      )
      await expect(
        page.locator('#cap-ingenieur').getByRole('link', { name: /Voir la CI/ }),
      ).toHaveAttribute(
        'href',
        'https://github.com/traxqlf/le-plein-app/actions/workflows/ci.yml',
      )
      await expect(
        page
          .locator('#cap-ingenieur')
          .getByRole('button', { name: 'Ouvrir la fiche : Le Plein.' })
          .first(),
      ).toBeVisible()
      await expect(
        page.locator('#cap-ingenieur').getByRole('link', { name: 'Lire la note accessibilité' }),
      ).toBeVisible()
      await expect(page.getByRole('button', { name: 'Projet phare Le Plein.' })).toBeVisible()
      await expect(page.getByRole('button', { name: 'Voir le projet : Le Plein.' })).toBeVisible()
      // Le bloc contact utilise le même nom : le premier lien est celui du hero.
      await expect(
        page.getByRole('link', { name: /^(Télécharger le CV|Mon CV) \(PDF\)$/ }).first(),
      ).toBeVisible()
      await expect(
        page.getByRole('contentinfo').getByRole('link', { name: 'Dossier BTS (PDF)' }),
      ).toHaveAttribute('href', '/Thibault-Reverger-Dossier-BTS.pdf')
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
    name: 'mentions légales FR',
    path: '/mentions-legales/',
    main: '#legal-content',
    lang: 'fr',
    skipLabel: 'Aller au contenu',
    check: async (page: Page) => {
      await expect(page.getByRole('heading', { level: 1 })).toHaveText('Mentions légales')
      await expect(page.getByRole('link', { name: 'Retour à l’accueil' })).toBeVisible()
      await expect(
        page.getByRole('link', { name: /Lire les mentions légales en anglais/ }),
      ).toBeVisible()
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
        'content',
        'noindex, follow',
      )
    },
  },
  {
    name: 'politique de confidentialité FR',
    path: '/politique-de-confidentialite/',
    main: '#legal-content',
    lang: 'fr',
    skipLabel: 'Aller au contenu',
    check: async (page: Page) => {
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(
        'Politique de confidentialité',
      )
      await expect(page.getByRole('link', { name: 'Retour à l’accueil' })).toBeVisible()
      await expect(
        page.getByRole('link', { name: /Lire la politique de confidentialité en anglais/ }),
      ).toBeVisible()
      await expect(
        page.getByRole('heading', { level: 2, name: 'Cookies et stockage local' }),
      ).toBeVisible()
      await expect(page.locator('#analytics-choice')).toHaveCount(0)
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
        'content',
        'noindex, follow',
      )
    },
  },
  {
    name: 'legal notice EN',
    path: '/en/legal-notice/',
    main: '#legal-content',
    lang: 'en',
    skipLabel: 'Skip to content',
    check: async (page: Page) => {
      await expect(page.getByRole('heading', { level: 1 })).toHaveText('Legal notice')
      await expect(page.getByRole('link', { name: 'Back to home' })).toBeVisible()
      await expect(
        page.getByRole('link', { name: /Read the legal notice in French/ }),
      ).toBeVisible()
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
        'content',
        'noindex, follow',
      )
    },
  },
  {
    name: 'privacy policy EN',
    path: '/en/privacy-policy/',
    main: '#legal-content',
    lang: 'en',
    skipLabel: 'Skip to content',
    check: async (page: Page) => {
      await expect(page.getByRole('heading', { level: 1 })).toHaveText('Privacy policy')
      await expect(page.getByRole('link', { name: 'Back to home' })).toBeVisible()
      await expect(
        page.getByRole('link', { name: /Read the privacy policy in French/ }),
      ).toBeVisible()
      await expect(
        page.getByRole('heading', { level: 2, name: 'Cookies and local storage' }),
      ).toBeVisible()
      await expect(page.locator('#analytics-choice')).toHaveCount(0)
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
        'content',
        'noindex, follow',
      )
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
      await expect(
        page.getByText(
          'BTS SIO SLAM work-study · goal: CTI-accredited engineering school in work-study · mobility Montpellier/Nice/Paris · available',
          { exact: true },
        ),
      ).toBeVisible()
      await expect(page.getByRole('heading', { level: 2, name: 'Engineering track' })).toBeVisible()
      await page.evaluate(() => {
        const grid = document.querySelector<HTMLElement>('#cap-ingenieur .defer-render')
        if (grid) grid.style.contentVisibility = 'visible'
      })
      await expect(
        page.getByRole('heading', { level: 3, name: 'Software shipped, tested and measured' }),
      ).toBeVisible()
      await expect(
        page.getByRole('heading', { level: 3, name: 'Learning on the job' }),
      ).toBeVisible()
      await expect(
        page.locator('#cap-ingenieur').getByRole('button', { name: 'Open project sheet : Tri Factures' }).first(),
      ).toBeVisible()
      await expect(
        page.locator('#cap-ingenieur').getByRole('link', { name: /Read the algorithm/ }),
      ).toHaveAttribute('href', 'https://github.com/traxqlf/le-plein-app/blob/main/src/lib/fill-plan.ts')
      await expect(
        page.locator('#cap-ingenieur').getByRole('link', { name: /View the tests/ }),
      ).toHaveAttribute(
        'href',
        'https://github.com/traxqlf/le-plein-app/blob/main/src/lib/fill-plan.test.ts',
      )
      await expect(
        page.locator('#cap-ingenieur').getByRole('link', { name: /View CI/ }),
      ).toHaveAttribute(
        'href',
        'https://github.com/traxqlf/le-plein-app/actions/workflows/ci.yml',
      )
      await expect(
        page
          .locator('#cap-ingenieur')
          .getByRole('button', { name: 'Open project sheet : Le Plein.' })
          .first(),
      ).toBeVisible()
      await expect(
        page.locator('#cap-ingenieur').getByRole('link', { name: 'Read the accessibility note' }),
      ).toBeVisible()
      await expect(page.getByRole('button', { name: 'Featured project Le Plein.' })).toBeVisible()
      await expect(page.getByRole('button', { name: 'View project : Le Plein.' })).toBeVisible()
      // Le bloc contact utilise le même nom : le premier lien est celui du hero.
      await expect(
        page.getByRole('link', { name: /^(Download CV|My CV) \(PDF\)$/ }).first(),
      ).toBeVisible()
      await expect(
        page.getByRole('contentinfo').getByRole('link', { name: 'BTS dossier (PDF)' }),
      ).toHaveAttribute('href', '/Thibault-Reverger-Dossier-BTS.pdf')
      await expect(page.getByRole('button', { name: 'Light / dark theme' })).toBeVisible()
    },
  },
  caseStudyTarget('case study Le Plein EN', '/en/projects/le-plein/', 'en'),
  caseStudyTarget('étude de cas PulsePS4 FR', '/projets/pulseps4/', 'fr'),
  caseStudyTarget('case study PulsePS4 EN', '/en/projects/pulseps4/', 'en'),
  caseStudyTarget('étude de cas cactMD FR', '/projets/cactmd/', 'fr'),
  caseStudyTarget('case study cactMD EN', '/en/projects/cactmd/', 'en'),
  caseStudyTarget('étude de cas Tri Factures FR', '/projets/tri-factures/', 'fr'),
  caseStudyTarget('case study Tri Factures EN', '/en/projects/tri-factures/', 'en'),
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

test('notes : le code inline est rendu dans les six notes, sans backtick ni débordement à 320 px', async ({
  page,
}) => {
  const paths = [
    '/notes/tbt-mobile/',
    '/notes/csp/',
    '/notes/accessibilite/',
    '/en/notes/tbt-mobile/',
    '/en/notes/csp/',
    '/en/notes/accessibilite/',
  ]

  await page.setViewportSize({ width: 320, height: 800 })

  for (const path of paths) {
    await page.goto(path)
    const article = page.locator('#notes-content article')
    await expect(article).toBeVisible()
    expect(await article.locator('p code, li code').count(), path).toBeGreaterThan(0)
    expect(await article.innerText(), path).not.toContain('`')
    const fits = await article.evaluate((element) => {
      const codesFit = [...element.querySelectorAll('p code, li code')].every((code) => {
        const rect = code.getBoundingClientRect()
        return rect.left >= 0 && rect.right <= window.innerWidth
      })
      return codesFit && document.documentElement.scrollWidth <= window.innerWidth
    })
    expect(fits, path).toBe(true)
  }
})

test('notes : une colonne avant 768 px, puis trois cartes alignées de même hauteur', async ({
  page,
}) => {
  await page.goto('/notes/')
  const grid = page.locator('#notes-content > ul')

  const readGrid = () =>
    grid.evaluate((element) => {
      const cards = [...element.children].map((item) => item.getBoundingClientRect())
      return {
        columns: getComputedStyle(element).gridTemplateColumns.split(' ').length,
        rows: new Set(cards.map((card) => Math.round(card.top))).size,
        heights: new Set(cards.map((card) => Math.round(card.height))).size,
        count: cards.length,
      }
    })

  await page.setViewportSize({ width: 700, height: 900 })
  expect(await readGrid()).toMatchObject({ columns: 1, rows: 3, count: 3 })

  await page.setViewportSize({ width: 768, height: 900 })
  expect(await readGrid()).toEqual({ columns: 3, rows: 1, heights: 1, count: 3 })
})

test('navigation légale : canonical et hreflang suivent la page et la langue', async ({
  page,
}) => {
  await page.goto('/mentions-legales/')
  await page
    .getByRole('contentinfo')
    .getByRole('link', { name: 'Confidentialité' })
    .click()
  await expect(page).toHaveURL(/\/politique-de-confidentialite\/$/)
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    'href',
    'https://thibaultreverger.vercel.app/politique-de-confidentialite/',
  )
  await expect(page.locator('link[rel="alternate"][hreflang="fr"]')).toHaveAttribute(
    'href',
    'https://thibaultreverger.vercel.app/politique-de-confidentialite/',
  )
  await expect(page.locator('link[rel="alternate"][hreflang="en"]')).toHaveAttribute(
    'href',
    'https://thibaultreverger.vercel.app/en/privacy-policy/',
  )

  await page
    .getByRole('link', { name: /Lire la politique de confidentialité en anglais/ })
    .click()
  await expect(page).toHaveURL(/\/en\/privacy-policy\/$/)
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    'href',
    'https://thibaultreverger.vercel.app/en/privacy-policy/',
  )
  await expect(page.locator('link[rel="alternate"][hreflang="fr"]')).toHaveAttribute(
    'href',
    'https://thibaultreverger.vercel.app/politique-de-confidentialite/',
  )
  await expect(page.locator('link[rel="alternate"][hreflang="x-default"]')).toHaveAttribute(
    'href',
    'https://thibaultreverger.vercel.app/politique-de-confidentialite/',
  )
})

test('étude de cas Le Plein FR : algorithme, tests et CI présentés', async ({ page }) => {
  await page.goto('/projets/le-plein/')
  await expect(
    page.getByRole('heading', { level: 3, name: 'Plein malin : coût réel du détour' }),
  ).toBeVisible()
  await expect(page.locator('#case-study-content')).toContainText('13 tests unitaires dédiés')
  await expect(page.locator('#case-study-content')).toContainText('36 au total')
  await expect(page.locator('#case-study-content')).toContainText('CI GitHub Actions')
})

test('case study Le Plein EN: algorithm, tests and CI presented', async ({ page }) => {
  await page.goto('/en/projects/le-plein/')
  await expect(
    page.getByRole('heading', { level: 3, name: 'Plein malin: real cost of the detour' }),
  ).toBeVisible()
  await expect(page.locator('#case-study-content')).toContainText('13 dedicated unit tests')
  await expect(page.locator('#case-study-content')).toContainText('36 in total')
  await expect(page.locator('#case-study-content')).toContainText('GitHub Actions CI')
})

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
