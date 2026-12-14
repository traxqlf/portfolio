/**
 * Configuration commune aux tests d'accessibilité des deux accueils.
 * Les noms sont ceux réellement annoncés par les contrôles traduits.
 */
export const HOMES = [
  {
    name: 'FR',
    path: '/',
    lang: 'fr',
    paletteName: 'Palette de commandes',
    closeLabel: 'Fermer le détail',
    islandAction: /Ouvrir le détail/,
  },
  {
    name: 'EN',
    path: '/en/',
    lang: 'en',
    paletteName: 'Command palette',
    closeLabel: 'Close project details',
    islandAction: /Open project details/,
  },
] as const
