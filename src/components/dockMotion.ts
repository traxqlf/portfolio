import type { Transition, Variants } from 'framer-motion'

/** Fondu du Dock quand la scène de projets occupe le bas de l'écran. */
export const dockVariants: Variants = {
  visible: { opacity: 1, y: 0, scale: 1 },
  hidden: { opacity: 0, y: 18, scale: 0.97 },
}

/** Même durée pour les deux barres ; instantané si l'utilisateur réduit le mouvement. */
export function dockTransition(prefersReduced: boolean | null): Transition {
  return prefersReduced ? { duration: 0 } : { duration: 0.28, ease: 'easeOut' }
}
