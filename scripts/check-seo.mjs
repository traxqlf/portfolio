import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import { personSchema, shareImage } from './seo.mjs'

/*
 * Contrôle de fin de génération : la carte Person de index.html et les pages
 * générées doivent rester identiques, les cartes sociales doivent exister en
 * 1200 × 630, et chaque URL du sitemap doit avoir un lastmod et une page.
 */

const root = fileURLToPath(new URL('..', import.meta.url))
let failed = false

function check(condition, message) {
  if (condition) return
  console.error(`SEO: ${message}`)
  failed = true
}

function read(relativePath) {
  return readFileSync(resolve(root, relativePath), 'utf8')
}

function normalize(value) {
  if (Array.isArray(value)) return value.map(normalize)
  if (!value || typeof value !== 'object') return value

  return Object.fromEntries(
    Object.keys(value)
      .sort()
      .map((key) => [key, normalize(value[key])]),
  )
}

function personFromHtml(html, file) {
  const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]

  for (const block of blocks) {
    try {
      const data = JSON.parse(block[1])
      if (data['@type'] === 'Person') return data
    } catch {
      check(false, `${file} contient un JSON-LD invalide`)
    }
  }

  check(false, `${file} ne contient pas de Person JSON-LD`)
  return null
}

function checkSocial(html, file, locale) {
  const image = shareImage(locale)
  check(html.includes(`property="og:image" content="${image}"`), `${file} : og:image incorrect`)
  check(html.includes('property="og:image:type" content="image/png"'), `${file} : og:image:type manquant`)
  check(html.includes('property="og:image:width" content="1200"'), `${file} : largeur OG incorrecte`)
  check(html.includes('property="og:image:height" content="630"'), `${file} : hauteur OG incorrecte`)
  check(html.includes(`name="twitter:image" content="${image}"`), `${file} : twitter:image incorrect`)
}

const pages = [
  { file: 'index.html', locale: 'fr' },
  { file: 'en/index.html', locale: 'en' },
]

for (const locale of ['fr', 'en']) {
  for (const projectId of ['le-plein', 'pulseps4', 'cactmd', 'trxqlf-autoclicker']) {
    pages.push({
      file: locale === 'fr' ? `projets/${projectId}/index.html` : `en/projects/${projectId}/index.html`,
      locale,
    })
  }
}

for (const { file, locale } of pages) {
  if (!existsSync(resolve(root, file))) {
    check(false, `${file} est absent`)
    continue
  }

  const html = read(file)
  const person = personFromHtml(html, file)

  if (person) {
    check(
      JSON.stringify(normalize(person)) === JSON.stringify(normalize(personSchema(locale))),
      `${file} : le Person JSON-LD ne correspond plus aux données du portfolio`,
    )
  }

  checkSocial(html, file, locale)
}

const sitemap = read('public/sitemap.xml')
const locations = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1])
const lastmods = [...sitemap.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)].map((match) => match[1])

check(locations.length === 10, `le sitemap doit contenir 10 URL (${locations.length} trouvées)`)
check(lastmods.length === locations.length, 'chaque URL du sitemap doit avoir un lastmod')
check(
  lastmods.every((date) => /^\d{4}-\d{2}-\d{2}$/.test(date)),
  'les lastmod doivent être au format YYYY-MM-DD',
)

for (const location of locations) {
  const { pathname } = new URL(location)
  const relativePage = pathname === '/' ? 'index.html' : `${pathname.slice(1)}index.html`
  check(existsSync(resolve(root, relativePage)), `la page ${pathname} du sitemap est absente`)
}

const notFound = read('404.html')
check(notFound.includes('name="robots" content="noindex, follow"'), '404.html doit être noindex')
check(notFound.includes('id="root"'), '404.html doit monter l’application')
check(notFound.includes('<noscript>'), '404.html doit garder un contenu sans JavaScript')

function checkPng(relativePath) {
  const file = resolve(root, relativePath)
  if (!existsSync(file)) {
    check(false, `${relativePath} est absent`)
    return
  }

  const bytes = readFileSync(file)
  const isPng = bytes.subarray(1, 4).toString('ascii') === 'PNG'
  check(isPng, `${relativePath} n’est pas un PNG`)
  if (!isPng || bytes.length < 24) return

  check(bytes.readUInt32BE(16) === 1200, `${relativePath} doit faire 1200 px de large`)
  check(bytes.readUInt32BE(20) === 630, `${relativePath} doit faire 630 px de haut`)
}

checkPng('public/og-image.png')
checkPng('public/og-image-en.png')

if (failed) {
  process.exitCode = 1
} else {
  console.log(`SEO OK : ${pages.length} pages, ${locations.length} URL, 2 cartes sociales 1200 × 630.`)
}
