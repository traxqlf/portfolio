import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'

import { portfolioData } from '../data/portfolio'
import type { Locale } from '../data/portfolio'
import { LanguageContext } from '../hooks/useLanguage'
import type { LanguageContextValue } from '../hooks/useLanguage'

export type { Locale }

/*
 * Clé de persistance du choix explicite. Elle est distincte de l'ancienne
 * (`portfolio-lang`) : cette dernière recevait aussi la langue du navigateur,
 * pas seulement un choix. L'ignorer garantit que le français reste le défaut.
 */
const STORAGE_KEY = 'portfolio-locale'

/** Origine publique : les aperçus et le canonical ne dépendent pas de l'hôte local. */
const SITE_URL = 'https://thibaultreverger.vercel.app'

function isLocale(value: string | null): value is Locale {
  return value === 'fr' || value === 'en'
}

/** Langue demandée par l'URL (`/en/` ou ancien `?lang=en`), sinon `null`. */
function readUrlLocale(): Locale | null {
  const { pathname } = window.location
  if (pathname === '/en' || pathname.startsWith('/en/')) return 'en'

  const value = new URLSearchParams(window.location.search).get('lang')
  return isLocale(value) ? value : null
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
  const hasChosenLocale = useRef(false)

  // Langue du document, titre, description et aperçus de partage suivent la
  // langue active. Les robots lisent ainsi la bonne carte et la bonne URL.
  useEffect(() => {
    const { meta } = portfolioData[locale]
    const canonical = locale === 'en' ? `${SITE_URL}/en/` : `${SITE_URL}/`
    const image = `${SITE_URL}${locale === 'en' ? '/og-image-en.png' : '/og-image.png'}`
    const shareAlt =
      locale === 'en'
        ? 'Share card: Thibault Reverger, web and software developer, in front of a terminal listing his projects.'
        : 'Carte de partage : Thibault Reverger, développeur web et logiciel, devant un terminal listant ses projets.'
    const setMeta = (selector: string, content: string) =>
      document.querySelector(selector)?.setAttribute('content', content)

    document.documentElement.lang = locale
    document.title = meta.title
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute('content', meta.description)
    document.querySelector('link[rel="canonical"]')?.setAttribute('href', canonical)

    setMeta('meta[property="og:url"]', canonical)
    setMeta('meta[property="og:title"]', meta.title)
    setMeta('meta[property="og:description"]', meta.description)
    setMeta('meta[property="og:image"]', image)
    setMeta('meta[property="og:image:alt"]', shareAlt)
    setMeta('meta[property="og:locale"]', locale === 'en' ? 'en_US' : 'fr_FR')
    setMeta('meta[property="og:locale:alternate"]', locale === 'en' ? 'fr_FR' : 'en_US')
    setMeta('meta[name="twitter:title"]', meta.title)
    setMeta('meta[name="twitter:description"]', meta.description)
    setMeta('meta[name="twitter:image"]', image)
    setMeta('meta[name="twitter:image:alt"]', shareAlt)
  }, [locale])

  /*
   * La langue vit aussi dans l'URL, pour qu'un lien partage la version affichée.
   * Le français garde `/`, l'anglais utilise `/en/`. L'ancien `?lang=en` est
   * retiré au passage. `replaceState` évite d'empiler une entrée d'historique.
   */
  useEffect(() => {
    const url = new URL(window.location.href)
    url.searchParams.delete('lang')
    const isEnglishPath = url.pathname === '/en' || url.pathname.startsWith('/en/')

    if (locale === 'en' && !isEnglishPath) url.pathname = '/en/'
    if (locale === 'fr' && isEnglishPath) url.pathname = '/'

    if (url.href !== window.location.href) {
      window.history.replaceState(window.history.state, '', url.href)
    }
  }, [locale])

  // Précédent / suivant : la langue de l'entrée d'historique reprend la main.
  useEffect(() => {
    const handlePopState = () => {
      hasChosenLocale.current = true
      setLocaleState(readUrlLocale() ?? 'fr')
    }

    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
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
    setLocaleState((current) => (current === 'fr' ? 'en' : 'fr'))
  }, [])

  const value = useMemo<LanguageContextValue>(
    () => ({ locale, setLocale, toggleLocale, content: portfolioData[locale] }),
    [locale, setLocale, toggleLocale],
  )

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}
