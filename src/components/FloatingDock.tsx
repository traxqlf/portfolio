import { Fragment, useRef } from 'react'
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion'
import type { MotionValue } from 'framer-motion'
import {
  ArrowUp,
  Command,
  FolderOpen,
  GraduationCap,
  Grid2x2,
  Languages,
  Mail,
  Milestone,
  Moon,
  Sun,
  Terminal,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

import { dockTransition, dockVariants } from './dockMotion'
import { scrollToProjects, scrollToSection } from './sectionNavigation'
import { useLanguage } from '../hooks/useLanguage'
import { useScrolledAway } from '../hooks/useScrolledAway'
import type { Theme } from '../hooks/useTheme'
import { useUiState } from '../hooks/useUiState'

interface FloatingDockProps {
  theme: Theme
  onToggleTheme: () => void
  onOpenPalette: () => void
  /** La scène de projets occupe le bas de l'écran : le Dock s'efface. */
  isHidden?: boolean
}

interface DockAction {
  id: string
  label: string
  icon: LucideIcon
  onSelect: () => void
  isActive?: boolean
  /** Filet vertical inséré avant cette icône. */
  separatorBefore?: boolean
}

/** Taille au repos et au plus près du curseur, en pixels. */
const BASE_SIZE = 40
const MAX_SIZE = 56
/** Demi-largeur de la zone d'influence, en pixels. */
const INFLUENCE = 140

interface DockIconProps {
  action: DockAction
  mouseX: MotionValue<number>
}

/** Une icône du Dock : sa taille suit la distance horizontale au curseur. */
function DockIcon({ action, mouseX }: DockIconProps) {
  const prefersReduced = useReducedMotion()
  const ref = useRef<HTMLButtonElement>(null)

  const distance = useTransform(mouseX, (value) => {
    const bounds = ref.current?.getBoundingClientRect()
    if (!bounds) return INFLUENCE * 2
    return value - bounds.x - bounds.width / 2
  })
  const sizeTarget = useTransform(
    distance,
    [-INFLUENCE, 0, INFLUENCE],
    [BASE_SIZE, MAX_SIZE, BASE_SIZE],
    { clamp: true },
  )
  const size = useSpring(sizeTarget, { stiffness: 350, damping: 25, mass: 0.1 })
  const Icon = action.icon

  return (
    <motion.button
      ref={ref}
      type="button"
      onClick={action.onSelect}
      aria-label={action.label}
      style={prefersReduced ? undefined : { width: size, height: size }}
      className={`tap-target group relative grid size-10 shrink-0 place-items-center rounded-xl border transition-colors duration-200 ${
        action.isActive
          ? 'border-blue-500/40 bg-blue-500/15 text-blue-600 dark:text-blue-400'
          : 'border-transparent text-muted hover:border-control-line hover:bg-elevated hover:text-ink'
      }`}
    >
      <Icon className="size-[1.15rem]" strokeWidth={1.75} aria-hidden="true" />

      {/* Infobulle */}
      <span
        role="tooltip"
        className="pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 rounded-md border border-line bg-canvas/95 px-2 py-1 font-mono text-[11px] whitespace-nowrap text-muted opacity-0 shadow-sm backdrop-blur-md transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100"
      >
        {action.label}
      </span>
    </motion.button>
  )
}

/**
 * Dock flottant façon macOS : chaque icône grossit à l'approche du curseur.
 * Il concentre la navigation et les bascules d'interface sur desktop ; sous
 * `md`, la page se parcourt au défilement et le header ne revient que pendant
 * la scène des projets.
 */
export function FloatingDock({
  theme,
  onToggleTheme,
  onOpenPalette,
  isHidden = false,
}: FloatingDockProps) {
  const { content, toggleLocale } = useLanguage()
  const { isBlueprint, toggleBlueprint } = useUiState()
  const copy = content.dock
  const prefersReduced = useReducedMotion()
  // Le dock s'efface pendant la lecture, puis revient quand on remonte.
  const isScrolledAway = useScrolledAway()
  const isAway = isHidden || isScrolledAway

  // `Infinity` au repos : aucune icône n'est agrandie.
  const mouseX = useMotionValue(Infinity)

  const scrollToId = (id: string) => {
    const behavior = prefersReduced ? 'auto' : 'smooth'
    if (id === 'projects') {
      scrollToProjects(behavior)
      return
    }
    if (id === 'top') {
      window.scrollTo({ top: 0, left: 0, behavior })
      return
    }

    scrollToSection(id, behavior)
  }

  const focusTerminal = () => {
    document
      .getElementById('terminal')
      ?.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'center' })
    // Le terminal écoute cet événement et place le focus sans re-scroller.
    window.dispatchEvent(new Event('portfolio:focus-terminal'))
  }

  const actions: DockAction[] = [
    { id: 'top', label: copy.top, icon: ArrowUp, onSelect: () => scrollToId('top') },
    {
      id: 'projects',
      label: copy.projects,
      icon: FolderOpen,
      onSelect: () => scrollToId('projects'),
    },
    { id: 'terminal', label: copy.terminal, icon: Terminal, onSelect: focusTerminal },
    { id: 'timeline', label: copy.timeline, icon: Milestone, onSelect: () => scrollToId('parcours') },
    {
      id: 'cap',
      label: copy.cap,
      icon: GraduationCap,
      onSelect: () => scrollToId('cap-ingenieur'),
    },
    { id: 'contact', label: copy.contact, icon: Mail, onSelect: () => scrollToId('contact') },
    {
      id: 'palette',
      label: `${copy.palette} · ⌘K`,
      icon: Command,
      separatorBefore: true,
      onSelect: onOpenPalette,
    },
    {
      id: 'blueprint',
      label: `${copy.blueprint} · ⌘I`,
      icon: Grid2x2,
      isActive: isBlueprint,
      onSelect: toggleBlueprint,
    },
    {
      id: 'language',
      label: copy.language,
      icon: Languages,
      onSelect: toggleLocale,
    },
    {
      id: 'theme',
      label: copy.theme,
      icon: theme === 'dark' ? Sun : Moon,
      onSelect: onToggleTheme,
    },
  ]

  return (
    /*
     * Le positionnement vit sur le conteneur : `.glass-top-highlight` pose
     * `position: relative` et écraserait le `fixed` posé sur le même élément.
     * Le Dock s'efface en douceur quand la scène de projets arrive en bas de
     * l'écran, puis revient à sa sortie.
     */
    <motion.div
      initial={false}
      animate={isAway ? 'hidden' : 'visible'}
      variants={dockVariants}
      transition={dockTransition(prefersReduced)}
      aria-hidden={isAway || undefined}
      inert={isAway || undefined}
      className="fixed inset-x-0 bottom-[max(1.25rem,env(safe-area-inset-bottom,0px))] z-40 hidden justify-center px-3 md:flex"
    >
      <nav
        aria-label={copy.label}
        onPointerMove={(event) => mouseX.set(event.pageX)}
        onPointerLeave={() => mouseX.set(Infinity)}
        className="glass-top-highlight flex max-w-[calc(100vw-1.25rem)] items-end gap-1 rounded-2xl border border-line bg-surface/70 p-1.5 shadow-2xl shadow-blue-950/20 backdrop-blur-xl dark:bg-surface/60 dark:shadow-black/50"
      >
        {actions.map((action) => (
          <Fragment key={action.id}>
            {action.separatorBefore && (
              <span aria-hidden="true" className="mx-1 h-8 w-px self-center bg-line" />
            )}
            <DockIcon action={action} mouseX={mouseX} />
          </Fragment>
        ))}
      </nav>
    </motion.div>
  )
}
