import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Grid2x2 } from 'lucide-react'

import { useLanguage } from '../hooks/useLanguage'
import { useUiState } from '../hooks/useUiState'

interface BlueprintHudProps {
  /** Masque le HUD quand une surface modale occupe le premier plan. */
  isSuppressed?: boolean
}

interface PointerPosition {
  x: number
  y: number
}

interface ViewportSize {
  width: number
  height: number
}

const readViewport = (): ViewportSize => ({
  width: window.innerWidth,
  height: window.innerHeight,
})

/**
 * HUD du mode Blueprint : une pilule de verre dépoli qui affiche la résolution
 * courante et, sur desktop, la position du curseur en temps réel.
 */
export function BlueprintHud({ isSuppressed = false }: BlueprintHudProps) {
  const { isBlueprint, toggleBlueprint } = useUiState()
  const { content } = useLanguage()
  const copy = content.blueprint
  const prefersReduced = useReducedMotion()

  const [viewport, setViewport] = useState<ViewportSize>(readViewport)
  const [pointer, setPointer] = useState<PointerPosition>({ x: 0, y: 0 })

  // Les mouvements du curseur sont ramenés à une mise à jour par frame.
  const frameRef = useRef<number | null>(null)
  const pendingPointer = useRef<PointerPosition | null>(null)

  useEffect(() => {
    if (!isBlueprint) return

    const handleResize = () => setViewport(readViewport())

    const handlePointerMove = (event: PointerEvent) => {
      pendingPointer.current = { x: Math.round(event.clientX), y: Math.round(event.clientY) }
      if (frameRef.current !== null) return

      frameRef.current = window.requestAnimationFrame(() => {
        frameRef.current = null
        if (pendingPointer.current) setPointer(pendingPointer.current)
      })
    }

    // La taille a pu changer pendant que le mode était inactif.
    handleResize()
    window.addEventListener('resize', handleResize)
    window.addEventListener('pointermove', handlePointerMove, { passive: true })

    return () => {
      window.removeEventListener('resize', handleResize)
      window.removeEventListener('pointermove', handlePointerMove)
      if (frameRef.current !== null) window.cancelAnimationFrame(frameRef.current)
      frameRef.current = null
      pendingPointer.current = null
    }
  }, [isBlueprint])

  return (
    <AnimatePresence>
      {isBlueprint && !isSuppressed && (
        /*
         * Le positionnement vit sur ce conteneur : `.glass-top-highlight` pose
         * `position: relative` et écraserait `fixed` sur le même élément.
         */
        <motion.div
          key="blueprint-hud"
          initial={prefersReduced ? false : { opacity: 0, y: 12, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 8, scale: 0.97 }}
          transition={
            prefersReduced ? { duration: 0 } : { type: 'spring', stiffness: 380, damping: 32 }
          }
          className="fixed bottom-20 left-4 z-[55] md:bottom-24"
        >
          <div
            role="group"
            aria-label={copy.hud}
            className="glass-top-highlight flex items-center gap-2.5 rounded-full border border-line bg-canvas/85 py-1.5 pr-1.5 pl-3 font-mono text-[11px] text-muted shadow-xl shadow-black/10 backdrop-blur-xl sm:gap-3 dark:shadow-black/40"
          >
            <span className="flex items-center gap-1.5 font-medium text-blue-600 dark:text-blue-400">
              <Grid2x2 className="size-3.5" aria-hidden="true" />
              <span className="tracking-[0.14em] uppercase">{copy.hud}</span>
            </span>

            <span aria-hidden="true" className="h-3.5 w-px bg-line" />

            <span className="tabular-nums">
              <span className="hidden text-subtle uppercase sm:inline">{copy.viewport} </span>
              {viewport.width} × {viewport.height}
            </span>

            <span className="hidden items-center gap-1.5 tabular-nums lg:flex">
              <span aria-hidden="true" className="h-3.5 w-px bg-line" />
              <span className="text-subtle uppercase">{copy.cursor}</span>
              <span>
                ({pointer.x}, {pointer.y})
              </span>
            </span>

            <button
              type="button"
              onClick={toggleBlueprint}
              className="tap-target ml-0.5 inline-flex items-center gap-1.5 rounded-full bg-blue-600 px-2.5 py-1 font-medium text-white transition-colors duration-200 hover:bg-blue-700"
            >
              {copy.exitShort}
              <kbd className="hidden rounded border border-white/25 px-1 leading-4 font-normal sm:inline">⌘I</kbd>
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
