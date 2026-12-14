import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { after, test } from 'node:test'
import { fileURLToPath } from 'node:url'

/*
 * Tests du contrôle de `vercel.json`.
 *
 * Chaque cas part de la configuration réelle, puis retire ou ajoute une règle
 * qui rendrait une protection ineffectives. Le script doit refuser ces copies :
 * sans cela, le contrôle automatique pourrait lui-même passer à côté d'une
 * régression.
 */

const root = fileURLToPath(new URL('..', import.meta.url))
const checker = resolve(root, 'scripts/check-vercel.mjs')
const currentConfig = JSON.parse(readFileSync(resolve(root, 'vercel.json'), 'utf8'))
const temp = mkdtempSync(join(tmpdir(), 'vercel-check-'))
let counter = 0

after(() => rmSync(temp, { recursive: true, force: true }))

function run(config) {
  const file = join(temp, `config-${counter}.json`)
  counter += 1
  writeFileSync(file, JSON.stringify(config))

  return spawnSync(process.execPath, [checker, file], { encoding: 'utf8' })
}

function clone() {
  return structuredClone(currentConfig)
}

function globalRule(config) {
  return config.headers.find((rule) => rule.source === '/(.*)')
}

function cspHeader(config) {
  return globalRule(config).headers.find((header) => header.key === 'Content-Security-Policy')
}

function expectFailure(config, pattern) {
  const result = run(config)
  assert.equal(result.status, 1)
  assert.match(result.stderr, pattern)
}

test('la configuration actuelle est acceptée', () => {
  const result = run(currentConfig)
  assert.equal(result.status, 0)
  assert.match(result.stdout, /VERCEL OK/)
})

test('une racine nulle est refusée', () => {
  expectFailure(null, /racine doit être un objet JSON/)
})

test('un en-tête absent est refusé', () => {
  const config = clone()
  globalRule(config).headers = globalRule(config).headers.filter(
    (header) => header.key !== 'X-Frame-Options',
  )
  expectFailure(config, /X-Frame-Options est absent/)
})

test('une règle globale conditionnelle est refusée', () => {
  const config = clone()
  globalRule(config).has = [{ type: 'host', value: 'example.com' }]
  expectFailure(config, /ne doit pas être conditionnelle/)
})

test('une dérogation par chemin est refusée', () => {
  const config = clone()
  config.headers.push({
    source: '/projets/(.*)',
    headers: [{ key: 'X-Frame-Options', value: 'SAMEORIGIN' }],
  })
  expectFailure(config, /en-têtes de sécurité doivent être globaux/)
})

test('une directive CSP dupliquée est refusée', () => {
  const config = clone()
  cspHeader(config).value += "; frame-ancestors *"
  expectFailure(config, /directive frame-ancestors est dupliquée/)
})

test('une redirection large est refusée', () => {
  const config = clone()
  config.redirects.unshift({
    source: '/projets/(.*)',
    destination: '/404.html',
    permanent: true,
  })
  expectFailure(config, /redirection inattendue|redirection globale/)
})

test('une redirection avec un motif large est refusée', () => {
  const config = clone()
  config.redirects.unshift({
    source: '/projets(.*)',
    destination: '/404.html',
    permanent: true,
  })
  expectFailure(config, /redirection inattendue/)
})

test('une redirection sans source est refusée', () => {
  const config = clone()
  config.redirects.push({ destination: '/404.html', permanent: true })
  expectFailure(config, /source invalide/)
})

test('une redirection sans slash manquante est refusée', () => {
  const config = clone()
  config.redirects = config.redirects.filter((rule) => rule.source !== '/projets/:project')
  expectFailure(config, /FR : une seule redirection/)
})
