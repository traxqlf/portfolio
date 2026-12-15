import { createHash } from 'node:crypto'
import { readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

/** Fichiers qui changent le contenu ou l'apparence des cartes. */
export const ogSources = [
  'scripts/build-og.mjs',
  'src/data/notesMeta.ts',
  'src/data/portfolio.ts',
  'src/lib/share.ts',
  'public/fonts/syne-latin.woff2',
  'public/fonts/spline-latin.woff2',
  'public/fonts/ranade.woff2',
]

export const ogRoot = fileURLToPath(new URL('..', import.meta.url))
export const ogManifestPath = 'scripts/og-manifest.json'
export const ogCardDirs = ['public/og/projects', 'public/og/notes']

const textExtensions = new Set(['.mjs', '.ts', '.tsx'])

/** Empreinte SHA-256 d'une source ; les fins de ligne des fichiers texte sont normalisées. */
export async function hashOgSource(relativePath) {
  const raw = await readFile(path.join(ogRoot, relativePath))
  const content = textExtensions.has(path.extname(relativePath))
    ? Buffer.from(raw.toString('utf8').replaceAll('\r\n', '\n'))
    : raw
  return createHash('sha256').update(content).digest('hex')
}

function toPosix(value) {
  return value.split(path.sep).join('/')
}

/**
 * Manifeste sans date ni empreinte de PNG : le rendu des polices varie selon
 * la machine. Les sources et la liste des cartes suffisent à détecter une
 * carte oubliée après un changement de texte, de données ou de mise en page.
 */
export async function buildOgManifest(files = []) {
  const sources = {}
  for (const source of [...ogSources].sort()) {
    sources[source] = await hashOgSource(source)
  }

  const outputs = files.map((file) => toPosix(path.relative(ogRoot, path.resolve(ogRoot, file)))).sort()
  return { sources, outputs }
}

export async function writeOgManifest(files) {
  const manifest = await buildOgManifest(files)
  await writeFile(path.join(ogRoot, ogManifestPath), `${JSON.stringify(manifest, null, 2)}\n`)
}
