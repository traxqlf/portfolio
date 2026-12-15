import { ArrowRight, FolderOpen, Home, Mail } from 'lucide-react'

import { CaseStudyHeader } from './ProjectCaseStudy'
import { Footer } from './Footer'
import { useLanguage } from '../hooks/useLanguage'
import { useTheme } from '../hooks/useTheme'
import { Link } from './Link'
import { prefetchCaseStudy } from '../lib/prefetchCaseStudy'
import { caseStudyPath, homePath, projectsPath } from '../lib/routes'

/**
 * Page 404 de l'application. Elle reste utile : retour à l'accueil, accès aux
 * projets et coordonnées, au lieu d'une impasse.
 */
export function NotFoundPage() {
  const { content, locale } = useLanguage()
  const { theme, toggleTheme } = useTheme()
  const copy = content.notFoundPage
  const themeLabel =
    theme === 'dark' ? content.commandPalette.themeToLight : content.commandPalette.themeToDark
  const otherLocale = locale === 'fr' ? 'en' : 'fr'
  // Le code visible EN/FR doit figurer dans le nom accessible : sans lui,
  // axe signale un écart entre le libellé visible et le nom annoncé. Pas de
  // parenthèses : axe les retire avant de comparer les mots.
  const languageLabel =
    locale === 'fr'
      ? 'Ouvrir l’accueil en anglais — EN'
      : 'Open the French home page — FR'

  return (
    <div id="top" className="flex min-h-screen flex-col bg-canvas">
      <div aria-hidden="true" className="bg-noise pointer-events-none fixed inset-0 z-50" />

      <a
        href="#not-found-content"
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
        otherLocaleHref={homePath(otherLocale)}
        languageLabel={languageLabel}
      />

      <main
        id="not-found-content"
        tabIndex={-1}
        className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center px-5 py-16 focus:outline-none sm:px-8 sm:py-24"
      >
        <p className="font-mono text-xs tracking-[0.14em] text-subtle uppercase">{copy.eyebrow}</p>
        <h1 className="mt-4 max-w-xl font-display text-4xl font-extrabold tracking-tight text-ink sm:text-5xl">
          {copy.title}
        </h1>
        <p className="mt-5 max-w-xl text-base leading-relaxed text-muted">{copy.description}</p>

        <div className="mt-8 flex flex-wrap items-center gap-2.5">
          <Link href={homePath(locale)} className="btn btn-primary tap-target px-5 py-2.5">
            <Home className="size-4" aria-hidden="true" />
            {copy.home}
          </Link>
          <Link href={projectsPath(locale)} className="btn btn-secondary tap-target px-5 py-2.5">
            <FolderOpen className="size-4" aria-hidden="true" />
            {copy.projects}
          </Link>
          <Link
            href={`${homePath(locale)}#contact`}
            className="btn btn-ghost tap-target px-4 py-2.5"
          >
            <Mail className="size-4" aria-hidden="true" />
            {copy.contact}
          </Link>
        </div>

        <nav aria-labelledby="not-found-projects" className="mt-12 border-t border-line pt-7">
          <h2
            id="not-found-projects"
            className="font-mono text-[0.7rem] font-medium tracking-[0.16em] text-subtle uppercase"
          >
            {copy.suggestions}
          </h2>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {content.projects.items.map((project) => (
              <li key={project.id}>
                <Link
                  href={caseStudyPath(project.id, locale)}
                  onMouseEnter={() => prefetchCaseStudy(project, locale)}
                  onFocus={() => prefetchCaseStudy(project, locale)}
                  className="tap-target group flex items-center justify-between gap-3 rounded-xl border border-line bg-elevated/40 px-4 py-3 text-sm font-medium text-ink transition-colors hover:bg-elevated"
                >
                  {project.title}
                  <ArrowRight
                    className="size-4 shrink-0 text-muted transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </main>

      <Footer compact />
    </div>
  )
}
