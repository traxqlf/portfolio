import { portfolioData } from '../src/data/portfolio.ts'

/** Origine publique utilisée par toutes les métadonnées statiques. */
export const SITE_URL = 'https://thibaultreverger.vercel.app'

export function shareImage(locale) {
  return `${SITE_URL}${locale === 'en' ? '/og-image-en.png' : '/og-image.png'}`
}

export function shareImageAlt(locale) {
  return locale === 'en'
    ? 'Share card: Thibault Reverger, web and software developer, in front of a terminal listing his projects.'
    : 'Carte de partage : Thibault Reverger, développeur web et logiciel, devant un terminal listant ses projets.'
}

/**
 * Personne derrière le portfolio, dans la langue de la page. Le même `@id`
 * relie toutes les pages ; `url` pointe vers l'accueil de cette langue.
 */
export function personSchema(locale) {
  const data = portfolioData[locale]

  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    '@id': `${SITE_URL}/#person`,
    name: data.profile.name,
    url: locale === 'en' ? `${SITE_URL}/en/` : `${SITE_URL}/`,
    image: shareImage(locale),
    jobTitle: data.profile.role,
    description: data.meta.description,
    email: data.profile.email,
    address: {
      '@type': 'PostalAddress',
      addressLocality: data.profile.location,
      addressCountry: 'FR',
    },
    sameAs: [data.profile.githubUrl, data.profile.linkedinUrl],
    knowsAbout: ['React', 'TypeScript', 'Swift', 'SwiftUI', 'Rust', 'Tauri', 'Tailwind CSS', 'Vite'],
    knowsLanguage: ['fr', 'en'],
  }
}

export function personJsonLd(locale) {
  const json = JSON.stringify(personSchema(locale), null, 2).replaceAll('<', '\\u003c')
  return `    <script type="application/ld+json">\n${json}\n    </script>`
}
