import assert from 'node:assert/strict'
import { afterEach, test } from 'node:test'

import handler from '../api/contact.js'

const HOST = 'thibaultreverger.vercel.app'
const ORIGIN = `https://${HOST}`
const ENV_KEYS = ['RESEND_API_KEY', 'CONTACT_TO_EMAIL', 'CONTACT_FROM_EMAIL']
const originalEnv = Object.fromEntries(ENV_KEYS.map((key) => [key, process.env[key]]))
const originalFetch = globalThis.fetch

let ipCounter = 0

afterEach(() => {
  for (const key of ENV_KEYS) {
    if (originalEnv[key] === undefined) delete process.env[key]
    else process.env[key] = originalEnv[key]
  }
  globalThis.fetch = originalFetch
})

function configureEnv() {
  process.env.RESEND_API_KEY = 're_test_key'
  process.env.CONTACT_TO_EMAIL = 'owner@example.test'
  process.env.CONTACT_FROM_EMAIL = 'Portfolio <contact@example.test>'
}

function nextIp() {
  ipCounter += 1
  return `203.0.113.${ipCounter}`
}

function createResponse() {
  return {
    statusCode: 200,
    headers: {},
    body: '',
    setHeader(name, value) {
      this.headers[name.toLowerCase()] = value
    },
    end(chunk = '') {
      this.body += chunk
    },
  }
}

function createRequest({
  method = 'POST',
  body = {},
  headers = {},
} = {}) {
  return {
    method,
    headers: {
      host: HOST,
      origin: ORIGIN,
      'content-type': 'application/json',
      'x-forwarded-for': nextIp(),
      ...headers,
    },
    body,
  }
}

function validPayload(overrides = {}) {
  return {
    from: 'visitor@example.test',
    subject: 'Échange autour d’une alternance',
    message: 'Bonjour, je souhaite échanger au sujet d’une alternance en développement logiciel.',
    website: '',
    startedAt: Date.now() - 5000,
    ...overrides,
  }
}

function installFetch({ status = 200, body = { id: 'email_test' } } = {}) {
  const calls = []
  globalThis.fetch = async (url, init) => {
    calls.push({ url, init })
    return new Response(JSON.stringify(body), {
      status,
      headers: { 'Content-Type': 'application/json' },
    })
  }
  return calls
}

async function invoke(request) {
  const response = createResponse()
  await handler(request, response)
  return {
    status: response.statusCode,
    headers: response.headers,
    body: response.body ? JSON.parse(response.body) : null,
  }
}

test('refuse les méthodes autres que POST', async () => {
  configureEnv()
  const calls = installFetch()
  const result = await invoke(createRequest({ method: 'GET' }))

  assert.equal(result.status, 405)
  assert.equal(result.headers.allow, 'POST')
  assert.equal(result.body.error, 'method_not_allowed')
  assert.equal(calls.length, 0)
})

test('refuse une origine différente', async () => {
  configureEnv()
  const calls = installFetch()
  const result = await invoke(createRequest({ headers: { origin: 'https://spam.example' } }))

  assert.equal(result.status, 403)
  assert.equal(result.body.error, 'forbidden')
  assert.equal(calls.length, 0)
})

test('refuse un type de contenu non JSON', async () => {
  configureEnv()
  const calls = installFetch()
  const result = await invoke(createRequest({ headers: { 'content-type': 'text/plain' } }))

  assert.equal(result.status, 415)
  assert.equal(result.body.error, 'unsupported_media_type')
  assert.equal(calls.length, 0)
})

test('refuse un corps trop volumineux', async () => {
  configureEnv()
  const calls = installFetch()
  const result = await invoke(
    createRequest({
      body: validPayload(),
      headers: { 'content-length': String(64 * 1024) },
    }),
  )

  assert.equal(result.status, 413)
  assert.equal(result.body.error, 'too_large')
  assert.equal(calls.length, 0)
})

test('accepte silencieusement un robot pris dans le piège', async () => {
  configureEnv()
  const calls = installFetch()
  const result = await invoke(createRequest({ body: validPayload({ website: 'https://spam.example' }) }))

  assert.equal(result.status, 200)
  assert.deepEqual(result.body, { ok: true })
  assert.equal(calls.length, 0)
})

test('refuse un envoi trop rapide après le chargement', async () => {
  configureEnv()
  const calls = installFetch()
  const result = await invoke(createRequest({ body: validPayload({ startedAt: Date.now() }) }))

  assert.equal(result.status, 400)
  assert.equal(result.body.error, 'too_fast')
  assert.equal(calls.length, 0)
})

