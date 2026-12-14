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

/** Une adresse qui ne correspond ni à l'accueil ni à une étude de cas. */
export function isUnknownPath(pathname: string): boolean {
  return parseCaseStudyPath(pathname) === null && !isHomePath(pathname)
}

/** Ancre vers la grille de projets de la page d'accueil. */
export function projectsPath(locale: Locale): string {
  return `${homePath(locale)}#projects`
}

export interface CaseStudyRoute {
  projectId: string
  locale: Locale
}

const FRENCH_ROUTE = /^\/projets\/([^/]+)\/?$/
const ENGLISH_ROUTE = /^\/en\/projects\/([^/]+)\/?$/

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
