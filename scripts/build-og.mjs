import { existsSync, readdirSync } from 'node:fs'
import { readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import puppeteer from 'puppeteer-core'

import { portfolioData } from '../src/data/portfolio.ts'
import { SITE_URL } from '../src/lib/share.ts'

/*
 * Cartes Open Graph des fiches projet, rendues depuis les données du
 * portfolio. Un titre ou une description modifiés dans portfolio.ts changent
 * la carte au prochain build : plus d'image figée à côté du texte.
 *
 * Le rendu utilise le Chrome headless du dépôt (version fixe) pour que deux
 * machines produisent les mêmes pixels. Si aucun navigateur ne démarre, les
 * cartes déjà livrées restent en place et le build continue ; `npm run og`
 * (option `--required`) rend l'échec bloquant.
 */

const root = fileURLToPath(new URL('..', import.meta.url))
const OUTPUT_DIR = path.join(root, 'public/og/projects')
const WIDTH = 1200
const HEIGHT = 630
const YEAR = new Date().getFullYear()

const ACCENTS = {
  emerald: '#34d399',
  blue: '#60a5fa',
  teal: '#2dd4bf',
  sky: '#38bdf8',
}

function escapeHtml(value) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

async function fontDataUri(file) {
  const bytes = await readFile(path.join(root, 'public/fonts', file))
  return `data:font/woff2;base64,${bytes.toString('base64')}`
}

async function imageDataUri(publicPath) {
  const bytes = await readFile(path.join(root, 'public', publicPath.replace(/^\//, '')))
  const mime = /\.png$/i.test(publicPath) ? 'image/png' : 'image/jpeg'
  return `data:${mime};base64,${bytes.toString('base64')}`
}

function browsers() {
  const candidates = []
  if (process.env.CHROME_BIN) candidates.push(process.env.CHROME_BIN)

  // Le Chromium de Playwright est celui que la CI installe : même version
  // locale et distante, donc les cartes commitées restent identiques.
  const names = new Set(['chrome', 'chrome-headless-shell', 'Chromium'])
  const cached = []
  for (const cache of [
    path.join(process.env.HOME ?? '', '.cache/ms-playwright'),
    path.join(process.env.HOME ?? '', '.cache/puppeteer'),
  ]) {
    if (!existsSync(cache)) continue
    for (const entry of readdirSync(cache, { recursive: true, withFileTypes: true })) {
      if (entry.isFile() && names.has(entry.name)) {
        cached.push(path.join(entry.parentPath, entry.name))
      }
    }
  }

  // Même binaire local et en CI : le Chromium complet de Playwright d'abord,
  // puis le headless shell, quel que soit l'ordre du système de fichiers.
  const rank = (value) => {
    const normalized = value.replaceAll('\\', '/')
    if (normalized.includes('/ms-playwright/chromium-')) return 0
    if (normalized.includes('/ms-playwright/chromium_headless_shell')) return 1
    if (normalized.includes('/ms-playwright/')) return 2
    return 3
  }
  cached.sort((a, b) => rank(a) - rank(b) || a.localeCompare(b))
  candidates.push(...cached)

  // Repli : binaire du dépôt, puis Chrome du système.
  const vendored = path.join(root, 'chrome-headless-shell')
  if (existsSync(vendored)) {
    const names = new Set(['chrome-headless-shell'])
    for (const entry of readdirSync(vendored, { recursive: true, withFileTypes: true })) {
      if (entry.isFile() && names.has(entry.name)) {
        candidates.push(path.join(entry.parentPath, entry.name))
      }
    }
  }

  for (const fixed of [
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
    '/usr/bin/google-chrome',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  ]) {
    if (existsSync(fixed)) candidates.push(fixed)
  }

  return candidates
}

async function launchBrowser() {
  const failures = []
  for (const executablePath of browsers()) {
    try {
      return await puppeteer.launch({
        executablePath,
        args: [
          '--no-sandbox',
          '--disable-dev-shm-usage',
          '--force-color-profile=srgb',
          '--font-render-hinting=none',
          '--no-proxy-server',
        ],
      })
    } catch (error) {
      failures.push(`${executablePath} : ${String(error.message).split('\n')[0]}`)
    }
  }

  throw new Error(`Aucun Chrome utilisable.\n${failures.join('\n')}`)
}

function titleSize(title) {
  if (title.length <= 6) return 84
  if (title.length <= 9) return 76
  if (title.length <= 12) return 68
  return 56
}

function frameMarkup(project, image) {
  const title = escapeHtml(project.title)

  if (project.frame === 'phone') {
    return `<div class="phone"><div class="screen"><img src="${image}" alt=""></div></div>`
  }

  const portrait = Boolean(project.portrait)
  return `<div class="window ${portrait ? 'window--portrait' : ''}">
    <div class="bar"><i class="light light--red"></i><i class="light light--amber"></i><i class="light light--green"></i><span class="window-title">${title}</span></div>
    <img src="${image}" alt="">
  </div>`
}

function cardHtml({ project, locale, index, image, fonts }) {
  const data = portfolioData[locale]
  const copy = data.projects
  const accent = ACCENTS[project.accentColor] ?? ACCENTS.blue
  const title = escapeHtml(project.title)
  const titleHtml = project.title.endsWith('.')
    ? `${escapeHtml(project.title.slice(0, -1))}<span class="dot">.</span>`
    : title
  const pill = project.stack.includes('PWA')
    ? locale === 'en'
      ? 'Web app (PWA)'
      : 'Application web (PWA)'
    : copy.categories[project.category]
  const eyebrow = `${copy.caseStudyLabel} · ${String(index + 1).padStart(2, '0')}`

  return `<!doctype html>
<html lang="${locale}">
<head>
<meta charset="utf-8">
<style>
@font-face { font-family: 'Syne'; font-style: normal; font-weight: 600 800; src: url('${fonts.syne}') format('woff2'); }
@font-face { font-family: 'Spline Sans Mono'; font-style: normal; font-weight: 400 600; src: url('${fonts.mono}') format('woff2'); }
@font-face { font-family: 'Ranade'; font-style: normal; font-weight: 100 700; src: url('${fonts.ranade}') format('woff2'); }
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body { width: ${WIDTH}px; height: ${HEIGHT}px; overflow: hidden; background: #05070b; color: #f8fafc; }
body { font-family: 'Ranade', sans-serif; -webkit-font-smoothing: antialiased; }
.card { position: relative; width: ${WIDTH}px; height: ${HEIGHT}px; padding: 54px 60px 46px; overflow: hidden; }
.grid { position: absolute; inset: 0; background-image: linear-gradient(rgba(255,255,255,.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.05) 1px, transparent 1px); background-size: 30px 30px; -webkit-mask-image: radial-gradient(circle at 50% 45%, #000 20%, transparent 88%); }
.glow { position: absolute; inset: 0; background: radial-gradient(circle at 78% 16%, ${accent}30, transparent 58%), radial-gradient(circle at 4% 100%, ${accent}14, transparent 45%); }
header { position: relative; z-index: 3; display: flex; align-items: center; justify-content: space-between; }
.brand { display: flex; align-items: center; gap: 18px; }
.logo { display: grid; place-items: center; width: 46px; height: 46px; border-radius: 13px; background: linear-gradient(145deg, #3b82f6, #2563eb); font-family: 'Syne', sans-serif; font-weight: 800; font-size: 19px; letter-spacing: -.02em; }
.brand span { font-family: 'Spline Sans Mono', monospace; font-size: 14px; letter-spacing: .32em; color: #cbd5e1; }
.meta { font-family: 'Spline Sans Mono', monospace; font-size: 13px; letter-spacing: .24em; text-transform: uppercase; color: #94a3b8; }
.copy { position: absolute; z-index: 3; left: 60px; top: 152px; width: 570px; }
.eyebrow { font-family: 'Spline Sans Mono', monospace; font-size: 15px; letter-spacing: .3em; text-transform: uppercase; color: ${accent}; margin-bottom: 18px; }
h1 { font-family: 'Syne', sans-serif; font-weight: 800; font-size: ${titleSize(project.title)}px; line-height: .98; letter-spacing: -.03em; color: #f8fafc; }
h1 .dot { color: #60a5fa; }
.pill { display: inline-block; margin-top: 20px; padding: 8px 16px; border: 1px solid ${accent}66; border-radius: 999px; background: ${accent}14; color: ${accent}; font-family: 'Spline Sans Mono', monospace; font-size: 14px; letter-spacing: .04em; }
.desc { margin-top: 22px; max-width: 560px; font-size: 22px; line-height: 1.38; color: #cbd5e1; display: -webkit-box; -webkit-line-clamp: 5; -webkit-box-orient: vertical; overflow: hidden; }
.visual { position: absolute; z-index: 2; right: 60px; top: 88px; bottom: 74px; width: 480px; display: flex; align-items: center; justify-content: center; }
.phone { width: 250px; height: 466px; padding: 9px; border-radius: 40px; border: 1px solid #2a2f3a; background: #14171d; box-shadow: 0 30px 80px rgba(0,0,0,.55); }
.phone .screen { width: 100%; height: 100%; overflow: hidden; border-radius: 32px; background: #0b0e13; }
.phone img { width: 100%; height: 100%; object-fit: cover; object-position: top; }
.window { width: 470px; overflow: hidden; border-radius: 16px; border: 1px solid #2a2f3a; background: #0d1017; box-shadow: 0 30px 80px rgba(0,0,0,.55); }
.window--portrait { width: 322px; }
.bar { display: flex; align-items: center; gap: 7px; height: 34px; padding: 0 14px; border-bottom: 1px solid #232833; background: #12151c; }
.light { width: 9px; height: 9px; border-radius: 50%; }
.light--red { background: #ff5f57; }
.light--amber { background: #febc2e; }
.light--green { background: #28c840; }
.window-title { margin-left: 10px; font-family: 'Spline Sans Mono', monospace; font-size: 10px; letter-spacing: .08em; color: #64748b; }
.window img { display: block; width: 100%; aspect-ratio: ${project.portrait ? '3 / 4' : '470 / 380'}; object-fit: cover; object-position: top; }
footer { position: absolute; z-index: 1; left: 60px; right: 60px; bottom: 46px; display: flex; align-items: center; justify-content: space-between; padding-top: 20px; border-top: 1px solid rgba(255,255,255,.1); font-family: 'Spline Sans Mono', monospace; font-size: 14px; color: #94a3b8; }
footer strong { font-weight: 500; color: #e2e8f0; }
</style>
</head>
<body>
<div class="card">
  <div class="grid"></div>
  <div class="glow"></div>
  <header>
    <div class="brand"><div class="logo">TR</div><span>PORTFOLIO</span></div>
    <div class="meta">${escapeHtml(data.profile.location)} · ${YEAR}</div>
  </header>
  <div class="copy">
    <p class="eyebrow">${escapeHtml(eyebrow)}</p>
    <h1>${titleHtml}</h1>
    <span class="pill">${escapeHtml(pill)}</span>
    <p class="desc">${escapeHtml(project.description)}</p>
  </div>
  <div class="visual">${frameMarkup(project, image)}</div>
  <footer><span><strong>${escapeHtml(data.profile.name)}</strong> · ${escapeHtml(data.profile.role)}</span><span>${escapeHtml(new URL(SITE_URL).host)}</span></footer>
</div>
</body>
</html>`
}

function pngSize(bytes) {
  const isPng = bytes.subarray(1, 4).toString('ascii') === 'PNG'
  if (!isPng || bytes.length < 24) return null
  return { width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) }
}

const jobs = []
for (const locale of ['fr', 'en']) {
  portfolioData[locale].projects.items.forEach((project, index) => {
    jobs.push({
      project,
      locale,
      index,
      file: path.join(OUTPUT_DIR, `${project.id}-${locale}.png`),
    })
  })
}

let browser = null
const backups = new Map()

try {
  const fonts = {
    syne: await fontDataUri('syne-latin.woff2'),
    mono: await fontDataUri('spline-latin.woff2'),
    ranade: await fontDataUri('ranade.woff2'),
  }

  for (const job of jobs) {
    backups.set(job.file, existsSync(job.file) ? await readFile(job.file) : null)
  }

  browser = await launchBrowser()
  const page = await browser.newPage()
  await page.setViewport({ width: WIDTH, height: HEIGHT, deviceScaleFactor: 1 })

  const rendered = []
  for (const job of jobs) {
    const image = await imageDataUri(job.project.image)
    await page.setContent(cardHtml({ ...job, image, fonts }), { waitUntil: 'load' })
    await page.evaluate(async () => {
      await document.fonts.ready
      await Promise.all([...document.images].map((img) => img.decode().catch(() => {})))
    })

    const bytes = Buffer.from(await page.screenshot({ type: 'png' }))
    const size = pngSize(bytes)
    if (size?.width !== WIDTH || size?.height !== HEIGHT) {
      throw new Error(`Carte ${job.file} : ${size?.width} × ${size?.height} au lieu de ${WIDTH} × ${HEIGHT}`)
    }
    rendered.push({ file: job.file, bytes })
  }

  for (const { file, bytes } of rendered) {
    await writeFile(file, bytes)
  }

  console.log(`${rendered.length} cartes Open Graph générées dans public/og/projects.`)
} catch (error) {
  // Aucun état à moitié écrit : les cartes précédentes sont restaurées.
  for (const [file, bytes] of backups) {
    if (bytes) await writeFile(file, bytes)
  }

  const required = process.argv.includes('--required')
  const message = `Cartes Open Graph non générées : ${String(error.message).split('\n')[0]}`
  if (required) {
    console.error(message)
    process.exitCode = 1
  } else {
    console.warn(`${message}\nLes cartes déjà présentes sont conservées.`)
  }
} finally {
  await browser?.close()
}
