import { existsSync, readdirSync } from 'node:fs'
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import puppeteer from 'puppeteer-core'

import { portfolioData } from '../src/data/portfolio.ts'
import { notesMeta, notesUi } from '../src/data/notesMeta.ts'
import { SITE_URL } from '../src/lib/share.ts'
import { writeOgManifest } from './og-manifest.mjs'

/*
 * Cartes Open Graph des fiches projet, des notes et de l'index des notes,
 * rendues depuis les données du portfolio. Un titre ou une description
 * modifiés changent la carte au prochain rendu : plus d'image figée à côté du
 * texte.
 *
 * Le rendu utilise le Chrome headless du dépôt (version fixe). Les polices
 * sont chargées explicitement et contrôlées avant la capture : une police
 * manquante ne doit pas produire une carte en repli. Si aucun navigateur ne
 * démarre, les cartes déjà livrées restent en place et le build continue ;
 * `npm run og` (option `--required`) rend l'échec bloquant. `SKIP_OG=1` saute
 * le rendu sans navigateur, pour un build qui vérifie seulement le manifeste.
 */

const root = fileURLToPath(new URL('..', import.meta.url))
const OUTPUT_DIR = path.join(root, 'public/og/projects')
const NOTES_OUTPUT_DIR = path.join(root, 'public/og/notes')
const WIDTH = 1200
const HEIGHT = 630
const YEAR = new Date().getFullYear()

const ACCENTS = {
  emerald: '#34d399',
  blue: '#60a5fa',
  teal: '#2dd4bf',
  sky: '#38bdf8',
  amber: '#fbbf24',
}

const NOTE_ACCENTS = {
  'tbt-mobile': ACCENTS.emerald,
  csp: ACCENTS.blue,
  accessibilite: ACCENTS.teal,
}

const NOTE_COPY = {
  fr: {
    note: 'Note technique',
    updated: 'Mis à jour le',
    minutes: 'min de lecture',
    minShort: 'min',
    keywords: 'Mots-clés',
    contents: 'Sommaire',
    rss: 'Flux RSS',
  },
  en: {
    note: 'Technical note',
    updated: 'Updated on',
    minutes: 'min read',
    minShort: 'min',
    keywords: 'Keywords',
    contents: 'Contents',
    rss: 'RSS feed',
  },
}

const noteDateFormatters = {
  fr: new Intl.DateTimeFormat('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }),
  en: new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }),
}

