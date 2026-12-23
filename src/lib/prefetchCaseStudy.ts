import type { Locale, Project } from '../data/portfolio'
import { caseStudyPath } from './routes'

const requested = new Set<string>()

/**
 * Prépare la fiche au survol ou au focus : la capture est préchargée et le
 * HTML de la page est mis en cache. La navigation React reste instantanée,
 * l'image est déjà là.
 */
export function prefetchCaseStudy(project: Project, locale: Locale): void {
  const path = caseStudyPath(project.id, locale)
  if (requested.has(path)) return
  requested.add(path)

  if (project.image) {
    const image = document.createElement('link')
    image.rel = 'preload'
    image.as = 'image'
    image.href = project.image
    image.dataset.caseStudyImage = project.id
    document.head.append(image)
  }

  // Utile pour un clic modifié ou un nouvel onglet ; la navigation React, elle,
  // garde le document courant.
  const page = document.createElement('link')
  page.rel = 'prefetch'
  page.href = path
  page.as = 'document'
  page.dataset.caseStudyPage = project.id
  document.head.append(page)
}
