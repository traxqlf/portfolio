interface ProjectTitleProps {
  title: string
}

/**
 * Nom de projet affiché dans l'interface : un éventuel point final (la marque
 * « Le Plein. ») prend le bleu de l'accent au lieu de la couleur du texte.
 */
export function ProjectTitle({ title }: ProjectTitleProps) {
  if (!title.endsWith('.')) return <>{title}</>

  return (
    <>
      {title.slice(0, -1)}
      <span className="project-title-dot text-blue-500 dark:text-blue-400">.</span>
    </>
  )
}
