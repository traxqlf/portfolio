import { useCallback, useEffect, useState } from 'react'

/** Défilement minimal avant de replier le Dock, pour ignorer les micro-secousses. */
const SCROLL_THRESHOLD = 8
/** Position sous laquelle le Dock reste toujours visible (haut de page). */
const ALWAYS_VISIBLE_Y = 120

/**
 * Replie le Dock flottant quand le visiteur fait défiler vers le bas, et le
 * ramène dès qu'il remonte : le contenu de la bande basse reste ainsi
 * entièrement lisible, sur mobile comme sur ordinateur.
 *
 * Le Dock reste aussi replié tant que le footer est visible : rien à naviguer
 * à cet endroit, et le pied de page ne passe jamais sous la pilule.
 */
export function useDockAutoHide(): { isDockHidden: boolean; revealDock: () => void } {
  const [isScrollingDown, setIsScrollingDown] = useState(false)
  const [isFooterVisible, setIsFooterVisible] = useState(false)

  const revealDock = useCallback(() => {
    setIsScrollingDown(false)
    setIsFooterVisible(false)
  }, [])

  useEffect(() => {
    let lastY = window.scrollY
    let frame = 0

    const handleScroll = () => {
      if (frame !== 0) return

      frame = window.requestAnimationFrame(() => {
        frame = 0
        const nextY = window.scrollY
        const delta = nextY - lastY
        if (Math.abs(delta) < SCROLL_THRESHOLD) return

        lastY = nextY
        setIsScrollingDown(delta > 0 && nextY > ALWAYS_VISIBLE_Y)
      })
    }

    window.addEventListener('scroll', handleScroll, { passive: true })

    return () => {
      window.removeEventListener('scroll', handleScroll)
      if (frame !== 0) window.cancelAnimationFrame(frame)
    }
  }, [])

  useEffect(() => {
    const footer = document.querySelector('footer')
    if (!footer) return

    const observer = new IntersectionObserver(
      ([entry]) => setIsFooterVisible(entry?.isIntersecting ?? false),
      { threshold: 0 },
    )

    observer.observe(footer)
    return () => observer.disconnect()
  }, [])

  return { isDockHidden: isScrollingDown || isFooterVisible, revealDock }
}
