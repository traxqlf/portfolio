#!/usr/bin/env node
/**
 * Génère le dossier BTS d'une page depuis `scripts/bts-source.html` et
 * `scripts/bts.css`, avec les polices auto-hébergées Syne et Ranade.
 *
 * Usage : `npm run bts`
 * Navigateur : `CHROME_BIN=/chemin/vers/chrome npm run bts` pour en imposer un.
 */
import { existsSync, readdirSync } from 'node:fs'
import { readFile, rename, unlink, writeFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import path from 'node:path'

import puppeteer from 'puppeteer-core'

import { btsJob, manifestFile, root } from './bts-config.mjs'
import { writeBtsManifest } from './bts-manifest.mjs'

const contentTypes = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.woff2': 'font/woff2',
}

const servedRoots = ['scripts', 'public/fonts'].map((dir) => path.join(root, dir) + path.sep)

/** Sert le dépôt sur 127.0.0.1 pour charger les polices en HTTP. */
function startServer() {
  const server = createServer(async (request, response) => {
    const pathname = decodeURIComponent(new URL(request.url ?? '/', 'http://localhost').pathname)
    const file = path.join(root, pathname)
    const hasDotfile = pathname.split('/').some((part) => part.startsWith('.'))

    if (hasDotfile || !servedRoots.some((prefix) => file.startsWith(prefix))) {
      response.writeHead(403).end()
      return
    }

    try {
      const body = await readFile(file)
      response.writeHead(200, {
        'Content-Type': contentTypes[path.extname(file)] ?? 'application/octet-stream',
      })
      response.end(body)
    } catch {
      response.writeHead(404).end()
    }
  })

  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => resolve(server))
  })
}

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
    path.join(root, 'chrome-headless-shell'),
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

const output = path.join(root, btsJob.output)
const backup = existsSync(output) ? await readFile(output) : null
const temporary = path.join(root, 'public', `.${path.basename(btsJob.output)}.${process.pid}.tmp`)

const server = await startServer()
const port = server.address().port
let browser = null
let succeeded = false

try {
  browser = await puppeteer.launch({
    executablePath: browserPath,
    args: [
      '--no-sandbox',
      '--disable-dev-shm-usage',
      '--force-color-profile=srgb',
      '--no-proxy-server',
    ],
  })

  const page = await browser.newPage()
  try {
    await page.goto(`http://127.0.0.1:${port}/${btsJob.source}`, { waitUntil: 'networkidle0' })
    await page.evaluate(() => document.fonts.ready)

    const height = await page.evaluate(() => {
      const sheet = document.querySelector('.page')
      return sheet ? sheet.getBoundingClientRect().height : 0
    })
    if (height === 0) {
      throw new Error(`La feuille .page est introuvable dans ${btsJob.source} : export annulé.`)
    }

    // Les textes monospace utilisent la pile système : seule Syne et Ranade
    // sont chargées depuis `public/fonts`.
    const fonts = await page.evaluate(() => ({
      syne: document.fonts.check('800 12pt Syne'),
      ranade: document.fonts.check('400 7pt Ranade'),
    }))
    const missingFonts = Object.entries(fonts)
      .filter(([, loaded]) => !loaded)
      .map(([name]) => name)
    if (missingFonts.length > 0) {
      throw new Error(
        `Polices non chargées pour le dossier BTS (${missingFonts.join(', ')}) : export annulé.`,
      )
    }

    const a4Height = (297 * 96) / 25.4
    if (height > a4Height + 0.5) {
      throw new Error(
        `Le dossier BTS dépasse une page A4 (${height.toFixed(1)} px pour ` +
          `${a4Height.toFixed(1)} px). Réduisez le contenu de ${btsJob.source}.`,
      )
    }

    await page.pdf({
      path: temporary,
      format: 'A4',
      printBackground: true,
      preferCSSPageSize: true,
      margin: { top: 0, right: 0, bottom: 0, left: 0 },
    })

    const pdf = await readFile(temporary)
    const pageCount = (pdf.toString('latin1').match(/\/Type\s*\/Page\b/g) ?? []).length
    if (pageCount !== 1) {
      throw new Error(
        `Le dossier BTS exporté fait ${pageCount} pages au lieu d'une seule : export annulé.`,
      )
    }

    await rename(temporary, output)
    succeeded = true
    console.log(
      `Dossier BTS généré : ${btsJob.output} (${Math.round(height)} px sur ${Math.round(a4Height)} px).`,
    )
  } finally {
    await page.close()
  }
} finally {
  if (!succeeded) {
    if (backup === null) await unlink(output).catch(() => {})
    else await writeFile(output, backup)
    await unlink(temporary).catch(() => {})
  }
  await browser?.close()
  await new Promise((resolve) => server.close(resolve))
}

await writeBtsManifest()
console.log(`Empreinte du dossier BTS écrite : ${manifestFile}`)
