import { mkdir, readFile, writeFile } from 'node:fs/promises'

import { portfolioData } from '../src/data/portfolio.ts'
import { notesMeta, notesUi } from '../src/data/notesMeta.ts'
import { notePath, notesPath } from '../src/lib/routes.ts'
import {
  SITE_URL,
  noteBreadcrumbJsonLd,
  noteJsonLd,
  notesIndexBreadcrumbJsonLd,
  notesIndexJsonLd,
  personJsonLd,
  noteShareImage,
  noteShareImageAlt,
  notesIndexShareImage,
  notesIndexShareImageAlt,
} from './seo.mjs'

/*
 * Une page HTML par note et par index, dans les deux langues. Le corps reste
 * celui de l'application React : seuls le titre, la description, l'URL
 * canonique, le JSON-LD et les cartes de partage sont écrits avant le JS.
 * Les robots et les lecteurs RSS lisent donc le bon article sans exécuter
 * React.
 */

const START = '<!-- locale:start -->'
const END = '<!-- locale:end -->'

const root = new URL('..', import.meta.url)

function escapeHtml(value) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

function buildHead(locale, note) {
  const data = portfolioData[locale]
  const ui = notesUi[locale]
  const isNote = note !== undefined
  const canonical = `${SITE_URL}${isNote ? notePath(note.id, locale) : notesPath(locale)}`
  const frenchUrl = `${SITE_URL}${isNote ? notePath(note.id, 'fr') : notesPath('fr')}`
  const englishUrl = `${SITE_URL}${isNote ? notePath(note.id, 'en') : notesPath('en')}`
  // Un titre de note dépasse vite 70 caractères avec le nom du site. Le nom
  // reste dans l'index et dans les données structurées ; la note garde un
  // titre court, lisible dans un onglet et dans un résultat de recherche.
  const title = isNote ? note.title : `${ui.indexTitle} · ${data.profile.name}`
  const description = isNote ? note.description : ui.indexDescription
  const image = isNote ? noteShareImage(note.id, locale) : notesIndexShareImage(locale)
  const imageAlt = isNote ? noteShareImageAlt(note.title, locale) : notesIndexShareImageAlt(locale)
  const ogLocale = locale === 'en' ? 'en_US' : 'fr_FR'
  const alternateLocale = locale === 'en' ? 'fr_FR' : 'en_US'
  const feedUrl = `${SITE_URL}${locale === 'en' ? '/en/feed.xml' : '/feed.xml'}`
  const feedTitle = locale === 'en' ? 'Technical notes — Thibault Reverger' : 'Notes techniques — Thibault Reverger'

  const schema = isNote
    ? `${noteJsonLd(note, locale)}\n${noteBreadcrumbJsonLd(note, locale)}`
    : `${notesIndexJsonLd(locale)}\n${notesIndexBreadcrumbJsonLd(locale)}`

  return `    <title>${escapeHtml(title)}</title>
    <meta name="description" content="${escapeHtml(description)}" />

    <!-- Notes : partage et indexation avant l'exécution de React. -->
    <link rel="canonical" href="${canonical}" />
    <link rel="alternate" hreflang="fr" href="${frenchUrl}" />
    <link rel="alternate" hreflang="en" href="${englishUrl}" />
    <link rel="alternate" hreflang="x-default" href="${frenchUrl}" />
    <link
      rel="alternate"
      type="application/rss+xml"
      title="${escapeHtml(feedTitle)}"
      href="${feedUrl}"
    />

    <!-- Personne : même entité que les autres pages. -->
${personJsonLd(locale)}

    <!-- Article ou collection, dans la langue de la page. -->
${schema}

    <meta property="og:type" content="${isNote ? 'article' : 'website'}" />
    <meta property="og:url" content="${canonical}" />
    <meta property="og:locale" content="${ogLocale}" />
    <meta property="og:locale:alternate" content="${alternateLocale}" />
    <meta property="og:title" content="${escapeHtml(title)}" />
    <meta property="og:description" content="${escapeHtml(description)}" />
    <meta property="og:image" content="${image}" />
    <meta property="og:image:type" content="image/png" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content="${escapeHtml(imageAlt)}" />
${isNote ? `    <meta property="article:published_time" content="${note.date}" />\n    <meta property="article:modified_time" content="${note.updatedAt}" />\n` : ''}
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escapeHtml(title)}" />
    <meta name="twitter:description" content="${escapeHtml(description)}" />
    <meta name="twitter:image" content="${image}" />
    <meta name="twitter:image:alt" content="${escapeHtml(imageAlt)}" />`
}

const sources = {
  fr: await readFile(new URL('index.html', root), 'utf8'),
  en: await readFile(new URL('en/index.html', root), 'utf8'),
}

let written = 0

for (const locale of ['fr', 'en']) {
  const source = sources[locale]
  const start = source.indexOf(START)
  const end = source.indexOf(END)

  if (start === -1 || end === -1 || end < start) {
    throw new Error(`Repères locale:start / locale:end introuvables (${locale})`)
  }

  const indexOutput = `${source.slice(0, start + START.length)}
${buildHead(locale, undefined)}
    ${source.slice(end)}`

  const indexOutputPath = new URL(`${notesPath(locale).slice(1)}index.html`, root)
  await mkdir(new URL('.', indexOutputPath), { recursive: true })
  await writeFile(indexOutputPath, indexOutput)
  written += 1

  for (const note of notesMeta[locale]) {
    const output = `${source.slice(0, start + START.length)}
${buildHead(locale, note)}
    ${source.slice(end)}`
    const outputPath = new URL(`${notePath(note.id, locale).slice(1)}index.html`, root)

    await mkdir(new URL('.', outputPath), { recursive: true })
    await writeFile(outputPath, output)
    written += 1
  }
}

console.log(`${written} pages de notes générées`)
