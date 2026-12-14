import { useEffect } from 'react'
import { useMotionValue } from 'framer-motion'
import type { MotionValue } from 'framer-motion'

type ScrollMode = 'document' | 'exit' | 'through'

/**
 * Progression de défilement, mesurée à la demande sur une frame.
 *
 * Framer Motion crée une chronologie de vue pour `useScroll` ciblé ; sur un
 * conteneur de plusieurs écrans, cette création pèse sur le premier rendu
 * mobile. Cette version ne lit la mise en page qu'au premier défilement.
 *
 * - `document` : progression de la page entière.
 * - `exit` : 0 quand le haut de la cible atteint le haut de l'écran, 1 quand
 *   son bas l'atteint (sortie du hero).
 * - `through` : 0 quand le haut de la cible atteint le haut de l'écran, 1 quand
 *   son bas atteint le bas de l'écran (traversée de la vitrine).
 */
export function useScrollProgress(
  target: { current: HTMLElement | null } | null = null,
  mode: ScrollMode = 'document',
): MotionValue<number> {
  const progress = useMotionValue(0)

  useEffect(() => {
    const element = target?.current ?? null
    if (mode !== 'document' && !element) return

    let frame = 0
    const update = () => {
      frame = 0

      if (mode === 'document') {
        const scrollable = document.documentElement.scrollHeight - window.innerHeight
        progress.set(
          scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0,
        )
        return
      }

      if (!element) return
      const height = element.offsetHeight
      if (height <= 0) return

      const top = -element.getBoundingClientRect().top
      const scrollable = mode === 'exit' ? height : height - window.innerHeight
      progress.set(scrollable > 0 ? Math.min(1, Math.max(0, top / scrollable)) : 0)
    }
    const schedule = () => {
      if (frame === 0) frame = window.requestAnimationFrame(update)
    }

    // Au chargement en haut de page, la valeur initiale (0) est déjà juste :
    // inutile de forcer une mesure de mise en page avant le premier scroll.
    if (window.scrollY > 0) schedule()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)

    return () => {
      if (frame !== 0) window.cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
    }
  }, [mode, progress, target])

  return progress
}
