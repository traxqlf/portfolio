import { useEffect, useState } from 'react'

/**
 * Vrai dès qu'une section atteint la bande basse de l'écran. Le Dock s'efface
 * alors pour laisser la scène de projets respirer, puis revient à la sortie.
 * `rootMargin` négatif en bas : la section doit remonter un peu avant que le
 * Dock disparaisse, pour éviter un clignotement au bord exact du viewport.
 */
export function useSectionAtBottom(sectionId: string): boolean {
  const [isAtBottom, setIsAtBottom] = useState(false)

  useEffect(() => {
    const section = document.getElementById(sectionId)
    if (!section) return

    const observer = new IntersectionObserver(
      ([entry]) => setIsAtBottom(entry?.isIntersecting ?? false),
      { rootMargin: '0px 0px -12% 0px' },
    )

    observer.observe(section)
    return () => observer.disconnect()
  }, [sectionId])

  return isAtBottom
}
