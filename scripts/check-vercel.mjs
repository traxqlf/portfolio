import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

/*
 * Contrôle de `vercel.json` avant une mise en ligne.
 *
 * Le fichier n'est pas exécuté par Vite : une faute de frappe peut donc
 * supprimer un en-tête ou une redirection sans casser le build. Ce script
 * vérifie les cinq en-têtes de sécurité et les deux redirections sans slash
 * des études de cas. Il refuse aussi les règles qui rendraient ces protections
 * ineffectives : condition globale, dérogation par chemin, directive CSP
 * dupliquée ou redirection plus large.
 *
 * Il tourne dans `prebuild`, dans la CI et dans `npm run check`.
 */

const root = fileURLToPath(new URL('..', import.meta.url))
const configPath = process.argv[2]
  ? resolve(process.cwd(), process.argv[2])
  : resolve(root, 'vercel.json')

const SECURITY_HEADERS = new Map([
  ['content-security-policy', 'Content-Security-Policy'],
  ['x-content-type-options', 'X-Content-Type-Options'],
  ['referrer-policy', 'Referrer-Policy'],
  ['permissions-policy', 'Permissions-Policy'],
  ['x-frame-options', 'X-Frame-Options'],
])

const EXPECTED_REDIRECTS = new Map([
  ['/projets/:project', { destination: '/projets/:project/', label: 'FR' }],
  ['/en/projects/:project', { destination: '/en/projects/:project/', label: 'EN' }],
])

let failed = false

function check(condition, message) {
  if (condition) return
  console.error(`VERCEL: ${message}`)
  failed = true
}

function fail(message) {
  check(false, message)
}

function isObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function isGlobalSource(source) {
  return (
    source === '/(.*)' ||
    source === '/:path*' ||
    source === '/:path(.*)' ||
    source === '/:path+' ||
    source === '/*' ||
    source === '/.*' ||
    (typeof source === 'string' && source.startsWith('/:path('))
  )
}

function isCaseStudySource(source) {
  if (typeof source !== 'string') return false

  return (
    source === '/projets' ||
    source === '/en/projects' ||
    source.startsWith('/projets/') ||
    source.startsWith('/en/projects/') ||
    source.startsWith('/projets(') ||
    source.startsWith('/en/projects(')
  )
}

function readConfig() {
  if (!existsSync(configPath)) {
    fail(`${configPath} est absent`)
    return null
  }

  try {
    return JSON.parse(readFileSync(configPath, 'utf8'))
  } catch (error) {
    fail(`JSON invalide : ${error.message}`)
    return null
  }
}

function checkRedirects(redirects) {
  check(redirects.length > 0, 'aucune redirection trouvée')

  for (const rule of redirects) {
    if (!isObject(rule)) {
      fail('une redirection n’est pas un objet')
      continue
    }

    const source = rule.source
    const destination = rule.destination

    check(
      typeof source === 'string' && source.startsWith('/'),
      `source invalide : ${String(source)}`,
    )
    check(
      typeof destination === 'string' &&
        (destination.startsWith('/') || destination.startsWith('https://')),
      `destination invalide pour ${String(source)}`,
    )
    check(source !== destination, `redirection vers elle-même : ${String(source)}`)

    if (isGlobalSource(source)) {
      fail(`redirection globale ${source} : elle peut masquer les études de cas`)
    }
    if (isCaseStudySource(source) && !EXPECTED_REDIRECTS.has(source)) {
      fail(`redirection inattendue ${source} : elle peut masquer une étude de cas`)
    }
  }

  for (const [source, { destination, label }] of EXPECTED_REDIRECTS) {
    const matches = redirects.filter((rule) => rule?.source === source)

    check(matches.length === 1, `${label} : une seule redirection doit partir de ${source}`)
    if (matches.length !== 1) continue

    const rule = matches[0]
    check(
      rule.destination === destination,
      `${label} : ${source} doit aller vers ${destination}`,
    )
    check(
      rule.permanent === true || rule.statusCode === 301 || rule.statusCode === 308,
      `${label} : la redirection de ${source} doit être permanente`,
    )
    check(
      !rule.has && !rule.missing,
      `${label} : la redirection de ${source} ne doit pas être conditionnelle`,
    )
  }
}

