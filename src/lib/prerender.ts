/**
 * Vrai quand l'accueil servi contient déjà le HTML pré-rendu au build
 * (`data-prerender` sur `#root`). React monte alors sans animations d'entrée
 * pour éviter un second rendu ; il retire `data-prerender` après son commit.
 */
export const isPrerenderedHome =
  typeof document !== 'undefined' &&
  document.getElementById('root')?.dataset.prerender === 'true'
