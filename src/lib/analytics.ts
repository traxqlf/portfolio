/**
 * Analytique légère et respectueuse de la vie privée.
 *
 * Umami Cloud collecte les pages vues, les 404 et les erreurs JavaScript sans
 * cookie. Le script n'est chargé qu'en production, seulement si un identifiant
 * de site est fourni, après accord explicite stocké dans le navigateur, et
 * jamais si DNT ou GPC est actif.
 *
 * Sans `VITE_UMAMI_WEBSITE_ID`, tout est inactif : aucun script, aucun envoi.
 */

const CONSENT_STORAGE_KEY = 'portfolio.analytics-consent'
export const ANALYTICS_CONSENT_EVENT = 'portfolio:analytics-consent'
export type AnalyticsConsent = 'granted' | 'denied' | 'unset'

const UMAMI_SCRIPT = 'https://cloud.umami.is/script.js'
const UMAMI_COLLECT_HOST = 'https://gateway.umami.is'
const DEFAULT_DOMAIN = 'thibaultreverger.vercel.app'
const MAX_PENDING_EVENTS = 20
const MAX_EARLY_ERRORS = 10
const MAX_FLUSH_ATTEMPTS = 8

type EventData = Record<string, unknown>

interface PendingEvent {
  name: string
  data?: EventData
}

interface UmamiConfig {
  websiteId: string
  hostUrl: string
  domains: string[]
  autoTrack: boolean
  excludeSearch: boolean
  excludeHash: boolean
  doNotTrack: boolean
  errors: boolean
  environment: string
  release?: string
}

declare global {
  interface Window {
    umami?: {
      track: (name: string, data?: EventData) => void
      captureException?: (error: unknown, data?: EventData) => void
    }
    umamiConfig?: UmamiConfig
  }
}

let enabled = false
let flushTimer: number | undefined
let flushAttempts = 0
const pending: PendingEvent[] = []
const earlyErrors: unknown[] = []
const seenNotFound = new Set<string>()
let earlyErrorHandler: ((event: ErrorEvent) => void) | undefined
let earlyRejectionHandler: ((event: PromiseRejectionEvent) => void) | undefined

/** DNT et Global Privacy Control sont deux demandes explicites de ne pas suivre. */
export function privacySignalEnabled(): boolean {
  const nav = navigator as Navigator & { globalPrivacyControl?: boolean }
  return nav.doNotTrack === '1' || nav.globalPrivacyControl === true
}

/** Umami n'est proposé que si un identifiant de site est configuré en production. */
export function analyticsConfigured(): boolean {
  return Boolean(import.meta.env.PROD && import.meta.env.VITE_UMAMI_WEBSITE_ID?.trim())
}

export function readAnalyticsConsent(): AnalyticsConsent {
  try {
    const stored = window.localStorage.getItem(CONSENT_STORAGE_KEY)
    return stored === 'granted' || stored === 'denied' ? stored : 'unset'
  } catch {
    // Stockage indisponible : sans choix enregistré, la mesure reste désactivée.
    return 'unset'
  }
}

/** Le bandeau n'est affiché que si un choix explicite est encore nécessaire. */
export function analyticsChoiceRequired(): boolean {
  return analyticsConfigured() && !privacySignalEnabled() && readAnalyticsConsent() === 'unset'
}

/**
 * Enregistre le choix puis recharge la page : le script Umami n'est chargé
 * qu'après un accord, et un retrait le décharge immédiatement.
 */
export function setAnalyticsConsent(decision: 'granted' | 'denied'): void {
  try {
    window.localStorage.setItem(CONSENT_STORAGE_KEY, decision)
  } catch {
    // Le choix ne persiste pas : la page rechargée redemandera la décision.
  }
  window.dispatchEvent(new CustomEvent(ANALYTICS_CONSENT_EVENT, { detail: decision }))
  window.location.reload()
}

/** Chemin seul, sans requête ni ancre ; assez court pour un événement. */
function cleanPath(pathname: string): string {
  const path = pathname.split('?')[0]?.split('#')[0] ?? '/'
  return (path || '/').slice(0, 200)
}

function stopEarlyErrorCapture(): void {
  if (earlyErrorHandler) window.removeEventListener('error', earlyErrorHandler)
  if (earlyRejectionHandler) window.removeEventListener('unhandledrejection', earlyRejectionHandler)
  earlyErrorHandler = undefined
  earlyRejectionHandler = undefined
}

/**
 * Les erreurs de rendu initial peuvent précéder le script Umami. On garde une
 * petite file bornée, puis on la transmet via `captureException` au chargement.
 */