function checkSecurityHeaders(headerRules) {
  const headers = new Map()
  let globalRuleCount = 0

  for (const rule of headerRules) {
    if (!isObject(rule) || !Array.isArray(rule.headers)) continue

    const securityHeaders = rule.headers.filter(
      (header) =>
        isObject(header) &&
        typeof header.key === 'string' &&
        SECURITY_HEADERS.has(header.key.toLowerCase()),
    )
    if (securityHeaders.length === 0) continue

    if (!isGlobalSource(rule.source)) {
      fail(
        `les en-têtes de sécurité doivent être globaux, pas sur ${String(rule.source)}`,
      )
      continue
    }
    if (rule.has || rule.missing) {
      fail(
        `la règle globale ${String(rule.source)} ne doit pas être conditionnelle`,
      )
      continue
    }

    globalRuleCount += 1
    for (const header of securityHeaders) {
      const key = header.key.toLowerCase()
      const previous = headers.get(key)
      if (previous && previous.value !== header.value) {
        fail(`${SECURITY_HEADERS.get(key)} a deux valeurs globales différentes`)
        continue
      }
      headers.set(key, header)
    }
  }

  check(globalRuleCount > 0, 'aucune règle globale de sécurité (source « /(.*) »)')

  const value = (name) => headers.get(name)?.value

  for (const [key, expected] of [
    ['x-content-type-options', 'nosniff'],
    ['referrer-policy', 'strict-origin-when-cross-origin'],
    ['x-frame-options', 'DENY'],
  ]) {
    const actual = value(key)
    const name = SECURITY_HEADERS.get(key)
    if (typeof actual !== 'string') {
      fail(`${name} est absent`)
      continue
    }
    check(actual === expected, `${name} doit valoir « ${expected} »`)
  }

  const permissions = value('permissions-policy')
  if (typeof permissions !== 'string') {
    fail('Permissions-Policy est absent')
  } else {
    const policy = permissions.replace(/\s+/g, '')
    for (const directive of [
      'camera=()',
      'microphone=()',
      'geolocation=()',
      'payment=()',
      'usb=()',
    ]) {
      check(
        policy.split(',').includes(directive),
        `Permissions-Policy doit contenir « ${directive} »`,
      )
    }
    check(!policy.includes('*'), 'Permissions-Policy ne doit pas contenir « * »')
  }

  const csp = value('content-security-policy')
  if (typeof csp !== 'string') {
    fail('Content-Security-Policy est absente')
  } else {
    checkCsp(csp)
  }
}

function parseCsp(csp) {
  const directives = new Map()

  for (const part of csp.split(';')) {
    const tokens = part.trim().split(/\s+/).filter(Boolean)
    if (tokens.length === 0) continue

    const [name, ...sources] = tokens
    const key = name.toLowerCase()

    // Un navigateur garde la première occurrence d'une directive. Une seconde
    // occurrence est ignorée : la refuser évite de valider une politique
    // différente de celle qui est appliquée.
    if (directives.has(key)) {
      fail(`CSP : la directive ${key} est dupliquée`)
      continue
    }
    directives.set(key, sources)
  }

  return directives
}

function checkCsp(csp) {
  const directives = parseCsp(csp)
  const sources = (name) => directives.get(name) ?? []

  function requireSources(name, required) {
    check(directives.has(name), `CSP : ${name} est absent`)
    for (const source of required) {
      check(sources(name).includes(source), `CSP : ${name} doit contenir ${source}`)
    }
  }

  function rejectSources(name, forbidden) {
    for (const source of sources(name)) {
      check(!forbidden.includes(source), `CSP : ${name} contient une source trop large`)
    }
  }

  function exactDirective(name, expected) {
    const values = sources(name)
    check(
      values.length === 1 && values[0] === expected,
      `CSP : ${name} doit valoir « ${expected} »`,
    )
  }

  exactDirective('default-src', "'self'")

  requireSources('script-src', ["'self'", "'unsafe-inline'"])
  rejectSources('script-src', [
    '*',
    'http:',
    'https:',
    'data:',
    'blob:',
    "'unsafe-eval'",
    "'wasm-unsafe-eval'",
    'https://cloud.umami.is',
    'https://gateway.umami.is',
  ])

  requireSources('style-src', ["'self'", "'unsafe-inline'"])
  rejectSources('style-src', ['*', 'http:', 'https:'])

  requireSources('img-src', ["'self'", 'data:', 'blob:'])
  // Les logos sont copiés dans public/ : aucun domaine d'image tiers.
  rejectSources('img-src', [
    '*',
    'http:',
    'https:',
    'https://upload.wikimedia.org',
    'https://cloud.umami.is',
    'https://gateway.umami.is',
  ])

  requireSources('font-src', ["'self'"])
  rejectSources('font-src', ['*', 'http:', 'https:'])

  requireSources('connect-src', ["'self'"])
  rejectSources('connect-src', [
    '*',
    'http:',
    'https:',
    'https://cloud.umami.is',
    'https://gateway.umami.is',
  ])

  exactDirective('object-src', "'none'")
  exactDirective('base-uri', "'self'")
  exactDirective('form-action', "'self'")
  exactDirective('frame-ancestors', "'none'")

  check(
    directives.has('upgrade-insecure-requests') &&
      sources('upgrade-insecure-requests').length === 0,
    'CSP : upgrade-insecure-requests est absent ou mal formé',
  )
}

const config = readConfig()

if (!isObject(config)) {
  fail('la racine doit être un objet JSON')
} else {
  check(
    config.trailingSlash === undefined,
    'trailingSlash doit rester indéfini : les redirections des études de cas sont explicites',
  )

  if (!Array.isArray(config.redirects)) {
    fail('redirects doit être un tableau')
  } else {
    checkRedirects(config.redirects)
  }

  if (!Array.isArray(config.headers)) {
    fail('headers doit être un tableau')
  } else {
    checkSecurityHeaders(config.headers)
  }
}

if (failed) {
  console.error('VERCEL: contrôle échoué')
  process.exitCode = 1
} else {
  console.log('VERCEL OK : 5 en-têtes de sécurité et 2 redirections sans slash.')
}
