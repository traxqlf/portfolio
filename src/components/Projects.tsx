import { useEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import { useReducedMotion } from 'framer-motion'
import { ArrowUpRight, ExternalLink, Github } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

import { ClipReveal, SpotlightCard } from './MotionPrimitives'
import { ProjectMedia } from './ProjectMedia'
import { ProjectShowcase } from './ProjectShowcase'
import { ProjectTitle } from './ProjectTitle'
import { projectAccents, projectIcons } from './projectVisuals'
import type { AccentStyles } from './projectVisuals'
import type { Project } from '../data/portfolio'
import { useLanguage } from '../hooks/useLanguage'
import { useUiStateActions } from '../hooks/useUiState'
import type { ShowcaseProjectState } from '../hooks/useUiState'

interface ProjectPreviewProps {
  project: Project
  icon: LucideIcon
  accent: AccentStyles
}

/**
 * Aperçu visuel de la carte : capture d'écran si elle existe, sinon repli
 * soigné (dégradé + icône). Une image introuvable bascule sur le repli.
 */
function ProjectPreview({ project, icon: Icon, accent }: ProjectPreviewProps) {
  const { content } = useLanguage()
  const [imageFailed, setImageFailed] = useState(false)
  const [mobileFailed, setMobileFailed] = useState(false)
  const imageSrc = project.image && !imageFailed ? project.image : null
  const imageDarkSrc = project.imageDark && !imageFailed ? project.imageDark : undefined
  const mobileSrc = project.mobileImage && !mobileFailed ? project.mobileImage : null

  return (
    <div
      className={`relative aspect-video overflow-hidden border-b border-line bg-linear-to-br ${accent.preview}`}
    >
      {imageSrc ? (
        <>
          <ProjectMedia
            src={imageSrc}
            darkSrc={imageDarkSrc}
            alt={`${content.projects.previewAlt} ${project.title}`}
            sizes="(min-width: 640px) 50vw, 100vw"
            onError={() => setImageFailed(true)}
            className="size-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.02]"
          />
          {/* Capture mobile en portrait : superposée plutôt que rognée dans le cadre 16:9 */}
          {mobileSrc && (
            <img
              src={mobileSrc}
              alt={`${content.projects.previewMobileAlt} ${project.title}`}
              loading="lazy"
              decoding="async"
              onError={() => setMobileFailed(true)}
              className="absolute right-6 bottom-0 hidden h-[88%] w-auto rounded-t-2xl border border-white/20 shadow-[0_-8px_30px_rgba(0,0,0,0.45)] lg:block"
            />
          )}
        </>
      ) : (
        <>
          <div aria-hidden="true" className="absolute inset-0 grid-pattern opacity-60" />
          <div className="relative flex size-full items-center justify-center">
            <div
              className={`grid size-14 place-items-center rounded-2xl border border-line bg-surface/70 backdrop-blur-sm transition-transform duration-300 group-hover:scale-105 ${accent.icon}`}
            >
              <Icon className="size-6" strokeWidth={1.75} aria-hidden="true" />
            </div>
          </div>
        </>
      )}

      <span
        className={`absolute top-3 left-3 rounded-full border bg-canvas/90 px-2.5 py-1 font-mono text-[10px] shadow-sm backdrop-blur-sm ${accent.badge}`}
      >
        {content.projects.categories[project.category]}
      </span>
    </div>
  )
}

interface ProjectsProps {
  /** Ouvre la modale de détail (état porté par App, partagé avec la palette). */
  onOpenProject: (project: Project) => void
}

interface DeferredProjectShowcaseProps extends ProjectsProps {
  total: number
  onShowcaseChange: (project: ShowcaseProjectState | null) => void
}

/**
 * La scène est montée quand elle approche de l'écran. Sa hauteur est réservée
 * par le conteneur : le saut vers `#projects` reste exact et la vitrine ne
 * pèse pas sur le premier rendu mobile.
 */
function DeferredProjectShowcase({
  total,
  onOpenProject,
  onShowcaseChange,
}: DeferredProjectShowcaseProps) {
  const ref = useRef<HTMLDivElement>(null)
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    const element = ref.current
    if (!element) return

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) return
      setIsVisible(true)
      observer.disconnect()
    })

    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  return (
    <div
      ref={ref}
      style={{ '--showcase-projects': total } as CSSProperties}
      className="showcase-deferred"
    >
      {isVisible ? (
        <ProjectShowcase onOpenProject={onOpenProject} onShowcaseChange={onShowcaseChange} />
      ) : null}
    </div>
  )
}

