import { useState } from 'react'
import type { MouseEvent as ReactMouseEvent, PointerEvent as ReactPointerEvent, ReactNode } from 'react'
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'framer-motion'
import type { HTMLMotionProps } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'

import { isPrerenderedHome } from '../lib/prerender'

/* -------------------------------------------------------------------------- */
/*                                 Blur-Fade                                  */
/* -------------------------------------------------------------------------- */

interface BlurFadeProps {
  children: ReactNode
  /** Décalage de la cascade, en secondes. */
  delay?: number
  className?: string
}

/**
 * Apparition douce : flou + léger déplacement vertical, ressort amorti.
 * Se déclenche une seule fois, à l'entrée dans le viewport.
 */
export function BlurFade({ children, delay = 0, className }: BlurFadeProps) {
  const prefersReduced = useReducedMotion()

  if (prefersReduced) {
    return <div className={className}>{children}</div>
  }

  return (
    <motion.div
      className={className}
      initial={isPrerenderedHome ? false : { opacity: 0, y: 14, filter: 'blur(6px)' }}
      whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      viewport={{ once: true, margin: '-10% 0px -10% 0px' }}
      transition={{ type: 'spring', stiffness: 260, damping: 26, delay }}
    >
      {children}
    </motion.div>
  )
}

/* -------------------------------------------------------------------------- */
/*                                 ClipReveal                                 */
/* -------------------------------------------------------------------------- */

interface ClipRevealProps {
  children: ReactNode
  className?: string
  /** Décalage de la cascade, en secondes. */
  delay?: number
}

/**
 * Révélation par masque : le contenu se dévoile du bas vers le haut
 * (`clipPath`) en remontant de 28 px, sur une courbe exponentielle.
 *
 * Le masque final déborde de 4 rem : le dévoilement est identique, mais les
 * ombres portées et les halos de l'enfant ne restent pas rognés au repos.
 * Désactivé si l'utilisateur réduit les animations.
 */
