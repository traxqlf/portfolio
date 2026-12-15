import type { LegalPageKind } from '../data/legalMeta'
import type { Locale } from '../data/portfolio'

/** URL d'une étude de cas, avec barre finale pour éviter une redirection Vercel. */
export function caseStudyPath(projectId: string, locale: Locale): string {
  return locale === 'en' ? `/en/projects/${projectId}/` : `/projets/${projectId}/`
}

/** URL de la page d'accueil dans la langue demandée. */
export function homePath(locale: Locale): string {
  return locale === 'en' ? '/en/' : '/'
}

/** Accueil, dans l'une ou l'autre langue, y compris l'accès direct au HTML. */
export function isHomePath(pathname: string): boolean {
  return (
    pathname === '/' ||
    pathname === '/en' ||
    pathname === '/en/' ||
    pathname === '/index.html' ||
    pathname === '/en/index.html'
  )
}

/** Index des notes techniques, dans la langue demandée. */
export function notesPath(locale: Locale): string {
  return locale === 'en' ? '/en/notes/' : '/notes/'
}

/** Une note technique précise. */
export function notePath(noteId: string, locale: Locale): string {
  return `${notesPath(locale)}${noteId}/`
}

/** Flux RSS des notes, dans la langue demandée. */
export function feedPath(locale: Locale): string {
  return locale === 'en' ? '/en/feed.xml' : '/feed.xml'
}

/** Dossier BTS d'une page, téléchargeable depuis le site. */
export const btsDossierUrl = '/Thibault-Reverger-Dossier-BTS.pdf'

/** Mentions légales ou politique de confidentialité, dans la langue demandée. */
export function legalPath(locale: Locale, kind: LegalPageKind = 'notice'): string {
  if (locale === 'en') {
    return kind === 'privacy' ? '/en/privacy-policy/' : '/en/legal-notice/'
  }
  return kind === 'privacy' ? '/politique-de-confidentialite/' : '/mentions-legales/'
}

/** Une adresse qui ne correspond ni à l'accueil, ni à une étude de cas, ni aux notes, ni aux pages légales. */
export function isUnknownPath(pathname: string): boolean {
  return (
    parseCaseStudyPath(pathname) === null &&
    parseNotesPath(pathname) === null &&
    parseLegalPath(pathname) === null &&
    !isHomePath(pathname)
  )
}

/** Ancre vers la grille de projets de la page d'accueil. */
export function projectsPath(locale: Locale): string {
  return `${homePath(locale)}#projects`
}

export interface CaseStudyRoute {
  projectId: string
  locale: Locale
}

export interface NotesRoute {
  /** `null` pour l'index des notes. */
  noteId: string | null
  locale: Locale
}

export interface LegalRoute {
  locale: Locale
  kind: LegalPageKind
}

const FRENCH_ROUTE = /^\/projets\/([^/]+)\/?$/
const ENGLISH_ROUTE = /^\/en\/projects\/([^/]+)\/?$/
const FRENCH_NOTES_ROUTE = /^\/notes(?:\/([^/]+))?\/?$/
const ENGLISH_NOTES_ROUTE = /^\/en\/notes(?:\/([^/]+))?\/?$/
const FRENCH_LEGAL_ROUTE = /^\/mentions-legales\/?$/
const FRENCH_PRIVACY_ROUTE = /^\/politique-de-confidentialite\/?$/
const ENGLISH_LEGAL_ROUTE = /^\/en\/legal-notice\/?$/
const ENGLISH_PRIVACY_ROUTE = /^\/en\/privacy-policy\/?$/

/**
 * Lit `/projets/<id>/` ou `/en/projects/<id>/`. Retourne `null` pour toute
 * autre adresse, y compris une adresse de projet vide.
 */
export function parseCaseStudyPath(pathname: string): CaseStudyRoute | null {
  const french = pathname.match(FRENCH_ROUTE)
  const english = pathname.match(ENGLISH_ROUTE)
  const match = french ?? english
  if (!match) return null

  try {
    return { projectId: decodeURIComponent(match[1]), locale: french ? 'fr' : 'en' }
  } catch {
    // Adresse mal encodée : on laisse la page d'accueil prendre le relais.
    return null
  }
}

/**
 * Lit `/notes/`, `/notes/<id>/`, `/en/notes/` et `/en/notes/<id>/`. Retourne
 * `null` pour toute autre adresse. Un identifiant inconnu reste une route de
 * notes : la page affiche alors son état 404.
 */
export function parseNotesPath(pathname: string): NotesRoute | null {
  const french = pathname.match(FRENCH_NOTES_ROUTE)
  const english = pathname.match(ENGLISH_NOTES_ROUTE)
  const match = french ?? english
  if (!match) return null

  if (!match[1]) return { noteId: null, locale: french ? 'fr' : 'en' }

  try {
    return { noteId: decodeURIComponent(match[1]), locale: french ? 'fr' : 'en' }
  } catch {
    return null
  }
}

/**
 * Lit `/mentions-legales/`, `/politique-de-confidentialite/`,
 * `/en/legal-notice/` et `/en/privacy-policy/`. Retourne `null` pour toute
 * autre adresse.
 */
export function parseLegalPath(pathname: string): LegalRoute | null {
  if (FRENCH_LEGAL_ROUTE.test(pathname)) return { locale: 'fr', kind: 'notice' }
  if (FRENCH_PRIVACY_ROUTE.test(pathname)) return { locale: 'fr', kind: 'privacy' }
  if (ENGLISH_LEGAL_ROUTE.test(pathname)) return { locale: 'en', kind: 'notice' }
  if (ENGLISH_PRIVACY_ROUTE.test(pathname)) return { locale: 'en', kind: 'privacy' }
  return null
}
