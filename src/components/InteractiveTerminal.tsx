import { useCallback, useEffect, useRef, useState } from 'react'
import type { FormEvent, KeyboardEvent } from 'react'
import { useReducedMotion } from 'framer-motion'

import { scrollToProjects } from './sectionNavigation'
import type { Project, ProjectId } from '../data/portfolio'
import { useLanguage } from '../hooks/useLanguage'
import { useUiState } from '../hooks/useUiState'

/** Nom tapé dans le shell → identifiant réel du projet. */
const PROJECT_ALIASES: Record<string, ProjectId> = {
  leplein: 'le-plein',
  pulseps4: 'pulseps4',
  cactmd: 'cactmd',
  autoclicker: 'trxqlf-autoclicker',
}

type EntryKind = 'command' | 'output' | 'success' | 'error'

interface TerminalEntry {
  id: number
  kind: EntryKind
  /** Sortie libre : commande tapée, réponse du shell. */
  text?: string
  /**
   * Ligne de la bannière d'accueil, repérée par son index plutôt que par son
   * texte : elle se retraduit quand le visiteur change de langue, même si
   * l'historique des commandes, lui, reste dans sa langue d'origine.
   */
  bannerIndex?: number
}

const ENTRY_TONES: Record<EntryKind, string> = {
  command: 'text-ink',
  output: 'text-muted',
  success: 'text-blue-600 dark:text-blue-400',
  error: 'text-rose-600 dark:text-rose-400',
}

interface InteractiveTerminalProps {
  projects: Project[]
  /** Ouvre la modale de détail (état porté par App). */
  onOpenProject: (project: Project) => void
}

/**
 * Mini-terminal macOS du hero : un vrai champ de saisie, un historique aux
 * flèches, des commandes qui pilotent le site (ouverture de projets, copie de
 * l'email, bascule Blueprint) et des raccourcis cliquables pour les visiteurs
 * pressés.
 */
