import { Fuel, Gamepad2, MousePointerClick, NotebookPen } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

import type { ProjectAccent, ProjectIcon } from '../data/portfolio'

/** Icône de repli associée à chaque projet. */
export const projectIcons: Record<ProjectIcon, LucideIcon> = {
  fuel: Fuel,
  gamepad: Gamepad2,
  markdown: NotebookPen,
  cursor: MousePointerClick,
}

export interface AccentStyles {
  /** Dégradé de fond de l'aperçu (utilisé en repli et derrière l'image). */
  preview: string
  /** Couleur de l'icône de repli et de l'œil-de-perdrix de section. */
  icon: string
  /** Badge de catégorie posé sur la miniature. */
  badge: string
  /** Bordure et ombre colorées au survol de la carte. */
  card: string
  /** Pilule contextuelle qui suit le curseur. */
  pill: string
  /** Pastille des points clés dans la modale. */
  bullet: string
  /** Dégradé du liseré supérieur de la modale. */
  bar: string
  /** Halo flouté en haut de la modale. */
  glow: string
  /** Halo d'ambiance derrière la maquette de la vitrine. */
  scene: string
  /**
   * Variables CSS du reflet et du liseré `SpotlightCard`, en propriétés
   * arbitraires Tailwind pour rester des classes statiques détectables.
   */
  surface: string
}

/** Accents visuels des projets, déclinés en clair et sombre. */
export const projectAccents: Record<ProjectAccent, AccentStyles> = {
  emerald: {
    preview: 'from-emerald-500/15 via-emerald-500/5 to-transparent',
    icon: 'text-emerald-600 dark:text-emerald-400',
    badge:
      'border-emerald-500/30 text-emerald-700 dark:border-emerald-400/30 dark:text-emerald-300',
    card: 'hover:border-emerald-500/40 hover:shadow-lg hover:shadow-emerald-500/10',
    pill: 'border-emerald-500/30 bg-emerald-50/95 text-emerald-700 dark:bg-emerald-950/80 dark:text-emerald-200',
    bullet: 'bg-emerald-500/12 text-emerald-600 dark:text-emerald-400',
    bar: 'from-emerald-500 via-teal-500 to-cyan-500',
    glow: 'bg-emerald-500/20',
    scene: 'bg-[radial-gradient(closest-side,rgba(16,185,129,0.34),transparent_78%)]',
    surface:
      '[--spotlight-glow:rgba(16,185,129,0.22)] [--spotlight-ring:rgba(16,185,129,0.55)]',
  },
  blue: {
    preview: 'from-blue-500/15 via-sky-500/5 to-transparent',
    icon: 'text-blue-600 dark:text-blue-400',
    badge:
      'border-blue-500/30 text-blue-700 dark:border-blue-400/30 dark:text-blue-300',
    card: 'hover:border-blue-500/40 hover:shadow-lg hover:shadow-blue-500/10',
    pill: 'border-blue-500/30 bg-blue-50/95 text-blue-700 dark:bg-blue-950/80 dark:text-blue-200',
    bullet: 'bg-blue-500/12 text-blue-600 dark:text-blue-400',
    bar: 'from-blue-600 via-blue-500 to-sky-400',
    glow: 'bg-blue-500/20',
    scene: 'bg-[radial-gradient(closest-side,rgba(59,130,246,0.34),transparent_78%)]',
    surface: '[--spotlight-glow:rgba(59,130,246,0.22)] [--spotlight-ring:rgba(59,130,246,0.55)]',
  },
  teal: {
    preview: 'from-teal-500/15 via-cyan-500/5 to-transparent',
    icon: 'text-teal-600 dark:text-teal-400',
    badge:
      'border-teal-500/30 text-teal-700 dark:border-teal-400/30 dark:text-teal-300',
    card: 'hover:border-teal-500/40 hover:shadow-lg hover:shadow-teal-500/10',
    pill: 'border-teal-500/30 bg-teal-50/95 text-teal-700 dark:bg-teal-950/80 dark:text-teal-200',
    bullet: 'bg-teal-500/12 text-teal-600 dark:text-teal-400',
    bar: 'from-teal-500 via-cyan-500 to-sky-400',
    glow: 'bg-teal-500/20',
    scene: 'bg-[radial-gradient(closest-side,rgba(20,184,166,0.34),transparent_78%)]',
    surface: '[--spotlight-glow:rgba(20,184,166,0.22)] [--spotlight-ring:rgba(20,184,166,0.55)]',
  },
  sky: {
    preview: 'from-sky-500/15 via-blue-500/5 to-transparent',
    icon: 'text-sky-600 dark:text-sky-400',
    badge: 'border-sky-500/30 text-sky-700 dark:border-sky-400/30 dark:text-sky-300',
    card: 'hover:border-sky-500/40 hover:shadow-lg hover:shadow-sky-500/10',
    pill: 'border-sky-500/30 bg-sky-50/95 text-sky-700 dark:bg-sky-950/80 dark:text-sky-200',
    bullet: 'bg-sky-500/12 text-sky-600 dark:text-sky-400',
    bar: 'from-sky-500 via-blue-500 to-cyan-400',
    glow: 'bg-sky-500/20',
    scene: 'bg-[radial-gradient(closest-side,rgba(14,165,233,0.34),transparent_78%)]',
    surface:
      '[--spotlight-glow:rgba(14,165,233,0.22)] [--spotlight-ring:rgba(14,165,233,0.55)]',
  },
}
