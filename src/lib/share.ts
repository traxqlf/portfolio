import type { Locale } from '../data/portfolio'

/** Origine publique utilisée par toutes les métadonnées de partage. */
export const SITE_URL = 'https://thibaultreverger.vercel.app'

/** Carte sociale de l'accueil. */
export function shareImage(locale: Locale) {
  return `${SITE_URL}${locale === 'en' ? '/og-image-en.png' : '/og-image.png'}`
}

export function shareImageAlt(locale: Locale) {
  return locale === 'en'
    ? 'Share card: Thibault Reverger, web and software developer, in front of a terminal listing his projects.'
    : 'Carte de partage : Thibault Reverger, développeur web et logiciel, devant un terminal listant ses projets.'
}

/** Carte sociale propre à une étude de cas, dans la langue de la page. */
export function projectShareImage(projectId: string, locale: Locale) {
  return `${SITE_URL}/og/projects/${projectId}-${locale}.png`
}

export function projectShareImageAlt(projectTitle: string, locale: Locale) {
  return locale === 'en'
    ? `Share card for the ${projectTitle} case study: app screenshot and key details.`
    : `Carte de partage de l’étude de cas ${projectTitle} : capture de l’application et informations clés.`
}
