import { useEffect } from 'react'

/** Nombre de surfaces actuellement ouvertes qui verrouillent le défilement. */
let lockCount = 0

/**
 * Verrouille le défilement du body tant que le composant est monté.
 * Le compteur évite qu'une modale qui se ferme libère le scroll alors qu'une
 * autre surface (palette, modale) est encore ouverte.
 */
export function useScrollLock() {
  useEffect(() => {
    lockCount += 1
    document.body.style.overflow = 'hidden'

    return () => {
      lockCount -= 1
      if (lockCount === 0) document.body.style.overflow = ''
    }
  }, [])
}
