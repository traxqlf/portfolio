import { useCallback, useEffect, useState } from 'react'

export type Theme = 'light' | 'dark'

const STORAGE_KEY = 'portfolio.theme'

function readStoredTheme(): Theme | null {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY)
    return stored === 'light' || stored === 'dark' ? stored : null
  } catch {
    // Stockage indisponible (navigation privée, quota, ...) : on ignore.
    return null
  }
}

function readSystemTheme(): Theme {
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

/**
 * Pose la classe `dark` et la couleur de schéma sur <html>, puis aligne la
 * barre du navigateur sur le fond réel du thème. Le script inline d'index.html
 * a déjà posé cette teinte ; on la rafraîchit ici quand le visiteur bascule.
 */
function applyTheme(theme: Theme): void {
  const root = document.documentElement
  root.classList.toggle('dark', theme === 'dark')
  root.style.colorScheme = theme

  const canvas = window.getComputedStyle(root).getPropertyValue('--canvas').trim()
  if (canvas) {
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', canvas)
  }
}

export interface UseThemeResult {
  theme: Theme
  toggleTheme: () => void
}

/**
 * Thème clair/sombre : préférence système par défaut, choix manuel mémorisé
 * dans localStorage, et suivi des changements système tant qu'aucun choix
 * manuel n'a été exprimé.
 */
export function useTheme(): UseThemeResult {
  const [theme, setTheme] = useState<Theme>(() => readStoredTheme() ?? readSystemTheme())
  const [hasManualChoice, setHasManualChoice] = useState<boolean>(() => readStoredTheme() !== null)

  // Synchronise le DOM à chaque changement de thème.
  useEffect(() => {
    applyTheme(theme)
  }, [theme])

  // Suit la préférence système uniquement si l'utilisateur n'a rien imposé.
  useEffect(() => {
    if (hasManualChoice) return

    const media = window.matchMedia('(prefers-color-scheme: dark)')
    const handleChange = (event: MediaQueryListEvent) => {
      setTheme(event.matches ? 'dark' : 'light')
    }

    media.addEventListener('change', handleChange)
    return () => media.removeEventListener('change', handleChange)
  }, [hasManualChoice])

  const toggleTheme = useCallback(() => {
    setTheme((current) => {
      const next: Theme = current === 'dark' ? 'light' : 'dark'

      try {
        window.localStorage.setItem(STORAGE_KEY, next)
      } catch {
        // Écriture impossible : le thème reste appliqué pour la session.
      }

      return next
    })
    setHasManualChoice(true)
  }, [])

  return { theme, toggleTheme }
}
