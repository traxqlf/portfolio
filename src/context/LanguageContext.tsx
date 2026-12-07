import { useCallback, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'

import { portfolioData } from '../data/portfolio'
import type { Locale } from '../data/portfolio'
import { LanguageContext } from '../hooks/useLanguage'
import type { LanguageContextValue } from '../hooks/useLanguage'

export type { Locale }

/** Clé de persistance du choix de langue. */
const STORAGE_KEY = 'portfolio-lang'

function isLocale(value: string | null): value is Locale {
  return value === 'fr' || value === 'en'
}

/** Choix enregistré, sinon langue du navigateur (français par défaut). */
function detectLocale(): Locale {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY)
    if (isLocale(stored)) return stored
  } catch {
    // localStorage indisponible (mode privé strict) : on retombe sur le système.
  }

  return window.navigator.language.toLowerCase().startsWith('fr') ? 'fr' : 'en'
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(detectLocale)

  // Langue du document, titre et description suivent la langue active.
  useEffect(() => {
    const { meta } = portfolioData[locale]

    document.documentElement.lang = locale
    document.title = meta.title
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute('content', meta.description)

    try {
      window.localStorage.setItem(STORAGE_KEY, locale)
    } catch {
      // La préférence n'est pas persistée, la navigation reste fonctionnelle.
    }
  }, [locale])

  const setLocale = useCallback((next: Locale) => setLocaleState(next), [])
  const toggleLocale = useCallback(
    () => setLocaleState((current) => (current === 'fr' ? 'en' : 'fr')),
    [],
  )

  const value = useMemo<LanguageContextValue>(
    () => ({ locale, setLocale, toggleLocale, content: portfolioData[locale] }),
    [locale, setLocale, toggleLocale],
  )

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}