export function InteractiveTerminal({ projects, onOpenProject }: InteractiveTerminalProps) {
  const { content } = useLanguage()
  const copy = content.terminal
  const { profile } = content
  const { isBlueprint, toggleBlueprint } = useUiState()
  const prefersReduced = useReducedMotion()

  const [entries, setEntries] = useState<TerminalEntry[]>(() =>
    copy.banner.map((_, index) => ({ id: index, kind: 'output', bannerIndex: index })),
  )
  const [input, setInput] = useState('')

  const nextId = useRef(copy.banner.length)
  const history = useRef<string[]>([])
  const historyIndex = useRef(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const scrollRef = useRef<HTMLDivElement>(null)

  const append = useCallback((kind: EntryKind, lines: string[]) => {
    const additions = lines.map((text) => ({ id: nextId.current++, kind, text }))
    setEntries((current) => [...current, ...additions])
  }, [])

  // Le terminal reste lisible : chaque sortie ramène la vue en bas.
  useEffect(() => {
    const container = scrollRef.current
    if (!container) return

    container.scrollTo({
      top: container.scrollHeight,
      behavior: prefersReduced ? 'auto' : 'smooth',
    })
  }, [entries, prefersReduced])

  // Le Dock peut demander le focus : l'événement évite tout couplage de refs.
  useEffect(() => {
    const handleFocusRequest = () => inputRef.current?.focus({ preventScroll: true })
    window.addEventListener('portfolio:focus-terminal', handleFocusRequest)
    return () => window.removeEventListener('portfolio:focus-terminal', handleFocusRequest)
  }, [])

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email)
      append('success', [copy.copied])
    } catch {
      append('error', [copy.copyFailed])
    }
  }

  const execute = (raw: string) => {
    const command = raw.trim()
    if (!command) return

    append('command', [command])
    history.current = [...history.current, command]
    historyIndex.current = history.current.length

    const [name = '', ...args] = command.split(/\s+/)
    const argument = args[0] ?? ''

    switch (name.toLowerCase()) {
      case 'help':
        append('output', copy.help)
        break
      case 'whoami':
        append('output', copy.whoami)
        break
      case 'projects':
        append('output', copy.projects)
        // La commande amène aussi la vitrine à son point de verrouillage.
        scrollToProjects(prefersReduced ? 'auto' : 'smooth')
        break
      case 'stack':
        append('output', copy.stack)
        break
      case 'alternance':
        append('output', copy.alternance)
        break
      case 'contact':
        append('output', copy.contact)
        void copyEmail()
        break
      case 'blueprint':
        toggleBlueprint()
        append('success', [isBlueprint ? copy.blueprintOff : copy.blueprintOn])
        break
      case 'clear':
        setEntries([])
        break
      case 'open': {
        if (!argument) {
          append('error', [copy.openUsage])
          break
        }

        const projectId = PROJECT_ALIASES[argument.toLowerCase()]
        const project = projectId ? projects.find((item) => item.id === projectId) : undefined

        if (!project) {
          append('error', [copy.openUnknown.replace('{name}', argument)])
          break
        }

        append('success', [copy.opening.replace('{title}', project.title)])
        onOpenProject(project)
        break
      }
      default:
        append('error', [copy.unknown.replace('{command}', command)])
    }
  }

  const focusInput = () => inputRef.current?.focus()

  const runCommand = (command: string) => {
    execute(command)
    setInput('')
    focusInput()
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    execute(input)
    setInput('')
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowUp') {
      event.preventDefault()
      if (history.current.length === 0) return

      const next = Math.max(0, historyIndex.current - 1)
      historyIndex.current = next
      setInput(history.current[next] ?? '')
      return
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault()
      if (history.current.length === 0) return

      const next = Math.min(history.current.length, historyIndex.current + 1)
      historyIndex.current = next
      setInput(history.current[next] ?? '')
    }
  }

  const quickCommands = ['whoami', 'projects', 'open pulseps4', 'contact']

  return (
    <div
      id="terminal"
      onClick={focusInput}
      className="scroll-mt-28 glass-top-highlight overflow-hidden rounded-2xl border border-line bg-surface/80 shadow-2xl shadow-blue-950/10 backdrop-blur-xl dark:shadow-black/50"
    >
      {/* Barre de titre macOS */}
      <div className="flex items-center gap-2 border-b border-line/80 bg-elevated/50 px-3 py-2">
        <div aria-hidden="true" className="flex shrink-0 items-center gap-1.5">
          <span className="size-2.5 rounded-full bg-[#ff5f57]" />
          <span className="size-2.5 rounded-full bg-[#febc2e]" />
          <span className="size-2.5 rounded-full bg-[#28c840]" />
        </div>
        <p className="min-w-0 flex-1 truncate text-center font-mono text-[11px] tracking-wide text-subtle">
          {copy.windowTitle}
        </p>
        <span
          aria-hidden="true"
          className="shrink-0 font-mono text-[10px] tracking-[0.14em] text-subtle uppercase"
        >
          zsh
        </span>
      </div>

      {/* Sorties */}
      <div
        ref={scrollRef}
        role="log"
        aria-live="polite"
        aria-label={copy.windowTitle}
        className="h-44 overflow-y-auto px-3 py-3 font-mono text-[0.7rem] leading-5 sm:h-56 sm:px-4 sm:text-xs"
      >
        {entries.map((entry) => (
          <div
            key={entry.id}
            className={`break-words whitespace-pre-wrap ${ENTRY_TONES[entry.kind]}`}
          >
            {entry.kind === 'command' ? (
              <>
                <span className="text-emerald-700 dark:text-emerald-400">{copy.prompt}</span>{' '}
                {entry.text}
              </>
            ) : entry.bannerIndex !== undefined ? (
              (copy.banner[entry.bannerIndex] ?? '\u00A0')
            ) : (
              entry.text || '\u00A0'
            )}
          </div>
        ))}
      </div>

      {/* Raccourcis cliquables : passent à la ligne plutôt que de déborder. */}
      <div className="no-scrollbar flex flex-col gap-1.5 border-t border-line/60 px-3 pt-2.5 pb-2">
        <span className="font-mono text-[10px] tracking-[0.12em] text-subtle uppercase">
          {copy.quickLabel}
        </span>
        <div className="flex flex-wrap items-center gap-1.5">
          {quickCommands.map((command) => (
            <button
              key={command}
              type="button"
              onClick={(event) => {
                event.stopPropagation()
                runCommand(command)
              }}
              className="tap-target rounded-full border border-control-line px-2 py-0.5 font-mono text-[10px] text-muted transition-colors duration-200 hover:border-blue-500/40 hover:text-ink"
            >
              {command}
            </button>
          ))}
        </div>
      </div>

      {/* Invite de commande */}
      <form
        onSubmit={handleSubmit}
        className="flex items-center gap-2 border-t border-line/60 bg-elevated/30 px-3 py-2.5 font-mono text-[0.7rem] sm:text-xs"
      >
        <span className="shrink-0 text-emerald-700 dark:text-emerald-400">{copy.prompt}</span>
        <div className="relative min-w-0 flex-1">
          <input
            ref={inputRef}
            id="terminal-input"
            type="text"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={handleKeyDown}
            aria-label={copy.inputLabel}
            placeholder={copy.placeholder}
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            className="tap-target w-full rounded-md border border-control-line bg-transparent px-2 font-mono text-base text-ink caret-blue-500 outline-none placeholder:text-subtle [@media(pointer:fine)]:text-xs"
          />
        </div>
      </form>
    </div>
  )
}
