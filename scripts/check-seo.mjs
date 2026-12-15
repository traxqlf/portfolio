import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import { portfolioData } from '../src/data/portfolio.ts'
import { legalMeta } from '../src/data/legalMeta.ts'
import { notesMeta } from '../src/data/notesMeta.ts'
import { legalPath, notePath, notesPath } from '../src/lib/routes.ts'
import {
  SITE_URL,
  breadcrumbSchema,
  noteBreadcrumbSchema,
  noteSchema,
  notesIndexBreadcrumbSchema,
  notesIndexSchema,
  personSchema,
  projectSchema,
  projectShareImage,
  projectShareImageAlt,
  noteShareImage,
  noteShareImageAlt,
  notesIndexShareImage,
  notesIndexShareImageAlt,
  shareImage,
  shareImageAlt,
} from './seo.mjs'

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

function schemasFromHtml(html, file) {
  const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
  const schemas = []

  for (const block of blocks) {
    try {
      schemas.push(JSON.parse(block[1]))
    } catch {
      check(false, `${file} contient un JSON-LD invalide`)
    }
  }

  return schemas
}

function hasMeta(html, key, content) {
  return [...html.matchAll(/<meta\b[^>]*>/gi)].some((match) => {
    const tag = match[0]
    const name = tag.match(/\b(?:property|name)=["']([^"']+)["']/i)?.[1]
    const value = tag.match(/\bcontent=["']([^"']*)["']/i)?.[1]
    return name === key && value === content
  })
}

function checkSocial(html, file, image, imageAlt) {
  check(hasMeta(html, 'og:image', image), `${file} : og:image incorrect`)
  check(hasMeta(html, 'og:image:type', 'image/png'), `${file} : og:image:type manquant`)
  check(hasMeta(html, 'og:image:width', '1200'), `${file} : largeur OG incorrecte`)
  check(hasMeta(html, 'og:image:height', '630'), `${file} : hauteur OG incorrecte`)
  check(hasMeta(html, 'og:image:alt', imageAlt), `${file} : og:image:alt incorrect`)
  check(hasMeta(html, 'twitter:image', image), `${file} : twitter:image incorrect`)
  check(hasMeta(html, 'twitter:image:alt', imageAlt), `${file} : twitter:image:alt incorrect`)
}

const pages = [
  { file: 'index.html', locale: 'fr' },
  { file: 'en/index.html', locale: 'en' },
]

for (const locale of ['fr', 'en']) {
  for (const project of portfolioData[locale].projects.items) {
    pages.push({
      file:
        locale === 'fr'
          ? `projets/${project.id}/index.html`
          : `en/projects/${project.id}/index.html`,
      locale,
      project,
    })
  }

  pages.push({
    file: `${notesPath(locale).slice(1)}index.html`,
    locale,
    notesIndex: true,
  })

  for (const note of notesMeta[locale]) {
    pages.push({
      file: `${notePath(note.id, locale).slice(1)}index.html`,
      locale,
      note,
    })
  }
}

for (const { file, locale, project, note, notesIndex } of pages) {
  if (!existsSync(resolve(root, file))) {
    check(false, `${file} est absent`)
    continue
  }

  const html = read(file)
  const schemas = schemasFromHtml(html, file)
  const person = schemas.find((schema) => schema['@type'] === 'Person')

  check(
    html.includes('type="application/rss+xml"'),
    `${file} n’annonce pas le flux RSS`,
  )

  check(person !== undefined, `${file} ne contient pas de Person JSON-LD`)
  if (person) {
    check(
      JSON.stringify(normalize(person)) === JSON.stringify(normalize(personSchema(locale))),
      `${file} : le Person JSON-LD ne correspond plus aux données du portfolio`,
    )
  }

  if (project) {
    const applications = schemas.filter((schema) => schema['@type'] === 'SoftwareApplication')
    const breadcrumbs = schemas.filter((schema) => schema['@type'] === 'BreadcrumbList')

    check(applications.length === 1, `${file} : un seul SoftwareApplication attendu`)
    check(breadcrumbs.length === 1, `${file} : un seul BreadcrumbList attendu`)

    if (applications[0]) {
      check(
        JSON.stringify(normalize(applications[0])) ===
          JSON.stringify(normalize(projectSchema(project, locale))),
        `${file} : le SoftwareApplication JSON-LD ne correspond plus au projet`,
      )
    }

    if (breadcrumbs[0]) {
      check(
        JSON.stringify(normalize(breadcrumbs[0])) ===
          JSON.stringify(normalize(breadcrumbSchema(project, locale))),
        `${file} : le fil d’Ariane JSON-LD ne correspond plus au projet`,
      )
    }
  }

  if (note) {
    const articles = schemas.filter((schema) => schema['@type'] === 'TechArticle')
    const breadcrumbs = schemas.filter((schema) => schema['@type'] === 'BreadcrumbList')

    check(articles.length === 1, `${file} : un seul TechArticle attendu`)
    check(breadcrumbs.length === 1, `${file} : un seul BreadcrumbList attendu`)

    if (articles[0]) {
      check(
        JSON.stringify(normalize(articles[0])) ===
          JSON.stringify(normalize(noteSchema(note, locale))),
        `${file} : le TechArticle JSON-LD ne correspond plus à la note`,
      )
    }

    if (breadcrumbs[0]) {
      check(
        JSON.stringify(normalize(breadcrumbs[0])) ===
          JSON.stringify(normalize(noteBreadcrumbSchema(note, locale))),
        `${file} : le fil d’Ariane JSON-LD ne correspond plus à la note`,
      )
    }
  }

  if (notesIndex) {
    const collections = schemas.filter((schema) => schema['@type'] === 'CollectionPage')
    const breadcrumbs = schemas.filter((schema) => schema['@type'] === 'BreadcrumbList')

    check(collections.length === 1, `${file} : une seule CollectionPage attendue`)
    check(breadcrumbs.length === 1, `${file} : un seul BreadcrumbList attendu`)

    if (collections[0]) {
      check(
        JSON.stringify(normalize(collections[0])) ===
          JSON.stringify(normalize(notesIndexSchema(locale))),
        `${file} : la CollectionPage JSON-LD ne correspond plus aux notes`,
      )
    }

    if (breadcrumbs[0]) {
      check(
        JSON.stringify(normalize(breadcrumbs[0])) ===
          JSON.stringify(normalize(notesIndexBreadcrumbSchema(locale))),
        `${file} : le fil d’Ariane JSON-LD ne correspond plus aux notes`,
      )
    }
  }

  const socialImage = project
    ? projectShareImage(project.id, locale)
    : note
      ? noteShareImage(note.id, locale)
      : notesIndex
        ? notesIndexShareImage(locale)
        : shareImage(locale)
  const socialAlt = project
    ? projectShareImageAlt(project.title, locale)
    : note
      ? noteShareImageAlt(note.title, locale)
      : notesIndex
        ? notesIndexShareImageAlt(locale)
        : shareImageAlt(locale)

  checkSocial(html, file, socialImage, socialAlt)
}

