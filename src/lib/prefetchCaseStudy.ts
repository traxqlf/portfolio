import type { Locale, Project } from '../data/portfolio'
import { CASE_STUDY_IMAGE_SIZES, projectImageFallback, projectImageSrcSet } from './projectImage'
import { caseStudyPath } from './routes'

const requested = new Set<string>()

/**
 * Prépare la fiche au survol ou au focus : la capture est préchargée avec la
 * bonne variante, et le HTML de la page est mis en cache. La navigation
 * React reste instantanée, l'image est déjà là.
 */
export function prefetchCaseStudy(project: Project, locale: Locale): void {
  const path = caseStudyPath(project.id, locale)
  if (requested.has(path)) return
  requested.add(path)

  const srcSet = project.image ? projectImageSrcSet(project.image) : undefined
  const fallback = project.image ? projectImageFallback(project.image) : undefined

  if (srcSet && fallback) {
    const image = document.createElement('link')
    image.rel = 'preload'
    image.as = 'image'
    image.href = fallback
    image.setAttribute('imagesrcset', srcSet)
    image.setAttribute('imagesizes', CASE_STUDY_IMAGE_SIZES)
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
