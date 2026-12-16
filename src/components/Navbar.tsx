import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import type { Transition } from 'framer-motion'
import { Check } from 'lucide-react'

import type { Project } from '../data/portfolio'
import { useLanguage } from '../hooks/useLanguage'
import { useScrolledAway } from '../hooks/useScrolledAway'
import { useUiState } from '../hooks/useUiState'
import { isPrerenderedHome } from '../lib/prerender'

interface NavbarProps {
  /** Ouvre la modale du projet affiché dans l'îlot. */
  onOpenProject: (project: Project) => void
}

/** Ressort organique partagé par l'îlot et ses indicateurs. */
const islandSpring: Transition = { type: 'spring', stiffness: 380, damping: 32 }

const RING_RADIUS = 6.5
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS

/** Anneau de progression du projet visible dans la vitrine (16 px). */
function ProgressRing({ progress }: { progress: number }) {
  const clamped = Math.min(1, Math.max(0, progress))

  return (
    <svg viewBox="0 0 16 16" className="size-4 shrink-0 -rotate-90" aria-hidden="true">
      <circle
        cx="8"
        cy="8"
        r={RING_RADIUS}
        fill="none"
        strokeWidth={1.6}
        className="stroke-blue-500/25"
      />
      <circle
        cx="8"
        cy="8"
        r={RING_RADIUS}
        fill="none"
        strokeWidth={1.6}
        strokeLinecap="round"
        strokeDasharray={RING_CIRCUMFERENCE}
        strokeDashoffset={RING_CIRCUMFERENCE * (1 - clamped)}
        className="stroke-blue-600 transition-[stroke-dashoffset] duration-200 ease-out dark:stroke-blue-400"
      />
    </svg>
  )
}

/**
 * Affichage contextuel du projet : une pastille flottante, sans nom ni barre
 * pleine largeur, montée uniquement pendant le défilement de la vitrine.
 */
export function Navbar({ onOpenProject }: NavbarProps) {
  const { content } = useLanguage()
  const { activeShowcaseProject, islandNotice } = useUiState()
  const prefersReduced = useReducedMotion()
  // L'îlot s'efface quand on descend : il ne doit pas couvrir le texte qu'on lit.
  // Pendant la vitrine, il reste visible : c'est lui qui indique le projet courant.
  const isScrolledAwayRaw = useScrolledAway()
  const isScrolledAway = isScrolledAwayRaw && activeShowcaseProject === null
  const showcasedProject =
    activeShowcaseProject !== null
      ? (content.projects.items[activeShowcaseProject.index] ?? null)
      : null
  const initials = content.profile.name
    .split(' ')
    .map((part) => part[0])
    .join('')

  return (
    <motion.div
      initial={prefersReduced || isPrerenderedHome ? false : { opacity: 0, y: -8 }}
      animate={{ opacity: isScrolledAway ? 0 : 1, y: isScrolledAway ? -12 : 0 }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      aria-hidden={isScrolledAway || undefined}
      inert={isScrolledAway || undefined}
      className="fixed top-4 right-5 z-50 flex max-w-[calc(100vw-2.5rem)] items-center sm:right-8"
    >
      <motion.div
        layout
        transition={islandSpring}
        className="flex min-w-0 items-center rounded-full border border-line bg-surface/60 p-1 shadow-sm shadow-black/5 backdrop-blur-md dark:bg-surface/40"
      >
        <AnimatePresence initial={false} mode="popLayout">
          {islandNotice ? (
            <motion.span
              key="island-notice"
              layout
              initial={prefersReduced ? false : { opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={islandSpring}
              className="flex items-center gap-1.5 rounded-full border border-blue-500/25 bg-blue-500/10 px-2.5 py-1 font-mono text-xs whitespace-nowrap text-blue-700 dark:border-blue-400/25 dark:bg-blue-400/10 dark:text-blue-300"
            >
              <Check className="size-3.5" aria-hidden="true" />
              {islandNotice}
            </motion.span>
          ) : showcasedProject && activeShowcaseProject ? (
            <motion.button
              key="island-showcase"
              layout
              type="button"
              onClick={() => onOpenProject(showcasedProject)}
              initial={prefersReduced ? false : { opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={islandSpring}
              className="showcase-island tap-target flex items-center gap-2 rounded-full border border-control-line bg-elevated px-2.5 py-1 font-mono text-xs whitespace-nowrap text-muted transition-colors hover:text-ink"
            >
              <ProgressRing progress={activeShowcaseProject.progress} />
              <span className="tabular-nums">
                {String(activeShowcaseProject.index + 1).padStart(2, '0')}/
                {String(activeShowcaseProject.total).padStart(2, '0')}
              </span>
              {/* Le titre est déjà affiché dans la scène : sur mobile, l'îlot
                  reste compact pour ne pas passer sur l'en-tête du projet. */}
              <span aria-hidden="true" className="hidden text-subtle sm:inline">
                ·
              </span>
              <span className="hidden max-w-[9rem] truncate sm:inline">
                {activeShowcaseProject.title}
              </span>
              <span className="sr-only"> — {content.projects.openDetail}</span>
            </motion.button>
          ) : (
            /* Hors vitrine, l'îlot reste affiché : il porte l'identité du site
               et ramène en haut de page. */
            <motion.a
              key="island-identity"
              layout
              href="#top"
              aria-label={`${initials} ${content.profile.name} — ${content.footer.backToTop}`}
              initial={prefersReduced ? false : { opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={islandSpring}
              className="tap-target flex items-center gap-2 rounded-full border border-control-line bg-elevated px-2.5 py-1 font-mono text-xs whitespace-nowrap text-muted transition-colors hover:text-ink"
            >
              <span
                aria-hidden="true"
                className="grid size-5 shrink-0 place-items-center rounded-full bg-blue-600 text-[0.6rem] font-semibold tracking-[0.02em] text-white"
              >
                {initials}
              </span>{' '}
              <span className="hidden max-w-[9rem] truncate sm:inline">
                {content.profile.name}
              </span>
            </motion.a>
          )}
        </AnimatePresence>
      </motion.div>
    </motion.div>
  )
}
