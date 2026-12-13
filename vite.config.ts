import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const rootDir = fileURLToPath(new URL('.', import.meta.url))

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
