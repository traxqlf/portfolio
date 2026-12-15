import { mkdir, readFile, writeFile } from 'node:fs/promises'

import { portfolioData } from '../src/data/portfolio.ts'
import { legalMeta } from '../src/data/legalMeta.ts'
import { legalPath } from '../src/lib/routes.ts'
import { SITE_URL, personJsonLd, shareImage, shareImageAlt } from './seo.mjs'

/*
 * Quatre pages légales statiques : mentions légales et politique de
 * confidentialité, chacune en français et en anglais. Le corps reste celui de
 * l'application React : seuls le titre, la description, l'URL canonique, le
 * JSON-LD et les cartes de partage sont écrits avant le JS. Les pages sont
 * volontairement en `noindex, follow` et hors du sitemap.
 */

const START = '<!-- locale:start -->'
const END = '<!-- locale:end -->'
const LEGAL_KINDS = ['notice', 'privacy']

const root = new URL('..', import.meta.url)

function escapeHtml(value) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

function buildHead(locale, kind) {
  const data = portfolioData[locale]
  const legal = legalMeta[locale][kind]
  const canonical = `${SITE_URL}${legalPath(locale, kind)}`
  const frenchUrl = `${SITE_URL}${legalPath('fr', kind)}`
  const englishUrl = `${SITE_URL}${legalPath('en', kind)}`
  const title = `${legal.title} · ${data.profile.name}`
  const description = legal.description
  const image = shareImage(locale)
  const imageAlt = shareImageAlt(locale)
  const ogLocale = locale === 'en' ? 'en_US' : 'fr_FR'
  const alternateLocale = locale === 'en' ? 'fr_FR' : 'en_US'

  return `    <title>${escapeHtml(title)}</title>
    <meta name="description" content="${escapeHtml(description)}" />
    <meta name="robots" content="noindex, follow" />

    <!-- Page légale : partage et langue avant l'exécution de React. -->
    <link rel="canonical" href="${canonical}" />
    <link rel="alternate" hreflang="fr" href="${frenchUrl}" />
    <link rel="alternate" hreflang="en" href="${englishUrl}" />
    <link rel="alternate" hreflang="x-default" href="${frenchUrl}" />

    <!-- Personne : même entité que les autres pages. -->
${personJsonLd(locale)}

    <meta property="og:type" content="website" />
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

  for (const kind of LEGAL_KINDS) {
    const output = `${source.slice(0, start + START.length)}\n${buildHead(locale, kind)}\n    ${source.slice(end)}`
    const outputPath = new URL(`${legalPath(locale, kind).slice(1)}index.html`, root)
    await mkdir(new URL('.', outputPath), { recursive: true })
    await writeFile(outputPath, output)
    written += 1
  }
}

console.log(`${written} pages légales générées`)
