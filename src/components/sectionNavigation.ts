/**
 * Verrouille la vitrine de projets au pixel près : le conteneur `sticky top-0`
 * ne prend la main qu'une fois le haut de `#projects` franchi. Les 2 px de
 * marge garantissent une progression strictement positive, ce qui allume
 * immédiatement l'îlot de la navbar (`01/04 · Le Plein.`) au lieu de le laisser
 * sur son état de repos.
 */
export function scrollToProjects(behavior: ScrollBehavior = 'smooth'): void {
  const element = document.getElementById('projects')
  if (!element) return

  const targetY = element.getBoundingClientRect().top + window.scrollY + 2
  window.scrollTo({ top: targetY, behavior })
}
