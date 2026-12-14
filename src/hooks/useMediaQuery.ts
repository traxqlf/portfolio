import { useEffect, useState } from 'react'

/**
 * Résultat d'une media query, `undefined` avant la première mesure.
 *
 * L'état initial indéfini évite de monter une variante d'interface qui ne
 * correspond pas encore à l'écran (par exemple le Dock de bureau sur mobile).
 */
export function useMediaQuery(query: string): boolean | undefined {
  const [matches, setMatches] = useState<boolean | undefined>(undefined)

  useEffect(() => {
    const media = window.matchMedia(query)
    const sync = () => setMatches(media.matches)

    sync()
    media.addEventListener('change', sync)
    return () => media.removeEventListener('change', sync)
  }, [query])

  return matches
}
