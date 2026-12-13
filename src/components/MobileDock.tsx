import { useReducedMotion } from 'framer-motion'
import { Command, FolderOpen, Languages, Moon, Sun } from 'lucide-react'

import { scrollToProjects } from './sectionNavigation'
import { useLanguage } from '../hooks/useLanguage'
import type { Theme } from '../hooks/useTheme'

interface MobileDockProps {
  theme: Theme
  onToggleTheme: () => void
  onOpenPalette: () => void
  /** Masqué au défilement vers le bas (état porté par App). */
  isDockHidden: boolean
  onRevealDock: () => void
}

/**
 * Barre mobile : sous `md`, le Dock flottant et l'îlot contextuel sont absents.
 * Ces quatre commandes restent donc toujours accessibles au doigt, et la
 * palette ouvre ensuite la navigation, les projets et les actions restantes.
 */
export function MobileDock({
  theme,
  onToggleTheme,
  onOpenPalette,
  isDockHidden,
  onRevealDock,
}: MobileDockProps) {
  const { content, toggleLocale } = useLanguage()
  const prefersReduced = useReducedMotion()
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
    <nav
      aria-label={copy.label}
      className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center pb-[max(0.75rem,env(safe-area-inset-bottom,0px))] md:hidden"
    >
      {/* Sans `pointer-events-auto`, la barre pleine largeur capterait tous les
          taps de la bande basse de l'écran, en dehors de la pilule.
          Elle se replie au défilement vers le bas, comme le Dock desktop. */}
      <div
        onFocusCapture={onRevealDock}
        className={`glass-top-highlight pointer-events-auto flex items-center gap-1 rounded-2xl border border-line bg-surface/80 p-1.5 shadow-2xl shadow-blue-950/20 backdrop-blur-xl transition-[transform,opacity] duration-300 ease-out dark:bg-surface/60 dark:shadow-black/50 ${
          isDockHidden ? 'translate-y-[150%] opacity-0' : 'translate-y-0 opacity-100'
        }`}
      >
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
    </nav>
  )
}
