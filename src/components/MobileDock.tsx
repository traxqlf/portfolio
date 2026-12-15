import { motion, useReducedMotion } from 'framer-motion'
import { Command, FolderOpen, Languages, Moon, Sun } from 'lucide-react'

import { dockTransition, dockVariants } from './dockMotion'
import { scrollToProjects } from './sectionNavigation'
import { useLanguage } from '../hooks/useLanguage'
import { useScrolledAway } from '../hooks/useScrolledAway'
import type { Theme } from '../hooks/useTheme'

interface MobileDockProps {
  theme: Theme
  onToggleTheme: () => void
  onOpenPalette: () => void
  /** La scène de projets occupe le bas de l'écran : la barre s'efface. */
  isHidden?: boolean
}

/**
 * Barre mobile : sous `md`, le Dock flottant et l'îlot contextuel sont absents.
 * Ces quatre commandes restent accessibles au doigt, sauf pendant la scène de
 * projets où la barre s'efface ; la palette ouvre ensuite la navigation, les
 * projets et les actions restantes.
 */
export function MobileDock({
  theme,
  onToggleTheme,
  onOpenPalette,
  isHidden = false,
}: MobileDockProps) {
  const { content, toggleLocale } = useLanguage()
  const prefersReduced = useReducedMotion()
  // La barre s'efface pendant la lecture, puis revient quand on remonte.
  const isScrolledAway = useScrolledAway()
  const isAway = isHidden || isScrolledAway
  const copy = content.dock

  const actions = [
    {
      id: 'projects',
      label: copy.projects,
      icon: FolderOpen,
      onSelect: () => scrollToProjects(prefersReduced ? 'auto' : 'smooth'),
    },
    { id: 'palette', label: copy.palette, icon: Command, onSelect: onOpenPalette },
    { id: 'language', label: copy.language, icon: Languages, onSelect: toggleLocale },
    {
      id: 'theme',
      label: copy.theme,
      icon: theme === 'dark' ? Sun : Moon,
      onSelect: onToggleTheme,
    },
  ]

  return (
    <motion.nav
      aria-label={copy.label}
      initial={false}
      animate={isAway ? 'hidden' : 'visible'}
      variants={dockVariants}
      transition={dockTransition(prefersReduced)}
      aria-hidden={isAway || undefined}
      inert={isAway || undefined}
      className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center pb-[max(0.75rem,env(safe-area-inset-bottom,0px))] md:hidden"
    >
      {/* Sans `pointer-events-auto`, la barre pleine largeur capterait tous les
          taps de la bande basse de l'écran, en dehors de la pilule.
          Elle s'efface pendant la scène de projets, comme le Dock desktop. */}
      <div className="glass-top-highlight pointer-events-auto flex items-center gap-1 rounded-2xl border border-line bg-surface/80 p-1.5 shadow-2xl shadow-blue-950/20 backdrop-blur-xl dark:bg-surface/60 dark:shadow-black/50">
        {actions.map((action) => {
          const Icon = action.icon

          return (
            <button
              key={action.id}
              type="button"
              onClick={action.onSelect}
              aria-label={action.label}
              className="grid size-11 place-items-center rounded-xl text-muted transition-colors duration-200 hover:bg-elevated hover:text-ink active:scale-95"
            >
              <Icon className="size-5" strokeWidth={1.75} aria-hidden="true" />
            </button>
          )
        })}
      </div>
    </motion.nav>
  )
}
