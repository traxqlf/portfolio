import { mkdir, writeFile } from 'node:fs/promises'

import { notesMeta, notesUi } from '../src/data/notesMeta.ts'
import { notePath, notesPath } from '../src/lib/routes.ts'
import { SITE_URL } from './seo.mjs'

/*
 * Deux flux RSS 2.0, un par langue. Ils contiennent les notes complètes sous
 * forme de résumé et de lien : le lecteur garde la maîtrise du texte, le site
 * garde la source canonique.
 */

const root = new URL('..', import.meta.url)

function escapeXml(value) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;')
}

/** RFC 822, attendu par RSS pour `pubDate` et `lastBuildDate`. */
function rfc822(value) {
  return new Date(`${value}T12:00:00Z`).toUTCString()
}

function buildFeed(locale) {
  const notes = [...notesMeta[locale]].sort((a, b) => b.date.localeCompare(a.date))
  const latest = notes.reduce((value, note) => (note.updatedAt > value ? note.updatedAt : value), '')
  const canonical = `${SITE_URL}${notesPath(locale)}`
  const title = `${notesUi[locale].eyebrow} — Thibault Reverger`
  const language = locale === 'en' ? 'en' : 'fr'

  const items = notes
    .map(
      (note) => `    <item>
      <title>${escapeXml(note.title)}</title>
      <link>${SITE_URL}${notePath(note.id, locale)}</link>
      <guid isPermaLink="true">${SITE_URL}${notePath(note.id, locale)}</guid>
      <pubDate>${rfc822(note.date)}</pubDate>
      <description>${escapeXml(note.description)}</description>
      <category>${escapeXml(notesUi[locale].eyebrow)}</category>
    </item>`,
    )
    .join('\n')

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(title)}</title>
    <link>${canonical}</link>
    <description>${escapeXml(notesUi[locale].indexDescription)}</description>
    <language>${language}</language>
    <lastBuildDate>${rfc822(latest)}</lastBuildDate>
    <atom:link href="${SITE_URL}${locale === 'en' ? '/en/feed.xml' : '/feed.xml'}" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>
`
}

for (const locale of ['fr', 'en']) {
  const outputPath = new URL(locale === 'en' ? 'public/en/feed.xml' : 'public/feed.xml', root)
  await mkdir(new URL('.', outputPath), { recursive: true })
  await writeFile(outputPath, buildFeed(locale))
}

console.log('2 flux RSS générés')