const legalPages = []
for (const locale of ['fr', 'en']) {
  for (const kind of ['notice', 'privacy']) {
    const file = `${legalPath(locale, kind).slice(1)}index.html`
    const legal = legalMeta[locale][kind]

    if (!existsSync(resolve(root, file))) {
      check(false, `${file} est absent`)
      continue
    }

    legalPages.push(file)
    const html = read(file)
    const schemas = schemasFromHtml(html, file)
    const person = schemas.find((schema) => schema['@type'] === 'Person')
    const canonical = `${SITE_URL}${legalPath(locale, kind)}`
    const title = `${legal.title} · ${portfolioData[locale].profile.name}`

    check(hasMeta(html, 'robots', 'noindex, follow'), `${file} doit être en noindex, follow`)
    check(
      html.includes(`<link rel="canonical" href="${canonical}" />`),
      `${file} : canonical incorrect`,
    )
    check(html.includes(`<title>${title}</title>`), `${file} : titre incorrect`)
    check(hasMeta(html, 'description', legal.description), `${file} : description incorrecte`)
    check(
      html.includes(
        `<link rel="alternate" hreflang="fr" href="${SITE_URL}${legalPath('fr', kind)}" />`,
      ),
      `${file} : hreflang fr incorrect`,
    )
    check(
      html.includes(
        `<link rel="alternate" hreflang="en" href="${SITE_URL}${legalPath('en', kind)}" />`,
      ),
      `${file} : hreflang en incorrect`,
    )
    check(
      html.includes(
        `<link rel="alternate" hreflang="x-default" href="${SITE_URL}${legalPath('fr', kind)}" />`,
      ),
      `${file} : hreflang x-default incorrect`,
    )
    check(person !== undefined, `${file} ne contient pas de Person JSON-LD`)
    if (person) {
      check(
        JSON.stringify(normalize(person)) === JSON.stringify(normalize(personSchema(locale))),
        `${file} : le Person JSON-LD ne correspond plus aux données du portfolio`,
      )
    }
    checkSocial(html, file, shareImage(locale), shareImageAlt(locale))
  }
}

const sitemap = read('public/sitemap.xml')
const locations = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1])
const lastmods = [...sitemap.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)].map((match) => match[1])

const expectedLocations =
  2 + portfolioData.fr.projects.items.length * 2 + 2 + notesMeta.fr.length * 2
check(
  locations.length === expectedLocations,
  `le sitemap doit contenir ${expectedLocations} URL (${locations.length} trouvées)`,
)
check(lastmods.length === locations.length, 'chaque URL du sitemap doit avoir un lastmod')
for (const locale of ['fr', 'en']) {
  for (const kind of ['notice', 'privacy']) {
    const path = legalPath(locale, kind)
    check(
      !locations.some((location) => new URL(location).pathname === path),
      `la page légale ${path} ne doit pas figurer dans le sitemap`,
    )
  }
}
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

const socialCards = ['public/og-image.png', 'public/og-image-en.png']
for (const locale of ['fr', 'en']) {
  for (const project of portfolioData[locale].projects.items) {
    socialCards.push(`public/og/projects/${project.id}-${locale}.png`)
  }
  socialCards.push(`public/og/notes/index-${locale}.png`)
  for (const note of notesMeta[locale]) {
    socialCards.push(`public/og/notes/${note.id}-${locale}.png`)
  }
}
for (const card of socialCards) checkPng(card)

for (const locale of ['fr', 'en']) {
  const feedFile = locale === 'en' ? 'public/en/feed.xml' : 'public/feed.xml'
  if (!existsSync(resolve(root, feedFile))) {
    check(false, `${feedFile} est absent`)
    continue
  }

  const feed = read(feedFile)
  check(feed.includes('<rss version="2.0"'), `${feedFile} n’est pas un flux RSS 2.0`)
  check(feed.includes(`<language>${locale}</language>`), `${feedFile} : langue incorrecte`)

  for (const note of notesMeta[locale]) {
    check(
      feed.includes(`<link>${SITE_URL}${notePath(note.id, locale)}</link>`),
      `${feedFile} ne contient pas la note ${note.id}`,
    )
  }
}

if (failed) {
  process.exitCode = 1
} else {
  console.log(
    `SEO OK : ${pages.length} pages, ${legalPages.length} pages légales, ${locations.length} URL, ${socialCards.length} cartes sociales 1200 × 630, 2 flux RSS.`,
  )
}
