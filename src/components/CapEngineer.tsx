import { useMemo } from 'react'
import {
  ArrowRight,
  ArrowUpRight,
  Briefcase,
  Check,
  Cpu,
  Download,
  FileText,
  GraduationCap,
  Rocket,
  ShieldCheck,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

import { Link } from './Link'
import { ClipReveal } from './MotionPrimitives'
import type { CapProofId, CapProofLink, Project } from '../data/portfolio'
import { useLanguage } from '../hooks/useLanguage'
import { trackCvDownload } from '../lib/analytics'
import { btsDossierUrl, notePath, notesPath } from '../lib/routes'

const proofIcons: Record<CapProofId, LucideIcon> = {
  engineering: Cpu,
  shipped: Rocket,
  quality: ShieldCheck,
  documented: FileText,
  'work-study': Briefcase,
}

const proofAccents: Record<CapProofId, string> = {
  engineering:
    'border-violet-500/25 bg-violet-500/10 text-violet-700 dark:border-violet-400/25 dark:bg-violet-400/10 dark:text-violet-300',
  shipped:
    'border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:border-emerald-400/25 dark:bg-emerald-400/10 dark:text-emerald-300',
  quality:
    'border-blue-500/25 bg-blue-500/10 text-blue-700 dark:border-blue-400/25 dark:bg-blue-400/10 dark:text-blue-300',
  documented:
    'border-sky-500/25 bg-sky-500/10 text-sky-700 dark:border-sky-400/25 dark:bg-sky-400/10 dark:text-sky-300',
  'work-study':
    'border-teal-500/25 bg-teal-500/10 text-teal-700 dark:border-teal-400/25 dark:bg-teal-400/10 dark:text-teal-300',
}

const proofLinkClass =
  'tap-target inline-flex items-center gap-1.5 text-xs font-medium text-blue-700 underline decoration-blue-500/30 decoration-2 underline-offset-4 transition-colors hover:text-blue-800 hover:decoration-blue-500 dark:text-blue-300 dark:hover:text-blue-200'

interface CapEngineerProps {
  /** Ouvre la fiche d'un projet cité comme preuve. */
  onOpenProject: (project: Project) => void
}

function ProofLink({ link, locale }: { link: CapProofLink; locale: 'fr' | 'en' }) {
  if (link.kind === 'external') {
    return (
      <a
        href={link.href}
        target="_blank"
        rel="noopener noreferrer"
        className={proofLinkClass}
      >
        {link.label}
        <ArrowUpRight className="size-3.5 shrink-0" aria-hidden="true" />
        <span className="sr-only">
          {locale === 'fr' ? ' (nouvel onglet)' : ' (opens in a new tab)'}
        </span>
      </a>
    )
  }

  const href =
    link.kind === 'notes'
      ? notesPath(locale)
      : link.kind === 'note'
        ? notePath(link.noteId, locale)
        : btsDossierUrl
  const isDownload = link.kind === 'dossier'

  return (
    <Link href={href} download={isDownload ? '' : undefined} className={proofLinkClass}>
      {link.label}
      {isDownload ? (
        <Download className="size-3.5 shrink-0" aria-hidden="true" />
      ) : (
        <ArrowRight className="size-3.5 shrink-0" aria-hidden="true" />
      )}
    </Link>
  )
}

/**
 * Section « Cap ingénieur » : le cap CTI, son jalon et cinq preuves
 * concrètes tirées des projets, des contrôles et de l'alternance.
 */
export function CapEngineer({ onOpenProject }: CapEngineerProps) {
  const { content, locale } = useLanguage()
  const copy = content.capEngineer
  const { profile } = content

  const projectsById = useMemo(
    () => new Map<string, Project>(content.projects.items.map((project) => [project.id, project])),
    [content.projects.items],
  )

  return (
    <section
      id="cap-ingenieur"
      data-blueprint-label={content.blueprint.sections.cap}
      className="relative scroll-mt-20 overflow-hidden"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-blue-500/35 to-transparent" />
        <div className="absolute -top-40 right-[-10rem] h-[30rem] w-[30rem] rounded-full bg-[radial-gradient(closest-side,rgba(37,99,235,0.14),transparent_72%)] dark:bg-[radial-gradient(closest-side,rgba(56,189,248,0.18),transparent_72%)]" />
        <div className="absolute bottom-[-14rem] left-[-8rem] h-[24rem] w-[24rem] rounded-full bg-[radial-gradient(closest-side,rgba(14,165,233,0.1),transparent_72%)] dark:bg-[radial-gradient(closest-side,rgba(56,189,248,0.12),transparent_72%)]" />
      </div>

      <div className="mx-auto w-full max-w-7xl px-5 sm:px-8">
        <div className="hairline-divider" />
      </div>

      <div className="mx-auto w-full max-w-7xl px-5 py-16 sm:px-8 md:py-24">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Colonne gauche : le cap, jalon et actions. */}
          <div className="min-w-0 lg:col-span-5">
            <header>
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

            <div className="glass-top-highlight relative mt-7 overflow-hidden rounded-3xl border border-slate-900/15 bg-white/90 p-5 shadow-[0_24px_60px_-38px_rgba(2,6,23,0.5)] sm:p-6 dark:border-sky-400/20 dark:bg-[#0A1224]/85 dark:shadow-[0_26px_60px_-50px_rgba(2,6,23,0.75)]">
              <div className="flex items-start gap-3.5">
                <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-blue-600 text-white shadow-[0_10px_24px_-10px_rgba(37,99,235,0.8)]">
                  <GraduationCap className="size-5" strokeWidth={1.75} aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="font-mono text-[10px] font-semibold tracking-[0.16em] text-blue-700 uppercase dark:text-blue-300">
                    {copy.targetLabel}
                  </p>
                  <p className="mt-1 font-display text-xl leading-tight font-bold text-ink sm:text-2xl">
                    {copy.targetTitle}
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-muted">{copy.targetDetail}</p>
                </div>
              </div>

              <ol className="mt-5 grid gap-2 sm:grid-cols-3">
                {copy.steps.map((step, index) => (
                  <li
                    key={step.year}
                    className="rounded-xl border border-line bg-elevated/50 px-3 py-2.5"
                  >
                    <span className="flex items-center gap-1.5 font-mono text-[10px] font-semibold tracking-[0.1em] text-blue-700 uppercase dark:text-blue-300">
                      <span
                        aria-hidden="true"
                        className={`size-1.5 shrink-0 rounded-full ${
                          index === copy.steps.length - 1
                            ? 'bg-emerald-500'
                            : 'bg-blue-500 dark:bg-sky-400'
                        }`}
                      />
                      {step.year}
                    </span>
                    <span className="mt-1 block text-xs leading-snug font-medium text-ink">
                      {step.label}
                    </span>
                  </li>
                ))}
              </ol>

              <div className="mt-5 flex flex-wrap items-center gap-2.5">
                <a href="#contact" className="btn btn-primary tap-target px-4 py-2 text-sm">
                  {copy.contactCta}
                  <ArrowRight className="size-4" aria-hidden="true" />
                </a>
                {profile.hasCv && (
                  <a
                    href={profile.cvUrl}
                    download
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => trackCvDownload(locale)}
                    className="btn btn-secondary tap-target px-4 py-2 text-sm"
                  >
                    <Download className="size-4" aria-hidden="true" />
                    {copy.cvCta}
                    <span className="sr-only"> (PDF)</span>
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* Colonne droite : cinq preuves concrètes. */}
          <div className="min-w-0 lg:col-span-7">
            <div className="flex items-center gap-3">
              <p className="font-mono text-[0.7rem] font-medium tracking-[0.18em] text-subtle uppercase">
                {copy.proofsLabel}
              </p>
              <span aria-hidden="true" className="h-px flex-1 bg-line" />
            </div>

            <ol
              aria-label={copy.proofsLabel}
              className="defer-render mt-4 grid gap-4 sm:grid-cols-2"
            >
              {copy.proofs.map((proof) => {
                const ProofIcon = proofIcons[proof.id]
                const proofProjects = (proof.projectIds ?? []).flatMap((projectId) => {
                  const project = projectsById.get(projectId)
                  return project ? [project] : []
                })

                return (
                  <li
                    key={proof.id}
                    className={`glass-top-highlight relative flex flex-col overflow-hidden rounded-2xl border bg-white/90 p-5 shadow-[0_24px_60px_-38px_rgba(2,6,23,0.5)] transition-colors duration-300 hover:border-blue-500/35 dark:bg-[#0A1224]/85 dark:shadow-[0_26px_60px_-50px_rgba(2,6,23,0.75)] dark:hover:border-sky-400/45 ${
                      proof.featured
                        ? 'border-blue-500/30 sm:col-span-2 dark:border-sky-400/35'
                        : 'border-slate-900/15 dark:border-sky-400/20'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <span
                        className={`grid size-10 shrink-0 place-items-center rounded-xl border ${proofAccents[proof.id]}`}
                      >
                        <ProofIcon className="size-5" strokeWidth={1.75} aria-hidden="true" />
                      </span>
                      <span className="text-right">
                        <span className="block font-display text-[1.85rem] leading-none font-extrabold tracking-[-0.03em] text-ink">
                          {proof.metric}
                        </span>
                        <span className="mt-1.5 block max-w-[10rem] font-mono text-[10px] leading-snug font-medium tracking-[0.08em] text-subtle uppercase">
                          {proof.metricLabel}
                        </span>
                      </span>
                    </div>

                    <h3 className="heading-card mt-4 font-display text-lg leading-snug font-bold text-balance">
                      <span className="heading-fill">{proof.title}</span>
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-pretty text-muted">
                      {proof.description}
                    </p>

                    {proof.details.length > 0 && (
                      <ul className="mt-4 flex flex-col gap-2 border-t border-line pt-4">
                        {proof.details.map((detail) => (
                          <li
                            key={detail}
                            className="flex gap-2 text-xs leading-relaxed text-muted"
                          >
                            <Check
                              className="mt-0.5 size-3.5 shrink-0 text-blue-600 dark:text-blue-400"
                              strokeWidth={2}
                              aria-hidden="true"
                            />
                            <span>{detail}</span>
                          </li>
                        ))}
                      </ul>
                    )}

                    {proofProjects.length > 0 && (
                      <ul className="mt-4 flex flex-wrap gap-2 border-t border-line pt-4">
                        {proofProjects.map((project) => (
                          <li key={project.id}>
                            <button
                              type="button"
                              onClick={() => onOpenProject(project)}
                              aria-haspopup="dialog"
                              aria-label={`${copy.openProject} : ${project.title}`}
                              className="tap-target inline-flex items-center gap-1.5 rounded-full border border-control-line bg-canvas/60 px-3 py-1.5 font-mono text-[0.68rem] text-muted transition-colors hover:border-blue-500/40 hover:bg-blue-500/10 hover:text-blue-700 dark:hover:text-blue-300"
                            >
                              {project.title}
                              <ArrowUpRight className="size-3 shrink-0" aria-hidden="true" />
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}

                    {proof.links && proof.links.length > 0 && (
                      <div className="mt-auto flex flex-wrap gap-x-4 gap-y-1 border-t border-line pt-4">
                        {proof.links.map((link) => (
                          <ProofLink
                            key={`${link.kind}-${link.label}`}
                            link={link}
                            locale={locale}
                          />
                        ))}
                      </div>
                    )}
                  </li>
                )
              })}
            </ol>
          </div>
        </div>
      </div>
    </section>
  )
}
