import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

import { portfolioData } from '../src/data/portfolio.ts'
import { notesMeta } from '../src/data/notesMeta.ts'
import { projectImageWidths } from '../src/data/projectImageWidths.ts'
import { caseStudyPath, homePath, legalPath, notePath, notesPath, projectsPath } from '../src/lib/routes.ts'
import {
  noteShareImage,
  notesIndexShareImage,
  projectShareImage,
  shareImage,
} from './seo.mjs'

/*
 * Contrôle des liens internes avant une mise en ligne.
 *
 * Le portfolio est une application React : le HTML de `dist/` ne contient que
 * la coquille et ses liens d'en-tête. Le script vérifie donc deux sources :
 * - les liens statiques du HTML généré (en-tête, page 404 sans JavaScript) ;
 * - toutes les chaînes qui commencent par `/` dans `src/`, plus les routes
 *   calculées par `src/lib/routes.ts` pour chaque projet et chaque langue.
 *
 * Les liens externes ne sont pas appelés (réseau et anti-bot) : ils sont
 * seulement comptés. Les chemins connus de Vercel (`/cv.pdf`, `/en`, etc.) sont
 * acceptés et leur cible locale est vérifiée.
 */

const root = fileURLToPath(new URL('..', import.meta.url))
const distDir = resolve(root, 'dist')
const publicDir = resolve(root, 'public')
const siteUrl = 'https://thibaultreverger.vercel.app'

// Sans build, `dist/` est vide et le contrôle afficherait un faux succès.
if (!existsSync(join(distDir, 'index.html'))) {
  console.error('LIENS: dist/index.html absent. Lancez `npm run build` avant le contrôle.')
  process.exit(1)
}

const problems = []
const checked = new Set()
const external = new Set()
const routes = new Set()
const sitemapRoutes = new Set()
const assets = new Set()
const anchors = new Set()
const redirects = new Map([
  ['/cv.pdf', '/Thibault-Reverger-CV.pdf'],
  ['/cv-en.pdf', '/Thibault-Reverger-CV-EN.pdf'],
  ['/en', '/en/'],
])
const apiEndpoints = new Set(['/api/lang', '/api/contact'])

function fail(message) {
  problems.push(message)
}

function read(path) {
  return readFileSync(path, 'utf8')
}

function walk(dir, predicate = () => true) {
  if (!existsSync(dir)) return []
  const files = []
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) files.push(...walk(path, predicate))
    else if (predicate(path)) files.push(path)
  }
  return files
}

function urlPath(path) {
  return `/${relative(path.startsWith(distDir) ? distDir : publicDir, path).split(sep).join('/')}`
}

function normalizePath(pathname) {
  const decoded = decodeURIComponent(pathname).replace(/\/{2,}/g, '/')
  return decoded === '' ? '/' : decoded
}

function addRoute(pathname) {
  routes.add(normalizePath(pathname))
}

function addAsset(pathname) {
  assets.add(normalizePath(pathname))
}

function hasRoute(pathname) {
  const path = normalizePath(pathname)
  return routes.has(path) || (!path.endsWith('/') && routes.has(`${path}/`))
}

function hasAnchor(fragment) {
  if (!fragment || fragment === 'top') return true
  return anchors.has(fragment)
}

