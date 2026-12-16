/*
 * Formulaire de contact : reçoit un message du site et l'envoie par e-mail
 * avec l'API HTTP de Resend, sans dépendance supplémentaire.
 *
 * Protections : même origine, piège à robots, délai minimal après l'ouverture
 * de la page, longueurs bornées, nombre de liens limité, limitation par IP en
 * mémoire et validation stricte avant tout appel externe.
 *
 * Variables d'environnement (côté serveur, sans préfixe VITE_) :
 * - RESEND_API_KEY (obligatoire) ;
 * - CONTACT_TO_EMAIL (défaut : thibault.reverger28@gmail.com) ;
 * - CONTACT_FROM_EMAIL (défaut : Portfolio <onboarding@resend.dev>).
 */

const RESEND_ENDPOINT = 'https://api.resend.com/emails'
const DEFAULT_TO_EMAIL = 'thibault.reverger28@gmail.com'
const DEFAULT_FROM_EMAIL = 'Portfolio <onboarding@resend.dev>'

const MAX_BODY_BYTES = 32 * 1024
const MIN_MESSAGE_LENGTH = 10
const MAX_MESSAGE_LENGTH = 5000
const MAX_SUBJECT_LENGTH = 160
const MAX_EMAIL_LENGTH = 254
const MAX_LINKS = 5
const MIN_DELAY_MS = 1200
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000
const RATE_LIMIT_MAX = 5

const EMAIL_PATTERN = /^[^\s@<>()[\],;:"]+@[^\s@<>()[\],;:"]+\.[^\s@<>()[\],;:"]{2,}$/
const LINK_PATTERN = /(?:https?:\/\/|www\.)\S+/gi

class RequestError extends Error {
  constructor(status, code) {
    super(code)
    this.status = status
    this.code = code
  }
}

/** Limitation en mémoire, par instance de fonction : elle complète le piège à robots. */
const rateLimits = new Map()

function headerValue(request, name) {
  const value = request.headers?.[name]
  if (Array.isArray(value)) return value[0] ?? ''
  return typeof value === 'string' ? value : ''
}

function clientIp(request) {
  const forwarded = headerValue(request, 'x-forwarded-for').split(',')[0]?.trim()
  return forwarded || headerValue(request, 'x-real-ip').trim() || 'unknown'
}

function isSameOrigin(request) {
  const origin = headerValue(request, 'origin')
  if (!origin) return true

  try {
    const forwardedHost = headerValue(request, 'x-forwarded-host').split(',')[0]?.trim()
    const host = (forwardedHost || headerValue(request, 'host')).toLowerCase()
    return new URL(origin).host.toLowerCase() === host
  } catch {
    return false
  }
}

function takeRateLimit(ip, now) {
  if (rateLimits.size > 500) {
    for (const [key, entry] of rateLimits) {
      if (entry.resetAt <= now) rateLimits.delete(key)
    }
  }

  const current = rateLimits.get(ip)
  if (!current || current.resetAt <= now) {
    rateLimits.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS })
    return { allowed: true }
  }

  if (current.count >= RATE_LIMIT_MAX) {
    return {
      allowed: false,
      retryAfter: Math.max(1, Math.ceil((current.resetAt - now) / 1000)),
    }
  }

  current.count += 1
  return { allowed: true }
}

function sendJson(response, status, payload, headers = {}) {
  response.statusCode = status
  response.setHeader('Content-Type', 'application/json; charset=utf-8')
  response.setHeader('Cache-Control', 'no-store')
  for (const [name, value] of Object.entries(headers)) response.setHeader(name, value)
  response.end(JSON.stringify(payload))
}

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value) && !Buffer.isBuffer(value)
}

function parseJson(text) {
  if (Buffer.byteLength(text) > MAX_BODY_BYTES) {
    throw new RequestError(413, 'too_large')
  }

  let parsed
  try {
    parsed = JSON.parse(text)
  } catch {
    throw new RequestError(400, 'invalid_json')
  }
  if (!isPlainObject(parsed)) throw new RequestError(400, 'invalid_body')
  return parsed
}

async function readPayload(request) {
  const declaredLength = Number(headerValue(request, 'content-length'))
  if (Number.isFinite(declaredLength) && declaredLength > MAX_BODY_BYTES) {
    throw new RequestError(413, 'too_large')
  }

  if (isPlainObject(request.body)) {
    if (Buffer.byteLength(JSON.stringify(request.body)) > MAX_BODY_BYTES) {
      throw new RequestError(413, 'too_large')
    }
    return request.body
  }

  if (typeof request.body === 'string' || Buffer.isBuffer(request.body)) {
    const text = Buffer.isBuffer(request.body) ? request.body.toString('utf8') : request.body
    return parseJson(text)
  }

  const chunks = []
  let size = 0
  for await (const chunk of request) {
    const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)
    size += buffer.length
    if (size > MAX_BODY_BYTES) throw new RequestError(413, 'too_large')
    chunks.push(buffer)
  }

  return parseJson(Buffer.concat(chunks).toString('utf8'))
}

