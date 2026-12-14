import { setTimeout as delay } from 'node:timers/promises'

/*
 * Attend que la production serve le commit poussé sur `main`.
 *
 * Vercel n'envoie pas d'événement `deployment_status` à GitHub dans ce projet.
 * Le workflow de production démarre donc au push, puis attend ce marqueur avant
 * de vérifier les en-têtes, les redirections et les scans d'accessibilité.
 */

const baseUrl = (
  process.env.PRODUCTION_URL ?? 'https://thibaultreverger.vercel.app'
).replace(/\/+$/, '')
const expected = process.env.EXPECTED_COMMIT?.trim()
const timeoutMs = Number.parseInt(process.env.WAIT_TIMEOUT_MS ?? '600000', 10)
const intervalMs = 5_000

if (!expected) {
  console.error('PRODUCTION: EXPECTED_COMMIT est absent')
  process.exit(1)
}

if (!Number.isFinite(timeoutMs) || timeoutMs <= 0) {
  console.error('PRODUCTION: WAIT_TIMEOUT_MS est invalide')
  process.exit(1)
}

const markerUrl = `${baseUrl}/build-commit.txt`
const deadline = Date.now() + timeoutMs
let last = 'aucune réponse'

console.log(`PRODUCTION: attente de ${expected} sur ${markerUrl}`)

while (Date.now() < deadline) {
  try {
    const response = await fetch(`${markerUrl}?v=${Date.now()}`, {
      cache: 'no-store',
      signal: AbortSignal.timeout(10_000),
    })
    const body = (await response.text()).trim().slice(0, 200)
    last = response.ok ? body || '(vide)' : `HTTP ${response.status}`

    if (response.ok && body === expected) {
      console.log(`PRODUCTION: commit ${expected} en ligne`)
      process.exit(0)
    }
  } catch (error) {
    last =
      error instanceof Error && error.name === 'TimeoutError'
        ? 'délai réseau dépassé'
        : String(error)
  }

  await delay(intervalMs)
}

console.error(
  `PRODUCTION: délai dépassé (${timeoutMs} ms), dernier état : ${last}`,
)
process.exit(1)
