import { projectImageWidths } from '../data/projectImageWidths'

/**
 * Largeur d'affichage de la capture d'une fiche projet. Elle plafonne la
 * densité à ~2x sur mobile : la variante 800w suffit et allège le LCP.
 */
export const CASE_STUDY_IMAGE_SIZES = '(min-width: 1152px) 1088px, 260px'

/** Variantes WebP disponibles pour une capture, dans l'ordre des largeurs. */
export function projectImageSrcSet(src: string): string | undefined {
  const widths = projectImageWidths[src]
  if (!widths || widths.length === 0) return undefined

  const base = src.replace(/\.(jpe?g|png)$/i, '')
  return widths.map((width) => `${base}-${width}.webp ${width}w`).join(', ')
}

/** Plus petite variante au-delà de 480w : repli de `href` pour un preload. */
export function projectImageFallback(src: string): string | undefined {
  const widths = projectImageWidths[src]
  if (!widths || widths.length === 0) return undefined

  const base = src.replace(/\.(jpe?g|png)$/i, '')
  return `${base}-${widths[Math.min(1, widths.length - 1)]}.webp`
}
