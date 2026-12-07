import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import type { Transition } from 'framer-motion'
import { Check, FileDown, Grid2x2, Menu, Moon, Sun, X } from 'lucide-react'

import { LanguageSwitcher } from './LanguageSwitcher'
import { scrollToProjects } from './sectionNavigation'
import type { Project } from '../data/portfolio'
import { useLanguage } from '../hooks/useLanguage'
import type { Theme } from '../hooks/useTheme'
import { useUiState } from '../hooks/useUiState'

interface NavbarProps {
  theme: Theme
  onToggleTheme: () => void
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
 * Monogramme « TR » dessiné sur mesure : deux lettres géométriques tracées
 * d'un seul trait, sans empattement ni fioriture.
 */
function Monogram() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.7}
      strokeLinecap="square"
      strokeLinejoin="miter"
      className="size-[1.05rem]"
    >
      <path d="M3.5 5.5H10.9M7.2 5.5V18.5" />
      <path d="M13.6 18.5V5.5H16.4A2.9 2.9 0 0 1 16.4 11.3H13.6M16.3 11.3L19.2 18.5" />
    </svg>
  )
}

/**
 * Barre supérieure réduite à sa plus simple expression : signature à gauche,
 * îlot contextuel à droite. La navigation, la langue, le thème et le mode
 * Blueprint vivent désormais dans le Dock du bas ; le menu mobile conserve les
 * mêmes actions là où le Dock n'est pas affiché.
 */
