import { useEffect } from 'react'

/** Nombre de surfaces actuellement ouvertes qui verrouillent le défilement. */
let lockCount = 0
/** Valeurs du body avant le premier verrou. */
let previousOverflow = ''
let previousPaddingRight = ''
let touchMoveHandler: ((event: TouchEvent) => void) | null = null

/**
 * iOS Safari ignore `overflow: hidden` sur le body pour le toucher. Un
 * `touchmove` non passif bloque donc le fond, sauf dans les surfaces marquées
 * `data-scroll-lock-allow` (contenu de modale, liste de la palette).
 *
 * Le défilement programmatique (`scrollIntoView`, `scrollTo`) reste possible,
 * donc les liens de navigation de la palette continuent de fonctionner.
 */
function handleTouchMove(event: TouchEvent) {
  if (!event.cancelable) return
  // Deux doigts = zoom (pincement) : le geste reste autorisé.
  if (event.touches.length > 1) return

  const target = event.target
  if (!(target instanceof Element)) {
    event.preventDefault()
    return
  }

  // Le fond cliquable de la modale ne doit jamais faire défiler la page.
  if (target.closest('[data-scroll-lock-block]')) {
    event.preventDefault()
    return
  }

  if (target.closest('[data-scroll-lock-allow]')) return

  event.preventDefault()
}

/**
 * Verrouille le défilement du body tant que le composant est monté.
 * Le compteur évite qu'une modale qui se ferme libère le scroll alors qu'une
 * autre surface (palette, modale) est encore ouverte.
 */
export function useScrollLock() {
  useEffect(() => {
    if (lockCount === 0) {
      previousOverflow = document.body.style.overflow
      previousPaddingRight = document.body.style.paddingRight
      document.body.style.overflow = 'hidden'

      // Compense la largeur de la barre de défilement qui disparaît.
      const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth
      if (scrollbarWidth > 0) document.body.style.paddingRight = `${scrollbarWidth}px`

      touchMoveHandler = handleTouchMove
      document.addEventListener('touchmove', touchMoveHandler, { passive: false })
    }
    lockCount += 1

    return () => {
      lockCount = Math.max(0, lockCount - 1)
      if (lockCount > 0) return

      document.body.style.overflow = previousOverflow
      document.body.style.paddingRight = previousPaddingRight
      if (touchMoveHandler) {
        document.removeEventListener('touchmove', touchMoveHandler)
        touchMoveHandler = null
      }
    }
  }, [])
}
