#!/usr/bin/env node
/**
 * Vérifie que les PDF et QR livrés correspondent encore aux sources du CV.
 *
 * Le contrôle porte sur le contenu (SHA-256), pas seulement sur les dates :
 * un fichier restauré par Git peut avoir une date récente. Si une source a
 * changé, ou si un PDF a été remplacé, la commande échoue avec la marche à
 * suivre. Elle est appelée par `npm run build` pour bloquer un PDF périmé.
 */
import { readFile } from 'node:fs/promises'
import path from 'node:path'

import { cvJobs, manifestFile, qrJobs, root, sourceFiles } from './cv-config.mjs'
import { hashFile, isTextSource } from './cv-manifest.mjs'

const manifestPath = path.join(root, manifestFile)

function fail(message) {
  console.error(`CV non à jour : ${message}`)
  console.error('Lancez « npm run cv » puis commitez les PDF, les QR et le manifeste.')
  process.exit(1)
}

let manifest
try {
  manifest = JSON.parse(await readFile(manifestPath, 'utf8'))
} catch {
  fail(`manifeste absent ou illisible (${manifestFile}).`)
}

if (
  !manifest ||
  typeof manifest !== 'object' ||
  typeof manifest.generatedAt !== 'string' ||
  typeof manifest.sources !== 'object' ||
  typeof manifest.outputs !== 'object'
) {
  fail(`format de manifeste invalide (${manifestFile}).`)
}

const expectedSources = [...sourceFiles].sort()
const recordedSources = Object.keys(manifest.sources).sort()
const missingSources = expectedSources.filter((source) => !recordedSources.includes(source))
const extraSources = recordedSources.filter((source) => !expectedSources.includes(source))

if (missingSources.length > 0 || extraSources.length > 0) {
  fail(
    `la liste des sources a changé (${[...missingSources, ...extraSources].join(', ')}).`,
  )
}

const changedSources = []
for (const source of expectedSources) {
  let digest
  try {
    digest = await hashFile(source, { text: isTextSource(source) })
  } catch {
    fail(`source introuvable : ${source}.`)
  }

  if (digest !== manifest.sources[source]) changedSources.push(source)
}

if (changedSources.length > 0) {
  fail(`source modifiée depuis la génération : ${changedSources.join(', ')}.`)
}

// Le QR et le libellé imprimé doivent pointer vers la même version du site.
for (const qr of qrJobs) {
  const cv = cvJobs.find((job) => job.label === qr.label)
  if (!cv) fail(`source PDF introuvable pour le QR ${qr.label}.`)

  const html = await readFile(path.join(root, cv.source), 'utf8')
  const filename = path.basename(qr.output)
  if (!html.includes(`src="${filename}"`)) {
    fail(`le CV ${qr.label} ne référence pas ${filename}.`)
  }

  const printedUrl = qr.url.replace(/^https?:\/\//, '')
  if (!html.includes(printedUrl)) {
    fail(`le libellé du QR ${qr.label} ne correspond pas à ${qr.url}.`)
  }
}

for (const job of cvJobs) {
  if (!manifest.outputs[job.output]) fail(`PDF absent du manifeste : ${job.output}.`)

  let digest
  try {
    digest = await hashFile(job.output)
  } catch {
    fail(`PDF introuvable : ${job.output}.`)
  }

  if (digest !== manifest.outputs[job.output]) {
    fail(`PDF modifié depuis la génération : ${job.output}.`)
  }
}

const generatedAt = Date.parse(manifest.generatedAt)
if (Number.isNaN(generatedAt)) fail(`date de génération invalide (${manifest.generatedAt}).`)

const ageInDays = Math.floor((Date.now() - generatedAt) / 86_400_000)
if (ageInDays > 180) {
  console.warn(
    `Avertissement : les CV ont été générés il y a ${ageInDays} jours. ` +
      'Vérifiez leur contenu, puis relancez « npm run cv ».',
  )
}

console.log(
  `CV à jour : ${cvJobs.length} PDF et ${sourceFiles.length} sources vérifiés ` +
    `(généré le ${manifest.generatedAt.slice(0, 10)}).`,
)
