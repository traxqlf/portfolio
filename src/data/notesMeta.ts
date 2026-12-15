import type { Locale, ProjectId } from './portfolio'

/**
 * Métadonnées légères des notes techniques : identifiants, titres, dates et
 * résumés. Elles restent dans le bundle d'accueil pour les métadonnées de
 * page, le pied de page, la palette et les liens croisés. Le texte complet
 * vit dans `notes.ts`, chargé avec la page des notes uniquement.
 */

export type NoteId = 'tbt-mobile' | 'csp' | 'accessibilite'

export interface NotesUi {
  eyebrow: string
  indexTitle: string
  indexDescription: string
  backToNotes: string
  home: string
  published: string
  updated: string
  minutes: string
  relatedProjects: string
  relatedNotes: string
  rss: string
  rssHint: string
  loading: string
}

export interface NoteMeta {
  id: NoteId
  /** Date ISO de publication. */
  date: string
  /** Date ISO de dernière révision. */
  updatedAt: string
  readingMinutes: number
  title: string
  description: string
  relatedProjectIds: ProjectId[]
  relatedNoteIds: NoteId[]
  keywords: string[]
}

export const notesUi: Record<Locale, NotesUi> = {
  fr: {
    eyebrow: 'Notes techniques',
    indexTitle: 'Notes techniques',
    indexDescription:
      'Trois problèmes concrets, mesurés puis corrigés : le TBT sur mobile, une CSP stricte et l’accessibilité au clavier. Ce qui a changé, les chiffres, et ce qui reste imparfait.',
    backToNotes: 'Toutes les notes',
    home: 'Retour à l’accueil',
    published: 'Publié le',
    updated: 'Mis à jour le',
    minutes: 'min de lecture',
    relatedProjects: 'Projets liés',
    relatedNotes: 'À lire ensuite',
    rss: 'Flux RSS',
    rssHint: 'Recevoir les nouvelles notes dans un lecteur RSS.',
    loading: 'Chargement des notes…',
  },
  en: {
    eyebrow: 'Technical notes',
    indexTitle: 'Technical notes',
    indexDescription:
      'Three concrete problems, measured and fixed: mobile TBT, a strict CSP, and keyboard accessibility. What changed, the numbers, and what is still imperfect.',
    backToNotes: 'All notes',
    home: 'Back to home',
    published: 'Published on',
    updated: 'Updated on',
    minutes: 'min read',
    relatedProjects: 'Related projects',
    relatedNotes: 'Read next',
    rss: 'RSS feed',
    rssHint: 'Get new notes in an RSS reader.',
    loading: 'Loading notes…',
  },
}

export const notesMeta: Record<Locale, NoteMeta[]> = {
  fr: [
    {
      id: 'tbt-mobile',
      date: '2026-11-18',
      updatedAt: '2026-12-10',
      readingMinutes: 7,
      title: 'Réduire le TBT mobile sans casser l’animation',
      description:
        'Le budget TBT était dépassé sur un téléphone bridé. Voici les mesures, les découpages et les compromis qui ont fait descendre le travail du thread principal.',
      relatedProjectIds: ['le-plein'],
      relatedNoteIds: ['csp', 'accessibilite'],
      keywords: ['performance', 'TBT', 'mobile', 'LCP', 'Vite', 'React'],
    },
    {
      id: 'csp',
      date: '2026-12-02',
      updatedAt: '2026-12-12',
      readingMinutes: 6,
      title: 'Une CSP stricte sans casser le site',
      description:
        'Bloquer les scripts inline et les domaines tiers demande un inventaire précis. Voici la politique finale, les ressources auto-hébergées et les compromis qui restent.',
      relatedProjectIds: ['le-plein', 'pulseps4'],
      relatedNoteIds: ['tbt-mobile', 'accessibilite'],
      keywords: ['sécurité', 'CSP', 'Vercel', 'polices', 'Umami'],
    },
    {
      id: 'accessibilite',
      date: '2026-12-12',
      updatedAt: '2026-12-14',
      readingMinutes: 8,
      title: 'Accessibilité : les détails qui changent l’usage',
      description:
        'Un site accessible ne se résume pas à des attributs ARIA. Retour sur le focus, le zoom, le clavier et les contrôles automatiques qui gardent ces acquis.',
      relatedProjectIds: ['le-plein', 'trxqlf-autoclicker'],
      relatedNoteIds: ['tbt-mobile', 'csp'],
      keywords: ['accessibilité', 'clavier', 'focus', 'zoom', 'axe-core'],
    },
  ],
  en: [
    {
      id: 'tbt-mobile',
      date: '2026-11-18',
      updatedAt: '2026-12-10',
      readingMinutes: 7,
      title: 'Cutting mobile TBT without killing the motion',
      description:
        'The TBT budget was over on a throttled phone. Here are the measurements, the code splits and the trade-offs that reduced main-thread work.',
      relatedProjectIds: ['le-plein'],
      relatedNoteIds: ['csp', 'accessibilite'],
      keywords: ['performance', 'TBT', 'mobile', 'LCP', 'Vite', 'React'],
    },
    {
      id: 'csp',
      date: '2026-12-02',
      updatedAt: '2026-12-12',
      readingMinutes: 6,
      title: 'A strict CSP without breaking the site',
      description:
        'Blocking inline scripts and third-party domains needs a precise inventory. Here is the final policy, the self-hosted assets and the trade-offs that remain.',
      relatedProjectIds: ['le-plein', 'pulseps4'],
      relatedNoteIds: ['tbt-mobile', 'accessibilite'],
      keywords: ['security', 'CSP', 'Vercel', 'fonts', 'Umami'],
    },
    {
      id: 'accessibilite',
      date: '2026-12-12',
      updatedAt: '2026-12-14',
      readingMinutes: 8,
      title: 'Accessibility: the details that change the experience',
      description:
        'An accessible site is more than ARIA attributes. A look at focus, zoom, keyboard use and the automated checks that keep these gains.',
      relatedProjectIds: ['le-plein', 'trxqlf-autoclicker'],
      relatedNoteIds: ['tbt-mobile', 'csp'],
      keywords: ['accessibility', 'keyboard', 'focus', 'zoom', 'axe-core'],
    },
  ],
}

/** Retrouve les métadonnées d'une note par son identifiant. */
export function findNoteMeta(id: string, locale: Locale): NoteMeta | undefined {
  return notesMeta[locale].find((note) => note.id === id)
}

/** Notes qui citent un projet : liens croisés fiche → note. */
export function notesForProject(projectId: ProjectId, locale: Locale): NoteMeta[] {
  return notesMeta[locale].filter((note) => note.relatedProjectIds.includes(projectId))
}
