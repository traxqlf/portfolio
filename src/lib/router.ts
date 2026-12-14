import { useEffect, useState } from 'react'

import { revealDeferredSections } from '../components/sectionNavigation'

/** Événement interne : la route a changé sans rechargement du document. */
export const ROUTE_CHANGE_EVENT = 'portfolio:routechange'

/**
 * Navigue vers une adresse interne avec l'API History. Le document et le
 * moteur React restent chargés : seuls la route et le contenu changent.
 */
export function navigate(href: string) {
  const url = new URL(href, window.location.href)
  if (url.origin !== window.location.origin) {
    window.location.assign(url.href)
    return
  }

  const current = window.location.pathname + window.location.search + window.location.hash
  const next = url.pathname + url.search + url.hash
  if (next === current) return

  // Le navigateur conserve la position de défilement de l'entrée quittée et
  // la restaure au retour, sans état supplémentaire à maintenir.
  window.history.pushState({}, '', next)
  window.dispatchEvent(new Event(ROUTE_CHANGE_EVENT))

  if (url.hash) {
    // Le nouvel écran doit être monté avant de viser son ancre.
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        let id = url.hash.slice(1)
        try {
          id = decodeURIComponent(id)
        } catch {
          // Ancre mal encodée : le haut de page reste une cible sûre.
        }
        revealDeferredSections()
        document.getElementById(id)?.scrollIntoView({ behavior: 'auto', block: 'start' })
      })
    })
    return
  }

  window.scrollTo({ top: 0, left: 0, behavior: 'auto' })
}

/** Chemin courant, synchronisé avec les liens React et les boutons du navigateur. */
export function usePathname() {
  const [pathname, setPathname] = useState(() => window.location.pathname)

  useEffect(() => {
    const sync = () => setPathname(window.location.pathname)
    window.addEventListener('popstate', sync)
    window.addEventListener(ROUTE_CHANGE_EVENT, sync)
    return () => {
      window.removeEventListener('popstate', sync)
      window.removeEventListener(ROUTE_CHANGE_EVENT, sync)
    }
  }, [])

  return pathname
}
