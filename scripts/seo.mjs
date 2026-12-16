import { portfolioData } from '../src/data/portfolio.ts'
import { notesMeta, notesUi } from '../src/data/notesMeta.ts'
import { caseStudyPath, homePath, notePath, notesPath, projectsPath } from '../src/lib/routes.ts'
import {
  SITE_URL,
  shareImage,
  shareImageAlt,
  projectShareImage,
  projectShareImageAlt,
  noteShareImage,
  noteShareImageAlt,
  notesIndexShareImage,
  notesIndexShareImageAlt,
} from '../src/lib/share.ts'

export {
  SITE_URL,
  shareImage,
  shareImageAlt,
  projectShareImage,
  projectShareImageAlt,
  noteShareImage,
  noteShareImageAlt,
  notesIndexShareImage,
  notesIndexShareImageAlt,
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
    knowsAbout: ['React', 'TypeScript', 'Python', 'Swift', 'SwiftUI', 'Rust', 'Tauri', 'Tailwind CSS', 'Vite'],
    knowsLanguage: ['fr', 'en'],
  }
}

/** Catégorie et système d'exploitation de chaque application décrite. */
const APPLICATION_META = {
  'le-plein': { category: 'TravelApplication', operatingSystem: 'Web' },
  pulseps4: { category: 'UtilitiesApplication', operatingSystem: 'Windows, macOS, Linux' },
  cactmd: { category: 'DeveloperApplication', operatingSystem: 'macOS' },
  'tri-factures': { category: 'BusinessApplication', operatingSystem: 'macOS, Windows' },
}

/**
 * L'application décrite par une fiche projet. `author` renvoie à la Personne
 * de la page par son `@id` : Google relie l'application à son auteur sans
 * répéter les données.
 */
export function projectSchema(project, locale) {
  const study = portfolioData[locale].projects.caseStudies[project.id]
  const canonical = `${SITE_URL}${caseStudyPath(project.id, locale)}`
  const meta = APPLICATION_META[project.id] ?? {
    category: 'WebApplication',
    operatingSystem: 'Web',
  }

  return {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    '@id': `${canonical}#software`,
    name: project.title,
    description: study?.context ?? project.description,
    url: project.demoUrl ?? canonical,
    mainEntityOfPage: canonical,
    image: project.image ? `${SITE_URL}${project.image}` : projectShareImage(project.id, locale),
    applicationCategory: meta.category,
    operatingSystem: meta.operatingSystem,
    author: { '@id': `${SITE_URL}/#person` },
    inLanguage: locale === 'en' ? 'en' : 'fr',
    keywords: project.stack.join(', '),
    sameAs: [project.repoUrl].filter(Boolean),
    ...(study?.updatedAt ? { dateModified: study.updatedAt } : {}),
  }
}

/** Accueil → Projets → fiche, dans la langue de la page. */
export function breadcrumbSchema(project, locale) {
  const canonical = `${SITE_URL}${caseStudyPath(project.id, locale)}`

  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: locale === 'en' ? 'Home' : 'Accueil',
        item: `${SITE_URL}${homePath(locale)}`,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: locale === 'en' ? 'Projects' : 'Projets',
        item: `${SITE_URL}${projectsPath(locale)}`,
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: project.title,
        item: canonical,
      },
    ],
  }
}

function jsonLdBlock(schema) {
  const json = JSON.stringify(schema, null, 2).replaceAll('<', '\\u003c')
  return `    <script type="application/ld+json">\n${json}\n    </script>`
}

export function personJsonLd(locale) {
  return jsonLdBlock(personSchema(locale))
}

export function projectJsonLd(project, locale) {
  return jsonLdBlock(projectSchema(project, locale))
}

export function breadcrumbJsonLd(project, locale) {
  return jsonLdBlock(breadcrumbSchema(project, locale))
}

/** Article technique d'une note, relié à la Personne et à la collection. */
export function noteSchema(note, locale) {
  const canonical = `${SITE_URL}${notePath(note.id, locale)}`

  return {
    '@context': 'https://schema.org',
    '@type': 'TechArticle',
    '@id': `${canonical}#article`,
    headline: note.title,
    description: note.description,
    url: canonical,
    mainEntityOfPage: canonical,
    datePublished: note.date,
    dateModified: note.updatedAt,
    inLanguage: locale === 'en' ? 'en' : 'fr',
    author: { '@id': `${SITE_URL}/#person` },
    publisher: { '@id': `${SITE_URL}/#person` },
    image: noteShareImage(note.id, locale),
    keywords: note.keywords.join(', '),
    articleSection: notesUi[locale].eyebrow,
    isPartOf: { '@id': `${SITE_URL}${notesPath(locale)}#collection` },
  }
}

/** Accueil → Notes → article. */
export function noteBreadcrumbSchema(note, locale) {
  const canonical = `${SITE_URL}${notePath(note.id, locale)}`

  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: locale === 'en' ? 'Home' : 'Accueil',
        item: `${SITE_URL}${homePath(locale)}`,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: notesUi[locale].indexTitle,
        item: `${SITE_URL}${notesPath(locale)}`,
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: note.title,
        item: canonical,
      },
    ],
  }
}

/** Page d'index des notes, avec la liste des articles. */
export function notesIndexSchema(locale) {
  const canonical = `${SITE_URL}${notesPath(locale)}`

  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    '@id': `${canonical}#collection`,
    name: notesUi[locale].indexTitle,
    description: notesUi[locale].indexDescription,
    url: canonical,
    image: notesIndexShareImage(locale),
    inLanguage: locale === 'en' ? 'en' : 'fr',
    hasPart: notesMeta[locale].map((note) => ({
      '@type': 'TechArticle',
      name: note.title,
      url: `${SITE_URL}${notePath(note.id, locale)}`,
    })),
  }
}

/** Accueil → Notes. */
export function notesIndexBreadcrumbSchema(locale) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: locale === 'en' ? 'Home' : 'Accueil',
        item: `${SITE_URL}${homePath(locale)}`,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: notesUi[locale].indexTitle,
        item: `${SITE_URL}${notesPath(locale)}`,
      },
    ],
  }
}

export function noteJsonLd(note, locale) {
  return jsonLdBlock(noteSchema(note, locale))
}

export function noteBreadcrumbJsonLd(note, locale) {
  return jsonLdBlock(noteBreadcrumbSchema(note, locale))
}

export function notesIndexJsonLd(locale) {
  return jsonLdBlock(notesIndexSchema(locale))
}

export function notesIndexBreadcrumbJsonLd(locale) {
  return jsonLdBlock(notesIndexBreadcrumbSchema(locale))
}
