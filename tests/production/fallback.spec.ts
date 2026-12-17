import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'

type Theme = 'light' | 'dark'

interface FallbackScenario {
  name: string
  system: Theme
  stored: Theme | null
  displayed: Theme
}

const LOCALES = [
  { id: 'FR', path: '/', lang: 'fr' },
  { id: 'EN', path: '/en/', lang: 'en' },
] as const

const SCENARIOS: FallbackScenario[] = [
  {
    name: 'thème système clair, aucun choix mémorisé',
    system: 'light',
    stored: null,
    displayed: 'light',
  },
  {
    name: 'thème système sombre, aucun choix mémorisé',
    system: 'dark',
    stored: null,
    displayed: 'dark',
  },
  {
    name: 'thème système sombre, thème clair mémorisé',
    system: 'dark',
    stored: 'light',
    displayed: 'light',
  },
  {
    name: 'thème système clair, thème sombre mémorisé',
    system: 'light',
    stored: 'dark',
    displayed: 'dark',
  },
]

const PAGE_BACKGROUND: Record<Theme, string> = {
  light: 'rgb(243, 246, 251)',
  dark: 'rgb(5, 9, 20)',
}

const TEXT_COLORS: Record<Theme, { body: string; card: string }> = {
  light: { body: 'rgb(11, 18, 32)', card: 'rgb(71, 85, 105)' },
  dark: { body: 'rgb(234, 242, 255)', card: 'rgb(147, 164, 192)' },
}

const THUMB_BACKGROUND: Record<Theme, string> = {
  light: 'rgb(234, 240, 249)',
  dark: 'rgb(10, 18, 36)',
}

const THUMB_SOURCES: Record<Theme, RegExp[]> = {
  light: [
    /^le-plein-clair-\d+\.webp$/,
    /^pulseps4-\d+\.webp$/,
    /^cactmd-clair-\d+\.webp$/,
    /^tri-factures-\d+\.webp$/,
  ],
  dark: [
    /^le-plein-sombre-\d+\.webp$/,
    /^pulseps4-\d+\.webp$/,
    /^cactmd-sombre-\d+\.webp$/,
    /^tri-factures-\d+\.webp$/,
  ],
}

const EXPECTED_FONTS = ['Ranade', 'Spline Sans Mono', 'Syne']
const SECTION_IDS = ['top', 'projects', 'parcours', 'cap-ingenieur', 'stack', 'contact']
const BLOCKED_BUNDLE = /\/assets\/[^/]+\.js$/

function assetName(url: string) {
  return url.split('/').pop()?.split('?')[0] ?? ''
}

function expectedWidth(projectName: string) {
  const match = projectName.match(/-(\d+)$/)
  if (!match) throw new Error(`Largeur absente du nom de projet : ${projectName}`)
  return Number(match[1])
}

function isBlockedBundle(url: string, resourceType: string) {
  try {
    return resourceType === 'script' && BLOCKED_BUNDLE.test(new URL(url).pathname)
  } catch {
    return false
  }
}

async function readFallbackState(page: Page) {
  return page.evaluate((sectionIds) => {
    const root = document.getElementById('root')
    const fallbackSheet = [...document.styleSheets].find((sheet) =>
      sheet.href?.endsWith('/prerender-home.css'),
    )
    let fallbackRules = 0
    try {
      fallbackRules = fallbackSheet?.cssRules.length ?? 0
    } catch {
      fallbackRules = 0
    }
    const visible = (element: Element | null) => {
      if (!element) return false
      const rect = element.getBoundingClientRect()
      const style = getComputedStyle(element)
      return (
        rect.width > 0 &&
        rect.height > 0 &&
        style.display !== 'none' &&
        style.visibility !== 'hidden'
      )
    }
    const cardText = document.querySelector('.ph-card-text')
    return {
      lang: document.documentElement.lang,
      width: window.innerWidth,
      prefersDark: matchMedia('(prefers-color-scheme: dark)').matches,
      htmlClass: document.documentElement.className,
      colorScheme: getComputedStyle(document.documentElement).colorScheme,
      bodyBackground: getComputedStyle(document.body).backgroundColor,
      bodyColor: getComputedStyle(document.body).color,
      cardTextColor: cardText ? getComputedStyle(cardText).color : null,
      rootPrerender: root?.dataset.prerender ?? null,
      rootDisplay: root ? getComputedStyle(root).display : null,
      fallbackRules,
      fontsStatus: document.fonts.status,
      fontsLoaded: [
        ...new Set(
          [...document.fonts]
            .filter((face) => face.status === 'loaded')
            .map((face) => face.family.replace(/^"|"$/g, '')),
        ),
      ].sort(),
      sectionsVisible: sectionIds.every((id) => visible(document.getElementById(id))),
      footerVisible: visible(document.querySelector('footer.ph-footer')),
      overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
      thumbs: [...document.querySelectorAll('#projects .ph-thumb')].map((thumb) => {
        const image = thumb.querySelector('img') as HTMLImageElement | null
        return {
          src: (image?.currentSrc.split('/').pop() ?? '').split('?')[0],
          background: getComputedStyle(thumb).backgroundColor,
          loaded: Boolean(image?.complete && image.naturalWidth > 0),
        }
      }),
    }
  }, SECTION_IDS)
}