function startEarlyErrorCapture(): void {
  earlyErrorHandler = (event) => {
    if (earlyErrors.length >= MAX_EARLY_ERRORS) return
    earlyErrors.push(event.error ?? new Error(event.message))
  }
  earlyRejectionHandler = (event) => {
    if (earlyErrors.length >= MAX_EARLY_ERRORS) return
    earlyErrors.push(event.reason)
  }
  window.addEventListener('error', earlyErrorHandler)
  window.addEventListener('unhandledrejection', earlyRejectionHandler)
}

function flushPendingEvents(): void {
  if (!enabled) return

  if (window.umami?.track) {
    flushAttempts = 0
    for (const event of pending.splice(0)) window.umami.track(event.name, event.data)
    if (window.umami.captureException) {
      for (const error of earlyErrors.splice(0)) {
        window.umami.captureException(error, { source: 'bootstrap' })
      }
    }
    return
  }

  // Le script vient d'être chargé mais son objet global n'est pas encore prêt.
  if (
    (pending.length > 0 || earlyErrors.length > 0) &&
    flushAttempts < MAX_FLUSH_ATTEMPTS &&
    flushTimer === undefined
  ) {
    flushAttempts += 1
    flushTimer = window.setTimeout(() => {
      flushTimer = undefined
      flushPendingEvents()
    }, 250)
  }
}

/**
 * À appeler une fois au démarrage, avant le rendu React. Sans identifiant,
 * l'application reste totalement silencieuse.
 */
export function initAnalytics(): void {
  if (enabled || typeof window === 'undefined') return
  if (!analyticsConfigured()) return
  if (privacySignalEnabled()) return
  if (readAnalyticsConsent() !== 'granted') return

  const websiteId = import.meta.env.VITE_UMAMI_WEBSITE_ID?.trim()
  if (!websiteId) return

  const configuredDomain = import.meta.env.VITE_UMAMI_DOMAIN?.trim()
  const domains = (configuredDomain || DEFAULT_DOMAIN)
    .split(',')
    .map((value) => value.trim())
    .filter(Boolean)
  const release = import.meta.env.VITE_UMAMI_RELEASE?.trim()

  enabled = true

  window.umamiConfig = {
    websiteId,
    hostUrl: UMAMI_COLLECT_HOST,
    domains,
    autoTrack: true,
    excludeSearch: true,
    excludeHash: true,
    doNotTrack: true,
    errors: true,
    environment: 'production',
    ...(release ? { release } : {}),
  }

  startEarlyErrorCapture()

  const script = document.createElement('script')
  script.src = UMAMI_SCRIPT
  script.async = true
  script.onload = () => {
    stopEarlyErrorCapture()
    flushPendingEvents()
  }
  script.onerror = () => {
    stopEarlyErrorCapture()
    enabled = false
    pending.length = 0
    earlyErrors.length = 0
    if (flushTimer !== undefined) {
      window.clearTimeout(flushTimer)
      flushTimer = undefined
    }
  }
  document.head.append(script)
}

function trackEvent(name: string, data?: EventData): void {
  if (!enabled) return

  if (window.umami?.track) {
    window.umami.track(name, data)
    return
  }

  if (pending.length < MAX_PENDING_EVENTS) pending.push({ name, data })
}

export type ContactAction = 'copy-email' | 'mailto'

/**
 * Clics du bloc contact : copie de l'adresse et ouverture du client mail.
 * Nom d'événement unique, l'action est en data.
 */
export function trackContact(action: ContactAction): void {
  trackEvent('contact', { action })
}

/** Ouverture d'une fiche projet, depuis n'importe quelle entrée du site. */
export function trackProjectOpen(projectId: string): void {
  trackEvent('project-open', { project: projectId })
}

/** Téléchargement du CV, avec la langue du fichier servi. */
export function trackCvDownload(locale: string): void {
  trackEvent('cv-download', { locale })
}

/** Bascule FR/EN, avec la langue d'arrivée. */
export function trackLanguageChange(locale: string): void {
  trackEvent('language-change', { locale })
}

/**
 * Un seul événement 404 par chemin et par type. Un chemin inconnu peut afficher
 * l'accueil : l'événement sert justement à repérer ces liens entrants cassés.
 */
export function trackNotFound(pathname: string, kind: 'route' | 'project'): void {
  if (!enabled) return

  const path = cleanPath(pathname)
  const key = `${kind}:${path}`
  if (seenNotFound.has(key)) return
  seenNotFound.add(key)

  trackEvent('404', { path, kind })
}
