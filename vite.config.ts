import { existsSync, readdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const rootDir = fileURLToPath(new URL('.', import.meta.url))

/**
 * Les pages de notes sont générées par `scripts/build-note-html.mjs` avant
 * Vite. On les déclare comme entrées pour que le build conserve leur chemin
 * (`/notes/<id>/`) et leur head propre.
 */
function noteInputs(): Record<string, string> {
  const inputs: Record<string, string> = {}

  for (const [directory, prefix] of [
    ['notes', 'note-fr'],
    ['en/notes', 'note-en'],
  ] as const) {
    const absoluteDirectory = resolve(rootDir, directory)
    if (!existsSync(absoluteDirectory)) continue

    const indexFile = resolve(absoluteDirectory, 'index.html')
    if (existsSync(indexFile)) inputs[`${prefix}-index`] = indexFile

    for (const entry of readdirSync(absoluteDirectory, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue

      const file = resolve(absoluteDirectory, entry.name, 'index.html')
      if (existsSync(file)) inputs[`${prefix}-${entry.name}`] = file
    }
  }

  return inputs
}

/**
 * Les pages d'étude de cas sont générées par `scripts/build-case-html.mjs`
 * avant Vite. On les déclare comme entrées pour que le build conserve leur
 * chemin (`/projets/<id>/`) et leur head propre.
 */
function caseStudyInputs(): Record<string, string> {
  const inputs: Record<string, string> = {}

  for (const [directory, prefix] of [
    ['projets', 'case-fr'],
    ['en/projects', 'case-en'],
  ] as const) {
    const absoluteDirectory = resolve(rootDir, directory)
    if (!existsSync(absoluteDirectory)) continue

    for (const entry of readdirSync(absoluteDirectory, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue

      const file = resolve(absoluteDirectory, entry.name, 'index.html')
      if (existsSync(file)) inputs[`${prefix}-${entry.name}`] = file
    }
  }

  return inputs
}

/**
 * Les pages légales sont générées par `scripts/build-legal-html.mjs` avant
 * Vite. On les déclare comme entrées pour conserver leur chemin et leur head.
 */
function legalInputs(): Record<string, string> {
  const inputs: Record<string, string> = {}

  for (const [directory, prefix] of [
    ['mentions-legales', 'legal-fr'],
    ['politique-de-confidentialite', 'privacy-fr'],
    ['en/legal-notice', 'legal-en'],
    ['en/privacy-policy', 'privacy-en'],
  ] as const) {
    const file = resolve(rootDir, directory, 'index.html')
    if (existsSync(file)) inputs[prefix] = file
  }

  return inputs
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    // Base déclarée : iOS 16.2+ / Safari 16.2+ (color-mix, svh, inert).
    target: 'safari16.2',
    cssTarget: 'safari16.2',
    rolldownOptions: {
      // Deux entrées : la page française et la page anglaise statique à /en/,
      // servie aux robots sociaux avant l'exécution du JS.
      input: {
        main: resolve(rootDir, 'index.html'),
        en: resolve(rootDir, 'en/index.html'),
        notFound: resolve(rootDir, '404.html'),
        ...caseStudyInputs(),
        ...noteInputs(),
        ...legalInputs(),
      },
      output: {
        /*
         * Trois familles stables (React, Framer Motion, icônes) sortent du
         * bundle applicatif : chacune reste sous 500 kB, se met en cache
         * indépendamment et n'est pas invalidée à chaque retouche d'interface.
         */
        codeSplitting: {
          groups: [
            {
              name: 'react',
              test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/,
              priority: 3,
            },
            {
              name: 'motion',
              test: /node_modules[\\/](framer-motion|motion-dom|motion-utils)[\\/]/,
              priority: 2,
            },
            {
              name: 'icons',
              test: /node_modules[\\/]lucide-react[\\/]/,
              priority: 1,
            },
          ],
        },
      },
    },
  },
})
