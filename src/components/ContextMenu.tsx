import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useReducedMotion } from 'framer-motion'
import { ArrowUp, Check, Command, Copy, Github, Grid2x2, Languages } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

import { useLanguage } from '../hooks/useLanguage'
import { useUiState } from '../hooks/useUiState'

interface ContextMenuProps {
  /** Ouvre la palette de commandes (état porté par App). */
  onOpenPalette: () => void
  /** Tant qu'une surface modale est ouverte, le menu du navigateur reste prioritaire. */
  isDialogOpen: boolean
}

interface MenuPoint {
  x: number
  y: number
}

interface MenuAction {
  id: string
  label: string
  icon: LucideIcon
  /** Raccourci affiché à droite du libellé. */
  shortcut?: string
  run: () => void
}

const MENU_WIDTH = 248
/**
 * Hauteur maximale du panneau : les cinq entrées valent 44 px en pointeur
 * grossier (cible tactile), plus l'en-tête et les marges internes. Le panneau
 * est aussi borné en CSS et défile si la fenêtre est plus courte.
 */
const MENU_HEIGHT = 320
/** Marge de sécurité conservée avec les bords de la fenêtre. */
const EDGE_MARGIN = 12
/** Durée d'affichage de la confirmation de copie. */
const COPY_FEEDBACK_MS = 2400

/**
 * Position du panneau : ouverture au curseur, puis bascule vers la gauche ou
 * vers le haut si le menu déborderait de la fenêtre. Le résultat est borné pour
 * rester visible même sur une fenêtre plus petite que le menu.
 */
function getMenuPoint(clientX: number, clientY: number): MenuPoint {
  const overflowsRight = clientX + MENU_WIDTH > window.innerWidth - EDGE_MARGIN
  const overflowsBottom = clientY + MENU_HEIGHT > window.innerHeight - EDGE_MARGIN

  const x = overflowsRight ? clientX - MENU_WIDTH : clientX
  const y = overflowsBottom ? clientY - MENU_HEIGHT : clientY

  return {
    x: Math.min(Math.max(x, EDGE_MARGIN), Math.max(EDGE_MARGIN, window.innerWidth - MENU_WIDTH - EDGE_MARGIN)),
    y: Math.min(
      Math.max(y, EDGE_MARGIN),
      Math.max(EDGE_MARGIN, window.innerHeight - MENU_HEIGHT - EDGE_MARGIN),
    ),
  }
}

/**
 * Menu contextuel façon macOS : remplace le clic droit du navigateur par des
 * raccourcis du site. Dès qu'une sélection, un champ de saisie ou la touche
 * Maj est en jeu, le menu natif reprend la main — l'utilisateur ne perd jamais
 * le copier-coller ni ses outils habituels.
 */