function validatePayload(payload, now) {
  if (payload.website !== undefined && String(payload.website).trim() !== '') {
    return { honeypot: true }
  }

  if (payload.from !== undefined && typeof payload.from !== 'string') return { error: 'validation' }
  if (payload.subject !== undefined && typeof payload.subject !== 'string') return { error: 'validation' }
  if (typeof payload.message !== 'string') return { error: 'validation' }

  const from = (payload.from ?? '').trim()
  const rawSubject = (payload.subject ?? '').trim()
  const message = payload.message.trim()

  if (from.length > MAX_EMAIL_LENGTH || (from && !EMAIL_PATTERN.test(from))) {
    return { error: 'validation' }
  }
  if (rawSubject.length > MAX_SUBJECT_LENGTH) return { error: 'validation' }
  if (message.length < MIN_MESSAGE_LENGTH || message.length > MAX_MESSAGE_LENGTH) {
    return { error: 'validation' }
  }
  if ((message.match(LINK_PATTERN) ?? []).length > MAX_LINKS) return { error: 'validation' }

  const startedAt = Number(payload.startedAt)
  if (!Number.isFinite(startedAt)) return { error: 'validation' }
  // Une horloge client en avance donne un écart négatif : on la tolère plutôt
  // que de bloquer un visiteur légitime.
  const elapsed = now - startedAt
  if (elapsed >= 0 && elapsed < MIN_DELAY_MS) return { error: 'too_fast' }

  return {
    ok: true,
    from,
    subject: rawSubject.replace(/\s+/g, ' ') || 'Nouveau message depuis le portfolio',
    message: message.replace(/\r\n?/g, '\n'),
  }
}

function buildEmailText({ from, subject, message }) {
  return [
    'Nouveau message envoyé depuis le portfolio.',
    '',
    `De : ${from || 'Non renseigné'}`,
    `Objet : ${subject}`,
    '',
    message,
    '',
    '—',
    'Envoyé depuis le formulaire de contact de thibaultreverger.vercel.app',
  ].join('\n')
}

async function sendWithResend({ from, subject, message }) {
  const apiKey = process.env.RESEND_API_KEY?.trim()
  if (!apiKey) {
    console.error('CONTACT: RESEND_API_KEY absent')
    return { status: 503, code: 'unavailable' }
  }

  const to = process.env.CONTACT_TO_EMAIL?.trim() || DEFAULT_TO_EMAIL
  const sender = process.env.CONTACT_FROM_EMAIL?.trim() || DEFAULT_FROM_EMAIL

  try {
    const response = await fetch(RESEND_ENDPOINT, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: sender,
        to: [to],
        ...(from ? { reply_to: from } : {}),
        subject: `[Portfolio] ${subject}`,
        text: buildEmailText({ from, subject, message }),
      }),
      signal: AbortSignal.timeout(10_000),
    })

    if (!response.ok) {
      console.error(`CONTACT: Resend a répondu ${response.status}`)
      return { status: 502, code: 'delivery_failed' }
    }

    return { status: 200, code: 'ok' }
  } catch {
    console.error('CONTACT: requête Resend impossible')
    return { status: 502, code: 'delivery_failed' }
  }
}

export default async function handler(request, response) {
  if (request.method !== 'POST') {
    response.setHeader('Allow', 'POST')
    return sendJson(response, 405, { ok: false, error: 'method_not_allowed' })
  }

  if (!isSameOrigin(request)) {
    return sendJson(response, 403, { ok: false, error: 'forbidden' })
  }

  const now = Date.now()
  const limit = takeRateLimit(clientIp(request), now)
  if (!limit.allowed) {
    return sendJson(
      response,
      429,
      { ok: false, error: 'rate_limited' },
      { 'Retry-After': String(limit.retryAfter) },
    )
  }

  let payload
  try {
    if (!headerValue(request, 'content-type').toLowerCase().includes('application/json')) {
      throw new RequestError(415, 'unsupported_media_type')
    }
    payload = await readPayload(request)
  } catch (error) {
    if (error instanceof RequestError) {
      return sendJson(response, error.status, { ok: false, error: error.code })
    }
    return sendJson(response, 400, { ok: false, error: 'invalid_json' })
  }

  const checked = validatePayload(payload, now)
  if (checked.honeypot) return sendJson(response, 200, { ok: true })
  if (checked.error) return sendJson(response, 400, { ok: false, error: checked.error })

  const result = await sendWithResend(checked)
  if (result.status !== 200) {
    return sendJson(response, result.status, { ok: false, error: result.code })
  }
  return sendJson(response, 200, { ok: true })
}
