import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import {
  ArrowRight,
  Check,
  Copy,
  Download,
  FolderOpen,
  Github,
  Grid2x2,
  Languages,
  Moon,
  Rss,
  Search,
  Sun,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { KeyboardEvent as ReactKeyboardEvent } from 'react'

import { scrollToProjects, scrollToSection as scrollToPageSection } from './sectionNavigation'
import { useScrollLock } from '../hooks/useScrollLock'
import { useDialogFocus } from '../hooks/useDialogFocus'
import type { Theme } from '../hooks/useTheme'
import { useLanguage } from '../hooks/useLanguage'
import { useUiState } from '../hooks/useUiState'
import { trackCvDownload } from '../lib/analytics'
import { navigate } from '../lib/router'
import { notesPath } from '../lib/routes'
import { notesUi } from '../data/notesMeta'
import type { Project } from '../data/portfolio'

type CommandGroup = 'navigation' | 'projects' | 'actions'

interface PaletteCommand {
  id: string
  label: string
  group: CommandGroup
  icon: LucideIcon
  hint?: string
  keywords?: string
  run: () => void
}

interface CommandPaletteProps {
  theme: Theme
  onClose: () => void
  onToggleTheme: () => void
  onOpenProject: (project: Project) => void
}

/** Comparaison insensible à la casse et aux accents. */
const normalize = (value: string) =>
  value
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()

export function CommandPalette({
  theme,
  onClose,
  onToggleTheme,
  onOpenProject,
}: CommandPaletteProps) {
  const { content, locale, toggleLocale } = useLanguage()
  const { isBlueprint, toggleBlueprint } = useUiState()
  const copy = content.commandPalette
  const prefersReduced = useReducedMotion()
  const { profile } = content
  const projects = content.projects.items
  const navigation = content.nav.items

  useScrollLock()
  // Piège de focus, fermeture sur Échap et retour du focus au déclencheur.
  const dialogRef = useDialogFocus(onClose)

  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)
  const [hasCopied, setHasCopied] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const listId = 'command-palette-list'

  useEffect(() => {
    // Sur mobile, ne pas ouvrir le clavier tout seul : la liste serait
    // recouverte et l'utilisateur perdrait la moitié des résultats. Le focus
    // part sur le panneau pour que le lecteur d'écran annonce le dialogue.
    if (window.matchMedia('(pointer: coarse)').matches) {
      dialogRef.current?.focus()
      return
    }
    inputRef.current?.focus()
  }, [dialogRef])

  // Retour visuel temporaire après la copie de l'email.
  useEffect(() => {
    if (!hasCopied) return

    const timer = window.setTimeout(() => setHasCopied(false), 2000)
    return () => window.clearTimeout(timer)
  }, [hasCopied])

  const handleCopyEmail = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(profile.email)
      setHasCopied(true)
    } catch {
      // Presse-papiers indisponible : aucune confirmation trompeuse.
    }
  }, [profile.email])

  const scrollToSection = useCallback(
    (id: string) => {
      const behavior = prefersReduced ? 'auto' : 'smooth'
      if (id === 'projects') {
        scrollToProjects(behavior)
      } else if (id === 'top') {
        window.scrollTo({ top: 0, left: 0, behavior })
      } else {
        scrollToPageSection(id, behavior)
      }
      onClose()
    },
    [onClose, prefersReduced],
  )

  const commands = useMemo<PaletteCommand[]>(() => {
    const sectionCommands = navigation.map<PaletteCommand>((item) => ({
      id: `section-${item.id}`,
      label: item.label,
      group: 'navigation',
      icon: ArrowRight,
      keywords: item.id,
      run: () => scrollToSection(item.id),
    }))

    const projectCommands = projects.map<PaletteCommand>((project) => ({
      id: `project-${project.id}`,
      label: project.title,
      group: 'projects',
      icon: FolderOpen,
      hint: content.projects.categories[project.category],
      keywords: project.stack.join(' '),
      run: () => onOpenProject(project),
    }))

    const actionCommands: PaletteCommand[] = [
      {
        id: 'open-notes',
        label: notesUi[locale].eyebrow,
        group: 'actions',
        icon: Rss,
        keywords: 'notes articles blog rss',
        run: () => {
          navigate(notesPath(locale))
          onClose()
        },
      },
      {
        id: 'copy-email',
        label: hasCopied ? content.contact.copied : copy.copyEmail,
        group: 'actions',
        icon: hasCopied ? Check : Copy,
        hint: profile.email,
        keywords: 'email mail contact copier',
        run: handleCopyEmail,
      },
      {
        id: 'toggle-theme',
        label: theme === 'dark' ? copy.themeToLight : copy.themeToDark,
        group: 'actions',
        icon: theme === 'dark' ? Sun : Moon,
        keywords: 'theme sombre clair dark light',
        run: () => {
          onToggleTheme()
          onClose()
        },
      },
      {
        id: 'toggle-blueprint',
        label: isBlueprint ? content.blueprint.exit : content.blueprint.enter,
        group: 'actions',
        icon: Grid2x2,
        keywords: 'blueprint xray rayons x grille plan technique inspecter',
        run: () => {
          toggleBlueprint()
          onClose()
        },
      },
      {
        id: 'open-github',
        label: copy.openGithub,
        group: 'actions',
        icon: Github,
        hint: 'github.com/traxqlf',
        keywords: 'github code source profil',
        run: () => {
          window.open(profile.githubUrl, '_blank', 'noopener,noreferrer')
          onClose()
        },
      },
    ]

    actionCommands.push({
      id: 'toggle-language',
      label: copy.switchLanguage,
      group: 'actions',
      icon: Languages,
      keywords: 'langue language fr en english francais french',
      run: () => {
        toggleLocale()
        onClose()
      },
    })

    if (profile.hasCv) {
      actionCommands.push({
        id: 'download-cv',
        label: copy.downloadCv,
        group: 'actions',
        icon: Download,
        keywords: 'cv pdf curriculum telecharger',
        run: () => {
          trackCvDownload(locale)
          const link = document.createElement('a')
          link.href = profile.cvUrl
          link.download = ''
          link.click()
          onClose()
        },
      })
    }

    return [...sectionCommands, ...projectCommands, ...actionCommands]
  }, [
    content.blueprint,
    content.contact.copied,
    content.projects.categories,
    copy,
    handleCopyEmail,
    hasCopied,
    isBlueprint,
    locale,
    navigation,
    onClose,
    onOpenProject,
    onToggleTheme,
    profile,
    projects,
    scrollToSection,
    theme,
    toggleBlueprint,
    toggleLocale,
  ])

  const filtered = useMemo(() => {
    const needle = normalize(query.trim())
    if (!needle) return commands

    return commands.filter((command) =>
      normalize(`${command.label} ${command.hint ?? ''} ${command.keywords ?? ''}`).includes(needle),
    )
  }, [commands, query])

  // Garde l'élément actif visible dans la liste.
  useEffect(() => {
    document.querySelector('[data-command-active="true"]')?.scrollIntoView({ block: 'nearest' })
  }, [activeIndex])

  const groups: { id: CommandGroup; label: string }[] = [
    { id: 'navigation', label: copy.groupNavigation },
    { id: 'projects', label: copy.groupProjects },
    { id: 'actions', label: copy.groupActions },
  ]

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    // Le champ pilote la liste. Une option qui a reçu le focus garde ses
    // touches natives : Entrée doit exécuter cette option, pas l'active.
    if (event.target !== inputRef.current) return
    if (filtered.length === 0) return

    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setActiveIndex((index) => (index + 1) % filtered.length)
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      setActiveIndex((index) => (index - 1 + filtered.length) % filtered.length)
    } else if (event.key === 'Enter') {
      event.preventDefault()
      filtered[activeIndex]?.run()
    }
  }

  const activeCommand = filtered[activeIndex]
  const optionId = (id: string) => `command-option-${id}`

  return (
    <motion.div
      ref={dialogRef}
      tabIndex={-1}
      className="fixed inset-0 z-[80] flex items-start justify-center p-4 pt-[12vh] outline-none sm:p-6 sm:pt-[14vh]"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18 }}
      onKeyDown={handleKeyDown}
      role="dialog"
      aria-modal="true"
      aria-label={copy.title}
    >
      <div
        aria-hidden="true"
        onClick={onClose}
        className="fixed inset-0 bg-slate-950/45 backdrop-blur-md"
      />

      <motion.div
        className="glass-top-highlight w-full max-w-lg overflow-hidden rounded-2xl border border-line bg-canvas/90 shadow-2xl shadow-black/30 backdrop-blur-xl"
        initial={{ opacity: 0, scale: 0.96, y: -10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.97, y: -6 }}
        transition={{ type: 'spring', stiffness: 320, damping: 30 }}
      >
        <div className="flex items-center gap-3 border-b border-line px-4">
          <Search className="size-4 shrink-0 text-subtle" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value)
              // La sélection repart du haut à chaque nouvelle recherche.
              setActiveIndex(0)
            }}
            placeholder={copy.placeholder}
            aria-label={copy.placeholder}
            role="combobox"
            aria-expanded={true}
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={activeCommand ? optionId(activeCommand.id) : undefined}
            className="tap-target h-10 w-full bg-transparent px-2 text-base outline-none placeholder:text-subtle focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-inset [@media(pointer:fine)]:text-sm"
          />
          <kbd className="hidden shrink-0 rounded border border-line bg-surface px-1.5 py-0.5 text-[11px] text-subtle sm:block">
            {copy.closeHint}
          </kbd>
        </div>

        <div
          id={listId}
          role="listbox"
          aria-label={copy.title}
          data-scroll-lock-allow
          className="max-h-[52vh] overflow-y-auto overscroll-contain p-2"
        >
          {groups.map((group) => {
            const items = filtered.filter((command) => command.group === group.id)
            if (items.length === 0) return null

            return (
              <div key={group.id} className="mb-1 last:mb-0">
                <p
                  aria-hidden="true"
                  className="px-2.5 py-1.5 text-[11px] font-medium tracking-[0.14em] text-subtle uppercase"
                >
                  {group.label}
                </p>

                {items.map((command) => {
                  const index = filtered.findIndex((item) => item.id === command.id)
                  const isActive = index === activeIndex
                  const Icon = command.icon

                  return (
                    <button
                      key={command.id}
                      id={optionId(command.id)}
                      type="button"
                      role="option"
                      aria-selected={isActive}
                      data-command-active={isActive}
                      onMouseEnter={() => setActiveIndex(index)}
                      onClick={command.run}
                      className={`tap-target relative flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left text-sm transition-colors duration-150 ${
                        isActive ? 'text-ink' : 'text-muted'
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="commandActiveItem"
                          aria-hidden="true"
                          className="absolute inset-0 rounded-lg bg-elevated"
                          transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                        />
                      )}
                      <Icon
                        className={`relative size-4 shrink-0 ${isActive ? 'text-ink' : 'text-subtle'}`}
                        aria-hidden="true"
                      />
                      <span className="relative flex-1 truncate">{command.label}</span>
                      {command.hint && (
                        <span className="relative hidden max-w-[45%] truncate text-xs text-subtle sm:block">
                          {command.hint}
                        </span>
                      )}
                    </button>
                  )
                })}
              </div>
            )
          })}

          {filtered.length === 0 && (
            <p className="px-3 py-6 text-center text-sm text-muted">{copy.empty}</p>
          )}
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-line px-4 py-2 text-[11px] text-subtle">
          <span>{copy.navigateHint}</span>
          <span className="hidden items-center gap-1 sm:flex">
            <kbd className="rounded border border-line bg-surface px-1.5 py-0.5">↵</kbd>
            <span>{copy.executeHint}</span>
          </span>
        </div>
      </motion.div>
    </motion.div>
  )
}
