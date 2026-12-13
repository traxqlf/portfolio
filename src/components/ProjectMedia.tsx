import { projectImageWidths } from '../data/projectImageWidths'

interface ProjectMediaProps {
  /** Capture affichée en thème clair. */
  src: string
  /** Capture affichée en thème sombre ; `src` sert de repli si elle est absente. */
  darkSrc?: string
  alt: string
  /**
   * Largeur d'affichage attendue, par exemple `(min-width: 640px) 50vw, 100vw`.
   * Le navigateur choisit la variante WebP la plus proche.
   */
  sizes: string
  className?: string
  loading?: 'lazy' | 'eager'
  onError: () => void
}

/** Variantes WebP disponibles pour une capture, à partir du module généré. */
function srcSetFor(src: string): string | undefined {
  const widths = projectImageWidths[src]
  if (!widths || widths.length === 0) return undefined

  const base = src.replace(/\.(jpe?g|png)$/i, '')
  return widths.map((width) => `${base}-${width}.webp ${width}w`).join(', ')
}

/**
 * Capture de projet unique : variantes responsives, déclinaison sombre et
 * repli. La variante inutilisée est retirée de la mise en page et de l'arbre
 * d'accessibilité, si bien que l'image annoncée est toujours celle visible.
 */
export function ProjectMedia({
  src,
  darkSrc,
  alt,
  sizes,
  className = '',
  loading = 'lazy',
  onError,
}: ProjectMediaProps) {
  const srcSet = srcSetFor(src)
  const darkSrcSet = darkSrc ? srcSetFor(darkSrc) : undefined

  const imageProps = {
    alt,
    sizes,
    loading,
    decoding: 'async' as const,
    onError,
  }

  if (!darkSrc) {
    return (
      <picture className="block size-full">
        {srcSet && <source type="image/webp" srcSet={srcSet} sizes={sizes} />}
        <img src={src} {...imageProps} className={className} />
      </picture>
    )
  }

  return (
    <>
      <picture className="block size-full dark:hidden">
        {srcSet && <source type="image/webp" srcSet={srcSet} sizes={sizes} />}
        <img src={src} {...imageProps} className={className} />
      </picture>
      <picture className="hidden size-full dark:block">
        {darkSrcSet && <source type="image/webp" srcSet={darkSrcSet} sizes={sizes} />}
        <img src={darkSrc} {...imageProps} className={className} />
      </picture>
    </>
  )
}