for (const locale of LOCALES) {
  for (const scenario of SCENARIOS) {
    test(`repli sans React — ${locale.id} — ${scenario.name}`, async ({ page, browser }) => {
      expect(browser.browserType().name()).toBe('webkit')
      const width = expectedWidth(test.info().project.name)
      const requestedImages: string[] = []
      const failedRequests: { url: string; resourceType: string }[] = []
      const badResponses: { path: string; status: number }[] = []
      const consoleErrors: string[] = []
      const pageErrors: string[] = []
      let fallbackCssStatus: number | null = null

      page.on('request', (request) => {
        if (/\.(?:webp|jpe?g|png)(?:\?|$)/i.test(request.url())) {
          requestedImages.push(assetName(request.url()))
        }
      })
      page.on('requestfailed', (request) => {
        failedRequests.push({ url: request.url(), resourceType: request.resourceType() })
      })
      page.on('response', (response) => {
        const path = new URL(response.url()).pathname
        if (response.status() >= 400) badResponses.push({ path, status: response.status() })
        if (path === '/prerender-home.css') fallbackCssStatus = response.status()
      })
      page.on('console', (message) => {
        if (message.type() === 'error' || message.type() === 'warning') {
          consoleErrors.push(`${message.type()}: ${message.text()}`)
        }
      })
      page.on('pageerror', (error) => pageErrors.push(String(error)))

      await page.emulateMedia({ colorScheme: scenario.system, reducedMotion: 'reduce' })
      if (scenario.stored) {
        await page.addInitScript((theme) => {
          localStorage.setItem('portfolio.theme', theme)
        }, scenario.stored)
      }
      await page.route('**/assets/*.js', (route) => route.abort())
      const response = await page.goto(locale.path, { waitUntil: 'load' })

      expect(response?.status()).toBe(200)
      expect(response?.headers()['content-security-policy']).toContain(
        "script-src 'self' 'unsafe-inline'",
      )
      expect(response?.headers()['content-security-policy']).toContain(
        "style-src 'self' 'unsafe-inline'",
      )

      const html = page.locator('html')
      await expect(html).not.toHaveClass(/\bjs\b/)
      await expect(page.locator('#prerender-home-css')).toHaveCount(1)
      await page.evaluate(() => document.fonts.ready)

      const images = page.locator('#projects .ph-thumb img')
      await expect(images).toHaveCount(4)
      for (let index = 0; index < 4; index += 1) {
        await images.nth(index).scrollIntoViewIfNeeded()
      }
      await expect
        .poll(
          async () => {
            const current = await readFallbackState(page)
            return (
              current.fallbackRules > 0 &&
              current.fontsStatus === 'loaded' &&
              EXPECTED_FONTS.every((font) => current.fontsLoaded.includes(font)) &&
              current.thumbs.length === 4 &&
              current.thumbs.every((thumb) => thumb.loaded)
            )
          },
          {
            message: 'Le repli, ses polices et ses quatre vignettes doivent être chargés',
            timeout: 15_000,
          },
        )
        .toBe(true)

      const state = await readFallbackState(page)
      const expectedDark = scenario.displayed === 'dark'
      expect(state.width).toBe(width)
      expect(state.lang).toBe(locale.lang)
      expect(state.prefersDark).toBe(scenario.system === 'dark')
      if (expectedDark) await expect(html).toHaveClass(/\bdark\b/)
      else await expect(html).not.toHaveClass(/\bdark\b/)
      expect(state.htmlClass).toBe(expectedDark ? 'dark' : '')
      expect(state.colorScheme).toBe(scenario.displayed)
      expect(state.bodyBackground).toBe(PAGE_BACKGROUND[scenario.displayed])
      expect(state.bodyColor).toBe(TEXT_COLORS[scenario.displayed].body)
      expect(state.cardTextColor).toBe(TEXT_COLORS[scenario.displayed].card)
      expect(state.rootPrerender).toBe('true')
      expect(state.rootDisplay).not.toBe('none')
      expect(state.fallbackRules).toBeGreaterThan(0)
      expect(state.fontsStatus).toBe('loaded')
      expect(state.fontsLoaded).toEqual(EXPECTED_FONTS)
      expect(state.sectionsVisible).toBe(true)
      expect(state.footerVisible).toBe(true)
      expect(state.overflow).toBe(false)

      const patterns = THUMB_SOURCES[scenario.displayed]
      expect(state.thumbs).toHaveLength(4)
      state.thumbs.forEach((thumb, index) => {
        expect(thumb.src, `Vignette ${index + 1} : ${thumb.src}`).toMatch(patterns[index])
        expect(thumb.background, `Fond de la vignette ${index + 1}`).toBe(
          THUMB_BACKGROUND[scenario.displayed],
        )
        expect(thumb.loaded, `Vignette ${index + 1} non chargée`).toBe(true)
      })

      expect(requestedImages).toHaveLength(4)
      for (const source of requestedImages) {
        expect(
          patterns.some((pattern) => pattern.test(source)),
          `Image inattendue demandée : ${source}`,
        ).toBe(true)
      }
      expect([...new Set(requestedImages)].sort()).toEqual(
        state.thumbs.map((thumb) => thumb.src).sort(),
      )
      expect(
        failedRequests.filter((request) => !isBlockedBundle(request.url, request.resourceType)),
        'Seuls les modules JavaScript bloqués peuvent échouer',
      ).toEqual([])
      expect(
        failedRequests.some((request) => isBlockedBundle(request.url, request.resourceType)),
        'Le bundle JavaScript doit bien avoir été bloqué',
      ).toBe(true)
      expect(badResponses, 'Aucune ressource utile ne doit répondre en erreur').toEqual([])
      expect(fallbackCssStatus).toBe(200)
      expect(consoleErrors, 'Aucune erreur ou alerte console (CSP comprise)').toEqual([])
      expect(pageErrors).toEqual([])
    })
  }
}
