import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'

import { portfolioData } from '../data/portfolio'
import type { Locale } from '../data/portfolio'
import { LanguageContext } from '../hooks/useLanguage'
import type { LanguageContextValue } from '../hooks/useLanguage'
import { trackLanguageChange } from '../lib/analytics'
import { ROUTE_CHANGE_EVENT } from '../lib/router'
import {
  caseStudyPath,
  feedPath,
  homePath,
  isUnknownPath,
  legalPath,
  notePath,
  notesPath,
  parseCaseStudyPath,
  parseLegalPath,
  parseNotesPath,
} from '../lib/routes'
import { findNoteMeta, notesUi } from '../data/notesMeta'
import { legalMeta } from '../data/legalMeta'
import {
  SITE_URL,
  projectShareImage,
  projectShareImageAlt,
  noteShareImage,
  noteShareImageAlt,
  notesIndexShareImage,
  notesIndexShareImageAlt,
  shareImage,
  shareImageAlt,
} from '../lib/share'

export type { Locale }

/*
 * Clé de persistance du choix explicite. Elle est distincte de l'ancienne
 * (`portfolio-lang`) : cette dernière recevait aussi la langue du navigateur,
 * pas seulement un choix. L'ignorer garantit que le français reste le défaut.
 */
const STORAGE_KEY = 'portfolio-locale'

function isLocale(value: string | null): value is Locale {
  return value === 'fr' || value === 'en'
}

/** Langue demandée par l'URL (`/en/` ou ancien `?lang=en`), sinon `null`. */
function readUrlLocale(): Locale | null {
      // Le paramètre explicite garde la priorité sur le chemin, y compris sur
    // une étude de cas : `/projets/x/?lang=en` bascule bien en anglais.
    const value = new URLSearchParams(window.location.search).get('lang')
    if (isLocale(value)) return value

    const { pathname } = window.location
    const caseRoute = parseCaseStudyPath(pathname)
    if (caseRoute) return caseRoute.locale
    const legalRoute = parseLegalPath(pathname)
    if (legalRoute) return legalRoute.locale
    if (pathname === '/en' || pathname.startsWith('/en/')) return 'en'

    return null
}

/**
 * La langue de l'URL prime sur le choix enregistré, qui prime sur le français.
 * Un lien `?lang=en` ouvre donc toujours la version anglaise.
 */
