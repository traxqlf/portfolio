import type { ReactNode } from 'react'
import { ArrowLeft } from 'lucide-react'

import { CaseStudyHeader } from './ProjectCaseStudy'
import { Footer } from './Footer'
import { Link } from './Link'
import { AnalyticsConsentSettings } from './AnalyticsConsent'
import { legalSections } from '../data/legal'
import { legalMeta } from '../data/legalMeta'
import type { LegalPageKind } from '../data/legalMeta'
import { useLanguage } from '../hooks/useLanguage'
import { useTheme } from '../hooks/useTheme'
import { homePath, legalPath } from '../lib/routes'

/** Date lisible, sans décalage de fuseau. */
function formatDate(value: string, locale: 'fr' | 'en'): string {
  return new Intl.DateTimeFormat(locale === 'fr' ? 'fr-FR' : 'en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(`${value}T12:00:00`))
}

/**
 * Rend le texte légal avec ses liens `[libellé](url)`. Les liens `mailto:`
 * restent dans l'onglet courant ; les liens externes s'ouvrent à part.
 */
function renderLegalText(text: string): ReactNode[] {
  const pattern = /\[([^\]]+)\]\(([^)]+)\)/g
  const nodes: ReactNode[] = []
  let lastIndex = 0

  for (const match of text.matchAll(pattern)) {
    const index = match.index ?? 0
    if (index > lastIndex) nodes.push(text.slice(lastIndex, index))
    const label = match[1]
    const href = match[2]
    const className =
      'font-medium break-words text-ink underline decoration-blue-500/40 decoration-2 underline-offset-4 transition-colors hover:decoration-blue-500'

    nodes.push(
      href.startsWith('http') ? (
        <a
          key={`${index}-${href}`}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className={className}
        >
          {label}
        </a>
      ) : (
        <a key={`${index}-${href}`} href={href} className={className}>
          {label}
        </a>
      ),
    )
    lastIndex = index + match[0].length
  }

  if (lastIndex < text.length) nodes.push(text.slice(lastIndex))
  return nodes
}

/** Mentions légales ou politique de confidentialité, dans la langue active. */
export function LegalPage({ kind }: { kind: LegalPageKind }) {
  const { content, locale } = useLanguage()
  const { theme, toggleTheme } = useTheme()
  const legal = legalMeta[locale][kind]
  const sections = legalSections[locale][kind]
  const otherLocale = locale === 'fr' ? 'en' : 'fr'
  const themeLabel =
    theme === 'dark' ? content.commandPalette.themeToLight : content.commandPalette.themeToDark
  const languageLabel =
    locale === 'fr'
      ? kind === 'privacy'
        ? 'Lire la politique de confidentialité en anglais — EN'
        : 'Lire les mentions légales en anglais — EN'
      : kind === 'privacy'
        ? 'Read the privacy policy in French — FR'
        : 'Read the legal notice in French — FR'
  const updatedAt = formatDate(legal.updatedAt, locale)

  return (
    <div id="top" className="flex min-h-screen flex-col bg-canvas">
      <div aria-hidden="true" className="bg-noise pointer-events-none fixed inset-0 z-50" />
      <a
        href="#legal-content"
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
        otherLocaleHref={legalPath(otherLocale, kind)}
        languageLabel={languageLabel}
      />

      <main
        id="legal-content"
        tabIndex={-1}
        className="mx-auto w-full max-w-6xl flex-1 px-5 pt-8 pb-16 focus:outline-none sm:px-8 sm:pt-10"
      >
        <Link
          href={homePath(locale)}
          className="tap-target inline-flex items-center gap-2 text-sm text-muted transition-colors hover:text-ink"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          {legal.backHome}
        </Link>

        <header className="mt-8 max-w-3xl border-b border-line pb-8">
          <p className="font-mono text-[0.7rem] font-medium tracking-[0.16em] text-subtle uppercase">
            {legal.eyebrow}
          </p>
          <h1 className="mt-4 font-display text-4xl leading-[1.05] font-extrabold tracking-tight text-ink sm:text-5xl">
            {legal.title}
          </h1>
          <p className="mt-5 text-base leading-relaxed text-muted sm:text-lg">{legal.description}</p>
          <p className="mt-5 font-mono text-[0.68rem] leading-relaxed text-subtle">
            {legal.updatedLabel}{' '}
            <time dateTime={legal.updatedAt}>{updatedAt}</time>
          </p>
        </header>

        <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1fr)_15rem] lg:gap-14">
          <article className="max-w-3xl space-y-10">
            {sections.map((section) => (
              <section
                key={section.id}
                id={section.id}
                aria-labelledby={`${section.id}-title`}
                className="scroll-mt-24"
              >
                <h2
                  id={`${section.id}-title`}
                  className="font-display text-2xl leading-tight font-bold text-ink sm:text-[1.7rem]"
                >
                  {section.title}
                </h2>
                <div className="mt-3 space-y-4 text-base leading-8 text-muted">
                  {section.paragraphs.map((paragraph, index) => (
                    <p key={`${section.id}-${index}`}>{renderLegalText(paragraph)}</p>
                  ))}
                </div>
              </section>
            ))}
            {kind === 'privacy' && <AnalyticsConsentSettings />}
          </article>

          <aside className="hidden lg:block">
            <nav
              aria-label={legal.tocTitle}
              className="sticky top-24 rounded-2xl border border-line bg-elevated/40 p-5"
            >
              <p className="font-mono text-[0.68rem] font-medium tracking-[0.14em] text-subtle uppercase">
                {legal.tocTitle}
              </p>
              <ol className="mt-3 space-y-1">
                {sections.map((section) => (
                  <li key={section.id}>
                    <a
                      href={`#${section.id}`}
                      className="block rounded-md py-1.5 text-sm leading-snug text-muted transition-colors hover:text-ink focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:outline-none"
                    >
                      {section.title}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          </aside>
        </div>
      </main>

      <Footer compact />
    </div>
  )
}
