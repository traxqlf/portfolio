import { mkdir, readFile, writeFile } from 'node:fs/promises'

import { portfolioData } from '../src/data/portfolio.ts'
import { caseStudyPath } from '../src/lib/routes.ts'
import {
  breadcrumbJsonLd,
  personJsonLd,
  projectJsonLd,
  projectShareImage,
  projectShareImageAlt,
  SITE_URL,
} from './seo.mjs'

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

/**
 * Précharge la capture de la fiche avant React. Sans cela, l'image n'est
 * découverte qu'après le téléchargement du bundle et le LCP dépasse 2,5 s sur
 * réseau mobile lent. Le thème suit le même choix que l'application.
 *
 * Les polices (108 Ko) attendent la fin de la capture : sur réseau mobile lent,
 * elles partageaient la bande passante avec l'image et retardaient le LCP.
 * La feuille arrive juste après, avant que React n'affiche le texte.
 */
function buildCoverPreload(project) {
  if (!project.image) return ''

  const light = project.image
  const dark = project.imageDark ?? project.image

  return `    <script>
      (function () {
        var stored = null
        try { stored = localStorage.getItem('portfolio.theme') } catch (error) {}
        var dark = stored === 'dark' || (stored !== 'light' && window.matchMedia('(prefers-color-scheme: dark)').matches)
        var fontsRequested = false
        function loadFonts() {
          if (fontsRequested) return
          fontsRequested = true
          var stylesheet = document.createElement('link')
          stylesheet.rel = 'stylesheet'
          stylesheet.href = '/fonts/fonts.css'
          document.head.appendChild(stylesheet)
        }
        var link = document.createElement('link')
        link.rel = 'preload'
        link.as = 'image'
        link.fetchPriority = 'high'
        link.href = dark ? '${dark}' : '${light}'
        link.addEventListener('load', loadFonts)
        link.addEventListener('error', loadFonts)
        document.head.appendChild(link)
        window.setTimeout(loadFonts, 3000)
      })()
    </script>
`
}

/**
 * Retire le préchargement des polices du modèle d'accueil : sur une fiche, la
 * feuille `fonts.css` est ajoutée par le script de préchargement de la capture.
 */
function stripFontPreloads(html) {
  const stripped = html.replace(
    /[ \t]*<!-- Polices auto-hébergées[\s\S]*?<link rel="stylesheet" href="\/fonts\/fonts\.css" \/>\r?\n?/,
    '',
  )

  if (stripped.includes('/fonts/fonts.css" />')) {
    throw new Error('Préchargement des polices introuvable dans le modèle de page')
  }

  return stripped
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
${buildCoverPreload(project)}    <link rel="canonical" href="${canonical}" />
    <link rel="alternate" hreflang="fr" href="${frenchUrl}" />
    <link rel="alternate" hreflang="en" href="${englishUrl}" />
    <link rel="alternate" hreflang="x-default" href="${frenchUrl}" />
    <link
      rel="alternate"
      type="application/rss+xml"
      title="${locale === 'en' ? 'Technical notes' : 'Notes techniques'} — Thibault Reverger"
      href="${SITE_URL}${locale === 'en' ? '/en/feed.xml' : '/feed.xml'}"
    />

    <!-- Personne : même entité que les autres pages. -->
${personJsonLd(locale)}

    <!-- Application décrite et fil d'Ariane, dans la langue de la page. -->
${projectJsonLd(project, locale)}
${breadcrumbJsonLd(project, locale)}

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
    ${stripFontPreloads(source.slice(end))}`
    const outputPath = new URL(`${caseStudyPath(project.id, locale).slice(1)}index.html`, root)

    await mkdir(new URL('.', outputPath), { recursive: true })
    await writeFile(outputPath, output)
    written += 1
  }
}

console.log(`${written} pages d'étude de cas générées`)
