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

function isLocale(value: string | null): value is Locale {
  return value === 'fr' || value === 'en'
}

/** Langue demandée dans l'URL (`?lang=en`), sinon `null`. */
function readUrlLocale(): Locale | null {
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

  // Langue du document, titre et description suivent la langue active.
  useEffect(() => {
    const { meta } = portfolioData[locale]

    document.documentElement.lang = locale
    document.title = meta.title
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute('content', meta.description)
  }, [locale])

  /*
   * La langue vit aussi dans l'URL, pour qu'un lien partage la version affichée.
   * Le français garde l'URL canonique, sans paramètre. `replaceState` évite
   * d'empiler une entrée d'historique à chaque bascule.
   */
  useEffect(() => {
    const url = new URL(window.location.href)
    if (locale === 'en') url.searchParams.set('lang', 'en')
    else url.searchParams.delete('lang')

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