test('tolère un horodatage client en avance (horloge décalée)', async () => {
  configureEnv()
  const calls = installFetch()
  const result = await invoke(
    createRequest({ body: validPayload({ startedAt: Date.now() + 10_000 }) }),
  )

  assert.equal(result.status, 200)
  assert.deepEqual(result.body, { ok: true })
  assert.equal(calls.length, 1)
})

test('refuse un corps JSON invalide', async () => {
  configureEnv()
  const calls = installFetch()
  const result = await invoke(createRequest({ body: '{"from":' }))

  assert.equal(result.status, 400)
  assert.equal(result.body.error, 'invalid_json')
  assert.equal(calls.length, 0)
})

test('valide les champs avant l’envoi', async () => {
  configureEnv()
  const calls = installFetch()

  for (const payload of [
    validPayload({ from: 'adresse-invalide' }),
    validPayload({ message: 'Court' }),
    validPayload({ subject: 'x'.repeat(161) }),
    validPayload({ message: `${'https://example.test '.repeat(6)}message assez long` }),
  ]) {
    const result = await invoke(createRequest({ body: payload }))
    assert.equal(result.status, 400)
    assert.equal(result.body.error, 'validation')
  }

  assert.equal(calls.length, 0)
})

test('envoie un message valide via l’API Resend', async () => {
  configureEnv()
  const calls = installFetch()
  const payload = validPayload()
  const result = await invoke(createRequest({ body: payload }))

  assert.equal(result.status, 200)
  assert.deepEqual(result.body, { ok: true })
  assert.equal(calls.length, 1)
  assert.equal(calls[0].url, 'https://api.resend.com/emails')
  assert.equal(calls[0].init.method, 'POST')
  assert.equal(calls[0].init.headers.Authorization, 'Bearer re_test_key')

  const sent = JSON.parse(calls[0].init.body)
  assert.equal(sent.from, 'Portfolio <contact@example.test>')
  assert.deepEqual(sent.to, ['owner@example.test'])
  assert.equal(sent.reply_to, payload.from)
  assert.equal(sent.subject, `[Portfolio] ${payload.subject}`)
  assert.match(sent.text, /Bonjour, je souhaite échanger/)
  assert.match(sent.text, /De : visitor@example\.test/)
})

test('omet reply_to quand l’adresse du visiteur n’est pas renseignée', async () => {
  configureEnv()
  const calls = installFetch()
  const result = await invoke(createRequest({ body: validPayload({ from: '' }) }))

  assert.equal(result.status, 200)
  const sent = JSON.parse(calls[0].init.body)
  assert.equal('reply_to' in sent, false)
  assert.match(sent.text, /De : Non renseigné/)
})

test('signale une configuration absente sans appeler Resend', async () => {
  configureEnv()
  delete process.env.RESEND_API_KEY
  const calls = installFetch()
  const result = await invoke(createRequest({ body: validPayload() }))

  assert.equal(result.status, 503)
  assert.equal(result.body.error, 'unavailable')
  assert.equal(calls.length, 0)
})

test('signale un échec de Resend sans fuite de détail', async () => {
  configureEnv()
  const calls = installFetch({ status: 422, body: { message: 'détail interne' } })
  const result = await invoke(createRequest({ body: validPayload() }))

  assert.equal(result.status, 502)
  assert.deepEqual(result.body, { ok: false, error: 'delivery_failed' })
  assert.equal(calls.length, 1)
})

test('signale une requête Resend impossible', async () => {
  configureEnv()
  globalThis.fetch = async () => {
    throw new Error('réseau indisponible')
  }
  const result = await invoke(createRequest({ body: validPayload() }))

  assert.equal(result.status, 502)
  assert.deepEqual(result.body, { ok: false, error: 'delivery_failed' })
})

test('limite les envois répétés par adresse IP', async () => {
  configureEnv()
  const calls = installFetch()
  const ip = nextIp()

  for (let attempt = 1; attempt <= 5; attempt += 1) {
    const result = await invoke(
      createRequest({
        body: validPayload(),
        headers: { 'x-forwarded-for': ip },
      }),
    )
    assert.equal(result.status, 200, `envoi ${attempt}`)
  }

  const blocked = await invoke(
    createRequest({
      body: validPayload(),
      headers: { 'x-forwarded-for': ip },
    }),
  )
  assert.equal(blocked.status, 429)
  assert.equal(blocked.body.error, 'rate_limited')
  assert.match(blocked.headers['retry-after'], /^\d+$/)
  assert.equal(calls.length, 5)
})