/**
 * La vitrine scrollytelling porte désormais l'expérience sur toutes les
 * tailles d'écran. Seuls les visiteurs qui réduisent les animations reçoivent
 * la grille statique : une scène épinglée n'aurait aucun sens pour eux.
 */
export function Projects({ onOpenProject }: ProjectsProps) {
  const { content } = useLanguage()
  const { reportShowcaseProject } = useUiStateActions()
  const copy = content.projects
  const projects = copy.items
  const prefersReduced = useReducedMotion()

  return (
    <section
      id="projects"
      data-blueprint-label={content.blueprint.sections.projects}
      className="scroll-mt-0"
    >
      <div className="mx-auto w-full max-w-7xl px-5 sm:px-8">
        <div className="hairline-divider" />
      </div>

      {prefersReduced ? (
        /* Mouvement réduit : grille empilée complète, sans épinglage. */
        <div className="mx-auto w-full max-w-6xl px-5 py-16 sm:px-8 md:py-20">
          <header className="max-w-2xl">
            <p className="font-mono text-[0.7rem] font-medium tracking-[0.18em] text-subtle uppercase">
              {copy.eyebrow}
            </p>
            <ClipReveal>
              <h2 className="heading-section mt-3 text-3xl font-semibold text-balance sm:text-4xl">
                <span className="heading-fill">{copy.title}</span>
              </h2>
            </ClipReveal>
            <p className="mt-4 text-base leading-relaxed text-pretty text-muted">
              {copy.description}
            </p>
          </header>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 sm:gap-5">
            {projects.map((project) => {
              const accent = projectAccents[project.accentColor]

              return (
                <SpotlightCard
                  key={project.id}
                  className={`group flex flex-col overflow-hidden rounded-2xl border border-line bg-surface transition-[border-color,box-shadow] duration-300 ${accent.card} ${accent.surface}`}
                >
                  <ProjectPreview
                    project={project}
                    icon={projectIcons[project.icon]}
                    accent={accent}
                  />

                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="heading-card text-base font-semibold tracking-tight">
                        <span className="heading-fill">
                          <ProjectTitle title={project.title} />
                        </span>
                      </h3>
                      <ArrowUpRight
                        className="mt-0.5 size-4 shrink-0 text-subtle transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink"
                        aria-hidden="true"
                      />
                    </div>

                    <p className="mt-2 text-sm leading-relaxed text-muted">{project.description}</p>

                    <ul className="mt-4 flex flex-wrap gap-1.5">
                      {project.stack.map((tech) => (
                        <li key={tech} className="chip">
                          {tech}
                        </li>
                      ))}
                    </ul>

                    <div className="mt-auto flex flex-wrap items-center gap-2 pt-6">
                      <button
                        type="button"
                        onClick={() => onOpenProject(project)}
                        aria-haspopup="dialog"
                        aria-label={`${copy.viewProject} : ${project.title}`}
                        className="btn btn-primary tap-target inline-flex items-center gap-1.5 px-3 py-1.5 text-xs"
                      >
                        <ArrowUpRight className="size-3.5" aria-hidden="true" />
                        {copy.viewProject}
                      </button>
                      {project.demoUrl && (
                        <a
                          href={project.demoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(event) => event.stopPropagation()}
                          className="tap-target inline-flex items-center gap-1.5 rounded-full bg-ink px-3 py-1.5 text-xs font-medium text-canvas transition-opacity hover:opacity-90"
                        >
                          <ExternalLink className="size-3.5" aria-hidden="true" />
                          {copy.demo}
                        </a>
                      )}
                      <a
                        href={project.repoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(event) => event.stopPropagation()}
                        className="tap-target inline-flex items-center gap-1.5 rounded-full border border-control-line px-3 py-1.5 text-xs font-medium text-muted transition-colors hover:bg-elevated hover:text-ink"
                      >
                        <Github className="size-3.5" aria-hidden="true" />
                        {copy.code}
                      </a>
                    </div>
                  </div>
                </SpotlightCard>
              )
            })}
          </div>
        </div>
      ) : (
        <DeferredProjectShowcase
          total={projects.length}
          onOpenProject={onOpenProject}
          onShowcaseChange={reportShowcaseProject}
        />
      )}
    </section>
  )
}
