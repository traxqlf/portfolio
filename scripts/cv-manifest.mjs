import { createHash } from 'node:crypto'
import { readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'

import { cvJobs, manifestFile, root, sourceFiles } from './cv-config.mjs'

/** Sources texte : un passage Windows ↔ Unix ne doit pas périmer le CV. */
const textExtensions = new Set(['.css', '.html', '.md', '.mjs', '.txt'])

/** Empreinte SHA-256 d'un fichier du dépôt. */
export async function hashFile(relativePath, { text = false } = {}) {
  const raw = await readFile(path.join(root, relativePath))
  const content = text ? Buffer.from(raw.toString('utf8').replaceAll('\r\n', '\n')) : raw
  return createHash('sha256').update(content).digest('hex')
}

/** Indique si un chemin source est du texte, pour normaliser ses fins de ligne. */
export function isTextSource(relativePath) {
  return textExtensions.has(path.extname(relativePath).toLowerCase())
}

/**
 * Écrit l'empreinte des sources et des PDF. Le contrôle de fraîcheur compare
 * cette empreinte : un HTML modifié sans régénération fait échouer le build.
 */
export async function writeCvManifest() {
  const sources = {}
  for (const source of sourceFiles) {
    sources[source] = await hashFile(source, { text: isTextSource(source) })
  }

  const outputs = {}
  for (const job of cvJobs) outputs[job.output] = await hashFile(job.output)

  const manifest = {
    generatedAt: new Date().toISOString(),
    sources,
    outputs,
  }

  await writeFile(path.join(root, manifestFile), `${JSON.stringify(manifest, null, 2)}\n`)
}
