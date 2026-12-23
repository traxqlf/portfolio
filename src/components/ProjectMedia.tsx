interface ProjectMediaProps {
  /** Capture affichée en thème clair. */
  src: string
  /** Capture affichée en thème sombre ; `src` sert de repli si elle est absente. */
  darkSrc?: string
  alt: string
  className?: string
  /** Priorité de téléchargement de la capture visible. */
  fetchPriority?: 'high' | 'low' | 'auto'
  onError: () => void
}

/**
 * Capture de projet unique : fichier d'origine, sans variante recompressée,
 * et déclinaison sombre. La variante inutilisée est retirée de la mise en page
 * et de l'arbre d'accessibilité, si bien que l'image annoncée est toujours
 * celle visible.
 */
export function ProjectMedia({
  src,
  darkSrc,
  alt,
  className = '',
  fetchPriority,
  onError,
}: ProjectMediaProps) {
  // Les deux variantes restent dans le DOM pour un basculement de thème
  // instantané, mais seule celle qui est visible est téléchargée : une image
  // `lazy` dans un conteneur `display: none` n'est pas chargée. Sans cela, la
  // capture claire et la capture sombre se disputent la bande passante et
  // retardent le LCP de la fiche projet.
  const imageProps = {
    alt,
    loading: 'lazy' as const,
    fetchPriority,
    decoding: 'async' as const,
    onError,
  }

  if (!darkSrc) {
    return (
      <picture className="block size-full">
        <img src={src} {...imageProps} className={className} />
      </picture>
    )
  }

  return (
    <>
      <picture className="block size-full dark:hidden">
        <img src={src} {...imageProps} className={className} />
      </picture>
      <picture className="hidden size-full dark:block">
        <img src={darkSrc} {...imageProps} className={className} />
      </picture>
    </>
  )
}