function formatNoteDate(value, locale) {
  return noteDateFormatters[locale].format(new Date(`${value}T12:00:00Z`))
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

  return `<div class="window">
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
.bar { display: flex; align-items: center; gap: 7px; height: 34px; padding: 0 14px; border-bottom: 1px solid #232833; background: #12151c; }
.light { width: 9px; height: 9px; border-radius: 50%; }
.light--red { background: #ff5f57; }
.light--amber { background: #febc2e; }
.light--green { background: #28c840; }
.window-title { margin-left: 10px; font-family: 'Spline Sans Mono', monospace; font-size: 10px; letter-spacing: .08em; color: #64748b; }
.window img { display: block; width: 100%; aspect-ratio: 470 / 380; object-fit: cover; object-position: top; }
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

function noteCss(fonts, accent, extra) {
  return `
@font-face { font-family: 'Syne'; font-style: normal; font-weight: 600 800; src: url('${fonts.syne}') format('woff2'); }
@font-face { font-family: 'Spline Sans Mono'; font-style: normal; font-weight: 400 600; src: url('${fonts.mono}') format('woff2'); }
@font-face { font-family: 'Ranade'; font-style: normal; font-weight: 100 700; src: url('${fonts.ranade}') format('woff2'); }
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body { width: ${WIDTH}px; height: ${HEIGHT}px; overflow: hidden; background: #05070b; color: #f8fafc; }
body { font-family: 'Ranade', sans-serif; -webkit-font-smoothing: antialiased; }
.card { position: relative; width: ${WIDTH}px; height: ${HEIGHT}px; overflow: hidden; }
.grid { position: absolute; inset: 0; background-image: linear-gradient(rgba(255,255,255,.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.05) 1px, transparent 1px); background-size: 30px 30px; -webkit-mask-image: radial-gradient(circle at 50% 45%, #000 20%, transparent 88%); }
.glow { position: absolute; inset: 0; background: radial-gradient(circle at 82% 24%, ${accent}38, transparent 56%), radial-gradient(circle at 2% 100%, ${accent}16, transparent 46%); }
header { position: relative; z-index: 3; display: flex; align-items: center; justify-content: space-between; padding: 54px 60px 0; }
.brand { display: flex; align-items: center; gap: 18px; }
.logo { display: grid; place-items: center; width: 46px; height: 46px; border-radius: 13px; background: linear-gradient(145deg, #3b82f6, #2563eb); font-family: 'Syne', sans-serif; font-weight: 800; font-size: 19px; letter-spacing: -.02em; }
.brand span { font-family: 'Spline Sans Mono', monospace; font-size: 14px; letter-spacing: .32em; color: #cbd5e1; }
.meta { font-family: 'Spline Sans Mono', monospace; font-size: 13px; letter-spacing: .24em; text-transform: uppercase; color: #94a3b8; }
.copy { position: absolute; z-index: 3; left: 60px; top: 140px; width: 650px; }
.eyebrow { font-family: 'Spline Sans Mono', monospace; font-size: 14px; letter-spacing: .24em; text-transform: uppercase; color: ${accent}; margin-bottom: 16px; }
h1 { font-family: 'Syne', sans-serif; font-weight: 800; line-height: 1.02; letter-spacing: -.03em; color: #f8fafc; max-width: 640px; }
.desc { margin-top: 18px; max-width: 590px; font-size: 20px; line-height: 1.42; color: #cbd5e1; display: -webkit-box; -webkit-line-clamp: 4; -webkit-box-orient: vertical; overflow: hidden; }
.copy-meta { margin-top: 18px; display: flex; align-items: center; gap: 10px; font-family: 'Spline Sans Mono', monospace; font-size: 13px; letter-spacing: .03em; color: #94a3b8; }
.meta-dot { width: 6px; height: 6px; border-radius: 50%; background: ${accent}; flex: none; }
.sheet { position: absolute; z-index: 2; right: 60px; top: 98px; width: 400px; height: 432px; overflow: hidden; border-radius: 22px; border: 1px solid #232b39; background: linear-gradient(160deg, #0d1420 0%, #090e17 65%, #070b12 100%); box-shadow: 0 34px 80px rgba(0,0,0,.55); display: flex; flex-direction: column; }
.sheet-bar { display: flex; align-items: center; gap: 7px; height: 40px; padding: 0 16px; border-bottom: 1px solid #1c2430; background: rgba(18, 24, 35, .75); flex: none; }
.light { width: 9px; height: 9px; border-radius: 50%; }
.light--red { background: #ff5f57; }
.light--amber { background: #febc2e; }
.light--green { background: #28c840; }
.sheet-path { margin-left: 10px; font-family: 'Spline Sans Mono', monospace; font-size: 10.5px; letter-spacing: .05em; color: #64748b; }
.sheet-body { position: relative; flex: 1; min-height: 0; padding: 22px 24px 20px; display: flex; flex-direction: column; }
.sheet-label { position: relative; z-index: 1; font-family: 'Spline Sans Mono', monospace; font-size: 10.5px; letter-spacing: .2em; text-transform: uppercase; color: #7f8da3; }
.sheet-rule { height: 1px; background: rgba(255,255,255,.08); margin-bottom: 14px; }
footer { position: absolute; z-index: 3; left: 60px; right: 60px; bottom: 46px; display: flex; align-items: center; justify-content: space-between; padding-top: 20px; border-top: 1px solid rgba(255,255,255,.1); font-family: 'Spline Sans Mono', monospace; font-size: 14px; color: #94a3b8; }
footer strong { font-weight: 500; color: #e2e8f0; }
${extra}
`
}

function cardChrome(locale) {
  const data = portfolioData[locale]
  return {
    header: `<header>
    <div class="brand"><div class="logo">TR</div><span>PORTFOLIO</span></div>
    <div class="meta">${escapeHtml(data.profile.location)} · ${YEAR}</div>
  </header>`,
    footer: `<footer><span><strong>${escapeHtml(data.profile.name)}</strong> · ${escapeHtml(data.profile.role)}</span><span>${escapeHtml(new URL(SITE_URL).host)}</span></footer>`,
  }
}

function noteTitleSize(title) {
  if (title.length <= 24) return 64
  if (title.length <= 35) return 58
  if (title.length <= 46) return 52
  return 47
}

function noteCardHtml({ note, locale, index, fonts }) {
  const accent = NOTE_ACCENTS[note.id] ?? ACCENTS.blue
  const copy = NOTE_COPY[locale]
  const chrome = cardChrome(locale)
  const number = String(index + 1).padStart(2, '0')
  const date = formatNoteDate(note.date, locale)
  const pathLabel = `/${locale === 'en' ? 'en/' : ''}notes/${note.id}/`
  const keywords = note.keywords
    .slice(0, 6)
    .map((keyword) => `<span class="kw">${escapeHtml(keyword)}</span>`)
    .join('')
  const extra = `
h1 { font-size: ${noteTitleSize(note.title)}px; }
.sheet-index { position: absolute; right: 14px; bottom: 82px; font-family: 'Syne', sans-serif; font-weight: 800; font-size: 138px; line-height: 1; letter-spacing: -.07em; color: ${accent}16; pointer-events: none; }
.keywords { position: relative; z-index: 1; margin-top: 12px; display: flex; flex-wrap: wrap; gap: 8px; align-content: flex-start; }
.kw { padding: 7px 11px; border-radius: 9px; border: 1px solid ${accent}40; background: ${accent}12; color: ${accent}; font-family: 'Spline Sans Mono', monospace; font-size: 12.5px; letter-spacing: .01em; white-space: nowrap; }
.lines { position: relative; z-index: 1; margin-top: 24px; display: flex; flex-direction: column; gap: 11px; }
.line { height: 7px; border-radius: 999px; background: rgba(255,255,255,.07); }
.line:nth-child(1) { width: 94%; }
.line:nth-child(2) { width: 82%; }
.line:nth-child(3) { width: 88%; }
.line:nth-child(4) { width: 64%; }
.line:nth-child(5) { width: 74%; }
.sheet-rule { margin-top: auto; }
.sheet-foot { position: relative; z-index: 1; display: flex; align-items: flex-end; justify-content: space-between; }
.reading { display: flex; align-items: baseline; gap: 9px; }
.reading strong { font-family: 'Syne', sans-serif; font-weight: 800; font-size: 46px; line-height: .9; letter-spacing: -.04em; color: #f8fafc; }
.reading span { max-width: 82px; font-size: 15px; line-height: 1.25; color: #94a3b8; }
.sheet-date { text-align: right; font-family: 'Spline Sans Mono', monospace; font-size: 11px; line-height: 1.55; letter-spacing: .03em; color: #94a3b8; }
`
  return `<!doctype html>
<html lang="${locale}">
<head>
<meta charset="utf-8">
<style>${noteCss(fonts, accent, extra)}</style>
</head>
<body>
<div class="card">
  <div class="grid"></div>
  <div class="glow"></div>
  ${chrome.header}
  <div class="copy">
    <p class="eyebrow">${escapeHtml(copy.note)} · ${number}</p>
    <h1>${escapeHtml(note.title)}</h1>
    <p class="desc">${escapeHtml(note.description)}</p>
    <p class="copy-meta"><span class="meta-dot"></span><span>${escapeHtml(date)}</span></p>
  </div>
  <div class="sheet">
    <div class="sheet-bar">
      <i class="light light--red"></i><i class="light light--amber"></i><i class="light light--green"></i>
      <span class="sheet-path">${escapeHtml(pathLabel)}</span>
    </div>
    <div class="sheet-body">
      <span class="sheet-index" aria-hidden="true">${number}</span>
      <p class="sheet-label">${escapeHtml(copy.keywords)}</p>
      <div class="keywords">${keywords}</div>
      <div class="lines" aria-hidden="true"><span class="line"></span><span class="line"></span><span class="line"></span><span class="line"></span><span class="line"></span></div>
      <div class="sheet-rule"></div>
      <div class="sheet-foot">
        <div class="reading"><strong>${note.readingMinutes}</strong><span>${escapeHtml(copy.minutes)}</span></div>
        <div class="sheet-date">${escapeHtml(date)}</div>
      </div>
    </div>
  </div>
  ${chrome.footer}
</div>
</body>
</html>`
}

function notesIndexCardHtml({ locale, notes, fonts }) {
  const accent = ACCENTS.sky
  const copy = NOTE_COPY[locale]
  const ui = notesUi[locale]
  const chrome = cardChrome(locale)
  const updated = notes.reduce((latest, note) => (note.updatedAt > latest ? note.updatedAt : latest), '')
  const eyebrow =
    locale === 'en'
      ? `${notes.length} technical notes · FR / EN`
      : `${notes.length} notes techniques · FR / EN`
  const feedPath = locale === 'en' ? '/en/feed.xml' : '/feed.xml'
  const pathLabel = locale === 'en' ? '/en/notes/' : '/notes/'
  const rows = notes
    .map((note, index) => {
      const rowAccent = NOTE_ACCENTS[note.id] ?? ACCENTS.blue
      const rowDate = formatNoteDate(note.date, locale)
      return `<div class="row">
        <span class="row-num" style="color:${rowAccent}">${String(index + 1).padStart(2, '0')}</span>
        <div>
          <p class="row-title">${escapeHtml(note.title)}</p>
          <p class="row-meta">${escapeHtml(rowDate)} · ${note.readingMinutes} ${escapeHtml(copy.minShort)}</p>
        </div>
      </div>`
    })
    .join('\n')
  const extra = `
h1 { font-size: 68px; }
.sheet-list { position: relative; z-index: 1; margin-top: 6px; }
.row { display: grid; grid-template-columns: 26px minmax(0, 1fr); column-gap: 12px; padding: 11px 0; }
.row + .row { border-top: 1px solid rgba(255,255,255,.07); }
.row-num { padding-top: 3px; font-family: 'Spline Sans Mono', monospace; font-size: 12px; font-weight: 500; letter-spacing: .05em; }
.row-title { font-size: 16.5px; font-weight: 600; line-height: 1.28; color: #f8fafc; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.row-meta { margin-top: 5px; font-family: 'Spline Sans Mono', monospace; font-size: 10px; letter-spacing: .04em; color: #7f8da3; }
.sheet-foot { position: relative; z-index: 1; display: flex; align-items: center; gap: 8px; margin-top: auto; padding-top: 11px; border-top: 1px solid rgba(255,255,255,.08); font-family: 'Spline Sans Mono', monospace; font-size: 10px; letter-spacing: .05em; color: ${accent}; }
.feed-dot { width: 5px; height: 5px; border-radius: 50%; background: ${accent}; flex: none; }
.feed-path { color: #7f8da3; letter-spacing: .02em; }
`
  return `<!doctype html>
<html lang="${locale}">
<head>
<meta charset="utf-8">
<style>${noteCss(fonts, accent, extra)}</style>
</head>
<body>
<div class="card">
  <div class="grid"></div>
  <div class="glow"></div>
  ${chrome.header}
  <div class="copy">
    <p class="eyebrow">${escapeHtml(eyebrow)}</p>
    <h1>${escapeHtml(ui.indexTitle)}</h1>
    <p class="desc">${escapeHtml(ui.indexDescription)}</p>
    <p class="copy-meta"><span class="meta-dot"></span><span>${escapeHtml(copy.updated)} ${escapeHtml(formatNoteDate(updated, locale))}</span></p>
  </div>
  <div class="sheet">
    <div class="sheet-bar">
      <i class="light light--red"></i><i class="light light--amber"></i><i class="light light--green"></i>
      <span class="sheet-path">${escapeHtml(pathLabel)}</span>
    </div>
    <div class="sheet-body">
      <p class="sheet-label">${escapeHtml(copy.contents)}</p>
      <div class="sheet-list">
        ${rows}
      </div>
      <div class="sheet-foot"><span class="feed-dot"></span><span>${escapeHtml(copy.rss)}</span><span class="feed-path">· ${escapeHtml(feedPath)}</span></div>
    </div>
  </div>
  ${chrome.footer}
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
      kind: 'project',
      project,
      locale,
      index,
      file: path.join(OUTPUT_DIR, `${project.id}-${locale}.png`),
    })
  })
  jobs.push({
    kind: 'notesIndex',
    locale,
    notes: notesMeta[locale],
    file: path.join(NOTES_OUTPUT_DIR, `index-${locale}.png`),
  })
  notesMeta[locale].forEach((note, index) => {
    jobs.push({
      kind: 'note',
      note,
      locale,
      index,
      file: path.join(NOTES_OUTPUT_DIR, `${note.id}-${locale}.png`),
    })
  })
}

async function setCardContent(page, html, label) {
  let statuses = []
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    await page.setContent(html, { waitUntil: 'load' })
    statuses = await page.evaluate(async () => {
      await Promise.all([...document.fonts].map((face) => face.load().catch(() => null)))
      await document.fonts.ready
      await Promise.all([...document.images].map((img) => img.decode().catch(() => {})))
      return [...document.fonts].map((face) => `${face.family}:${face.status}`)
    })
    if (statuses.length === 3 && statuses.every((status) => status.endsWith(':loaded'))) return
    if (attempt < 3) await new Promise((resolve) => setTimeout(resolve, 120))
  }
  throw new Error(`Polices non chargées pour ${label} (${statuses.join(', ')})`)
}

const required = process.argv.includes('--required')
if (!required && process.env.SKIP_OG === '1') {
  console.log('Cartes Open Graph non régénérées (SKIP_OG=1).')
  process.exit(0)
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
    const label = path.basename(job.file)
    let html
    if (job.kind === 'project') {
      const image = await imageDataUri(job.project.image)
      html = cardHtml({ ...job, image, fonts })
    } else if (job.kind === 'note') {
      html = noteCardHtml({ ...job, fonts })
    } else {
      html = notesIndexCardHtml({ ...job, fonts })
    }

    await setCardContent(page, html, label)

    if (job.kind !== 'project') {
      // Garde-fou : un titre ou un résumé plus long ne doit pas recouvrir le pied.
      const layout = await page.evaluate(() => {
        const footer = document.querySelector('footer')?.getBoundingClientRect()
        const copy = document.querySelector('.copy')?.getBoundingClientRect()
        const sheet = document.querySelector('.sheet')?.getBoundingClientRect()
        return {
          footerTop: footer?.top ?? 0,
          copyBottom: copy?.bottom ?? 0,
          sheetBottom: sheet?.bottom ?? 0,
        }
      })
      if (layout.copyBottom > layout.footerTop - 8 || layout.sheetBottom > layout.footerTop - 8) {
        throw new Error(
          `Carte ${label} : contenu trop haut (texte ${Math.round(layout.copyBottom)} px, panneau ${Math.round(layout.sheetBottom)} px, pied ${Math.round(layout.footerTop)} px)`,
        )
      }
    }

    const bytes = Buffer.from(await page.screenshot({ type: 'png' }))
    const size = pngSize(bytes)
    if (size?.width !== WIDTH || size?.height !== HEIGHT) {
      throw new Error(`Carte ${job.file} : ${size?.width} × ${size?.height} au lieu de ${WIDTH} × ${HEIGHT}`)
    }
    rendered.push({ file: job.file, bytes })
  }

  await mkdir(OUTPUT_DIR, { recursive: true })
  await mkdir(NOTES_OUTPUT_DIR, { recursive: true })
  for (const { file, bytes } of rendered) {
    await writeFile(file, bytes)
  }
  await writeOgManifest(rendered.map(({ file }) => file))

  console.log(`${rendered.length} cartes Open Graph générées dans public/og (projets, notes et index).`)
} catch (error) {
  // Aucun état à moitié écrit : les cartes précédentes sont restaurées.
  for (const [file, bytes] of backups) {
    if (bytes) await writeFile(file, bytes)
    else await rm(file, { force: true })
  }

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
