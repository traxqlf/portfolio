import { readFile, readdir } from 'node:fs/promises'
import path from 'node:path'

import { buildOgManifest, ogCardDirs, ogManifestPath, ogRoot } from './og-manifest.mjs'

function fail(lines) {
  console.error(`Cartes Open Graph à régénérer avec « npm run og » :\n- ${lines.join('\n- ')}`)
  process.exit(1)
}

let manifest
try {
  manifest = JSON.parse(await readFile(path.join(ogRoot, ogManifestPath), 'utf8'))
} catch (error) {
  fail([`manifeste illisible (${ogManifestPath}) : ${String(error.message).split('\n')[0]}`])
}

const errors = []
let current
let manifestSources
try {
  current = await buildOgManifest(manifest.outputs ?? [])
  manifestSources = manifest.sources ?? {}
} catch (error) {
  fail([`source illisible : ${String(error.message).split('\n')[0]}`])
}

for (const [source, hash] of Object.entries(current.sources)) {
  if (manifestSources[source] !== hash) errors.push(`source modifiée : ${source}`)
}
for (const source of Object.keys(manifestSources)) {
  if (!(source in current.sources)) errors.push(`source inconnue : ${source}`)
}

const present = []
for (const dir of ogCardDirs) {
  try {
    const entries = await readdir(path.join(ogRoot, dir), { withFileTypes: true })
    for (const entry of entries) {
      if (entry.isFile() && entry.name.endsWith('.png')) present.push(`${dir}/${entry.name}`)
    }
  } catch {
    errors.push(`dossier absent : ${dir}`)
  }
}

const listed = new Set(manifest.outputs ?? [])
const found = new Set(present)
for (const file of [...found].sort()) {
  if (!listed.has(file)) errors.push(`carte non répertoriée : ${file}`)
}
for (const file of [...listed].sort()) {
  if (!found.has(file)) errors.push(`carte absente : ${file}`)
}

if (errors.length > 0) fail(errors)
console.log(`${listed.size} cartes Open Graph à jour (${Object.keys(manifestSources).length} sources vérifiées).`)
