import { mkdir, readFile, writeFile } from 'node:fs/promises'

import { personJsonLd } from './seo.mjs'

/*
 * La page /en/ partage tout le head de la page française (polices, thème,
 * viewport) et ne remplace que le bloc balisé `locale:start` / `locale:end`.
 * Une seule source à maintenir : index.html.
 */

const root = new URL('..', import.meta.url)
const sourcePath = new URL('index.html', root)
const outputPath = new URL('en/index.html', root)

const START = '<!-- locale:start -->'
const END = '<!-- locale:end -->'

const englishHead = `    <title>Thibault Reverger — Web &amp; Software Developer</title>
    <meta
      name="description"
      content="Portfolio of Thibault Reverger, web and software developer based in Montpellier: React, TypeScript, native macOS apps in SwiftUI, and Rust / Tauri software."
    />

    <!-- Personne : même entité que la page française, en anglais. -->
${personJsonLd('en')}

    <!-- URL canonique de la version anglaise. -->
    <link rel="canonical" href="https://thibaultreverger.vercel.app/en/" />

    <!-- Aperçus de partage anglais, servis avant tout script. -->
    <meta property="og:type" content="website" />
    <meta property="og:url" content="https://thibaultreverger.vercel.app/en/" />
    <meta property="og:locale" content="en_US" />
    <meta property="og:locale:alternate" content="fr_FR" />
    <meta property="og:title" content="Thibault Reverger — Web &amp; Software Developer" />
    <meta
      property="og:description"
      content="Portfolio of Thibault Reverger: React, TypeScript, native macOS apps in SwiftUI, and Rust / Tauri software."
    />
    <meta property="og:image" content="https://thibaultreverger.vercel.app/og-image-en.png" />
    <meta property="og:image:type" content="image/png" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta
      property="og:image:alt"
      content="Share card: Thibault Reverger, web and software developer, in front of a terminal listing his projects."
    />

    <link rel="alternate" hreflang="fr" href="https://thibaultreverger.vercel.app/" />
    <link rel="alternate" hreflang="en" href="https://thibaultreverger.vercel.app/en/" />
    <link rel="alternate" hreflang="x-default" href="https://thibaultreverger.vercel.app/" />
    <link
      rel="alternate"
      type="application/rss+xml"
      title="Technical notes — Thibault Reverger"
      href="https://thibaultreverger.vercel.app/en/feed.xml"
    />

    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="Thibault Reverger — Web &amp; Software Developer" />
    <meta
      name="twitter:description"
      content="Portfolio of Thibault Reverger: React, TypeScript, native macOS apps in SwiftUI, and Rust / Tauri software."
    />
    <meta name="twitter:image" content="https://thibaultreverger.vercel.app/og-image-en.png" />
    <meta
      name="twitter:image:alt"
      content="Share card: Thibault Reverger, web and software developer, in front of a terminal listing his projects."
    />`

const source = await readFile(sourcePath, 'utf8')
const start = source.indexOf(START)
const end = source.indexOf(END)

if (start === -1 || end === -1 || end < start) {
  throw new Error('Repères locale:start / locale:end introuvables dans index.html')
}

const output = `${source.slice(0, start + START.length)}
${englishHead}
    ${source.slice(end)}`.replace('<html lang="fr"', '<html lang="en"')

await mkdir(new URL('en/', root), { recursive: true })
await writeFile(outputPath, output)
console.log('en/index.html généré depuis index.html')
