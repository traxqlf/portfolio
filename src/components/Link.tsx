import type {
  AnchorHTMLAttributes,
  MouseEvent as ReactMouseEvent,
} from 'react'

import { navigate } from '../lib/router'

interface LinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string
}

/**
 * Lien interne : conserve le comportement natif (nouvel onglet, téléchargement,
 * hash, clic modifié) et délègue les navigations de page à `navigate`.
 */
export function Link({ href, onClick, target, download, ...rest }: LinkProps) {
  const handleClick = (event: ReactMouseEvent<HTMLAnchorElement>) => {
    onClick?.(event)

    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      target ||
      download !== undefined ||
      href.startsWith('#')
    ) {
      return
    }

    const url = new URL(href, window.location.href)
    if (url.origin !== window.location.origin) return

    if (
      url.pathname === window.location.pathname &&
      url.search === window.location.search
    ) {
      // Une ancre de la page courante reste native ; un lien vers la même page
      // remonte simplement en haut, sans recharger le document.
      if (url.hash) return
      event.preventDefault()
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' })
      return
    }

    event.preventDefault()
    navigate(url.href)
  }

  return (
    <a href={href} target={target} download={download} onClick={handleClick} {...rest} />
  )
}
