import { projectImageSrcSet } from '../lib/projectImage'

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
  /** Priorité de téléchargement de la capture visible. */
  fetchPriority?: 'high' | 'low' | 'auto'
  onError: () => void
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
  fetchPriority,
  onError,
}: ProjectMediaProps) {
  const srcSet = projectImageSrcSet(src)
  const darkSrcSet = darkSrc ? projectImageSrcSet(darkSrc) : undefined

  // Les deux variantes restent dans le DOM pour un basculement de thème
  // instantané, mais seule celle qui est visible est téléchargée : une image
  // `lazy` dans un conteneur `display: none` n'est pas chargée. Sans cela, la
  // capture claire et la capture sombre se disputent la bande passante et
  // retardent le LCP de la fiche projet.
  const imageProps = {
    alt,
    sizes,
    loading: 'lazy' as const,
    fetchPriority,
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
