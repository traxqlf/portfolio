import { useEffect, useRef } from 'react'

/** Éléments pouvant recevoir le focus dans une surface modale. */
const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'

/**
 * Pile des surfaces modales ouvertes. Seule la plus récente répond à Échap,
 * pour qu'une palette ouverte au-dessus d'une fiche ne ferme pas les deux.
 */
let layerStack: symbol[] = []

/**
 * Piège de focus d'une surface modale : le focus reste dans `containerRef`,
 * `Échap` ne ferme que la couche du dessus, et le focus revient au déclencheur
 * quand la surface disparaît. Le fond est rendu inerte par l'appelant
 * (`#page-shell`), pas par ce hook.
 */
export function useDialogFocus(onClose: () => void) {
  const containerRef = useRef<HTMLDivElement>(null)
  const onCloseRef = useRef(onClose)

  // Garde la dernière fermeture sans réabonner le piège de focus (un
  // réabonnement restaurerait le focus au milieu de la vie de la surface).
  useEffect(() => {
    onCloseRef.current = onClose
  }, [onClose])

  useEffect(() => {
    const token = Symbol('dialog')
    layerStack = [...layerStack, token]

    const container = containerRef.current
    const previouslyFocused =
      document.activeElement instanceof HTMLElement ? document.activeElement : null

    const getFocusable = () =>
      container
        ? Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
            (element) => element.getClientRects().length > 0,
          )
        : []

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (layerStack[layerStack.length - 1] !== token) return

        event.preventDefault()
        onCloseRef.current()
        return
      }

      if (event.key !== 'Tab' || !container) return

      const focusable = getFocusable()
      if (focusable.length === 0) {
        event.preventDefault()
        return
      }

      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (!first || !last) return

      const active = document.activeElement
      const isInside = active instanceof Node && container.contains(active)

      if (event.shiftKey && (!isInside || active === first)) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && (!isInside || active === last)) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      layerStack = layerStack.filter((entry) => entry !== token)

      if (!previouslyFocused?.isConnected) return

      const active = document.activeElement
      // Une autre surface a déjà repris le focus (la palette ouvre une fiche) :
      // ne pas voler le focus de la modale qui vient de s'ouvrir.
      if (active instanceof HTMLElement && active !== document.body) {
        if (!container?.contains(active)) return
      }

      previouslyFocused.focus({ preventScroll: true })
    }
  }, [])

  return containerRef
}
