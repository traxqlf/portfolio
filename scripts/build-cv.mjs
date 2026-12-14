#!/usr/bin/env node
/**
 * Génère les deux CV PDF à partir de `scripts/cv-source.html` (français) et
 * `scripts/cv-source-en.html` (anglais), avec la feuille `scripts/cv.css`.
 *
 * Le rendu passe par Chrome en mode impression : les polices (Syne, Ranade,
 * Spline Sans Mono) sont chargées comme sur le site, puis chaque page A4 est
 * exportée avec ses fonds et ses liens cliquables.
 *
 * Les sources sont servies par un petit serveur HTTP local : les polices
 * auto-hébergées se chargent ainsi comme sur le site, sans blocage CORS en
 * `file://`.
 *
 * Usage : `npm run cv`
 * Navigateur : `CHROME_BIN=/chemin/vers/chrome npm run cv` pour en imposer un.
 */
import { existsSync, readdirSync } from 'node:fs'
import { readFile, rename, unlink, writeFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import path from 'node:path'

import puppeteer from 'puppeteer-core'
import QRCode from 'qrcode'

import { cvJobs, manifestFile, qrJobs, root } from './cv-config.mjs'
import { writeCvManifest } from './cv-manifest.mjs'

/** Types servis au navigateur : HTML, CSS, polices et images du CV. */
const contentTypes = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.woff2': 'font/woff2',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
}

/** Seuls les sources du CV et les polices locales sont servis. */
const servedRoots = ['scripts', 'public/fonts'].map((dir) => path.join(root, dir) + path.sep)

/** Sert le dépôt sur 127.0.0.1 pour que les polices passent par HTTP. */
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

  // Le binaire local installé par `npx @puppeteer/browsers` porte le nom du
  // paquet dans son dossier de version ; la recherche récursive le trouve.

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

// Les anciens fichiers sont gardés en mémoire. En cas d'échec (Chrome, police,
// page trop longue), QR et PDF sont restaurés : aucun état à moitié généré.
const qrBackups = new Map()
const pdfBackups = new Map()
for (const job of qrJobs) {
  const file = path.join(root, job.output)
  qrBackups.set(file, existsSync(file) ? await readFile(file) : null)
}
for (const job of cvJobs) {
  const file = path.join(root, job.output)
  pdfBackups.set(file, existsSync(file) ? await readFile(file) : null)
}

const server = await startServer()
const port = server.address().port
const temporaryPdfs = []
let browser = null
let succeeded = false

try {
  // Le navigateur est lancé avant toute écriture. S'il manque une bibliothèque
  // système, les QR et PDF livrés restent intacts.
  browser = await puppeteer.launch({
    executablePath: browserPath,
    args: [
      '--no-sandbox',
      '--disable-dev-shm-usage',
      '--force-color-profile=srgb',
      // Un proxy système ne doit pas intercepter le serveur local des polices.
      '--no-proxy-server',
    ],
  })

  // Le QR est une source du PDF : il est régénéré avant chaque page, jamais
  // réutilisé à l'aveugle. Les fichiers restent dans scripts/ pour le rendu.
  for (const job of qrJobs) {
    await QRCode.toFile(path.join(root, job.output), job.url, {
      type: 'png',
      width: 512,
      margin: 2,
      errorCorrectionLevel: 'M',
      color: { dark: '#000000', light: '#ffffff' },
    })
    console.log(`QR ${job.label} généré : ${job.output} (${job.url})`)
  }

  for (const job of cvJobs) {
    const page = await browser.newPage()
    try {
      await page.goto(`http://127.0.0.1:${port}/${job.source}`, { waitUntil: 'networkidle0' })
      await page.evaluate(() => document.fonts.ready)

      // Garde-fou : chaque CV doit tenir sur une page A4 (297 mm = 1122,5 px à 96 dpi).
      const height = await page.evaluate(() => {
        const sheet = document.querySelector('.page')
        return sheet ? sheet.getBoundingClientRect().height : 0
      })
      if (height === 0) {
        throw new Error(`La feuille .page est introuvable dans ${job.source} : export annulé.`)
      }

      // Sans cette vérification, une police manquante produirait un CV en Arial
      // sans que rien ne le signale.
      const fonts = await page.evaluate(() => ({
        syne: document.fonts.check('800 12pt Syne'),
        ranade: document.fonts.check('400 8.6pt Ranade'),
        spline: document.fonts.check('500 6.6pt "Spline Sans Mono"'),
      }))
      const missingFonts = Object.entries(fonts)
        .filter(([, loaded]) => !loaded)
        .map(([name]) => name)
      if (missingFonts.length > 0) {
        throw new Error(
          `Polices non chargées pour le CV ${job.label} (${missingFonts.join(', ')}) : export annulé.`,
        )
      }

      const a4Height = (297 * 96) / 25.4
      if (height > a4Height + 1) {
        throw new Error(
          `Le CV ${job.label} dépasse une page A4 (${Math.round(height)} px pour ` +
            `${Math.round(a4Height)} px). Réduisez le contenu de ${job.source}.`,
        )
      }

      // Écriture dans un fichier temporaire, puis remplacement en bloc : un
      // export interrompu ne laisse jamais un PDF à moitié écrit à la place
      // d'un ancien fichier valide.
      const output = path.join(root, job.output)
      const temporary = path.join(
        root,
        'public',
        `.${path.basename(job.output)}.${process.pid}.tmp`,
      )
      await page.pdf({
        path: temporary,
        format: 'A4',
        printBackground: true,
        preferCSSPageSize: true,
        margin: { top: 0, right: 0, bottom: 0, left: 0 },
      })
      temporaryPdfs.push({ temporary, output, label: job.label })
    } finally {
      await page.close()
    }
  }

  // Toutes les pages sont prêtes : les PDF finaux basculent ensemble.
  for (const pdf of temporaryPdfs) await rename(pdf.temporary, pdf.output)
  for (const pdf of temporaryPdfs) console.log(`CV ${pdf.label} généré : ${pdf.output}`)
  succeeded = true
} finally {
  if (!succeeded) {
    for (const [file, content] of qrBackups) {
      if (content === null) await unlink(file).catch(() => {})
      else await writeFile(file, content)
    }
    for (const [file, content] of pdfBackups) {
      if (content === null) await unlink(file).catch(() => {})
      else await writeFile(file, content)
    }
    for (const pdf of temporaryPdfs) await unlink(pdf.temporary).catch(() => {})
  }

  await browser?.close()
  await new Promise((resolve) => server.close(resolve))
}

await writeCvManifest()
console.log(`Empreinte des CV écrite : ${manifestFile}`)
