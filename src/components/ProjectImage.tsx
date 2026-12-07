interface ProjectImageProps {
  /** Capture affichée en thème clair. */
  src: string
  /** Capture affichée en thème sombre ; `src` sert de repli si elle est absente. */
  darkSrc?: string
  alt: string
  className?: string
  loading?: 'lazy' | 'eager'
  onError: () => void
}

/**
 * Capture de projet déclinée par thème. La variante inutilisée est retirée de
 * la mise en page et de l'arbre d'accessibilité par `display: none`, si bien
 * que l'image annoncée est toujours celle réellement visible.
 */
export function ProjectImage({
  src,
  darkSrc,
  alt,
  className = '',
  loading = 'lazy',
  onError,
}: ProjectImageProps) {
  if (!darkSrc) {
    return (
      <img
        src={src}
        alt={alt}
        loading={loading}
        decoding="async"
        onError={onError}
        className={className}
      />
    )
  }

  return (
    <>
      <img
        src={src}
        alt={alt}
        loading={loading}
        decoding="async"
        onError={onError}
        className={`${className} dark:hidden`}
      />
      <img
        src={darkSrc}
        alt={alt}
        loading={loading}
        decoding="async"
        onError={onError}
        className={`hidden ${className} dark:block`}
      />
    </>
  )
}
