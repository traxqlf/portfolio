import { useEffect, useState } from 'react'

/**
 * Vrai quand la page défile vers le bas, au-delà du seuil. Les barres
 * flottantes s'effacent alors pour ne pas couvrir le texte, et reviennent
 * dès que l'on remonte ou que l'on revient en haut.
 */
export function useScrolledAway(threshold = 160): boolean {
  const [isAway, setIsAway] = useState(false)

  useEffect(() => {
    let lastY = window.scrollY
    let frame = 0

    const handleScroll = () => {
      if (frame !== 0) return
      frame = window.requestAnimationFrame(() => {
        frame = 0
        const y = window.scrollY
        const delta = y - lastY
        if (Math.abs(delta) < 8) return
        setIsAway(y > threshold && delta > 0)
        lastY = y
      })
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', handleScroll)
      if (frame !== 0) window.cancelAnimationFrame(frame)
    }
  }, [threshold])

  return isAway
}
