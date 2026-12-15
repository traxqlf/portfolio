import { useEffect } from 'react'
import type { ReactNode } from 'react'
import { ArrowLeft, ArrowRight, Clock, Rss } from 'lucide-react'

import { CaseStudyHeader } from './ProjectCaseStudy'
import { Footer } from './Footer'
import { Link } from './Link'
import { useLanguage } from '../hooks/useLanguage'
import { useTheme } from '../hooks/useTheme'
import { findNote } from '../data/notes'
import { findNoteMeta, notesMeta, notesUi } from '../data/notesMeta'
import type { NoteMeta } from '../data/notesMeta'
import { trackNotFound } from '../lib/analytics'
import { caseStudyPath, feedPath, homePath, notePath, notesPath } from '../lib/routes'

/** Date lisible, sans décalage de fuseau. */
function formatDate(value: string, locale: 'fr' | 'en'): string {
  return new Intl.DateTimeFormat(locale === 'fr' ? 'fr-FR' : 'en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(`${value}T12:00:00`))
}

/**
 * Rend le texte d'une note : liens internes `[libellé](/chemin/)` via `Link`
 * pour garder la navigation React, et code inline entre backticks en `<code>`.
 */
function renderInline(text: string): ReactNode[] {
  const pattern = /`([^`]+)`|\[([^\]]+)\]\(([^)]+)\)/g
  const nodes: ReactNode[] = []
  let lastIndex = 0

  for (const match of text.matchAll(pattern)) {
    const index = match.index ?? 0
    if (index > lastIndex) nodes.push(text.slice(lastIndex, index))

    if (match[1] !== undefined) {
      nodes.push(
        <code key={`${index}-code`} className="inline-code">
          {match[1]}
        </code>,
      )
    } else {
      nodes.push(
        <Link
          key={`${index}-${match[3]}`}
          href={match[3]}
          className="font-medium text-ink underline decoration-blue-500/40 decoration-2 underline-offset-4 transition-colors hover:decoration-blue-500"
        >
          {match[2]}
        </Link>,
      )
    }

    lastIndex = index + match[0].length
  }

  if (lastIndex < text.length) nodes.push(text.slice(lastIndex))
  return nodes
}

function NoteCard({
  note,
  locale,
  headingLevel = 2,
}: {
  note: NoteMeta
  locale: 'fr' | 'en'
  headingLevel?: 2 | 3
}) {
  const ui = notesUi[locale]
  const Heading = headingLevel === 2 ? 'h2' : 'h3'

  return (
    <Link
      href={notePath(note.id, locale)}
      className="group flex h-full flex-col rounded-2xl border border-line bg-elevated/40 p-5 transition-colors hover:bg-elevated"
    >
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[0.65rem] font-medium tracking-[0.1em] text-subtle uppercase">
        <span>{formatDate(note.date, locale)}</span>
        <span className="inline-flex items-center gap-1">
          <Clock className="size-3" aria-hidden="true" />
          {note.readingMinutes} {ui.minutes}
        </span>
      </div>
      <Heading className="mt-3 font-display text-lg leading-snug font-bold text-ink">
        {note.title}
      </Heading>
      <p className="mt-2 text-sm leading-relaxed text-muted">{note.description}</p>
      <span className="mt-auto inline-flex items-center gap-1.5 pt-4 text-xs font-medium text-muted transition-colors group-hover:text-ink">
        {locale === 'fr' ? 'Lire la note' : 'Read the note'}
        <ArrowRight
          className="size-3.5 transition-transform group-hover:translate-x-0.5"
          aria-hidden="true"
        />
      </span>
    </Link>
  )
}

export function NotesPage({ noteId }: { noteId: string | null }) {
  const { content, locale } = useLanguage()
  const { theme, toggleTheme } = useTheme()
  const ui = notesUi[locale]
  const note = noteId ? findNote(noteId, locale) : undefined
  const isMissing = noteId !== null && note === undefined
  const otherLocale = locale === 'fr' ? 'en' : 'fr'
  const themeLabel =
    theme === 'dark' ? content.commandPalette.themeToLight : content.commandPalette.themeToDark
  const languageLabel =
    locale === 'fr'
      ? 'Lire cette note en anglais — EN'
      : 'Read this note in French — FR'

  useEffect(() => {
    if (isMissing) trackNotFound(window.location.pathname, 'route')
  }, [isMissing])

  if (isMissing) {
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
            {content.notFoundPage.title}
          </h1>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted">
            {content.notFoundPage.description}
          </p>
          <Link href={notesPath(locale)} className="btn btn-primary tap-target mt-8 px-5 py-2.5">
            <ArrowLeft className="size-4" aria-hidden="true" />
            {ui.backToNotes}
          </Link>
        </main>
        <Footer compact />
      </div>
    )
  }

  const header = (
    <CaseStudyHeader
      siteName={content.profile.name}
      homeHref={homePath(locale)}
      theme={theme}
      onToggleTheme={toggleTheme}
      themeLabel={themeLabel}
      otherLocaleHref={note ? notePath(note.id, otherLocale) : notesPath(otherLocale)}
      languageLabel={languageLabel}
    />
  )

  if (!note) {
    return (
      <div id="top" className="flex min-h-screen flex-col bg-canvas">
        <div aria-hidden="true" className="bg-noise pointer-events-none fixed inset-0 z-50" />
        <a
          href="#notes-content"
          className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-60 focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-canvas"
        >
          {content.skipToContent}
        </a>
        {header}
        <main
          id="notes-content"
          tabIndex={-1}
          className="mx-auto w-full max-w-6xl flex-1 px-5 pt-8 pb-16 focus:outline-none sm:px-8 sm:pt-10"
        >
          <Link
            href={homePath(locale)}
            className="tap-target inline-flex items-center gap-2 text-sm text-muted transition-colors hover:text-ink"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            {ui.home}
          </Link>

          <header className="mt-10 max-w-3xl">
            <p className="font-mono text-[0.7rem] font-medium tracking-[0.16em] text-subtle uppercase">
              {ui.eyebrow}
            </p>
            <h1 className="mt-4 font-display text-4xl leading-[1.05] font-extrabold tracking-tight text-ink sm:text-5xl">
              {ui.indexTitle}
            </h1>
            <p className="mt-5 text-base leading-relaxed text-muted sm:text-lg">
              {ui.indexDescription}
            </p>
            <a
              href={feedPath(locale)}
              className="tap-target mt-5 inline-flex items-center gap-2 text-sm font-medium text-muted underline decoration-line underline-offset-4 transition-colors hover:text-ink"
            >
              <Rss className="size-4" aria-hidden="true" />
              {ui.rss}
            </a>
          </header>

          <ul className="mt-10 grid max-w-4xl gap-4 md:grid-cols-3">
            {notesMeta[locale].map((item) => (
              <li key={item.id} className="min-w-0">
                <NoteCard note={item} locale={locale} />
              </li>
            ))}
          </ul>
        </main>
        <Footer compact />
      </div>
    )
  }

  const relatedProjects = content.projects.items.filter((project) =>
    note.relatedProjectIds.includes(project.id),
  )
  const relatedNotes = note.relatedNoteIds
    .map((id) => findNoteMeta(id, locale))
    .filter((item): item is NoteMeta => item !== undefined)

  return (
    <div id="top" className="flex min-h-screen flex-col bg-canvas">
      <div aria-hidden="true" className="bg-noise pointer-events-none fixed inset-0 z-50" />
      <a
        href="#notes-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-60 focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-canvas"
      >
        {content.skipToContent}
      </a>
      {header}

      <main
        id="notes-content"
        tabIndex={-1}
        className="mx-auto w-full max-w-6xl flex-1 px-5 pt-8 pb-16 focus:outline-none sm:px-8 sm:pt-10"
      >
        <Link
          href={notesPath(locale)}
          className="tap-target inline-flex items-center gap-2 text-sm text-muted transition-colors hover:text-ink"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          {ui.backToNotes}
        </Link>

        <article className="mt-8">
          <header className="max-w-3xl">
            <p className="font-mono text-[0.7rem] font-medium tracking-[0.16em] text-subtle uppercase">
              {ui.eyebrow}
            </p>
            <h1 className="mt-4 font-display text-4xl leading-[1.05] font-extrabold tracking-tight text-ink sm:text-5xl">
              {note.title}
            </h1>
            <p className="mt-5 text-base leading-relaxed text-muted sm:text-lg">
              {renderInline(note.intro)}
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-1.5 font-mono text-[0.68rem] leading-relaxed text-subtle">
              <span>
                {ui.published} {formatDate(note.date, locale)}
              </span>
              {note.updatedAt !== note.date && (
                <span>
                  {ui.updated} {formatDate(note.updatedAt, locale)}
                </span>
              )}
              <span className="inline-flex items-center gap-1">
                <Clock className="size-3" aria-hidden="true" />
                {note.readingMinutes} {ui.minutes}
              </span>
            </div>
          </header>

          <div className="mt-10 max-w-3xl space-y-10">
            {note.sections.map((section, index) => (
              <section key={section.title} aria-labelledby={`note-section-${index}`}>
                <h2
                  id={`note-section-${index}`}
                  className="font-display text-2xl leading-tight font-bold text-ink sm:text-[1.7rem]"
                >
                  {renderInline(section.title)}
                </h2>
                <div className="mt-3 space-y-4 text-base leading-8 text-muted">
                  {section.paragraphs.map((paragraph, paragraphIndex) => (
                    <p key={`${section.title}-${paragraphIndex}`}>{renderInline(paragraph)}</p>
                  ))}
                </div>

                {section.bullets && (
                  <ul className="mt-4 space-y-2.5">
                    {section.bullets.map((bullet) => (
                      <li key={bullet} className="flex gap-3 text-sm leading-relaxed text-muted">
                        <span
                          aria-hidden="true"
                          className="mt-2 size-1.5 shrink-0 rounded-full bg-blue-500"
                        />
                        <span>{renderInline(bullet)}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {section.code && (
                  <figure className="mt-5 overflow-hidden rounded-2xl border border-line bg-elevated/50">
                    <figcaption className="border-b border-line px-4 py-2 font-mono text-[0.65rem] tracking-[0.08em] text-subtle uppercase">
                      {section.code.label}
                    </figcaption>
                    <pre
                      tabIndex={0}
                      aria-label={section.code.label}
                      className="overflow-x-auto p-4 text-xs leading-6 text-muted focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-inset focus-visible:outline-none"
                    >
                      <code>{section.code.content}</code>
                    </pre>
                  </figure>
                )}
              </section>
            ))}
          </div>

          {relatedProjects.length > 0 && (
            <section aria-labelledby="note-projects" className="mt-14 max-w-3xl">
              <h2
                id="note-projects"
                className="font-mono text-[0.7rem] font-medium tracking-[0.16em] text-subtle uppercase"
              >
                {ui.relatedProjects}
              </h2>
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {relatedProjects.map((project) => (
                  <li key={project.id}>
                    <Link
                      href={caseStudyPath(project.id, locale)}
                      className="group flex items-center justify-between gap-3 rounded-2xl border border-line bg-elevated/40 px-4 py-3 transition-colors hover:bg-elevated"
                    >
                      <span>
                        <span className="block text-sm font-semibold text-ink">{project.title}</span>
                        <span className="mt-0.5 block text-xs text-subtle">
                          {content.projects.caseStudyLabel}
                        </span>
                      </span>
                      <ArrowRight
                        className="size-4 shrink-0 text-muted transition-transform group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {relatedNotes.length > 0 && (
            <section aria-labelledby="note-next" className="mt-12 max-w-3xl">
              <h2
                id="note-next"
                className="font-mono text-[0.7rem] font-medium tracking-[0.16em] text-subtle uppercase"
              >
                {ui.relatedNotes}
              </h2>
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {relatedNotes.map((item) => (
                  <li key={item.id}>
                    <NoteCard note={item} locale={locale} headingLevel={3} />
                  </li>
                ))}
              </ul>
            </section>
          )}

          <div className="mt-12 flex max-w-3xl flex-wrap items-center gap-4 border-t border-line pt-6">
            <Link
              href={notesPath(locale)}
              className="tap-target inline-flex items-center gap-2 text-sm text-muted transition-colors hover:text-ink"
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
              {ui.backToNotes}
            </Link>
            <a
              href={feedPath(locale)}
              className="tap-target inline-flex items-center gap-2 text-sm text-muted transition-colors hover:text-ink"
            >
              <Rss className="size-4" aria-hidden="true" />
              {ui.rss}
            </a>
          </div>
        </article>
      </main>
      <Footer compact />
    </div>
  )
}