function detectLocale(): Locale {
  const fromUrl = readUrlLocale()
  if (fromUrl) return fromUrl

  try {
    const stored = window.localStorage.getItem(STORAGE_KEY)
    if (isLocale(stored)) return stored
  } catch {
    // localStorage indisponible (mode privé strict) : le français reste le défaut.
  }

  return 'fr'
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(detectLocale)
  const [routePath, setRoutePath] = useState(() => window.location.pathname)
  const hasChosenLocale = useRef(false)

  // Langue du document, titre, description et aperçus de partage suivent la
  // langue active. Les robots lisent ainsi la bonne carte et la bonne URL.
  useEffect(() => {
    const content = portfolioData[locale]
    const { meta } = content
    const caseRoute = parseCaseStudyPath(routePath)
    const notesRoute = parseNotesPath(routePath)
    const legalRoute = parseLegalPath(routePath)
    const legal = legalRoute ? legalMeta[locale][legalRoute.kind] : undefined
    const isLegal = legal !== undefined
    const project = caseRoute
      ? content.projects.items.find((item) => item.id === caseRoute.projectId)
      : undefined
    const note = notesRoute?.noteId ? findNoteMeta(notesRoute.noteId, locale) : undefined
    const study = project ? content.projects.caseStudies[project.id] : undefined
    const isUnknownCase = caseRoute !== null && project === undefined
    const isNotesIndex = notesRoute !== null && notesRoute.noteId === null
    const isUnknownNote = notesRoute?.noteId != null && note === undefined
    const isUnknownPage = isUnknownPath(routePath)
    const isNotFound = isUnknownCase || isUnknownNote || isUnknownPage
    const canonical = project && caseRoute
      ? `${SITE_URL}${caseStudyPath(project.id, locale)}`
      : note
        ? `${SITE_URL}${notePath(note.id, locale)}`
        : isNotesIndex
          ? `${SITE_URL}${notesPath(locale)}`
          : legalRoute
            ? `${SITE_URL}${legalPath(locale, legalRoute.kind)}`
            : isNotFound
              ? null
              : locale === 'en'
                ? `${SITE_URL}/en/`
                : `${SITE_URL}/`
    // Les alternates de langue suivent la même route que la page affichée,
    // y compris après une navigation React (accueil, notes, études de cas,
    // pages légales), pour ne jamais laisser un hreflang périmé dans le head.
    const alternateHref = (targetLocale: Locale): string | null => {
      if (isNotFound) return null
      if (project && caseRoute) return `${SITE_URL}${caseStudyPath(project.id, targetLocale)}`
      if (note && notesRoute) return `${SITE_URL}${notePath(note.id, targetLocale)}`
      if (isNotesIndex) return `${SITE_URL}${notesPath(targetLocale)}`
      if (legalRoute) return `${SITE_URL}${legalPath(targetLocale, legalRoute.kind)}`
      return `${SITE_URL}${homePath(targetLocale)}`
    }
    // Une carte 1200 × 630 reste lisible sur tous les réseaux. Chaque étude de
    // cas et chaque note possèdent leur propre carte, avec leur titre.
    const image = project
      ? projectShareImage(project.id, locale)
      : note
        ? noteShareImage(note.id, locale)
        : isNotesIndex
          ? notesIndexShareImage(locale)
          : shareImage(locale)
    const title = project
      ? `${project.title} — ${content.projects.caseStudyLabel} · ${content.profile.name}`
      : note
        ? note.title
        : isNotesIndex
          ? `${notesUi[locale].indexTitle} · ${content.profile.name}`
          : legal
            ? `${legal.title} · ${content.profile.name}`
            : isUnknownCase || isUnknownNote
              ? `${content.notFoundPage.title} · ${content.profile.name}`
              : isUnknownPage
                ? `${content.notFoundPage.title} · ${content.profile.name}`
                : meta.title
    const description =
      study?.context ??
      project?.description ??
      note?.description ??
      (isNotesIndex
        ? notesUi[locale].indexDescription
        : legal
          ? legal.description
          : isNotFound
            ? content.notFoundPage.description
            : meta.description)
    const shareAlt = project
      ? projectShareImageAlt(project.title, locale)
      : note
        ? noteShareImageAlt(note.title, locale)
        : isNotesIndex
          ? notesIndexShareImageAlt(locale)
          : shareImageAlt(locale)
    const setMeta = (selector: string, value: string) =>
      document.querySelector(selector)?.setAttribute('content', value)

    document.documentElement.lang = locale
    document.title = title
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute('content', description)
    const canonicalLink = document.querySelector('link[rel="canonical"]')
    if (canonical) canonicalLink?.setAttribute('href', canonical)
    else canonicalLink?.remove()

    const frenchAlternate = alternateHref('fr')
    const setAlternate = (hreflang: string, href: string | null) => {
      let link = document.head.querySelector<HTMLLinkElement>(
        `link[rel="alternate"][hreflang="${hreflang}"]`,
      )
      if (!href) {
        link?.remove()
        return
      }
      if (!link) {
        link = document.createElement('link')
        link.rel = 'alternate'
        link.hreflang = hreflang
        document.head.append(link)
      }
      link.href = href
    }
    setAlternate('fr', frenchAlternate)
    setAlternate('en', alternateHref('en'))
    setAlternate('x-default', frenchAlternate)

    // Le flux annoncé suit la langue de la page, même après une bascule React.
    document
      .querySelector('link[rel="alternate"][type="application/rss+xml"]')
      ?.setAttribute('href', `${SITE_URL}${feedPath(locale)}`)

    let robots = document.querySelector('meta[name="robots"]')
    if (!robots) {
      robots = document.createElement('meta')
      robots.setAttribute('name', 'robots')
      document.head.append(robots)
    }
    robots.setAttribute('content', isNotFound || isLegal ? 'noindex, follow' : 'index, follow')

    setMeta('meta[property="og:type"]', project || note ? 'article' : 'website')
    setMeta('meta[property="og:url"]', canonical ?? `${SITE_URL}${window.location.pathname}`)
    setMeta('meta[property="og:title"]', title)
    setMeta('meta[property="og:description"]', description)
    setMeta('meta[property="og:image"]', image)
    setMeta('meta[property="og:image:type"]', 'image/png')
    setMeta('meta[property="og:image:width"]', '1200')
    setMeta('meta[property="og:image:height"]', '630')
    setMeta('meta[property="og:image:alt"]', shareAlt)
    setMeta('meta[property="og:locale"]', locale === 'en' ? 'en_US' : 'fr_FR')
    setMeta('meta[property="og:locale:alternate"]', locale === 'en' ? 'fr_FR' : 'en_US')
    setMeta('meta[name="twitter:title"]', title)
    setMeta('meta[name="twitter:description"]', description)
    setMeta('meta[name="twitter:image"]', image)
    setMeta('meta[name="twitter:image:alt"]', shareAlt)
  }, [locale, routePath])

  /*
   * La langue vit aussi dans l'URL, pour qu'un lien partage la version affichée.
   * Le français garde `/`, l'anglais utilise `/en/`. L'ancien `?lang=en` est
   * retiré au passage. `replaceState` évite d'empiler une entrée d'historique.
   */
  useEffect(() => {
    const url = new URL(window.location.href)
    const caseRoute = parseCaseStudyPath(url.pathname)
    const notesRoute = parseNotesPath(url.pathname)
    const legalRoute = parseLegalPath(url.pathname)

    // Une 404 doit garder son chemin : la réécrire vers /en/ ferait perdre
    // l'adresse demandée et un rechargement afficherait l'accueil.
    if (!isUnknownPath(url.pathname)) {
      url.searchParams.delete('lang')

      if (notesRoute) {
        // Les notes gardent leur adresse en changeant de langue.
        const target = notesRoute.noteId ? notePath(notesRoute.noteId, locale) : notesPath(locale)
        if (url.pathname !== target) url.pathname = target
      } else if (caseRoute) {
        // Une étude de cas garde son adresse en changeant de langue.
        const target = caseStudyPath(caseRoute.projectId, locale)
        if (url.pathname !== target) url.pathname = target
      } else if (legalRoute) {
        // Chaque page légale garde son adresse en changeant de langue.
        const target = legalPath(locale, legalRoute.kind)
        if (url.pathname !== target) url.pathname = target
      } else {
        const isEnglishPath = url.pathname === '/en' || url.pathname.startsWith('/en/')

        if (locale === 'en' && !isEnglishPath) url.pathname = '/en/'
        if (locale === 'fr' && isEnglishPath) url.pathname = '/'
      }
    }

    if (url.href !== window.location.href) {
      window.history.replaceState(window.history.state, '', url.href)
    }
  }, [locale])

  // Précédent / suivant et navigation React : la langue de l'URL reprend la
  // main, et les métadonnées se recalculent pour la nouvelle route.
  useEffect(() => {
    const handleRouteChange = () => {
      hasChosenLocale.current = true
      setRoutePath(window.location.pathname)
      setLocaleState(readUrlLocale() ?? 'fr')
    }

    window.addEventListener('popstate', handleRouteChange)
    window.addEventListener(ROUTE_CHANGE_EVENT, handleRouteChange)
    return () => {
      window.removeEventListener('popstate', handleRouteChange)
      window.removeEventListener(ROUTE_CHANGE_EVENT, handleRouteChange)
    }
  }, [])

  // Seul un choix explicite est enregistré : sans clé, le français s'applique.
  useEffect(() => {
    if (!hasChosenLocale.current) return

    try {
      window.localStorage.setItem(STORAGE_KEY, locale)
    } catch {
      // La préférence n'est pas persistée, la navigation reste fonctionnelle.
    }
  }, [locale])

  const setLocale = useCallback((next: Locale) => {
    hasChosenLocale.current = true
    setLocaleState(next)
  }, [])

  const toggleLocale = useCallback(() => {
    hasChosenLocale.current = true
    const next = locale === 'fr' ? 'en' : 'fr'
    setLocaleState(next)
    trackLanguageChange(next)
  }, [locale])

  const value = useMemo<LanguageContextValue>(
    () => ({ locale, setLocale, toggleLocale, content: portfolioData[locale] }),
    [locale, setLocale, toggleLocale],
  )

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}
