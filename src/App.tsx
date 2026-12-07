import { useCallback, useEffect, useState } from 'react'
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
} from 'framer-motion'

import { BlueprintHud } from './components/BlueprintHud'
import { CommandPalette } from './components/CommandPalette'
import { Contact } from './components/Contact'
import { ContextMenu } from './components/ContextMenu'
import { FloatingDock } from './components/FloatingDock'
import { Footer } from './components/Footer'
import { Hero } from './components/Hero'
import { MorphCursor } from './components/MorphCursor'
import { Navbar } from './components/Navbar'
import { ProjectModal } from './components/ProjectModal'
import { Projects } from './components/Projects'
import { scrollToProjects } from './components/sectionNavigation'
import { Skills } from './components/Skills'
import { Timeline } from './components/Timeline'
import type { Project } from './data/portfolio'
import { useLanguage } from './hooks/useLanguage'
import { useTheme } from './hooks/useTheme'

export default function App() {
  const { theme, toggleTheme } = useTheme()
  const { content } = useLanguage()
  const prefersReduced = useReducedMotion()
  const { scrollYProgress } = useScroll()
  const readingProgress = useSpring(scrollYProgress, { stiffness: 200, damping: 30 })
  const [selectedProject, setSelectedProject] = useState<Project | null>(null)
  const [isPaletteOpen, setIsPaletteOpen] = useState(false)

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

  // ⌘K / Ctrl+K ouvre et referme la palette de commandes, partout sur le site.
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setIsPaletteOpen((open) => !open)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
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
      {/* Grain photographique global, purement décoratif. */}
      <div aria-hidden="true" className="bg-noise pointer-events-none fixed inset-0 z-50" />

      <div className="flex min-h-screen flex-col bg-canvas">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-60 focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-canvas"
        >
          {content.skipToContent}
        </a>

        <Navbar theme={theme} onToggleTheme={toggleTheme} onOpenProject={openProject} />

        <main id="main" className="flex-1">
          <Hero onOpenProject={openProject} />
          <Projects onOpenProject={openProject} />
          <Timeline />
          <Skills onOpenProject={openProject} />
          <Contact />
        </main>

        <Footer />
      </div>

      {/* Fil de lecture global, au-dessus de la navbar et sous les surfaces
          modales. Désactivé quand l'utilisateur réduit les animations. */}
      {!prefersReduced && (
        <motion.div
          aria-hidden="true"
          style={{ scaleX: readingProgress }}
          className="pointer-events-none fixed top-0 right-0 left-0 z-50 h-[2px] origin-left bg-gradient-to-r from-[#0071E3] to-sky-400"
        />
      )}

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

      <ContextMenu onOpenPalette={openPalette} isPaletteOpen={isPaletteOpen} />

      {/* Dock flottant : navigation et bascules sur desktop. */}
      <FloatingDock
        theme={theme}
        onToggleTheme={toggleTheme}
        onOpenPalette={openPalette}
      />

      {/* Curseur morphique : désactivé de lui-même hors pointeur fin. */}
      <MorphCursor />

      {/* HUD du mode Blueprint : monté en permanence, visible seulement activé. */}
      <BlueprintHud />
    </MotionConfig>
  )
}
