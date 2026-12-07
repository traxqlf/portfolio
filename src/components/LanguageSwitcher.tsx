import { motion } from 'framer-motion'

import { portfolioData } from '../data/portfolio'
import { useLanguage } from '../hooks/useLanguage'
import { useUiState } from '../hooks/useUiState'
import type { Locale } from '../context/LanguageContext'

const locales: Locale[] = ['fr', 'en']

interface LanguageSwitcherProps {
  /**
   * Identifiant de la pastille glissante : deux sélecteurs peuvent coexister
   * dans le DOM (navbar desktop + menu mobile), ils ne doivent pas partager
   * le même `layoutId`.
   */
  layoutId?: string
  /** Deux segments de largeur égale, pour le menu mobile. */
  fullWidth?: boolean
  className?: string
}

/** Bascule segmentée FR / EN, pastille bleue glissante. */
export function LanguageSwitcher({
  layoutId = 'activeLanguagePill',
  fullWidth = false,
  className = '',
}: LanguageSwitcherProps) {
  const { locale, setLocale, content } = useLanguage()
  const { triggerIslandNotice } = useUiState()

  return (
    <div
      role="group"
      aria-label={content.nav.languageLabel}
      className={`${fullWidth ? 'flex w-full' : 'inline-flex'} items-center gap-0.5 rounded-full border border-line bg-surface p-0.5 ${className}`}
    >
      {locales.map((item) => {
        const isActive = item === locale

        return (
          <button
            key={item}
            type="button"
            onClick={() => {
              if (isActive) return
              setLocale(item)
              // La notification est rédigée dans la langue qui vient d'être choisie.
              triggerIslandNotice(portfolioData[item].nav.languageNotice)
            }}
            aria-pressed={isActive}
            aria-label={item === 'fr' ? 'Français' : 'English'}
            className={`relative rounded-full py-1.5 font-mono text-[0.65rem] font-semibold tracking-wide transition-colors duration-200 ${
              fullWidth ? 'flex-1' : 'px-2'
            } ${isActive ? 'text-white' : 'text-subtle hover:text-ink'}`}
          >
            {isActive && (
              <motion.span
                layoutId={layoutId}
                aria-hidden="true"
                className="absolute inset-0 rounded-full bg-blue-600 dark:bg-blue-500"
                transition={{ type: 'spring', stiffness: 380, damping: 30 }}
              />
            )}
            <span className="relative z-10">{item.toUpperCase()}</span>
          </button>
        )
      })}
    </div>
  )
}