function assetPath(value) {
  if (/^https?:\/\//.test(value)) return new URL(value).pathname
  return value
}

function checkAsset(pathname, origin) {
  const path = normalizePath(assetPath(pathname))
  if (assets.has(path)) return
  fail(`${origin} pointe vers un fichier absent : ${path}`)
}

function checkRoute(pathname, origin) {
  const path = normalizePath(pathname)
  if (hasRoute(path)) return
  fail(`${origin} pointe vers une route absente : ${path}`)
}

function checkRedirect(pathname, origin) {
  const target = redirects.get(pathname)
  if (target === null) return
  if (!target) return
  if (target.endsWith('.pdf')) checkAsset(target, origin)
  else checkRoute(target, origin)
}

function decodeEntities(value) {
  return value
    .replaceAll('&amp;', '&')
    .replaceAll('&#38;', '&')
    .replaceAll('&quot;', '"')
    .replaceAll('&#39;', "'")
}

function addLink(rawValue, origin, basePath = '/') {
  const value = decodeEntities(rawValue.trim())
  if (!value || value === '#') return

  if (/^(mailto|tel|data|blob):/i.test(value)) return
  if (/^javascript:/i.test(value)) {
    fail(`${origin} contient un lien JavaScript : ${value}`)
    return
  }
  if (value.startsWith('//')) {
    external.add(value)
    return
  }

  let url
  try {
    url = new URL(value, `${siteUrl}${basePath}`)
  } catch {
    fail(`${origin} contient une URL invalide : ${value}`)
    return
  }

  if (url.origin !== siteUrl) {
    external.add(url.href)
    return
  }

  const path = normalizePath(url.pathname)
  const fragment = url.hash.slice(1)
  const label = fragment ? `${path}#${fragment}` : path
  if (checked.has(label)) return
  checked.add(label)

  if (apiEndpoints.has(path)) return

  if (path === '/cv.pdf' || path === '/cv-en.pdf' || path === '/en') {
    checkRedirect(path, origin)
    return
  }

  const isAsset =
    /\.(?:pdf|png|jpe?g|webp|svg|css|js|woff2?|txt|xml|ico)$/i.test(path) ||
    path.startsWith('/assets/') ||
    path.startsWith('/fonts/') ||
    path.startsWith('/projects/')

  if (isAsset) {
    checkAsset(path, origin)
  } else {
    checkRoute(path, origin)
  }

  if (fragment && !hasAnchor(fragment)) {
    fail(`${origin} pointe vers une ancre absente : ${path}#${fragment}`)
  }
}

function collectHtml(path) {
  const html = read(path)
  const relativePath = relative(distDir, path).split(sep).join('/')
  const basePath = `/${relativePath.replace(/index\.html$/, '')}`

  for (const match of html.matchAll(/\b(?:href|src|poster|action)=["']([^"']*)["']/gi)) {
    addLink(match[1], relativePath, basePath)
  }

  for (const match of html.matchAll(/\bsrcset=["']([^"']*)["']/gi)) {
    for (const candidate of match[1].split(',')) {
      addLink(candidate.trim().split(/\s+/)[0], relativePath, basePath)
    }
  }

  for (const match of html.matchAll(/<meta\b[^>]*>/gi)) {
    const tag = match[0]
    const name = tag.match(/\b(?:property|name)=["']([^"']+)["']/i)?.[1]
    if (!['og:image', 'twitter:image', 'og:url'].includes(name ?? '')) continue
    const content = tag.match(/\bcontent=["']([^"']*)["']/i)?.[1]
    if (content) addLink(content, relativePath, basePath)
  }
}

function stripComments(source) {
  return source
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/^\s*\/\/.*$/gm, '')
}

