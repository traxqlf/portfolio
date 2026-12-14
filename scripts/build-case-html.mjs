import { mkdir, readFile, writeFile } from 'node:fs/promises'

import { portfolioData } from '../src/data/portfolio.ts'
import { caseStudyPath } from '../src/lib/routes.ts'
import { personJsonLd, projectShareImage, projectShareImageAlt, SITE_URL } from './seo.mjs'

/*
 * Une page HTML par étude de cas, dans les deux langues. Le corps reste celui
 * de l'application React : seuls le titre, la description, l'URL canonique et
 * les cartes de partage sont écrits avant le JavaScript. Les robots sociaux
 * lisent donc le bon projet, même sans exécuter le JS.
 *
 * Le module TypeScript est importé directement : `predev` et `prebuild`
 * lancent Node avec `--experimental-strip-types`.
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

function buildHead(project, locale) {
  const data = portfolioData[locale]
  const projectCopy = data.projects
  const study = projectCopy.caseStudies[project.id]
  const title = `${project.title} — ${projectCopy.caseStudyLabel} · ${data.profile.name}`
  const description = study?.context ?? project.description
  const canonical = `${SITE_URL}${caseStudyPath(project.id, locale)}`
  const frenchUrl = `${SITE_URL}${caseStudyPath(project.id, 'fr')}`
  const englishUrl = `${SITE_URL}${caseStudyPath(project.id, 'en')}`
  const image = projectShareImage(project.id, locale)
  const imageAlt = projectShareImageAlt(project.title, locale)
  const ogLocale = locale === 'en' ? 'en_US' : 'fr_FR'
  const alternateLocale = locale === 'en' ? 'fr_FR' : 'en_US'

  return `    <title>${escapeHtml(title)}</title>
    <meta name="description" content="${escapeHtml(description)}" />

    <!-- Fiche projet : partage et indexation avant l'exécution de React. -->
    <link rel="canonical" href="${canonical}" />
    <link rel="alternate" hreflang="fr" href="${frenchUrl}" />
    <link rel="alternate" hreflang="en" href="${englishUrl}" />
    <link rel="alternate" hreflang="x-default" href="${frenchUrl}" />

    <!-- Personne : même entité que les autres pages. -->
${personJsonLd(locale)}

    <meta property="og:type" content="article" />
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

  const data = portfolioData[locale]

  for (const project of data.projects.items) {
    const output = `${source.slice(0, start + START.length)}
${buildHead(project, locale)}
    ${source.slice(end)}`
    const outputPath = new URL(`${caseStudyPath(project.id, locale).slice(1)}index.html`, root)

    await mkdir(new URL('.', outputPath), { recursive: true })
    await writeFile(outputPath, output)
    written += 1
  }
}

console.log(`${written} pages d'étude de cas générées`)
