import { expect, test } from '@playwright/test'
import type { Browser } from '@playwright/test'

/**
 * Budgets de vitesse sur mobile, avec le profil de Lighthouse : 4x CPU et
 * réseau « Slow 4G » (1,6 Mbit/s, 150 ms de latence).
 *
 * LCP et CLS viennent des PerformanceObserver du navigateur. TBT additionne
 * les longues tâches après le premier rendu, comme le définit Web Vitals.
 * Trois passages par page : la médiane absorbe un pic isolé de la machine.
 */
const BUDGETS = { lcp: 2500, tbt: 200, cls: 0.1 } as const
const RUNS = 3

const PAGES = [
  { name: 'accueil FR', path: '/' },
  { name: 'home EN', path: '/en/' },
  { name: 'fiche Le Plein', path: '/projets/le-plein/' },
] as const

const MOBILE = {
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 3,
  isMobile: true,
  hasTouch: true,
} as const

interface Metrics {
  lcp: number
  tbt: number
  cls: number
}

interface PerfWindow {
  __perf: {
    lcp: number
    cls: number
    long: { start: number; duration: number }[]
  }
}

async function measure(browser: Browser, baseURL: string, path: string): Promise<Metrics> {
  const context = await browser.newContext({ ...MOBILE, baseURL })
  const page = await context.newPage()
  const cdp = await context.newCDPSession(page)

  await cdp.send('Network.enable')
  await cdp.send('Network.emulateNetworkConditions', {
    offline: false,
    latency: 150,
    downloadThroughput: (1.6 * 1024 * 1024) / 8,
    uploadThroughput: (750 * 1024) / 8,
  })
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 })

  await page.addInitScript(() => {
    const perf = { lcp: 0, cls: 0, long: [] as { start: number; duration: number }[] }
    ;(window as unknown as PerfWindow).__perf = perf

    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) perf.lcp = entry.startTime
    }).observe({ type: 'largest-contentful-paint', buffered: true })

    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        const shift = entry as PerformanceEntry & { value: number; hadRecentInput: boolean }
        if (!shift.hadRecentInput) perf.cls += shift.value
      }
    }).observe({ type: 'layout-shift', buffered: true })

    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        perf.long.push({ start: entry.startTime, duration: entry.duration })
      }
    }).observe({ type: 'longtask', buffered: true })
  })

  await page.goto(path, { waitUntil: 'load' })
  await page.waitForTimeout(4000)

  const metrics = await page.evaluate(() => {
    const perf = (window as unknown as PerfWindow).__perf
    const fcp = performance.getEntriesByName('first-contentful-paint')[0]?.startTime ?? 0
    const tbt = perf.long
      .filter((task) => task.start >= fcp)
      .reduce((sum, task) => sum + Math.max(0, task.duration - 50), 0)

    return { lcp: Math.round(perf.lcp), tbt: Math.round(tbt), cls: Number(perf.cls.toFixed(4)) }
  })

  await context.close()
  return metrics
}

function median(values: number[]): number {
  const sorted = [...values].sort((a, b) => a - b)
  return sorted[Math.floor(sorted.length / 2)]
}

for (const target of PAGES) {
  test(`${target.name} : LCP < 2,5 s, TBT < 200 ms, CLS < 0,1`, async ({ browser }) => {
    const baseURL = test.info().project.use.baseURL
    if (!baseURL) throw new Error('baseURL manquant dans la configuration Playwright')

    const runs: Metrics[] = []
    for (let run = 0; run < RUNS; run += 1) {
      runs.push(await measure(browser, baseURL, target.path))
    }

    const lcp = median(runs.map((run) => run.lcp))
    const tbt = median(runs.map((run) => run.tbt))
    const cls = median(runs.map((run) => run.cls))
    const detail = runs
      .map((run) => `LCP ${run.lcp} ms, TBT ${run.tbt} ms, CLS ${run.cls}`)
      .join(' | ')

    // Visible dans le journal CI, même quand le budget est respecté.
    console.log(`${target.name} — médiane : LCP ${lcp} ms, TBT ${tbt} ms, CLS ${cls}`)

    expect.soft(lcp, `LCP ${lcp} ms, budget ${BUDGETS.lcp} ms. Passages : ${detail}`).toBeLessThan(
      BUDGETS.lcp,
    )
    expect.soft(tbt, `TBT ${tbt} ms, budget ${BUDGETS.tbt} ms. Passages : ${detail}`).toBeLessThan(
      BUDGETS.tbt,
    )
    expect.soft(cls, `CLS ${cls}, budget ${BUDGETS.cls}. Passages : ${detail}`).toBeLessThan(
      BUDGETS.cls,
    )
  })
}
