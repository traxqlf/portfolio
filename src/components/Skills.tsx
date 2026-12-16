import { useMemo } from 'react'
import type { ComponentType, CSSProperties, MouseEvent as ReactMouseEvent, ReactNode } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import {
  Apple,
  ArrowDown,
  ArrowRight,
  Atom,
  Braces,
  Cog,
  FileCode,
  GitBranch,
  Triangle,
  Wind,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

import { ClipReveal } from './MotionPrimitives'
import type { Project, SkillPole, SkillPoleId, SkillToolId } from '../data/portfolio'
import { useLanguage } from '../hooks/useLanguage'

/** Icône propre à chaque outil : monochrome, même graisse que le reste du site. */
const toolIcons: Record<SkillToolId, LucideIcon> = {
  react: Atom,
  typescript: Braces,
  tailwind: Wind,
  'swift-swiftui': Apple,
  'tauri-rust': Cog,
  'python-pywebview': FileCode,
  'git-github': GitBranch,
  vercel: Triangle,
}

/* -------------------------------------------------------------------------- */
/*                       Micro-visuels d'en-tête de carte                     */
/* -------------------------------------------------------------------------- */

/**
 * Pôle 01 — un écran unique qui se resserre du desktop au mobile : le cadre
 * anime sa largeur (voir `.stack-frame` dans `index.css`) et son contenu
 * repasse de deux colonnes à une pile verticale via une requête de conteneur.
 */
function ResponsiveFrameVisual() {
  return (
    <div aria-hidden="true" className="flex h-14 w-24 items-center">
      <div className="stack-frame border border-blue-500/45 bg-blue-500/[0.05] dark:border-sky-400/45 dark:bg-sky-400/[0.06]">
        <div className="flex h-1.5 shrink-0 items-center gap-[3px]">
          <span className="size-[2px] rounded-full bg-blue-500/60 dark:bg-sky-400/60" />
          <span className="size-[2px] rounded-full bg-blue-500/40 dark:bg-sky-400/40" />
          <span className="size-[2px] rounded-full bg-blue-500/25 dark:bg-sky-400/25" />
        </div>
        <div className="stack-frame-body">
          <span className="bg-blue-500/25 dark:bg-sky-400/25" />
          <span className="bg-blue-500/40 dark:bg-sky-400/40" />
        </div>
      </div>
    </div>
  )
}

/** Hauteurs de départ des barres, en pourcentage (motif volontairement irrégulier). */
const equalizerHeights = [46, 66, 32, 82, 54, 94, 40, 72, 56, 86]

/**
 * Pôle 02 — indicateur de réactivité : un égaliseur bleu électrique dont chaque
 * barre respire à son propre rythme, comme une charge GPU qui ne retombe jamais.
 */
function NativePerformanceVisual() {
  return (
    <div aria-hidden="true" className="relative flex h-14 w-24 items-end gap-[3px] pb-1.5">
      {equalizerHeights.map((height, index) => (
        <span
          key={index}
          className="stack-eq-bar flex-1 rounded-[1px] bg-blue-500/70 dark:bg-sky-400/70"
          style={{
            height: `${height}%`,
            animationDelay: `${index * 0.09}s`,
            animationDuration: `${1.1 + (index % 3) * 0.24}s`,
          }}
        />
      ))}
      <span className="absolute inset-x-0 bottom-0 h-px bg-blue-500/20 dark:bg-sky-400/25" />
    </div>
  )
}

/**
 * Pôle 03 — mini-pipeline de livraison : trois nœuds (Commit, Build, Live) sur
 * un rail, traversés en boucle par une impulsion lumineuse cyan qui s'éteint
 * sur le nœud « Live » teinté d'émeraude.
 */
function DeliveryPipelineVisual() {
  return (
    <div aria-hidden="true" className="flex h-14 w-36 flex-col justify-center">
      <div className="relative h-px w-full bg-gradient-to-r from-blue-500/30 via-blue-500/45 to-emerald-400/50">
        <span className="absolute top-1/2 left-0 size-[7px] -translate-y-1/2 rounded-full border border-blue-500/70 bg-canvas dark:border-sky-400/70 dark:bg-[#070E20]" />
        <span className="absolute top-1/2 left-1/2 size-[7px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-blue-500/70 bg-canvas dark:border-sky-400/70 dark:bg-[#070E20]" />
        <span className="absolute top-1/2 right-0 size-[7px] -translate-y-1/2 rounded-full border border-emerald-500/80 bg-canvas dark:border-emerald-400/80 dark:bg-[#070E20]" />
        <span className="stack-pipeline-beam absolute top-1/2 size-[5px] -translate-y-1/2 rounded-full bg-sky-300 shadow-[0_0_8px_2px_rgba(56,189,248,0.6)]" />
      </div>
      <div className="mt-2 grid grid-cols-3 font-mono text-[10px] tracking-[0.08em] text-subtle uppercase">
        <span>Commit</span>
        <span className="text-center">Build</span>
        <span className="text-right text-emerald-700 dark:text-emerald-400">Live</span>
      </div>
    </div>
  )
}

/**
 * Pôle 04 — une session de shell : l'invite et la ligne de commande, un curseur
 * bloc qui clignote (voir `.terminal-caret`), puis deux lignes de sortie.
 */
function WorkflowScriptVisual() {
  return (
    <div aria-hidden="true" className="flex h-14 w-28 flex-col justify-center gap-[7px]">
      <div className="flex items-center gap-1.5">
        <span className="font-mono text-[10px] leading-none text-blue-500/70 dark:text-sky-400/70">
          $
        </span>
        <span className="h-[3px] flex-1 rounded-full bg-blue-500/45 dark:bg-sky-400/45" />
        <span className="terminal-caret h-2.5 w-1.5 rounded-[1px] bg-blue-500/80 dark:bg-sky-400/80" />
      </div>
      <div className="flex items-center gap-1.5">
        <span className="size-[3px] shrink-0 rounded-full bg-blue-500/30 dark:bg-sky-400/30" />
        <span className="h-[3px] w-4/5 rounded-full bg-blue-500/25 dark:bg-sky-400/25" />
      </div>
      <div className="flex items-center gap-1.5">
        <span className="size-[3px] shrink-0 rounded-full bg-blue-500/30 dark:bg-sky-400/30" />
        <span className="h-[3px] w-3/5 rounded-full bg-blue-500/20 dark:bg-sky-400/20" />
      </div>
    </div>
  )
}

/** Un visuel dédié par pôle, indexé sur l'identifiant typé du pôle. */
const poleVisuals: Record<SkillPoleId, ComponentType> = {
  'web-interfaces': ResponsiveFrameVisual,
  'native-desktop': NativePerformanceVisual,
  'versioning-deployment': DeliveryPipelineVisual,
}

/**
 * Bandeau d'aperçu partagé par les quatre fenêtres : le visuel du module, puis
 * un filet cobalt qui prolonge la ligne jusqu'au bord droit de la fenêtre.
 */
function PreviewStrip({ children }: { children: ReactNode }) {
  return (
    <div className="flex items-center gap-4">
      {children}
      <span
        aria-hidden="true"
        className="h-px flex-1 bg-gradient-to-r from-blue-500/25 via-blue-500/15 to-transparent dark:from-sky-400/25 dark:via-sky-400/15"
      />
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/*                            Chrome de fenêtre macOS                         */
/* -------------------------------------------------------------------------- */

/** Nom de module affiché dans la barre de titre de chaque fenêtre. */
const windowFiles: Record<SkillPoleId, string> = {
  'web-interfaces': 'web-interfaces.tsx',
  'native-desktop': 'native-desktop.swift',
  'versioning-deployment': 'ci-deploy.yml',
}

/**
 * Barre de titre macOS : trois feux tricolores neutres au repos — pour ne pas
 * concurrencer le bleu cobalt — qui s'allument aux couleurs système au survol
 * de la fenêtre, et le nom du module, en mono, aligné à droite.
 */
function WindowTitleBar({ file }: { file: string }) {
  return (
    <div className="flex h-9 shrink-0 items-center justify-between border-b border-slate-900/15 bg-slate-900/[0.03] px-4 dark:border-sky-400/10 dark:bg-white/[0.02]">
      <span aria-hidden="true" className="flex items-center gap-1.5">
        <span className="size-2.5 rounded-full bg-slate-400/30 transition-colors duration-300 group-hover/card:bg-[#FF5F56] dark:bg-slate-600/50 dark:group-hover/card:bg-[#FF5F56]" />
        <span className="size-2.5 rounded-full bg-slate-400/30 transition-colors duration-300 group-hover/card:bg-[#FFBD2E] dark:bg-slate-600/50 dark:group-hover/card:bg-[#FFBD2E]" />
        <span className="size-2.5 rounded-full bg-slate-400/30 transition-colors duration-300 group-hover/card:bg-[#27C93F] dark:bg-slate-600/50 dark:group-hover/card:bg-[#27C93F]" />
      </span>
      <span className="font-mono text-[11px] text-subtle">{file}</span>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/*                                  Cartes pôles                              */
/* -------------------------------------------------------------------------- */

/**
 * Halo au curseur : deux variables CSS posées sur la fenêtre survolée, lues par
 * `.stack-card-glow`. Écrites directement dans le style, donc aucun re-render.
 */
function trackSpotlight(event: ReactMouseEvent<HTMLElement>) {
  const rect = event.currentTarget.getBoundingClientRect()
  event.currentTarget.style.setProperty('--stack-x', `${event.clientX - rect.left}px`)
  event.currentTarget.style.setProperty('--stack-y', `${event.clientY - rect.top}px`)
}

interface PoleCardProps {
  pole: SkillPole
  projectsLabel: string
  projects: Project[]
  onOpenProject: (project: Project) => void
}

function PoleCard({ pole, projectsLabel, projects, onOpenProject }: PoleCardProps) {
  const prefersReduced = useReducedMotion()
  const Visual = poleVisuals[pole.id]

  return (
    <motion.article
      onMouseMove={trackSpotlight}
      whileHover={prefersReduced ? undefined : { y: -4 }}
      transition={{ type: 'spring', stiffness: 320, damping: 26 }}
      className="group/card relative isolate flex flex-col overflow-hidden rounded-2xl border border-slate-900/15 bg-white/90 shadow-[0_24px_60px_-38px_rgba(2,6,23,0.5)] transition-colors duration-300 hover:border-blue-500/35 dark:border-sky-400/20 dark:bg-[#0A1224]/85 dark:shadow-[0_26px_60px_-50px_rgba(2,6,23,0.75)] dark:hover:border-sky-400/45"
    >
      {/* Halo cobalt qui suit le curseur, sous la surface de la carte. */}
      <span
        aria-hidden="true"
        className="stack-card-glow pointer-events-none absolute inset-0 -z-10 opacity-0 transition-opacity duration-300 group-hover/card:opacity-100"
      />

      <WindowTitleBar file={windowFiles[pole.id]} />

      <div className="relative flex flex-1 flex-col p-6">
        {/* Aperçu du pôle, prolongé d'un filet technique jusqu'au bord. */}
        <PreviewStrip>
          <Visual />
        </PreviewStrip>

        <h3 className="heading-card mt-5 font-display text-xl font-bold">
          <span className="heading-fill">{pole.title}</span>
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-pretty text-muted">{pole.description}</p>

        <ul className="mt-5 flex flex-wrap gap-2">
          {pole.tools.map((tool) => {
            const Icon = toolIcons[tool.id]

            return (
              <li
                key={tool.id}
                className="flex items-center gap-1.5 rounded-full border border-line bg-elevated/50 py-1.5 pr-3 pl-2.5 transition-colors duration-300 group-hover/card:border-blue-500/35 group-hover/card:bg-blue-500/10 dark:group-hover/card:border-sky-400/35 dark:group-hover/card:bg-sky-400/10"
              >
                <Icon
                  className="size-3.5 shrink-0 text-blue-600 transition-transform duration-300 group-hover/card:scale-110 dark:text-blue-400"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <span className="font-mono text-[0.68rem] text-ink">{tool.name}</span>
              </li>
            )
          })}
        </ul>

        {/* Pied de carte : filet, puis passerelles vers les projets réels. */}
        <div className="mt-auto pt-6">
          <div className="hairline-divider" />
          <div className="mt-4 flex flex-wrap gap-2">
            {projects.map((project) => (
              <button
                key={project.id}
                type="button"
                onClick={() => onOpenProject(project)}
                aria-haspopup="dialog"
                aria-label={`${projectsLabel} : ${project.title}`}
                className="tap-target group/project inline-flex items-center gap-1 rounded-full border border-control-line bg-canvas/60 py-1 pr-2.5 pl-2 font-mono text-[0.66rem] text-muted transition-colors duration-200 hover:border-blue-500/40 hover:bg-blue-500/10 hover:text-blue-600 dark:hover:text-blue-400"
              >
                <ArrowRight
                  className="size-3 shrink-0 transition-transform duration-200 group-hover/project:translate-x-0.5"
                  aria-hidden="true"
                />
                {project.title}
              </button>
            ))}
          </div>
        </div>
      </div>
    </motion.article>
  )
}

/* -------------------------------------------------------------------------- */
/*                                  Section                                   */
/* -------------------------------------------------------------------------- */

interface SkillsProps {
  onOpenProject: (project: Project) => void
}

/**
 * Stack en trois pôles et un bandeau méthode. La section est traitée comme un
 * atelier d'ingénierie : fond teinté encadré de deux filets lumineux, halo
 * cobalt qui respire, trame technique, et trois cartes qui s'allument sous le
 * curseur — pour se distinguer nettement du Parcours et du Contact.
 */
export function Skills({ onOpenProject }: SkillsProps) {
  const { content } = useLanguage()
  const prefersReduced = useReducedMotion()
  const copy = content.skills

  const projectsById = useMemo(
    () => new Map<string, Project>(content.projects.items.map((project) => [project.id, project])),
    [content.projects.items],
  )

  /** `animationDelay` accepté en valeur négative : décale la phase des impulsions. */
  const pulseDelay = (index: number): CSSProperties => ({
    animationDelay: `${index * 1.4 - 1.2}s`,
  })

  return (
    <section
      id="stack"
      data-blueprint-label={content.blueprint.sections.skills}
      className="relative scroll-mt-20 overflow-hidden border-y border-slate-900/10 bg-slate-100/70 dark:border-sky-400/15 dark:bg-[#070E20]/90"
    >
      {/* Atmosphère : halo cobalt qui respire, puis trame de lignes techniques. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div
          className={`stack-halo absolute inset-0 ${prefersReduced ? '' : 'stack-breathe'}`}
        />
        <div className="stack-grid absolute inset-0 opacity-30" />
      </div>

      <div className="relative mx-auto w-full max-w-7xl px-5 py-16 sm:px-8 md:py-24">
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

        {/* Ligne haute : trois pôles de même poids. */}
        <div className="defer-render mt-10 grid grid-cols-1 gap-4 lg:mt-12 lg:grid-cols-3 lg:gap-6">
          {copy.poles.map((pole) => (
            <PoleCard
              key={pole.id}
              pole={pole}
              projectsLabel={copy.projectsLabel}
              projects={pole.projectIds.flatMap((projectId) => {
                const project = projectsById.get(projectId)
                return project ? [project] : []
              })}
              onOpenProject={onOpenProject}
            />
          ))}
        </div>

        {/* Ligne basse : le bloc signature, pleine largeur, même chrome que les pôles. */}
        <motion.div
          onMouseMove={trackSpotlight}
          whileHover={prefersReduced ? undefined : { y: -4 }}
          transition={{ type: 'spring', stiffness: 320, damping: 26 }}
          className="group/card relative isolate mt-6 overflow-hidden rounded-2xl border border-slate-900/15 bg-white/90 shadow-[0_24px_60px_-38px_rgba(2,6,23,0.5)] transition-colors duration-300 hover:border-blue-500/35 dark:border-sky-400/20 dark:bg-[#0A1224]/85 dark:shadow-[0_26px_60px_-50px_rgba(2,6,23,0.75)] dark:hover:border-sky-400/45"
        >
          {/* Halo cobalt qui suit le curseur, sous la surface de la fenêtre. */}
          <span
            aria-hidden="true"
            className="stack-card-glow pointer-events-none absolute inset-0 -z-10 opacity-0 transition-opacity duration-300 group-hover/card:opacity-100"
          />

          <WindowTitleBar file="workflow.sh" />

          <div className="p-6">
            {/* Même aperçu de module que les trois pôles, sous la barre de titre. */}
            <PreviewStrip>
              <WorkflowScriptVisual />
            </PreviewStrip>

            <div className="mt-5 flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between xl:gap-10">
              <h3 className="heading-card font-display shrink-0 text-xl font-bold sm:text-2xl">
                <span className="heading-fill">{copy.workflow.title}</span>
              </h3>
              <p className="max-w-3xl text-sm leading-relaxed text-pretty text-muted xl:text-right">
                {copy.workflow.description}
              </p>
            </div>

            <div className="hairline-divider mt-7" />

            {/*
             * Pipeline : empilé verticalement sur mobile avec des flèches vers
             * le bas, puis remis sur un rail horizontal — parcouru par une
             * impulsion lumineuse — à partir de `sm`.
             */}
            <ol className="mt-6 flex flex-col items-start gap-1.5 md:flex-row md:flex-wrap md:items-center md:gap-0">
              {copy.workflow.steps.map((step, index) => (
                <li
                  key={step}
                  className="flex flex-col items-start gap-1.5 md:flex-row md:items-center md:gap-0"
                >
                  <span
                    className="stack-step-pulse relative rounded-full border border-line bg-canvas/70 px-3.5 py-1.5 font-mono text-[10px] tracking-[0.02em] text-muted"
                    style={pulseDelay(index)}
                  >
                    {step}
                  </span>

                  {index < copy.workflow.steps.length - 1 && (
                    <>
                      <ArrowDown
                        className="ml-4 size-3.5 shrink-0 text-blue-500/70 md:hidden dark:text-sky-400/70"
                        aria-hidden="true"
                      />
                      <span
                        aria-hidden="true"
                        className="relative mx-2.5 hidden h-px w-10 shrink-0 bg-gradient-to-r from-blue-500/35 via-blue-500/45 to-sky-400/55 md:block lg:w-14 dark:from-blue-400/40 dark:via-sky-400/50 dark:to-sky-300/60"
                      >
                        <span
                          className="stack-beam absolute top-1/2 size-[5px] -translate-y-1/2 rounded-full bg-sky-300 shadow-[0_0_8px_2px_rgba(56,189,248,0.6)]"
                          style={{ animationDelay: `${index * 1.4}s` }}
                        />
                      </span>
                    </>
                  )}
                </li>
              ))}
            </ol>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
