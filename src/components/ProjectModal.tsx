import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { BookOpen, Check, ExternalLink, Github, X } from 'lucide-react'

import { ProjectMedia } from './ProjectMedia'
import { ProjectTitle } from './ProjectTitle'
import { projectAccents, projectIcons } from './projectVisuals'
import { useScrollLock } from '../hooks/useScrollLock'
import { useDialogFocus } from '../hooks/useDialogFocus'
import { useLanguage } from '../hooks/useLanguage'
import type { Project } from '../data/portfolio'
import { Link } from './Link'
import { prefetchCaseStudy } from '../lib/prefetchCaseStudy'
import { caseStudyPath } from '../lib/routes'

interface ProjectModalProps {
  project: Project
  onClose: () => void
}

export function ProjectModal({ project, onClose }: ProjectModalProps) {
  const { content, locale } = useLanguage()
  const copy = content.projects
  const [imageFailed, setImageFailed] = useState(false)
  const closeButtonRef = useRef<HTMLButtonElement>(null)

  const Icon = projectIcons[project.icon]
  const accent = projectAccents[project.accentColor]
  const imageSrc = project.image && !imageFailed ? project.image : null
  const imageDarkSrc = project.imageDark && !imageFailed ? project.imageDark : undefined

  // Verrouille le défilement de la page tant que la modale est ouverte.
  useScrollLock()

  // Piège de focus, fermeture sur Échap et retour du focus au déclencheur.
  const dialogRef = useDialogFocus(onClose)

  // Le focus part sur le bouton de fermeture à l'ouverture.
  useEffect(() => {
    closeButtonRef.current?.focus()
  }, [])

  return (
    <motion.div
      ref={dialogRef}
      data-scroll-lock-allow
      className="fixed inset-0 z-[70] flex items-start justify-center overflow-hidden p-4 sm:p-6 md:p-8"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
    >
      {/* Fond assombri en verre dépoli */}
      <div
        aria-hidden="true"
        data-scroll-lock-block
        onClick={onClose}
        className="fixed inset-0 bg-slate-950/50 backdrop-blur-md"
      />

      {/* `overflow-clip` garde les coins arrondis sans créer un second
          conteneur de défilement : le corps de la fiche reste le seul à défiler. */}
      <motion.div
        className="glass-top-highlight my-auto flex max-h-full w-full max-w-3xl flex-col overflow-clip rounded-3xl border border-line bg-canvas shadow-2xl shadow-black/25"
        initial={{ opacity: 0, scale: 0.96, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.97, y: 6 }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      >
        {/* Halo et liseré reprenant la couleur signature du projet */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute -top-28 left-1/2 h-56 w-[30rem] -translate-x-1/2 rounded-full blur-3xl ${accent.glow}`}
        />
        <div
          aria-hidden="true"
          className={`absolute inset-x-0 top-0 z-30 h-1 bg-linear-to-r ${accent.bar}`}
        />

        {/* En-tête fixe : la fermeture ne passe jamais au-dessus du texte. */}
        <div className="relative z-20 flex shrink-0 items-center justify-end border-b border-line bg-canvas/95 px-4 py-1.5 backdrop-blur sm:px-6 sm:py-2">
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label={copy.closeDetail}
            className="tap-target grid size-9 place-items-center rounded-full border border-control-line bg-canvas text-muted transition-colors hover:bg-elevated hover:text-ink"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>

        {/* Une seule zone défile : l'aperçu compact et le texte restent ensemble. */}
        <div className="project-modal-scroll min-h-0 flex-1 overflow-y-auto overscroll-contain">
          {/* Aperçu : bandeau recadré et compact, dans le même flux que le texte. */}
          <div
            className={`project-modal-preview relative w-full overflow-hidden border-b border-line bg-linear-to-br ${accent.preview}`}
          >
            {imageSrc ? (
              <ProjectMedia
                src={imageSrc}
                darkSrc={imageDarkSrc}
                alt={`${copy.previewAlt} ${project.title}`}
                sizes="(min-width: 768px) 48rem, 100vw"
                onError={() => setImageFailed(true)}
                className="size-full object-cover object-top"
              />
            ) : (
              <>
                <div aria-hidden="true" className="absolute inset-0 grid-pattern opacity-60" />
                <div className="relative flex size-full items-center justify-center">
                  <div
                    className={`grid size-16 place-items-center rounded-2xl border border-line bg-surface/70 backdrop-blur-sm ${accent.icon}`}
                  >
                    <Icon className="size-7" strokeWidth={1.75} aria-hidden="true" />
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Contenu, dans le même flux que l'aperçu. */}
          <div className="project-modal-content p-6 sm:p-8">
            <p className={`font-mono text-[0.7rem] font-medium tracking-[0.18em] uppercase ${accent.icon}`}>
              {copy.categories[project.category]}
            </p>
            <h2
              id="project-modal-title"
              className="heading-card mt-2 text-2xl font-semibold tracking-tight text-balance sm:text-3xl"
            >
              <span className="heading-fill">
                <ProjectTitle title={project.title} />
              </span>
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-pretty text-muted">
              {project.description}
            </p>

            {project.architecture && (
              <div className="mt-6 rounded-2xl border border-line bg-surface p-4">
                <h3 className="font-mono text-[0.68rem] font-medium tracking-[0.14em] text-subtle uppercase">
                  {copy.architectureTitle}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{project.architecture}</p>
              </div>
            )}

            {project.highlights && project.highlights.length > 0 && (
              <div className="mt-6">
                <h3 className="font-mono text-[0.68rem] font-medium tracking-[0.14em] text-subtle uppercase">
                  {copy.highlightsTitle}
                </h3>
                <ul className="mt-3 space-y-2.5">
                  {project.highlights.map((highlight) => (
                    <li key={highlight} className="flex gap-3 text-sm leading-relaxed text-muted">
                      <span
                        className={`mt-0.5 grid size-5 shrink-0 place-items-center rounded-full ${accent.bullet}`}
                      >
                        <Check className="size-3" strokeWidth={3} aria-hidden="true" />
                      </span>
                      <span>{highlight}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <ul className="mt-6 flex flex-wrap gap-1.5">
              {project.stack.map((tech) => (
                <li key={tech} className="chip">
                  {tech}
                </li>
              ))}
            </ul>

            <div className="mt-7 flex flex-wrap items-center gap-2">
              <Link
                href={caseStudyPath(project.id, locale)}
                onMouseEnter={() => prefetchCaseStudy(project, locale)}
                onFocus={() => prefetchCaseStudy(project, locale)}
                className="btn btn-primary tap-target px-4 py-2 text-xs"
              >
                <BookOpen className="size-3.5" aria-hidden="true" />
                {copy.caseStudyCta}
              </Link>
              {project.demoUrl && (
                <a
                  href={project.demoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-secondary tap-target px-4 py-2 text-xs"
                >
                  <ExternalLink className="size-3.5" aria-hidden="true" />
                  {copy.demo}
                </a>
              )}
              <a
                href={project.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-secondary tap-target px-4 py-2 text-xs"
              >
                <Github className="size-3.5" aria-hidden="true" />
                {copy.code}
              </a>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}