export function Navbar({ theme, onToggleTheme, onOpenProject }: NavbarProps) {
  const { content } = useLanguage()
  const { activeShowcaseProject, islandNotice, isBlueprint, toggleBlueprint } = useUiState()
  const prefersReduced = useReducedMotion()
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)
  const isDark = theme === 'dark'
  const showcasedProject =
    activeShowcaseProject !== null
      ? (content.projects.items[activeShowcaseProject.index] ?? null)
      : null

  // Bordure et ombre s'intensifient dès que la page défile (effet verre dépoli).
  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 16)

    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // Fermeture du menu mobile avec la touche Échap.
  useEffect(() => {
    if (!isMenuOpen) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsMenuOpen(false)
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isMenuOpen])

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 border-b bg-canvas/80 backdrop-blur-xl transition-[border-color,box-shadow,background-color] duration-300 ${
        isScrolled
          ? 'border-line shadow-sm shadow-black/5 dark:shadow-black/40'
          : 'border-transparent shadow-none'
      }`}
    >
      <nav
        aria-label={content.nav.primaryLabel}
        className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-5 sm:px-8"
      >
        {/* Signature : monogramme + nom, retour en haut de page */}
        <a href="#top" className="group flex shrink-0 items-center gap-2.5">
          <span className="grid size-8 shrink-0 place-items-center rounded-[0.55rem] bg-blue-950 text-blue-50 shadow-sm shadow-black/10 ring-1 ring-black/5 transition-transform duration-200 group-hover:-translate-y-px dark:bg-blue-500/20 dark:text-blue-50 dark:shadow-none dark:ring-blue-400/30">
            <Monogram />
          </span>
          <span className="text-sm font-semibold tracking-tight">{content.profile.name}</span>
        </a>

        {/*
         * Îlot contextuel : une notification prend la priorité, puis le projet
         * en cours de défilement, puis le statut de disponibilité au repos.
         */}
        <motion.div
          layout
          transition={islandSpring}
          className="hidden max-w-[calc(100vw-1.5rem)] items-center rounded-full border border-line bg-surface/60 p-1 shadow-sm shadow-black/5 backdrop-blur-md md:flex dark:bg-surface/40"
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
            ) : activeShowcaseProject && showcasedProject ? (
              <motion.button
                key="island-showcase"
                layout
                type="button"
                onClick={() => onOpenProject(showcasedProject)}
                aria-label={`${content.projects.openDetail} : ${showcasedProject.title}`}
                initial={prefersReduced ? false : { opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={islandSpring}
                className="flex items-center gap-2 rounded-full border border-line bg-elevated px-2.5 py-1 font-mono text-xs whitespace-nowrap text-muted transition-colors hover:text-ink"
              >
                <ProgressRing progress={activeShowcaseProject.progress} />
                <span className="tabular-nums">
                  {String(activeShowcaseProject.index + 1).padStart(2, '0')}/
                  {String(activeShowcaseProject.total).padStart(2, '0')}
                </span>
                <span aria-hidden="true" className="text-subtle">
                  ·
                </span>
                <span className="max-w-[9rem] truncate">{activeShowcaseProject.title}</span>
              </motion.button>
            ) : (
              <motion.span
                key="island-status"
                layout
                initial={prefersReduced ? false : { opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={islandSpring}
                className="flex items-center gap-2 rounded-full px-2.5 py-1 text-xs font-medium whitespace-nowrap text-muted"
              >
                <span className="relative flex size-1.5" aria-hidden="true">
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-500 opacity-75" />
                  <span className="relative inline-flex size-1.5 rounded-full bg-emerald-500" />
                </span>
                {content.profile.availability}
              </motion.span>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Menu mobile : le Dock n'existe pas sous `md`. */}
        <button
          type="button"
          onClick={() => setIsMenuOpen((open) => !open)}
          className="icon-btn md:hidden"
          aria-label={isMenuOpen ? content.nav.closeMenu : content.nav.openMenu}
          aria-expanded={isMenuOpen}
          aria-controls="mobile-menu"
        >
          {isMenuOpen ? (
            <X className="size-4" aria-hidden="true" />
          ) : (
            <Menu className="size-4" aria-hidden="true" />
          )}
        </button>
      </nav>

      {/* Menu mobile */}
      {isMenuOpen && (
        <div id="mobile-menu" className="border-t border-line bg-canvas/95 md:hidden">
          <ul className="mx-auto flex w-full max-w-6xl flex-col gap-1 px-5 py-4 sm:px-8">
            {content.nav.items.map((item) => (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  onClick={(event) => {
                    if (item.id === 'projects') {
                      event.preventDefault()
                      scrollToProjects(prefersReduced ? 'auto' : 'smooth')
                    }
                    setIsMenuOpen(false)
                  }}
                  className="block rounded-lg px-3 py-2.5 text-sm text-muted transition-colors hover:bg-elevated hover:text-ink"
                >
                  {item.label}
                </a>
              </li>
            ))}
            <li>
              <button
                type="button"
                onClick={() => {
                  onToggleTheme()
                  setIsMenuOpen(false)
                }}
                className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-sm text-muted transition-colors hover:bg-elevated hover:text-ink"
              >
                {isDark ? (
                  <Sun className="size-4" aria-hidden="true" />
                ) : (
                  <Moon className="size-4" aria-hidden="true" />
                )}
                {isDark ? content.nav.themeToLight : content.nav.themeToDark}
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => {
                  toggleBlueprint()
                  setIsMenuOpen(false)
                }}
                aria-pressed={isBlueprint}
                className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-sm text-muted transition-colors hover:bg-elevated hover:text-ink"
              >
                <Grid2x2 className="size-4" aria-hidden="true" />
                {isBlueprint ? content.blueprint.exit : content.blueprint.enter}
              </button>
            </li>
            <li className="mt-3 border-t border-line pt-3">
              <LanguageSwitcher layoutId="activeLanguagePillMobile" fullWidth />
            </li>
            {content.profile.hasCv && (
              <li className="mt-2">
                <a
                  href={content.profile.cvUrl}
                  download
                  onClick={() => setIsMenuOpen(false)}
                  className="btn btn-secondary w-full"
                >
                  <FileDown className="size-4" aria-hidden="true" />
                  {content.nav.cv}
                </a>
              </li>
            )}
          </ul>
        </div>
      )}
    </header>
  )
}