export function ClipReveal({ children, delay = 0, className }: ClipRevealProps) {
  const prefersReduced = useReducedMotion()

  if (prefersReduced) {
    return <div className={className}>{children}</div>
  }

  return (
    <motion.div
      className={className}
      initial={isPrerenderedHome ? false : { clipPath: 'inset(100% 0% 0% 0%)', y: 28 }}
      whileInView={{ clipPath: 'inset(-4rem -4rem -4rem -4rem)', y: 0 }}
      viewport={{ once: true, margin: '-10% 0px -10% 0px' }}
      transition={{ duration: 0.75, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  )
}

/* -------------------------------------------------------------------------- */
/*                               SpotlightCard                                */
/* -------------------------------------------------------------------------- */

type SpotlightCardProps = Omit<HTMLMotionProps<'article'>, 'onPointerMove'> & {
  children: ReactNode
  /** Libellé de la pilule qui suit le curseur. Absent = pas de pilule. */
  cursorLabel?: string
  /** Classes de teinte de la pilule (couleur d'accentuation du projet). */
  pillClassName?: string
}

const TILT_MAX = 3

/**
 * Surface tactile : reflet radial qui suit le curseur (variables CSS écrites
 * sur le nœud, aucun re-render), inclinaison 3D douce, enfoncement au clic et
 * pilule contextuelle sur les pointeurs fins.
 *
 * La géométrie est lue via `event.currentTarget` : pas de `ref`, ce qui évite
 * le problème de transmission de ref avec `motion.article`.
 */
export function SpotlightCard({
  children,
  className,
  cursorLabel,
  pillClassName,
  ...rest
}: SpotlightCardProps) {
  const prefersReduced = useReducedMotion()
  const [isHovering, setIsHovering] = useState(false)
  const [isOverLink, setIsOverLink] = useState(false)

  // Position normalisée du curseur dans la carte : -0.5 (bord) → 0.5 (bord opposé).
  const positionX = useMotionValue(0)
  const positionY = useMotionValue(0)

  const rotateY = useSpring(useTransform(positionX, [-0.5, 0.5], [-TILT_MAX, TILT_MAX]), {
    stiffness: 260,
    damping: 26,
  })
  const rotateX = useSpring(useTransform(positionY, [-0.5, 0.5], [TILT_MAX, -TILT_MAX]), {
    stiffness: 260,
    damping: 26,
  })

  // Coordonnées brutes du curseur, pour la pilule.
  const cursorX = useSpring(0, { stiffness: 420, damping: 32 })
  const cursorY = useSpring(0, { stiffness: 420, damping: 32 })

  const handlePointerMove = (event: ReactPointerEvent<HTMLElement>) => {
    const element = event.currentTarget
    const rect = element.getBoundingClientRect()
    const x = event.clientX - rect.left
    const y = event.clientY - rect.top

    element.style.setProperty('--mouse-x', `${x}px`)
    element.style.setProperty('--mouse-y', `${y}px`)

    if (!prefersReduced) {
      positionX.set(x / rect.width - 0.5)
      positionY.set(y / rect.height - 0.5)
    }

    cursorX.set(x)
    cursorY.set(y)
    setIsOverLink(Boolean((event.target as HTMLElement).closest('a')))
  }

  const handlePointerLeave = () => {
    setIsHovering(false)
    setIsOverLink(false)
    positionX.set(0)
    positionY.set(0)
  }

  const showCursorPill = Boolean(cursorLabel) && isHovering && !isOverLink && !prefersReduced

  return (
    <motion.article
      onPointerMove={handlePointerMove}
      onPointerEnter={() => setIsHovering(true)}
      onPointerLeave={handlePointerLeave}
      whileTap={{ scale: 0.985 }}
      style={{ rotateX, rotateY, transformPerspective: 900 }}
      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
      className={`group/spotlight relative isolate ${className ?? ''}`}
      {...rest}
    >
      {/* Reflet de fond — sous le contenu grâce au contexte d'empilement (`isolate`). */}
      <div
        aria-hidden="true"
        className="spotlight-surface pointer-events-none absolute inset-0 -z-10 opacity-0 transition-opacity duration-300 group-hover/spotlight:opacity-100"
      />
      {/* Liseré lumineux au passage du curseur — au-dessus du contenu. */}
      <div
        aria-hidden="true"
        className="spotlight-ring pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-300 group-hover/spotlight:opacity-100"
      />

      {children}

      {/* Pilule contextuelle (pointeurs fins uniquement) */}
      {cursorLabel && (
        <motion.span
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 z-30 hidden [@media(pointer:fine)]:block"
          style={{ x: cursorX, y: cursorY }}
          animate={{ opacity: showCursorPill ? 1 : 0, scale: showCursorPill ? 1 : 0.92 }}
          transition={{ type: 'spring', stiffness: 380, damping: 30 }}
        >
          <span
            className={`flex -translate-x-1/2 -translate-y-1/2 items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-medium whitespace-nowrap shadow-sm backdrop-blur-md ${
              pillClassName ?? 'border-line bg-canvas/85 text-ink'
            }`}
          >
            {cursorLabel}
            <ArrowUpRight className="size-3" aria-hidden="true" />
          </span>
        </motion.span>
      )}
    </motion.article>
  )
}

/* -------------------------------------------------------------------------- */
/*                                  Magnetic                                  */
/* -------------------------------------------------------------------------- */

interface MagneticProps {
  children: ReactNode
  className?: string
  /** Proportion du décalage curseur → élément (0.2 = très discret). */
  strength?: number
  /** Déplacement maximal en pixels. */
  maxOffset?: number
}

/**
 * Bouton magnétique : le contenu se décale légèrement vers le curseur puis
 * revient au centre. Désactivé si l'utilisateur réduit les animations.
 */
export function Magnetic({
  children,
  className,
  strength = 0.25,
  maxOffset = 6,
}: MagneticProps) {
  const prefersReduced = useReducedMotion()
  const x = useSpring(0, { stiffness: 220, damping: 18 })
  const y = useSpring(0, { stiffness: 220, damping: 18 })

  const clamp = (value: number) => Math.max(-maxOffset, Math.min(maxOffset, value))

  const handleMouseMove = (event: ReactMouseEvent<HTMLDivElement>) => {
    if (prefersReduced) return

    const rect = event.currentTarget.getBoundingClientRect()
    x.set(clamp((event.clientX - (rect.left + rect.width / 2)) * strength))
    y.set(clamp((event.clientY - (rect.top + rect.height / 2)) * strength))
  }

  const handleMouseLeave = () => {
    x.set(0)
    y.set(0)
  }

  return (
    <motion.div
      className={className}
      style={{ x, y }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      {children}
    </motion.div>
  )
}
