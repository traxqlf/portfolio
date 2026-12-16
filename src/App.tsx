import {
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import { AnimatePresence, MotionConfig, motion, useReducedMotion, useSpring } from 'framer-motion'

import { BlueprintHud } from './components/BlueprintHud'
import { CapEngineer } from './components/CapEngineer'
import { CommandPalette } from './components/CommandPalette'
import { Contact } from './components/Contact'
import { ContextMenu } from './components/ContextMenu'
import { FloatingDock } from './components/FloatingDock'
import { Footer } from './components/Footer'
import { Hero } from './components/Hero'
import { MobileDock } from './components/MobileDock'
import { MorphCursor } from './components/MorphCursor'
import { Navbar } from './components/Navbar'
import { NotFoundPage } from './components/NotFoundPage'
import { ProjectCaseStudyPage } from './components/ProjectCaseStudy'
import { ProjectModal } from './components/ProjectModal'
import { Projects } from './components/Projects'
import { revealDeferredSections, scrollToProjects } from './components/sectionNavigation'
import { Skills } from './components/Skills'
import { Timeline } from './components/Timeline'
import type { Project } from './data/portfolio'
import { useLanguage } from './hooks/useLanguage'
import { useMediaQuery } from './hooks/useMediaQuery'
import { useScrollProgress } from './hooks/useScrollProgress'
import { useSectionAtBottom } from './hooks/useSectionAtBottom'
import { useTheme } from './hooks/useTheme'
import { legalMeta } from './data/legalMeta'
import type { LegalPageKind } from './data/legalMeta'
import { notesUi } from './data/notesMeta'
import { usePathname } from './lib/router'
import { isUnknownPath, parseCaseStudyPath, parseLegalPath, parseNotesPath } from './lib/routes'

function HomePage() {
  const { theme, toggleTheme } = useTheme()
  const { content } = useLanguage()
  const prefersReduced = useReducedMotion()
  // Une seule variante du Dock est montée : les neuf ressorts du Dock de
  // bureau n'ont rien à faire sur un téléphone, où il reste masqué en CSS.
  const isDesktop = useMediaQuery('(min-width: 768px)')
  // Le Dock laisse la place à la scène de projets dès qu'elle atteint le bas.
  const isProjectsAtBottom = useSectionAtBottom('projects')
  const pageProgress = useScrollProgress()
  const readingProgress = useSpring(pageProgress, { stiffness: 200, damping: 30 })
  const [selectedProject, setSelectedProject] = useState<Project | null>(null)
  const [isPaletteOpen, setIsPaletteOpen] = useState(false)

  // Une seule surface modale à la fois : tout le reste de la page devient inerte
  // (focus clavier et pointeur), et les deux dialogues ne se superposent jamais.
  const isDialogOpen = selectedProject !== null || isPaletteOpen

  const openProject = useCallback((project: Project) => {
    setIsPaletteOpen(false)
    setSelectedProject(project)
  }, [])

  const closeProject = useCallback(() => setSelectedProject(null), [])
  const closePalette = useCallback(() => setIsPaletteOpen(false), [])

  // Ouverture depuis le menu contextuel : on referme la modale éventuelle pour
  // que la palette arrive au premier plan sur une page au repos.
  const openPalette = useCallback(() => {
    setSelectedProject(null)
    setIsPaletteOpen(true)
  }, [])

  // ⌘K / Ctrl+K ouvre et referme la palette. Ouverte depuis une fiche projet,
  // elle referme d'abord la fiche au lieu d'empiler deux dialogues modaux.
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (!(event.metaKey || event.ctrlKey) || event.altKey) return
      if (event.key.toLowerCase() !== 'k') return

      event.preventDefault()
      if (isPaletteOpen) closePalette()
      else openPalette()
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [closePalette, isPaletteOpen, openPalette])

  // Les sections basses diffèrent leur mise en page. Un fragment direct doit
  // les révéler avant de mesurer, sinon le navigateur vise une hauteur
  // provisoire. `#projects` a son propre recalage ci-dessous.
  useEffect(() => {
    let cancelled = false
    let frame = 0

    const scrollToHash = () => {
      const hash = window.location.hash.slice(1)
      if (!hash || hash === 'projects') return

      let id = hash
      try {
        id = decodeURIComponent(id)
      } catch {
        return
      }
      const target = document.getElementById(id)
      if (!target) return

      revealDeferredSections()
      if (frame !== 0) window.cancelAnimationFrame(frame)
      frame = window.requestAnimationFrame(() => {
        frame = window.requestAnimationFrame(() => {
          frame = 0
          if (!cancelled) target.scrollIntoView({ behavior: 'auto', block: 'start' })
        })
      })
    }

    scrollToHash()
    window.addEventListener('hashchange', scrollToHash)
    window.addEventListener('load', scrollToHash)
    void document.fonts.ready.then(() => {
      if (!cancelled) scrollToHash()
    })

    return () => {
      cancelled = true
      if (frame !== 0) window.cancelAnimationFrame(frame)
      window.removeEventListener('hashchange', scrollToHash)
      window.removeEventListener('load', scrollToHash)
    }
  }, [])

  // Arrivée sur /#projects : le navigateur restaure le fragment à sa façon
  // (parfois après les polices), on recale donc la scène sur son point de
  // verrouillage exact, au chargement comme sur un changement de hash.
  useEffect(() => {
    let isMounted = true

    const align = () => {
      if (isMounted && window.location.hash === '#projects') scrollToProjects('auto')
    }

    align()
    window.addEventListener('load', align)
    window.addEventListener('hashchange', align)
    // Les polices peuvent décaler le document après le premier alignement.
    void document.fonts.ready.then(align)

    return () => {
      isMounted = false
      window.removeEventListener('load', align)
      window.removeEventListener('hashchange', align)
    }
  }, [])

  return (
    <MotionConfig reducedMotion="user">
      <div
        id="page-shell"
        inert={isDialogOpen}
        aria-hidden={isDialogOpen ? true : undefined}
      >
        {/* Grain photographique global, purement décoratif. */}
        <div aria-hidden="true" className="bg-noise pointer-events-none fixed inset-0 z-50" />

        <div className="flex min-h-screen flex-col bg-canvas">
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-60 focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-canvas"
          >
            {content.skipToContent}
          </a>

          <Navbar onOpenProject={openProject} />

          <main id="main" tabIndex={-1} className="flex-1 focus:outline-none">
            <Hero onOpenProject={openProject} />
            <Projects onOpenProject={openProject} />
            <Timeline />
            <CapEngineer onOpenProject={openProject} />
            <Skills onOpenProject={openProject} />
            <Contact />
          </main>

          <Footer />
        </div>

        {/* Fil de lecture global, au-dessus du header contextuel et sous les
            surfaces modales. Désactivé quand l'utilisateur réduit les animations. */}
        {!prefersReduced && (
          <motion.div
            aria-hidden="true"
            style={{ scaleX: readingProgress }}
            className="pointer-events-none fixed top-0 right-0 left-0 z-50 h-[2px] origin-left bg-gradient-to-r from-[#0071E3] to-sky-400"
          />
        )}

        <ContextMenu onOpenPalette={openPalette} isDialogOpen={isDialogOpen} />

        {/* Dock flottant : navigation et bascules sur desktop. */}
        {isDesktop === true && (
          <FloatingDock
            theme={theme}
            onToggleTheme={toggleTheme}
            onOpenPalette={openPalette}
            isHidden={isProjectsAtBottom}
          />
        )}

        {/* Barre de commandes mobile : mêmes bascules, toujours au doigt. */}
        {isDesktop === false && (
          <MobileDock
            theme={theme}
            onToggleTheme={toggleTheme}
            onOpenPalette={openPalette}
            isHidden={isProjectsAtBottom}
          />
        )}

        {/* Curseur morphique : désactivé de lui-même hors pointeur fin. */}
        <MorphCursor />

        {/* HUD du mode Blueprint : monté en permanence, visible seulement activé. */}
        <BlueprintHud isSuppressed={isDialogOpen} />
      </div>

      <AnimatePresence>
        {selectedProject && (
          <ProjectModal
            key={selectedProject.id}
            project={selectedProject}
            onClose={closeProject}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isPaletteOpen && (
          <CommandPalette
            theme={theme}
            onClose={closePalette}
            onToggleTheme={toggleTheme}
            onOpenProject={openProject}
          />
        )}
      </AnimatePresence>
    </MotionConfig>
  )
}

// Les notes et leur texte complet sont chargés à la demande : l'accueil n'a
// pas à télécharger trois articles qu'il n'affiche pas.
const NotesPage = lazy(() =>
  import('./components/NotesPage').then((module) => ({ default: module.NotesPage })),
)

/** Chargement de la page des notes, pendant que son code arrive. */
function NotesFallback() {
  const { locale } = useLanguage()
  return (
    <div id="top" className="flex min-h-screen flex-col bg-canvas">
      <main
        id="notes-content"
        tabIndex={-1}
        className="mx-auto flex w-full max-w-6xl flex-1 items-center justify-center px-5 focus:outline-none"
      >
        <p role="status" className="text-sm text-muted">
          {notesUi[locale].loading}
        </p>
      </main>
    </div>
  )
}

// Les mentions légales sont chargées à la demande, comme les notes.
const LegalPage = lazy(() =>
  import('./components/LegalPage').then((module) => ({ default: module.LegalPage })),
)

/** Chargement de la page légale, pendant que son code arrive. */
function LegalFallback({ kind }: { kind: LegalPageKind }) {
  const { locale } = useLanguage()
  return (
    <div id="top" className="flex min-h-screen flex-col bg-canvas">
      <main
        id="legal-content"
        tabIndex={-1}
        className="mx-auto flex w-full max-w-6xl flex-1 items-center justify-center px-5 focus:outline-none"
      >
        <p role="status" className="text-sm text-muted">
          {legalMeta[locale][kind].loading}
        </p>
      </main>
    </div>
  )
}

/**
 * Routes réelles : accueil, étude de cas, notes et pages légales. Le choix se
 * fait au chargement, car les liens sont de vraies adresses (pas des états
 * internes) et le serveur renvoie le même document.
 */
export default function App() {
  const pathname = usePathname()
  const route = parseCaseStudyPath(pathname)
  const notesRoute = parseNotesPath(pathname)
  const legalRoute = parseLegalPath(pathname)
  const isUnknownRoute = isUnknownPath(pathname)
  const hasMounted = useRef(false)

  // L'accueil pré-rendu reste masqué tant que JavaScript charge (voir le script
  // de build), puis React le remplace. On retire le masque juste après le
  // commit React, avant le premier rendu de la page montée.
  useLayoutEffect(() => {
    const root = document.getElementById('root')
    if (root?.dataset.prerender === 'true') root.removeAttribute('data-prerender')
  }, [])

  // Après une navigation React, le clavier et les lecteurs d'écran arrivent
  // directement sur le contenu de la nouvelle page.
  useEffect(() => {
    if (!hasMounted.current) {
      hasMounted.current = true
      return
    }

    const frame = window.requestAnimationFrame(() => {
      document.querySelector('main')?.focus({ preventScroll: true })
    })
    return () => window.cancelAnimationFrame(frame)
  }, [pathname])

  if (route) return <ProjectCaseStudyPage projectId={route.projectId} />

  if (notesRoute) {
    return (
      <Suspense fallback={<NotesFallback />}>
        <NotesPage noteId={notesRoute.noteId} />
      </Suspense>
    )
  }

  if (legalRoute) {
    return (
      <Suspense fallback={<LegalFallback kind={legalRoute.kind} />}>
        <LegalPage kind={legalRoute.kind} />
      </Suspense>
    )
  }

  if (isUnknownRoute) return <NotFoundPage />

  return <HomePage />
}
