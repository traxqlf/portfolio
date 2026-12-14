import { readFileSync } from 'node:fs'

/*
 * Contrôle de la production après un déploiement.
 *
 * Compare les cinq en-têtes de sécurité servis par Vercel à la règle globale de
 * `vercel.json`, puis vérifie les huit redirections sans slash des études de cas.
 * Les 24 scans axe sont exécutés par `npm run test:production`.
 */

const baseUrl = (
  process.env.PRODUCTION_URL ?? 'https://thibaultreverger.vercel.app'
).replace(/\/+$/, '')
const config = JSON.parse(
  readFileSync(new URL('../vercel.json', import.meta.url), 'utf8'),
)

const SECURITY_HEADERS = new Set([
  'content-security-policy',
  'x-content-type-options',
  'referrer-policy',
  'permissions-policy',
  'x-frame-options',
])
const PAGES = ['/', '/projets/le-plein/']
const PROJECT_IDS = ['le-plein', 'pulseps4', 'cactmd', 'trxqlf-autoclicker']

let failed = false

function check(condition, message) {
  if (condition) return
  console.error(`PRODUCTION: ${message}`)
  failed = true
}

async function request(path) {
  try {
    return await fetch(`${baseUrl}${path}`, {
      redirect: 'manual',
      signal: AbortSignal.timeout(15_000),
      headers: { 'user-agent': 'portfolio-production-check/1.0' },
    })
  } catch (error) {
    check(false, `${path} : requête impossible (${String(error)})`)
    return null
  }
}

const globalRule = config.headers?.find(
  (rule) =>
    rule?.source === '/(.*)' &&
    Array.isArray(rule.headers) &&
    rule.headers.some(
      (header) =>
        typeof header?.key === 'string' &&
        SECURITY_HEADERS.has(header.key.toLowerCase()),
    ),
)

const expectedHeaders = new Map(
  (globalRule?.headers ?? [])
    .filter(
      (header) =>
        typeof header?.key === 'string' &&
        SECURITY_HEADERS.has(header.key.toLowerCase()),
    )
    .map((header) => [
      header.key.toLowerCase(),
      { name: header.key, value: header.value },
    ]),
)

check(globalRule !== undefined, 'règle globale « /(.*) » absente de vercel.json')
check(
  expectedHeaders.size === SECURITY_HEADERS.size,
  `vercel.json doit déclarer les ${SECURITY_HEADERS.size} en-têtes de sécurité`,
)

for (const path of PAGES) {
  const response = await request(path)
  if (!response) continue

  check(response.status === 200, `${path} : statut ${response.status}, attendu 200`)

  for (const [key, { name, value }] of expectedHeaders) {
    const actual = response.headers.get(key)
    check(
      actual === value,
      `${path} : ${name} absent ou différent (attendu : ${value})`,
    )
  }

  await response.body?.cancel()
}

for (const projectId of PROJECT_IDS) {
  for (const prefix of ['/projets', '/en/projects']) {
    const source = `${prefix}/${projectId}`
    const response = await request(source)
    if (!response) continue

    check(response.status === 308, `${source} : statut ${response.status}, attendu 308`)

    const location = response.headers.get('location')
    check(location !== null, `${source} : en-tête Location absent`)
    if (location === null) continue

    try {
      const target = new URL(location, `${baseUrl}${source}`)
      check(
        target.pathname === `${source}/`,
        `${source} : destination ${target.pathname}, attendu ${source}/`,
      )
    } catch {
      check(false, `${source} : Location invalide (${location})`)
    }
  }
}

if (failed) {
  console.error('PRODUCTION: contrôle échoué')
  process.exitCode = 1
} else {
  console.log(
    'PRODUCTION OK : 5 en-têtes sur 2 pages, 8 redirections sans slash en 308.',
  )
}