export function ContextMenu({ onOpenPalette, isDialogOpen }: ContextMenuProps) {
  const { content, toggleLocale } = useLanguage()
  const { isBlueprint, toggleBlueprint } = useUiState()
  const copy = content.contextMenu
  const { profile } = content
  const prefersReduced = useReducedMotion()

  const menuRef = useRef<HTMLDivElement>(null)
  const previousFocusRef = useRef<HTMLElement | null>(null)
  const [point, setPoint] = useState<MenuPoint | null>(null)
  const [activeIndex, setActiveIndex] = useState(-1)
  const [hasCopied, setHasCopied] = useState(false)

  const close = useCallback(() => setPoint(null), [])

  const handleCopyEmail = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(profile.email)
      setHasCopied(true)
    } catch {
      // Presse-papiers indisponible : aucune confirmation trompeuse.
    }
  }, [profile.email])

  // Retour visuel temporaire après la copie.
  useEffect(() => {
    if (!hasCopied) return

    const timer = window.setTimeout(() => setHasCopied(false), COPY_FEEDBACK_MS)
    return () => window.clearTimeout(timer)
  }, [hasCopied])

  const actions = useMemo<MenuAction[]>(
    () => [
      {
        id: 'palette',
        label: copy.commandPalette,
        icon: Command,
        shortcut: '⌘K',
        run: () => {
          close()
          onOpenPalette()
        },
      },
      {
        id: 'blueprint',
        label: isBlueprint ? copy.exitBlueprint : copy.enterBlueprint,
        icon: Grid2x2,
        shortcut: '⌘I',
        run: () => {
          toggleBlueprint()
          close()
        },
      },
      {
        id: 'copy-email',
        label: hasCopied ? copy.emailCopied : copy.copyEmail,
        icon: hasCopied ? Check : Copy,
        run: () => {
          void handleCopyEmail()
        },
      },
      {
        id: 'language',
        label: copy.toggleLanguage,
        icon: Languages,
        shortcut: 'FR/EN',
        run: () => {
          toggleLocale()
          close()
        },
      },
      {
        id: 'top',
        label: copy.scrollToTop,
        icon: ArrowUp,
        shortcut: '↑',
        run: () => {
          window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' })
          close()
        },
      },
      {
        id: 'github',
        label: copy.github,
        icon: Github,
        shortcut: '↗',
        run: () => {
          window.open(profile.githubUrl, '_blank', 'noopener,noreferrer')
          close()
        },
      },
    ],
    [
      close,
      copy,
      handleCopyEmail,
      hasCopied,
      isBlueprint,
      onOpenPalette,
      prefersReduced,
      profile.githubUrl,
      toggleBlueprint,
      toggleLocale,
    ],
  )

  // Déclenchement : on laisse passer tout ce qui relève de la sélection de texte.
  useEffect(() => {
    const handleContextMenu = (event: MouseEvent) => {
      // Sur iPhone et iPad, l'appui long doit garder le menu natif de Safari
      // (ouvrir le lien, copier). Le menu du site reste réservé à la souris.
      if (window.matchMedia('(pointer: coarse)').matches) return

      if (event.shiftKey) return
      if (window.getSelection()?.toString().trim()) return

      const target = event.target
      if (!(target instanceof Element)) return
      if (target.closest('input, textarea, [contenteditable="true"]')) return

      // Sur notre propre panneau : on bloque le menu natif sans le rouvrir.
      if (menuRef.current?.contains(target)) {
        event.preventDefault()
        return
      }

      if (isDialogOpen) return

      event.preventDefault()
      previousFocusRef.current =
        document.activeElement instanceof HTMLElement ? document.activeElement : null
      setActiveIndex(-1)
      setHasCopied(false)
      setPoint(getMenuPoint(event.clientX, event.clientY))
    }

    window.addEventListener('contextmenu', handleContextMenu)
    return () => window.removeEventListener('contextmenu', handleContextMenu)
  }, [isDialogOpen])

  // Le panneau reçoit le focus : les flèches restent utilisables au clavier
  // et `aria-activedescendant` annonce l'entrée active.
  useEffect(() => {
    if (point) menuRef.current?.focus()
  }, [point])

  // À la fermeture, rend le focus à l'élément d'origine. Le délai évite de
  // voler le focus quand le menu vient d'ouvrir la palette.
  useEffect(() => {
    if (point) return

    const target = previousFocusRef.current
    previousFocusRef.current = null
    if (!target?.isConnected) return

    const frame = window.requestAnimationFrame(() => {
      if (document.querySelector('[role="dialog"][aria-modal="true"]')) return
      target.focus({ preventScroll: true })
    })
    return () => window.cancelAnimationFrame(frame)
  }, [point])

  // Navigation clavier, active tant que le menu est ouvert.
  useEffect(() => {
    if (!point) return

    const handleKeyDown = (event: KeyboardEvent) => {
      // ⌘K ouvre la palette : le menu se retire pour ne pas rester au-dessus
      // d'un dialogue modal (et pour qu'un seul `Échap` ferme une chose).
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        close()
        return
      }

      if (event.key === 'Escape') {
        event.preventDefault()
        close()
        return
      }

      if (event.key === 'ArrowDown') {
        event.preventDefault()
        setActiveIndex((index) => (index + 1) % actions.length)
        return
      }

      if (event.key === 'ArrowUp') {
        event.preventDefault()
        setActiveIndex((index) => (index <= 0 ? actions.length - 1 : index - 1))
        return
      }

      if (event.key === 'Enter' && activeIndex >= 0) {
        event.preventDefault()
        actions[activeIndex]?.run()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [actions, activeIndex, close, point])

  // Fermeture : clic extérieur, défilement ou redimensionnement.
  useEffect(() => {
    if (!point) return

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target
      if (!(target instanceof Node) || !menuRef.current?.contains(target)) close()
    }

    const handleViewportChange = () => close()

    window.addEventListener('pointerdown', handlePointerDown)
    window.addEventListener('scroll', handleViewportChange, true)
    window.addEventListener('resize', handleViewportChange)

    return () => {
      window.removeEventListener('pointerdown', handlePointerDown)
      window.removeEventListener('scroll', handleViewportChange, true)
      window.removeEventListener('resize', handleViewportChange)
    }
  }, [close, point])

  // Rendu direct, sans animation : le panneau est monté à son état final dès le
  // clic droit, sur un fond plein qui ne laisse rien voir du contenu derrière.
  if (!point) return null

  return (
    <div style={{ top: point.y, left: point.x, width: MENU_WIDTH }} className="fixed z-[90]">
      <div
        ref={menuRef}
        role="menu"
        tabIndex={-1}
        aria-label={copy.header}
        aria-activedescendant={
          activeIndex >= 0 ? `context-menu-${actions[activeIndex]?.id}` : undefined
        }
        onMouseLeave={() => setActiveIndex(-1)}
        className="max-h-[calc(100dvh-1.5rem)] overflow-y-auto rounded-xl border border-slate-900/15 bg-white p-1.5 shadow-2xl outline-none dark:border-sky-400/25 dark:bg-[#0A1224]"
      >
        <p className="px-2.5 pt-1 pb-2 font-mono text-[11px] tracking-wider text-subtle uppercase">
          {copy.header}
        </p>

        {actions.map((action, index) => {
          const isLast = index === actions.length - 1
          const isActive = index === activeIndex
          const Icon = action.icon

          return (
            <Fragment key={action.id}>
              {isLast && (
                <div className="my-1 px-1">
                  <div className="hairline-divider" />
                </div>
              )}

              <button
                id={`context-menu-${action.id}`}
                type="button"
                role="menuitem"
                onMouseEnter={() => setActiveIndex(index)}
                onClick={action.run}
                className={`tap-target flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[13px] transition-colors duration-150 ${
                  isActive ? 'bg-blue-600 text-white' : 'text-muted'
                }`}
              >
                <Icon
                  className={`size-4 shrink-0 ${isActive ? 'text-white' : 'text-subtle'}`}
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <span className="min-w-0 flex-1 truncate">{action.label}</span>
                {action.shortcut && (
                  <span
                    className={`shrink-0 font-mono text-xs ${
                      isActive ? 'text-white/90' : 'text-subtle'
                    }`}
                  >
                    {action.shortcut}
                  </span>
                )}
              </button>
            </Fragment>
          )
        })}
      </div>

      <span role="status" aria-live="polite" className="sr-only">
        {hasCopied ? copy.emailCopied : ''}
      </span>
    </div>
  )
}
