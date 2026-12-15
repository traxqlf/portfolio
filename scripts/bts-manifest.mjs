import { writeFile } from 'node:fs/promises'
import path from 'node:path'

import { btsJob, manifestFile, root, sourceFiles } from './bts-config.mjs'
import { hashFile, isTextSource } from './cv-manifest.mjs'

/** Écrit l'empreinte des sources et du PDF du dossier BTS. */
export async function writeBtsManifest() {
  const sources = {}
  for (const source of sourceFiles) {
    sources[source] = await hashFile(source, { text: isTextSource(source) })
  }

  const outputs = {}
  outputs[btsJob.output] = await hashFile(btsJob.output)

  const manifest = {
    generatedAt: new Date().toISOString(),
    sources,
    outputs,
  }

  await writeFile(path.join(root, manifestFile), `${JSON.stringify(manifest, null, 2)}\n`)
}
