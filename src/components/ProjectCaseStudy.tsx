import { useEffect, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  Github,
  Languages,
  Moon,
  Sun,
} from 'lucide-react'

import { Footer } from './Footer'
import { ProjectMedia } from './ProjectMedia'
import { ProjectTitle } from './ProjectTitle'
import { projectAccents, projectIcons } from './projectVisuals'
import { useLanguage } from '../hooks/useLanguage'
import { useTheme } from '../hooks/useTheme'
import { notesForProject, notesUi } from '../data/notesMeta'
import type { Theme } from '../hooks/useTheme'
import { trackNotFound } from '../lib/analytics'
import { prefetchCaseStudy } from '../lib/prefetchCaseStudy'
import { CASE_STUDY_IMAGE_SIZES } from '../lib/projectImage'
import { Link } from './Link'
import { caseStudyPath, homePath, notePath, projectsPath } from '../lib/routes'

/** Date de mise à jour de la fiche, dans la langue active. */
function formatUpdatedAt(value: string, locale: string) {
  return new Intl.DateTimeFormat(locale === 'fr' ? 'fr-FR' : 'en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(`${value}T12:00:00`))
}

interface CaseStudyHeaderProps {
  siteName: string
  homeHref: string
  theme: Theme
  onToggleTheme: () => void
  themeLabel: string
  otherLocaleHref: string | null
  languageLabel: string
}

/** En-tête commun à la page, à l'état « projet introuvable » et à la 404. */
export function CaseStudyHeader({
  siteName,
  homeHref,
  theme,
  onToggleTheme,
  themeLabel,
  otherLocaleHref,
  languageLabel,
}: CaseStudyHeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-canvas/85 backdrop-blur-xl">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-5 py-3 sm:px-8">
        <Link
          href={homeHref}
          className="tap-target inline-flex shrink-0 items-center font-display text-xs font-extrabold tracking-tight whitespace-nowrap text-ink sm:text-sm"
        >
          {siteName}
        </Link>

        <div className="flex items-center gap-1.5">
          {otherLocaleHref && (
            <Link
              href={otherLocaleHref}
              aria-label={languageLabel}
              className="tap-target inline-flex items-center gap-1.5 rounded-full border border-control-line px-3 py-1.5 font-mono text-xs font-medium text-muted transition-colors hover:bg-elevated hover:text-ink"
            >
              <Languages className="size-3.5" aria-hidden="true" />
              {otherLocaleHref.startsWith('/en/') ? 'EN' : 'FR'}
            </Link>
          )}
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={themeLabel}
            className="tap-target inline-flex size-9 items-center justify-center rounded-full border border-control-line text-muted transition-colors hover:bg-elevated hover:text-ink"
          >
            {theme === 'dark' ? (
              <Sun className="size-4" aria-hidden="true" />
            ) : (
              <Moon className="size-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
    </header>
  )
}

/**
 * Page d'étude de cas : une adresse propre par projet, dans la langue active.
 * Le contenu vient de `portfolioData`, la mise en page reste celle du site.
 */
export function ProjectCaseStudyPage({ projectId }: { projectId: string }) {
  const { content, locale } = useLanguage()
  const { theme, toggleTheme } = useTheme()
  const [imageFailed, setImageFailed] = useState(false)
  const copy = content.projects
  const project = copy.items.find((item) => item.id === projectId)
  const study = project ? copy.caseStudies[project.id] : undefined
  const isMissing = !project || !study
  const otherLocale = locale === 'fr' ? 'en' : 'fr'
  const themeLabel =
    theme === 'dark' ? content.commandPalette.themeToLight : content.commandPalette.themeToDark
  // Le code visible EN/FR doit figurer dans le nom accessible : sans lui,
  // axe signale un écart entre le libellé visible et le nom annoncé. Pas de
  // parenthèses : axe les retire avant de comparer les mots.
  const languageLabel =
    locale === 'fr'
      ? 'Lire cette étude de cas en anglais — EN'
      : 'Read this case study in French — FR'

  useEffect(() => {
    if (isMissing) trackNotFound(window.location.pathname, 'project')
  }, [isMissing])

  if (!project || !study) {
    return (
      <div id="top" className="flex min-h-screen flex-col bg-canvas">
        <CaseStudyHeader
          siteName={content.profile.name}
          homeHref={homePath(locale)}
          theme={theme}
          onToggleTheme={toggleTheme}
          themeLabel={themeLabel}
          otherLocaleHref={null}
          languageLabel={languageLabel}
        />
        <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-start justify-center px-5 py-24 sm:px-8">
          <p className="font-mono text-xs tracking-[0.14em] text-subtle uppercase">404</p>
          <h1 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-ink">
            {copy.notFound}
          </h1>
          <Link href={projectsPath(locale)} className="btn btn-primary tap-target mt-8 px-5 py-2.5">
            <ArrowLeft className="size-4" aria-hidden="true" />
            {copy.backToProjects}
          </Link>
        </main>
        <Footer compact />
      </div>
    )
  }

  const accent = projectAccents[project.accentColor]
  const Icon = projectIcons[project.icon]
  const index = copy.items.indexOf(project)
  const previous = copy.items[(index - 1 + copy.items.length) % copy.items.length]
  const next = copy.items[(index + 1) % copy.items.length]
  const updatedAt = formatUpdatedAt(study.updatedAt, locale)
  const relatedNotes = notesForProject(project.id, locale)

  return (
    <div id="top" className="flex min-h-screen flex-col bg-canvas">
      <div aria-hidden="true" className="bg-noise pointer-events-none fixed inset-0 z-50" />

      <a
        href="#case-study-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-60 focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-canvas"
      >
        {content.skipToContent}
      </a>

      <CaseStudyHeader
        siteName={content.profile.name}
        homeHref={homePath(locale)}
        theme={theme}
        onToggleTheme={toggleTheme}
        themeLabel={themeLabel}
        otherLocaleHref={caseStudyPath(project.id, otherLocale)}
        languageLabel={languageLabel}
      />

      <main
        id="case-study-content"
        tabIndex={-1}
        className="mx-auto w-full max-w-6xl flex-1 px-5 pt-8 pb-16 focus:outline-none sm:px-8 sm:pt-10"
      >
        <Link
          href={projectsPath(locale)}
          className="tap-target inline-flex items-center gap-2 text-sm text-muted transition-colors hover:text-ink"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          {copy.backToProjects}
        </Link>

        <header className="mt-7">
          <div className="flex flex-wrap items-center gap-3">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[0.68rem] font-medium tracking-[0.1em] uppercase ${accent.badge}`}
            >
              <Icon className="size-3.5" aria-hidden="true" />
              {copy.categories[project.category]}
            </span>
            <span className="font-mono text-[0.68rem] font-medium tracking-[0.14em] text-subtle uppercase">
              {copy.caseStudyLabel}
            </span>
          </div>

          <h1 className="mt-5 font-display text-4xl leading-[1.05] font-extrabold tracking-tight text-ink sm:text-5xl lg:text-6xl">
            <ProjectTitle title={project.title} />
          </h1>

          <p className="mt-5 max-w-3xl text-base leading-relaxed text-muted sm:text-lg">
            {project.description}
          </p>

          <ul className="mt-5 flex flex-wrap gap-1.5">
            {project.stack.map((tech) => (
              <li key={tech} className="chip">
                {tech}
              </li>
            ))}
          </ul>
        </header>

        <figure className="mt-8 overflow-hidden rounded-[1.75rem] border border-line bg-elevated">
          <div aria-hidden="true" className={`h-1 w-full bg-gradient-to-r ${accent.bar}`} />
          {imageFailed || !project.image ? (
            <div className={`grid aspect-[16/10] w-full place-items-center ${accent.preview}`}>
              <Icon className={`size-16 ${accent.icon}`} aria-hidden="true" />
            </div>
          ) : (
            <ProjectMedia
              src={project.image}
              darkSrc={project.imageDark}
              alt={`${copy.previewAlt} ${project.title}`}
              sizes={CASE_STUDY_IMAGE_SIZES}
              fetchPriority="high"
              className="aspect-[16/10] w-full object-cover object-top"
              onError={() => setImageFailed(true)}
            />
          )}
        </figure>

        {study.media && (
          <figure className="mt-6 overflow-hidden rounded-[1.75rem] border border-line bg-elevated">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-5 py-3">
              <p className="font-mono text-[0.68rem] font-medium tracking-[0.14em] text-subtle uppercase">
                {copy.videoTitle}
              </p>
              <p className="text-xs text-subtle">{copy.videoNote}</p>
            </div>
            <video
              controls
              muted
              playsInline
              preload="none"
              poster={study.media.poster}
              aria-label={study.media.label}
              className="aspect-[16/10] w-full bg-black object-contain"
            >
              <source src={study.media.src} type="video/mp4" />
              <track
                kind="captions"
                src={study.media.captions}
                srcLang={locale}
                label={locale === 'fr' ? 'Français' : 'English'}
                default
              />
            </video>
            <figcaption className="px-5 py-3 text-xs leading-relaxed text-subtle">
              {study.media.caption}
            </figcaption>
          </figure>
        )}

        <div className="mt-12 grid gap-12 lg:grid-cols-[minmax(0,1fr)_17rem]">
          <article className="min-w-0 space-y-12">
            <section aria-labelledby="case-context">
              <h2
                id="case-context"
                className="font-mono text-[0.7rem] font-medium tracking-[0.16em] text-subtle uppercase"
              >
                {copy.contextTitle}
              </h2>
              <p className="mt-4 text-base leading-8 text-muted sm:text-[1.05rem]">
                {study.context}
              </p>
            </section>

            <section aria-labelledby="case-proof">
              <h2
                id="case-proof"
                className="font-mono text-[0.7rem] font-medium tracking-[0.16em] text-subtle uppercase"
              >
                {copy.metricTitle}
              </h2>
              <div className="mt-4 flex flex-col gap-4 rounded-2xl border border-line bg-elevated/40 p-5 sm:flex-row sm:items-center sm:gap-6">
                <p
                  className={`font-display text-4xl font-extrabold tracking-tight ${accent.icon}`}
                >
                  {study.metric.value}
                </p>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-ink">{study.metric.label}</p>
                  <p className="mt-1 font-mono text-[0.68rem] leading-relaxed text-subtle">
                    {study.metric.source}
                  </p>
                  {study.metric.sourceUrl && (
                    <a
                      href={study.metric.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="tap-target mt-2 inline-flex items-center gap-1 text-xs font-medium text-muted underline decoration-line underline-offset-4 transition-colors hover:text-ink"
                    >
                      {copy.sourceLabel}
                      <ArrowUpRight className="size-3" aria-hidden="true" />
                    </a>
                  )}
                </div>
              </div>
            </section>

            <section aria-labelledby="case-main-constraint">
              <h2
                id="case-main-constraint"
                className="font-mono text-[0.7rem] font-medium tracking-[0.16em] text-subtle uppercase"
              >
                {copy.mainConstraintTitle}
              </h2>
              <p className="mt-4 rounded-2xl border border-line bg-elevated/40 p-5 text-base leading-8 text-muted">
                {study.mainConstraint}
              </p>
            </section>

            <section aria-labelledby="case-constraints">
              <h2
                id="case-constraints"
                className="font-mono text-[0.7rem] font-medium tracking-[0.16em] text-subtle uppercase"
              >
                {copy.constraintsTitle}
              </h2>
              <ul className="mt-4 space-y-3">
                {study.constraints.map((constraint, position) => (
                  <li
                    key={constraint}
                    className="flex gap-4 rounded-2xl border border-line bg-elevated/40 p-4"
                  >
                    <span
                      className={`grid size-7 shrink-0 place-items-center rounded-full font-mono text-[0.7rem] font-semibold ${accent.bullet}`}
                    >
                      {String(position + 1).padStart(2, '0')}
                    </span>
                    <span className="text-sm leading-relaxed text-muted">{constraint}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section aria-labelledby="case-choices">
              <h2
                id="case-choices"
                className="font-mono text-[0.7rem] font-medium tracking-[0.16em] text-subtle uppercase"
              >
                {copy.choicesTitle}
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-muted">{project.architecture}</p>
              <div
                className={`mt-5 grid gap-4 ${
                  study.choices.length === 4 ? 'sm:grid-cols-2' : 'md:grid-cols-3'
                }`}
              >
                {study.choices.map((choice, position) => (
                  <div
                    key={choice.title}
                    className="flex flex-col rounded-2xl border border-line bg-elevated/40 p-5"
                  >
                    <span
                      className={`font-mono text-[0.68rem] font-semibold tracking-[0.1em] ${accent.icon}`}
                    >
                      {String(position + 1).padStart(2, '0')}
                    </span>
                    <h3 className="mt-3 font-display text-base font-bold text-ink">
                      {choice.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted">{choice.body}</p>
                  </div>
                ))}
              </div>
            </section>

            <section aria-labelledby="case-result">
              <h2
                id="case-result"
                className="font-mono text-[0.7rem] font-medium tracking-[0.16em] text-subtle uppercase"
              >
                {copy.resultTitle}
              </h2>
              <p className="mt-4 text-base leading-8 text-muted sm:text-[1.05rem]">
                {study.result}
              </p>

              {project.highlights.length > 0 && (
                <>
                  <h3 className="mt-8 font-mono text-[0.68rem] font-medium tracking-[0.14em] text-subtle uppercase">
                    {copy.highlightsTitle}
                  </h3>
                  <ul className="mt-3 grid gap-2.5 sm:grid-cols-2">
                    {project.highlights.map((highlight) => (
                      <li
                        key={highlight}
                        className="flex gap-3 text-sm leading-relaxed text-muted"
                      >
                        <span
                          className={`mt-0.5 grid size-5 shrink-0 place-items-center rounded-full ${accent.bullet}`}
                        >
                          <Check className="size-3" strokeWidth={3} aria-hidden="true" />
                        </span>
                        <span>{highlight}</span>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </section>

            <section aria-labelledby="case-limitation">
              <h2
                id="case-limitation"
                className="font-mono text-[0.7rem] font-medium tracking-[0.16em] text-subtle uppercase"
              >
                {copy.limitationTitle}
              </h2>
              <p className="mt-4 text-base leading-8 text-muted sm:text-[1.05rem]">
                {study.limitation}
              </p>
            </section>

            {relatedNotes.length > 0 && (
              <section aria-labelledby="case-notes">
                <h2
                  id="case-notes"
                  className="font-mono text-[0.7rem] font-medium tracking-[0.16em] text-subtle uppercase"
                >
                  {notesUi[locale].eyebrow}
                </h2>
                <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                  {relatedNotes.map((note) => (
                    <li key={note.id}>
                      <Link
                        href={notePath(note.id, locale)}
                        className="group flex h-full flex-col rounded-2xl border border-line bg-elevated/40 p-5 transition-colors hover:bg-elevated"
                      >
                        <span className="font-mono text-[0.65rem] font-medium tracking-[0.1em] text-subtle uppercase">
                          {note.readingMinutes} {notesUi[locale].minutes}
                        </span>
                        <span className="mt-2 font-display text-base font-bold text-ink">
                          {note.title}
                        </span>
                        <span className="mt-2 text-sm leading-relaxed text-muted">
                          {note.description}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </article>

          <aside className="lg:sticky lg:top-24 lg:self-start">
            <div className="rounded-2xl border border-line bg-elevated/50 p-5">
              <dl className="space-y-4">
                <div>
                  <dt className="font-mono text-[0.65rem] font-medium tracking-[0.12em] text-subtle uppercase">
                    {copy.roleLabel}
                  </dt>
                  <dd className="mt-1 text-sm leading-relaxed text-muted">{study.role}</dd>
                </div>
                <div>
                  <dt className="font-mono text-[0.65rem] font-medium tracking-[0.12em] text-subtle uppercase">
                    {copy.statusLabel}
                  </dt>
                  <dd className="mt-1 text-sm text-muted">{study.status}</dd>
                </div>
                <div>
                  <dt className="font-mono text-[0.65rem] font-medium tracking-[0.12em] text-subtle uppercase">
                    {copy.updatedLabel}
                  </dt>
                  <dd className="mt-1 text-sm text-muted">
                    <time dateTime={study.updatedAt}>{updatedAt}</time>
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-[0.65rem] font-medium tracking-[0.12em] text-subtle uppercase">
                    {copy.stackLabel}
                  </dt>
                  <dd className="mt-2 flex flex-wrap gap-1.5">
                    {project.stack.map((tech) => (
                      <span key={tech} className="chip">
                        {tech}
                      </span>
                    ))}
                  </dd>
                </div>
              </dl>

              <div className="mt-5 flex flex-col gap-2 border-t border-line pt-5">
                {project.demoUrl && (
                  <a
                    href={project.demoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-primary tap-target w-full justify-center px-4 py-2 text-xs"
                  >
                    <ArrowUpRight className="size-3.5" aria-hidden="true" />
                    {copy.demo}
                  </a>
                )}
                <a
                  href={project.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-secondary tap-target w-full justify-center px-4 py-2 text-xs"
                >
                  <Github className="size-3.5" aria-hidden="true" />
                  {copy.code}
                </a>
              </div>
            </div>
          </aside>
        </div>

        <nav
          aria-label={copy.caseStudyLabel}
          className="mt-14 grid gap-3 border-t border-line pt-8 sm:grid-cols-2"
        >
          <Link
            href={caseStudyPath(previous.id, locale)}
            onMouseEnter={() => prefetchCaseStudy(previous, locale)}
            onFocus={() => prefetchCaseStudy(previous, locale)}
            className="group rounded-2xl border border-line p-5 transition-colors hover:bg-elevated"
          >
            <span className="flex items-center gap-2 font-mono text-[0.65rem] font-medium tracking-[0.12em] text-subtle uppercase">
              <ArrowLeft
                className="size-3.5 transition-transform group-hover:-translate-x-0.5"
                aria-hidden="true"
              />
              {copy.previousProject}
            </span>
            <span className="mt-2 block font-display text-lg font-bold text-ink">
              {previous.title}
            </span>
          </Link>
          <Link
            href={caseStudyPath(next.id, locale)}
            onMouseEnter={() => prefetchCaseStudy(next, locale)}
            onFocus={() => prefetchCaseStudy(next, locale)}
            className="group rounded-2xl border border-line p-5 text-right transition-colors hover:bg-elevated"
          >
            <span className="flex items-center justify-end gap-2 font-mono text-[0.65rem] font-medium tracking-[0.12em] text-subtle uppercase">
              {copy.nextProject}
              <ArrowRight
                className="size-3.5 transition-transform group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </span>
            <span className="mt-2 block font-display text-lg font-bold text-ink">
              {next.title}
            </span>
          </Link>
        </nav>
      </main>

      <Footer compact />
    </div>
  )
}
