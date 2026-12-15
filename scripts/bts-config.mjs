import path from 'node:path'
import { fileURLToPath } from 'node:url'

/** Racine du dépôt, partagée par le générateur et le contrôle de fraîcheur. */
export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

/** Source imprimable et PDF public du dossier BTS d'une page. */
export const btsJob = {
  label: 'dossier BTS',
  source: 'scripts/bts-source.html',
  output: 'public/Thibault-Reverger-Dossier-BTS.pdf',
}

/**
 * Feuille de polices et polices utilisées par le dossier BTS.
 * Les textes monospace prennent la pile système : Spline n'est pas suivie.
 */
const fontFiles = [
  'public/fonts/fonts.css',
  'public/fonts/ranade.woff2',
  'public/fonts/syne-latin-ext.woff2',
  'public/fonts/syne-latin.woff2',
]

/** Sources prises en compte par l'empreinte du dossier BTS. */
export const sourceFiles = ['scripts/bts.css', 'scripts/bts-source.html', ...fontFiles].sort()

export const manifestFile = 'scripts/bts-manifest.json'
