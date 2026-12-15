#!/usr/bin/env node
/**
 * Vérifie que le PDF du dossier BTS correspond encore à ses sources.
 * Le contrôle porte sur le contenu (SHA-256), pas sur les dates.
 * Appelé par `npm run build` pour bloquer un dossier périmé.
 */
import { readFile } from 'node:fs/promises'
import path from 'node:path'

import { btsJob, manifestFile, root, sourceFiles } from './bts-config.mjs'
import { hashFile, isTextSource } from './cv-manifest.mjs'

function fail(message) {
  console.error(`Dossier BTS non à jour : ${message}`)
  console.error('Lancez « npm run bts » puis committez le PDF et le manifeste.')
  process.exit(1)
}

let manifest
try {
  manifest = JSON.parse(await readFile(path.join(root, manifestFile), 'utf8'))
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
  fail(`la liste des sources a changé (${[...missingSources, ...extraSources].join(', ')}).`)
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

if (!manifest.outputs[btsJob.output]) fail(`PDF absent du manifeste : ${btsJob.output}.`)

let digest
try {
  digest = await hashFile(btsJob.output)
} catch {
  fail(`PDF introuvable : ${btsJob.output}.`)
}

if (digest !== manifest.outputs[btsJob.output]) {
  fail(`PDF modifié depuis la génération : ${btsJob.output}.`)
}

const generatedAt = Date.parse(manifest.generatedAt)
if (Number.isNaN(generatedAt)) fail(`date de génération invalide (${manifest.generatedAt}).`)

const ageInDays = Math.floor((Date.now() - generatedAt) / 86_400_000)
if (ageInDays > 180) {
  console.warn(
    `Avertissement : le dossier BTS a été généré il y a ${ageInDays} jours. ` +
      'Vérifiez son contenu, puis relancez « npm run bts ».',
  )
}

console.log(
  `Dossier BTS à jour : 1 PDF et ${sourceFiles.length} sources vérifiés ` +
    `(généré le ${manifest.generatedAt.slice(0, 10)}).`,
)
