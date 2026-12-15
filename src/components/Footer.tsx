import { ArrowUp } from 'lucide-react'

import { useLanguage } from '../hooks/useLanguage'
import { legalMeta } from '../data/legalMeta'
import { notesUi } from '../data/notesMeta'
import { btsDossierUrl, feedPath, legalPath, notesPath } from '../lib/routes'
import { Link } from './Link'

// Calculé une seule fois au chargement du module (évite un appel impur au rendu).
const currentYear = new Date().getFullYear()

interface FooterProps {
  /** Retire la réserve du dock, absente sur les pages d'étude de cas. */
  compact?: boolean
}

export function Footer({ compact = false }: FooterProps = {}) {
  const { content, locale } = useLanguage()
  const notes = notesUi[locale]

  return (
    /* Marge de sécurité basse : le Dock flottant ne doit jamais masquer les
       mentions. Elle inclut l'encoche et la barre gestuelle des téléphones. */
    <footer
      data-blueprint-label={content.blueprint.sections.footer}
      className={
        compact ? 'pb-10' : 'pb-[calc(6rem+env(safe-area-inset-bottom,0px))] md:pb-28'
      }
    >
      <div className="mx-auto w-full max-w-7xl px-5 sm:px-8">
        <div className="hairline-divider" />
      </div>

      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-5 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <div>
          <p className="text-sm font-medium">{content.profile.name}</p>
          <p className="mt-1 text-xs text-subtle">
            © {currentYear} · {content.footer.rights}
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-subtle">
            <Link
              href={notesPath(locale)}
              className="tap-target inline-flex items-center transition-colors hover:text-ink"
            >
              {notes.eyebrow}
            </Link>
            <a
              href={feedPath(locale)}
              className="tap-target inline-flex items-center transition-colors hover:text-ink"
            >
              {notes.rss}
            </a>
            <Link
              href={legalPath(locale, 'notice')}
              className="tap-target inline-flex items-center transition-colors hover:text-ink"
            >
              {legalMeta[locale].notice.footerLabel}
            </Link>
            <Link
              href={legalPath(locale, 'privacy')}
              className="tap-target inline-flex items-center transition-colors hover:text-ink"
            >
              {legalMeta[locale].privacy.footerLabel}
            </Link>
            <a
              href={btsDossierUrl}
              download
              className="tap-target inline-flex items-center transition-colors hover:text-ink"
            >
              {content.footer.btsDossier}
            </a>
          </div>
        </div>

        <p className="font-mono text-xs text-subtle">{content.footer.signature}</p>

        <a
          href="#top"
          className="tap-target inline-flex w-fit items-center gap-1.5 rounded-full border border-control-line px-3 py-1.5 text-xs text-muted transition-colors hover:bg-elevated hover:text-ink"
        >
          {content.footer.backToTop}
          <ArrowUp className="size-3.5" aria-hidden="true" />
        </a>
      </div>
    </footer>
  )
}
