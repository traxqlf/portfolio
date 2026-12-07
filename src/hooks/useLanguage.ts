import { createContext, useContext } from 'react'

import type { Locale, PortfolioContent } from '../data/portfolio'

export interface LanguageContextValue {
  locale: Locale
  setLocale: (locale: Locale) => void
  toggleLocale: () => void
  /** Dictionnaire complet déjà résolu pour la langue active. */
  content: PortfolioContent
}

/** Alimenté par `<LanguageProvider>` (src/context/LanguageContext.tsx). */
export const LanguageContext = createContext<LanguageContextValue | null>(null)

/** Langue active, sélecteur et dictionnaire résolu. */
export function useLanguage(): LanguageContextValue {
  const context = useContext(LanguageContext)

  if (!context) {
    throw new Error('useLanguage doit être utilisé à l’intérieur de <LanguageProvider>.')
  }

  return context
}
