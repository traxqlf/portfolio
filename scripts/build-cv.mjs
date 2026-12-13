#!/usr/bin/env node
/**
 * Génère les deux CV PDF à partir de `scripts/cv-source.html` (français) et
 * `scripts/cv-source-en.html` (anglais), avec la feuille `scripts/cv.css`.
 *
 * Le rendu passe par Chrome en mode impression : les polices (Syne, Ranade,
 * Spline Sans Mono) sont chargées comme sur le site, puis chaque page A4 est
 * exportée avec ses fonds et ses liens cliquables.
 *
 * Usage : `npm run cv`
 * Navigateur : `CHROME_BIN=/chemin/vers/chrome npm run cv` pour en imposer un.
 */
import { existsSync, readdirSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

import puppeteer from 'puppeteer-core'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

/** Une entrée par langue : la source imprimable et le PDF public. */
const jobs = [
  { label: 'français', source: 'scripts/cv-source.html', output: 'public/cv.pdf' },
  { label: 'anglais', source: 'scripts/cv-source-en.html', output: 'public/cv-en.pdf' },
]

/** Cherche un Chrome utilisable : variable d'environnement, puis caches locaux. */
function findBrowser() {
  if (process.env.CHROME_BIN) return process.env.CHROME_BIN

  const fixed = [
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
    '/usr/bin/google-chrome',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  ]
  const known = fixed.find((candidate) => existsSync(candidate))
  if (known) return known

  const caches = [
    path.join(process.env.HOME ?? '', '.cache/puppeteer'),
    path.join(process.env.HOME ?? '', '.cache/ms-playwright'),
  ]
  const names = new Set(['chrome', 'chrome-headless-shell', 'Chromium'])

  for (const cache of caches) {
    if (!existsSync(cache)) continue
    for (const entry of readdirSync(cache, { recursive: true, withFileTypes: true })) {
      if (entry.isFile() && names.has(entry.name)) {
        return path.join(entry.parentPath, entry.name)
      }
    }
  }

  return null
}

const browserPath = findBrowser()
if (!browserPath) {
  console.error(
    'Chrome introuvable. Définissez CHROME_BIN, ou installez un navigateur local :\n' +
      '  npx @puppeteer/browsers install chrome-headless-shell@stable',
  )
  process.exit(1)
}

const browser = await puppeteer.launch({
  executablePath: browserPath,
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--force-color-profile=srgb'],
})

try {
  for (const job of jobs) {
    const page = await browser.newPage()
    await page.goto(pathToFileURL(path.join(root, job.source)).href, { waitUntil: 'networkidle0' })
    await page.evaluate(() => document.fonts.ready)

    // Garde-fou : chaque CV doit tenir sur une seule page A4 (297 mm = 1122,5 px à 96 dpi).
    const height = await page.evaluate(() => {
      const sheet = document.querySelector('.page')
      return sheet ? sheet.getBoundingClientRect().height : 0
    })
    const a4Height = (297 * 96) / 25.4
    if (height > a4Height + 1) {
      throw new Error(
        `Le CV ${job.label} dépasse une page A4 (${Math.round(height)} px pour ` +
          `${Math.round(a4Height)} px). Réduisez le contenu de ${job.source}.`,
      )
    }

    await page.pdf({
      path: path.join(root, job.output),
      format: 'A4',
      printBackground: true,
      preferCSSPageSize: true,
      margin: { top: 0, right: 0, bottom: 0, left: 0 },
    })
    await page.close()
    console.log(`CV ${job.label} généré : ${job.output}`)
  }
} finally {
  await browser.close()
}