function collectSource(path) {
  const source = stripComments(read(path))
  const relativePath = relative(root, path).split(sep).join('/')

  // Chaînes absolues : href="/...", image: '/...', cvUrl: '/...'.
  for (const match of source.matchAll(/(['"`])(\/(?!\/)[^'"`\s]*)\1/g)) {
    const value = match[2]
    if (value.startsWith('/^') || value.includes('${') || value.includes('\\')) continue
    addLink(value, relativePath)
  }

  // Compression des liens externes écrits en dur : comptés, jamais appelés.
  for (const match of source.matchAll(/https?:\/\/[^\s'"`)]+/g)) {
    const value = match[0].replace(/[.,;]+$/, '')
    if (!value.startsWith(siteUrl)) external.add(value)
  }

  // Ancres internes écrites en dur : href="#...".
  for (const match of source.matchAll(/\bhref=["'](#[^"']*)["']/g)) {
    addLink(match[1], relativePath)
  }

  // Liens internes du contenu des notes : [libellé](/chemin/).
  for (const match of source.matchAll(/\]\((\/[^)\s]+)\)/g)) {
    addLink(match[1], relativePath)
  }
}

/* Routes connues : sitemap, routes calculées, pages directes et redirections. */
const sitemap = read(join(publicDir, 'sitemap.xml'))
for (const match of sitemap.matchAll(/<loc>(.*?)<\/loc>/g)) {
  const url = new URL(match[1])
  if (url.origin !== siteUrl) {
    fail(`le sitemap contient une URL hors du site : ${match[1]}`)
    continue
  }
  const path = normalizePath(url.pathname)
  sitemapRoutes.add(path)
  addRoute(path)
}

for (const locale of ['fr', 'en']) {
  addRoute(homePath(locale))
  const projectsPathValue = projectsPath(locale)
  addRoute(projectsPathValue.split('#')[0])
  anchors.add('projects')

  for (const project of portfolioData[locale].projects.items) {
    const path = caseStudyPath(project.id, locale)
    addRoute(path)
    if (!sitemapRoutes.has(path)) fail(`route absente du sitemap : ${path}`)
  }

  const notesRoot = notesPath(locale)
  addRoute(notesRoot)
  if (!sitemapRoutes.has(notesRoot)) fail(`route absente du sitemap : ${notesRoot}`)

  for (const note of notesMeta[locale]) {
    const path = notePath(note.id, locale)
    addRoute(path)
    if (!sitemapRoutes.has(path)) fail(`route absente du sitemap : ${path}`)
  }

  // Pages légales : volontairement hors du sitemap (noindex, follow).
  for (const kind of ['notice', 'privacy']) addRoute(legalPath(locale, kind))
}

for (const path of ['/404.html', '/index.html', '/en/index.html']) addRoute(path)

/* Fichiers servis par Vite ou Vercel. */
for (const path of walk(distDir)) addAsset(urlPath(path))
for (const path of walk(publicDir)) addAsset(urlPath(path))

for (const locale of ['fr', 'en']) {
  for (const project of portfolioData[locale].projects.items) {
    for (const image of [project.image, project.imageDark, project.mobileImage]) {
      if (image) checkAsset(image, `projet ${project.id}`)
    }
  }
  checkAsset(portfolioData[locale].profile.cvUrl, `profil ${locale}`)
  checkAsset(shareImage(locale), `partage ${locale}`)
  for (const project of portfolioData[locale].projects.items) {
    checkAsset(projectShareImage(project.id, locale), `partage ${project.id} ${locale}`)
  }
  checkAsset(notesIndexShareImage(locale), `partage notes ${locale}`)
  for (const note of notesMeta[locale]) {
    checkAsset(noteShareImage(note.id, locale), `partage ${note.id} ${locale}`)
  }
}

for (const [src, widths] of Object.entries(projectImageWidths)) {
  checkAsset(src, 'projectImageWidths')
  const base = src.replace(/\.(?:jpe?g|png)$/i, '')
  for (const width of widths) checkAsset(`${base}-${width}.webp`, 'projectImageWidths')
}

/* Ancres existantes dans le JSX et le HTML généré. */
for (const path of walk(resolve(root, 'src'), (file) => /\.(?:tsx?|jsx?)$/.test(file))) {
  for (const match of read(path).matchAll(/\bid=["']([^"']+)["']/g)) anchors.add(match[1])
}
for (const path of walk(distDir, (file) => file.endsWith('.html'))) {
  for (const match of read(path).matchAll(/\bid=["']([^"']+)["']/g)) anchors.add(match[1])
}
for (const locale of ['fr', 'en']) {
  for (const item of portfolioData[locale].nav.items) anchors.add(item.id)
}
for (const anchor of ['main', 'top', 'projects', 'contact', 'parcours', 'stack', 'terminal']) {
  anchors.add(anchor)
}

/* Liens statiques du HTML et chaînes de `src/`. */
for (const path of walk(distDir, (file) => file.endsWith('.html'))) collectHtml(path)
for (const path of walk(resolve(root, 'src'), (file) => /\.(?:tsx?|jsx?)$/.test(file))) {
  collectSource(path)
}

/* robots.txt doit annoncer le sitemap. */
const robots = read(join(publicDir, 'robots.txt'))
if (!robots.includes(`Sitemap: ${siteUrl}/sitemap.xml`)) {
  fail('robots.txt n’annonce pas le sitemap')
}

if (problems.length > 0) {
  for (const problem of problems) console.error(`LIENS: ${problem}`)
  process.exitCode = 1
} else {
  console.log(
    `Liens OK : ${checked.size} liens internes, ${routes.size} routes, ${assets.size} fichiers, ${external.size} liens externes ignorés.`,
  )
}
