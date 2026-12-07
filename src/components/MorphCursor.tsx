import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { motion, useReducedMotion, useSpring } from 'framer-motion'

/** Éléments que le halo vient épouser. */
const INTERACTIVE_SELECTOR = 'button, a, [role="tab"], [role="button"]'
/** Champs où le curseur système (barre d'insertion) doit rester seul. */
const TEXT_SELECTOR = 'input, textarea, select, [contenteditable="true"]'

/** Diamètre du disque au repos. */
const FREE_SIZE = 18
/** Débord du halo autour de l'élément capturé. */
const MARGIN = 4

const spring = { stiffness: 500, damping: 35 }

/** Pointeur fin (souris, trackpad) : abonnement média, sans état intermédiaire. */
function useFinePointer(): boolean {
  const subscribe = useCallback((onStoreChange: () => void) => {
    const query = window.matchMedia('(pointer: fine)')
    query.addEventListener('change', onStoreChange)
    return () => query.removeEventListener('change', onStoreChange)
  }, [])

  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia('(pointer: fine)').matches,
    () => false,
  )
}

/**
 * Curseur morphique façon iPadOS : un disque discret suit le pointeur, puis
 * s'étire en halo bleu translucide pour épouser la forme du contrôle survolé.
 * Purement décoratif : il ne capte aucun événement, se désactive sous
 * `prefers-reduced-motion` et sur les pointeurs grossiers (tactile, stylet).
 */
export function MorphCursor() {
  const prefersReduced = useReducedMotion()
  const hasFinePointer = useFinePointer()
  const isEnabled = !prefersReduced && hasFinePointer
  const [isLocked, setIsLocked] = useState(false)

  const x = useSpring(0, spring)
  const y = useSpring(0, spring)
  const width = useSpring(FREE_SIZE, spring)
  const height = useSpring(FREE_SIZE, spring)
  const radius = useSpring(FREE_SIZE / 2, spring)
  const opacity = useSpring(0, { stiffness: 300, damping: 30 })

  /** Élément actuellement capturé, pour ne pas recalculer son rectangle à chaque move. */
  const lockedElement = useRef<Element | null>(null)
  const lastPointer = useRef({ x: 0, y: 0 })

  useEffect(() => {
    if (!isEnabled) return

    const lockTo = (element: Element) => {
      const rect = element.getBoundingClientRect()
      const computed = window.getComputedStyle(element)
      const parsed = Number.parseFloat(computed.borderTopLeftRadius)
      const baseRadius = Number.isFinite(parsed) ? parsed : MARGIN * 2

      x.set(rect.left - MARGIN)
      y.set(rect.top - MARGIN)
      width.set(rect.width + MARGIN * 2)
      height.set(rect.height + MARGIN * 2)
      // Un cercle reste un cercle, une pilule reste une pilule.
      radius.set(Math.min(baseRadius + MARGIN, (rect.height + MARGIN * 2) / 2))

      if (lockedElement.current !== element) {
        lockedElement.current = element
        setIsLocked(true)
      }
    }

    const releaseTo = (clientX: number, clientY: number) => {
      lockedElement.current = null
      setIsLocked(false)
      x.set(clientX - FREE_SIZE / 2)
      y.set(clientY - FREE_SIZE / 2)
      width.set(FREE_SIZE)
      height.set(FREE_SIZE)
      radius.set(FREE_SIZE / 2)
    }

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return

      lastPointer.current = { x: event.clientX, y: event.clientY }
      opacity.set(1)

      const target = event.target instanceof Element ? event.target : null
      if (target?.closest(TEXT_SELECTOR)) {
        // Saisie de texte : le curseur système reprend ses droits.
        opacity.set(0)
        releaseTo(event.clientX, event.clientY)
        return
      }

      const interactive = target?.closest(INTERACTIVE_SELECTOR) ?? null
      if (interactive) {
        if (interactive !== lockedElement.current) lockTo(interactive)
        return
      }

      releaseTo(event.clientX, event.clientY)
    }

    // Un élément capturé peut bouger (défilement) ou disparaître (modale).
    const refresh = () => {
      const element = lockedElement.current
      if (!element) return
      if (!element.isConnected) releaseTo(lastPointer.current.x, lastPointer.current.y)
      else lockTo(element)
    }

    const handlePointerLeave = () => opacity.set(0)

    window.addEventListener('pointermove', handlePointerMove, { passive: true })
    window.addEventListener('scroll', refresh, true)
    window.addEventListener('resize', refresh)
    document.documentElement.addEventListener('pointerleave', handlePointerLeave)

    return () => {
      window.removeEventListener('pointermove', handlePointerMove)
      window.removeEventListener('scroll', refresh, true)
      window.removeEventListener('resize', refresh)
      document.documentElement.removeEventListener('pointerleave', handlePointerLeave)
    }
  }, [height, isEnabled, opacity, radius, width, x, y])

  if (!isEnabled) return null

  return (
    <motion.div
      aria-hidden="true"
      style={{ x, y, width, height, borderRadius: radius, opacity }}
      className={`pointer-events-none fixed top-0 left-0 z-40 border transition-colors duration-200 ${
        isLocked
          ? 'border-blue-400/35 bg-blue-500/12'
          : 'border-blue-400/25 bg-blue-500/10'
      }`}
    />
  )
}
