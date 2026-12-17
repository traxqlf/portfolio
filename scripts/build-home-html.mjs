import { readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { legalMeta } from '../src/data/legalMeta.ts'
import { notesUi } from '../src/data/notesMeta.ts'
import { portfolioData } from '../src/data/portfolio.ts'
import { projectImageWidths } from '../src/data/projectImageWidths.ts'
import {
  btsDossierUrl,
  caseStudyPath,
  feedPath,
  legalPath,
  notePath,
  notesPath,
} from '../src/lib/routes.ts'

/*
 * Pré-rendu de la page d'accueil dans `dist/index.html` et `dist/en/index.html`.
 * Le HTML sémantique est construit depuis `src/data/portfolio.ts` et remplace
 * le conteneur `#root` vide laissé par Vite : Google et les lecteurs sans
 * JavaScript lisent le contenu complet. Un script en tête de document ajoute
 * `html.js` pour masquer ce repli quand JavaScript est actif, jusqu'au commit
 * React : le navigateur ne peint pas deux fois le contenu principal.
 *
 * Le repli utilise un jeu de classes compactes (`ph-*`) et sa propre feuille
 * `scripts/prerender-home.css`, copiée dans `dist/` et chargée uniquement sans
 * JavaScript ou en cas d'échec de React : les visiteurs avec JavaScript
 * reçoivent un HTML nettement plus léger sans payer de CSS supplémentaire.
 * Cette feuille réutilise des classes et des variables de `src/index.css`
 * (`.btn`, `.chip`, `.aurora-bg`, `.glass-top-highlight`, `.hairline-divider`,
 * `.heading-*`, `.hero-title-*`, `.sr-only`, `.tap-target`, jetons de thème) :
 * toute suppression dans la feuille principale doit être vérifiée ici.
 *
 * Le script s'exécute après `vite build` : il ne touche ni aux sources ni aux
 * pages d'études de cas, de notes ou légales.
 */

const root = fileURLToPath(new URL('..', import.meta.url))
const prerenderStylesheet = 'prerender-home.css'
const darkImageAttrs = { src: 'data-dark-src', srcset: 'data-dark-srcset' }

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

function projectTitle(title) {
  if (!title.endsWith('.')) return escapeHtml(title)
  return `${escapeHtml(title.slice(0, -1))}<span class="project-title-dot">.</span>`
}

/** Variantes WebP d'une capture, dans l'ordre des largeurs. */
function srcSetFor(src) {
  const widths = projectImageWidths[src]
  if (!widths || widths.length === 0) return null

  const base = src.replace(/\.(?:jpe?g|png)$/i, '')
  return {
    srcSet: widths.map((width) => `${base}-${width}.webp ${width}w`).join(', '),
    fallback: `${base}-${widths[Math.min(1, widths.length - 1)]}.webp`,
  }
}

function renderProjectImage(project, copy) {
  const light = srcSetFor(project.image)
  const dark = project.imageDark ? srcSetFor(project.imageDark) : null
  const sizes = '(min-width: 640px) 50vw, 100vw'
  const attrs = [
    `src="${escapeHtml(light?.fallback ?? project.image ?? '')}"`,
    light ? `srcset="${escapeHtml(light.srcSet)}"` : '',
    `sizes="${sizes}"`,
    `alt="${escapeHtml(`${copy.previewAlt} ${project.title}`)}"`,
    'loading="lazy"',
    'decoding="async"',
    'class="ph-cover"',
    // Capture claire par défaut : sans JavaScript, la page reste claire même
    // si le système est sombre. Si JavaScript tourne et que React échoue, le
    // garde en tête de document bascule vers la capture sombre uniquement
    // quand la classe `.dark` est réellement posée sur <html>.
    ...(dark
      ? [
          `${darkImageAttrs.src}="${escapeHtml(dark.fallback)}"`,
          `${darkImageAttrs.srcset}="${escapeHtml(dark.srcSet)}"`,
        ]
      : []),
  ]
    .filter(Boolean)
    .join(' ')

  return `<picture><img ${attrs} /></picture>`
}

const proofLinkClass = 'tap-target ph-link'

const skillWindowFiles = {
  'web-interfaces': 'web-interfaces.tsx',
  'native-desktop': 'native-desktop.swift',
  'versioning-deployment': 'ci-deploy.yml',
}

function renderNavbar(data) {
  const initials = data.profile.name
    .split(' ')
    .map((part) => part[0])
    .join('')

  return `<div class="ph-navbar">
          <div class="ph-nav">
            <a href="#top" class="tap-target ph-nav-link">
              <span class="ph-nav-badge">${escapeHtml(initials)}</span>
              <span class="ph-nav-name">${escapeHtml(data.profile.name)}</span>
              <span class="sr-only"> — ${escapeHtml(data.footer.backToTop)}</span>
            </a>
          </div>
        </div>`
}

function renderHero(data, locale) {
  const { profile, hero, terminal } = data
  const scene = hero.scene
  const featured = data.projects.items.find((project) => project.id === scene.featured.projectId)
  const [firstName, ...nameRest] = profile.name.split(' ')
  const lastName = nameRest.join(' ')
  const nameMarkup = lastName
    ? `<span class="hero-title-relief hero-title-relief--ink" data-text="${escapeHtml(firstName)}">${escapeHtml(firstName)}</span> <span class="hero-title-relief hero-title-relief--azure" data-text="${escapeHtml(lastName)}">${escapeHtml(lastName)}</span>`
    : escapeHtml(profile.name)

  const quickCommands = ['whoami', 'projects', 'open pulseps4', 'contact']
  const banner = terminal.banner
    .map((line) => `<div class="ph-term-line">${escapeHtml(line)}</div>`)
    .join('')
  const quick = quickCommands
    .map(
      (command) => `<span class="tap-target ph-cmd">${escapeHtml(command)}</span>`,
    )
    .join('')

  const featuredMarkup = featured
    ? `<div class="ph-featured">
                <a href="${caseStudyPath(featured.id, locale)}" class="tap-target ph-featured-link">
                  <span class="ph-feat-eyebrow">${escapeHtml(scene.featured.eyebrow)}</span>
                  <span class="heading-fill">${projectTitle(featured.title)}</span>
                  <span class="sr-only">${escapeHtml(scene.featured.cta)}</span>
                </a>
              </div>`
    : ''

  const cvButton = profile.hasCv
    ? `<a href="${escapeHtml(profile.cvUrl)}" download target="_blank" rel="noopener noreferrer" class="btn btn-secondary tap-target ph-btn-grow">${escapeHtml(hero.cvCta)}<span class="sr-only"> (PDF)</span></a>`
    : ''

  return `<section id="top" class="ph-hero">
          <div aria-hidden="true" class="aurora-bg ph-hero-bg"><div class="aurora-orb"></div></div>

          <div class="ph-wrap">
            <div class="ph-hero-layout">
              <div class="ph-hero-copy">
                <p class="ph-status">
                  <span aria-hidden="true" class="ph-dot"></span>
                  <span>${escapeHtml(hero.positioning)}</span>
                </p>

                <h1 class="hero-title ph-h1">${nameMarkup}</h1>

                <p class="ph-role">${escapeHtml(profile.role)}</p>

                <p class="ph-intro">${escapeHtml(profile.intro)}</p>

                <div class="ph-actions">
                  <a href="#projects" class="btn btn-primary tap-target ph-btn-cta">${escapeHtml(hero.projectsCta)}</a>
                  <a href="${escapeHtml(profile.githubUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary tap-target ph-btn-grow">${escapeHtml(hero.githubCta)}</a>
                  ${cvButton}
                </div>

                <ul class="ph-facts">
                  <li>${escapeHtml(hero.locationPrefix)} ${escapeHtml(profile.location)}</li>
                  <li>${escapeHtml(hero.dualSkill)}</li>
                </ul>
              </div>

              <div class="ph-hero-visual">
                <div class="ph-terminal-wrap">
                  <div id="terminal" class="glass-top-highlight ph-terminal">
                    <div class="ph-term-bar">
                      <div aria-hidden="true" class="ph-lights">
                        <span class="ph-light ph-light--r"></span>
                        <span class="ph-light ph-light--y"></span>
                        <span class="ph-light ph-light--g"></span>
                      </div>
                      <p class="ph-term-title">${escapeHtml(terminal.windowTitle)}</p>
                    </div>
                    <div class="ph-term-body">${banner}</div>
                    <div class="ph-term-quick">
                      <span class="ph-term-label">${escapeHtml(terminal.quickLabel)}</span>
                      ${quick}
                    </div>
                    <div class="ph-term-prompt">
                      <span class="ph-prompt-symbol">${escapeHtml(terminal.prompt)}</span>
                      <span class="tap-target ph-term-placeholder">${escapeHtml(terminal.placeholder)}</span>
                    </div>
                  </div>

                  ${featuredMarkup}

                  <div class="ph-native">
                    <div class="ph-native-pill">
                      <span>
                        <span class="ph-native-title">${escapeHtml(scene.nativeBadge.title)}</span>
                        <span class="ph-native-detail">${escapeHtml(scene.nativeBadge.detail)}</span>
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>`
}

function renderProjects(data, locale) {
  const copy = data.projects
  const cards = copy.items
    .map((project) => {
      const stack = project.stack
        .map((tech) => `<li class="chip">${escapeHtml(tech)}</li>`)
        .join('')
      const demo = project.demoUrl
        ? `<a href="${escapeHtml(project.demoUrl)}" target="_blank" rel="noopener noreferrer" class="tap-target ph-pill-dark">${escapeHtml(copy.demo)}</a>`
        : ''
      return `<article class="ph-card">
                <div class="ph-thumb">
                  ${renderProjectImage(project, copy)}
                  <span class="chip ph-badge">${escapeHtml(copy.categories[project.category])}</span>
                </div>
                <div class="ph-card-body">
                  <h3 class="heading-card ph-h3"><span class="heading-fill">${projectTitle(project.title)}</span></h3>
                  <p class="ph-card-text">${escapeHtml(project.description)}</p>
                  <ul class="ph-tags">${stack}</ul>
                  <div class="ph-card-actions">
                    <a href="${caseStudyPath(project.id, locale)}" aria-label="${escapeHtml(`${copy.caseStudyCta} : ${project.title}`)}" class="btn btn-primary tap-target ph-btn-xs">${escapeHtml(copy.caseStudyCta)}</a>
                    ${demo}
                    <a href="${escapeHtml(project.repoUrl)}" target="_blank" rel="noopener noreferrer" class="tap-target ph-pill-outline">${escapeHtml(copy.code)}</a>
                  </div>
                </div>
              </article>`
    })
    .join('')

  return `<section id="projects">
          <div class="ph-rule hairline-divider"></div>
          <div class="ph-wrap ph-projects">
            <header class="ph-head">
              <p class="ph-eyebrow">${escapeHtml(copy.eyebrow)}</p>
              <h2 class="heading-section ph-h2"><span class="heading-fill">${escapeHtml(copy.title)}</span></h2>
              <p class="ph-lead">${escapeHtml(copy.description)}</p>
            </header>
            <div class="ph-projects-grid">${cards}</div>
          </div>
        </section>`
}

function renderTimeline(data) {
  const copy = data.timeline
  const history = copy.history.milestones
    .map(
      (item) => `<li class="ph-year">
                    <span class="ph-year-num">${escapeHtml(item.year)}</span>
                    <span class="ph-year-label">${escapeHtml(item.label)}</span>
                  </li>`,
    )
    .join('')

  const milestones = copy.personal.milestones
    .map((item, index) => {
      const isActive = index === 0
      const indexLabel = String(index + 1).padStart(2, '0')
      const tags = item.tags.map((tag) => `<span class="chip">${escapeHtml(tag)}</span>`).join('')
      return `<article class="${isActive ? 'glass-top-highlight ph-milestone ph-milestone--active' : 'ph-milestone'}">
                  <div class="ph-ms-top">
                    <span class="ph-ms-status">${indexLabel} // ${escapeHtml(item.status)}</span>
                    <span aria-hidden="true" class="${isActive ? 'ph-ms-dot ph-ms-dot--active' : 'ph-ms-dot'}"></span>
                  </div>
                  <p class="ph-ms-sub">${escapeHtml(item.subtitle)}</p>
                  <span class="ph-ms-year">
                    <span class="${isActive ? 'ph-ms-yearnum ph-ms-yearnum--active' : 'ph-ms-yearnum'}">${escapeHtml(item.year.replace(/\+$/, ''))}</span>
                  </span>
                  <h3 class="heading-card ph-h3 ph-ms-title"><span class="heading-fill">${escapeHtml(item.title)}</span></h3>
                  <p class="ph-ms-sum">${escapeHtml(item.summary)}</p>
                  <div class="ph-ms-tags">${tags}</div>
                </article>`
    })
    .join('')

  return `<section id="parcours" class="ph-parcours">
          <div class="ph-rule hairline-divider"></div>
          <div class="ph-wrap-wide ph-timeline">
            <header class="ph-head-tl">
              <p class="ph-eyebrow">${escapeHtml(copy.eyebrow)}</p>
              <h2 class="heading-section ph-h2"><span class="heading-fill">${escapeHtml(copy.title)}</span></h2>
              <p class="ph-lead">${escapeHtml(copy.description)}</p>
            </header>

            <div class="ph-tl-labels">
              <div class="ph-tl-label">${escapeHtml(copy.history.label)} <span>${escapeHtml(copy.history.range)}</span></div>
              <div class="ph-tl-label ph-tl-label--accent">${escapeHtml(copy.personal.label)} <span>${escapeHtml(copy.personal.range)}</span></div>
            </div>

            <div class="ph-tl-board">
              <ol class="ph-tl-years">${history}</ol>
              <div role="group" aria-label="${escapeHtml(copy.regionLabel)}" class="ph-tl-cards">${milestones}</div>
            </div>
          </div>
        </section>`
}

function renderCapEngineer(data, locale) {
  const copy = data.capEngineer
  const { profile } = data
  const projectsById = new Map(data.projects.items.map((project) => [project.id, project]))

  const proofs = copy.proofs
    .map((proof, index) => {
      const details = proof.details
        .map(
          (detail) => `<li class="ph-detail"><span aria-hidden="true" class="ph-check">✓</span><span>${escapeHtml(detail)}</span></li>`,
        )
        .join('')
      const projectLinks = (proof.projectIds ?? [])
        .flatMap((projectId) => {
          const project = projectsById.get(projectId)
          return project ? [project] : []
        })
        .map(
          (project) => `<li><a href="${caseStudyPath(project.id, locale)}" aria-label="${escapeHtml(`${copy.openProject} : ${project.title}`)}" class="tap-target chip">${projectTitle(project.title)}</a></li>`,
        )
        .join('')
      const links = (proof.links ?? [])
        .map((link) => {
          if (link.kind === 'external') {
            const suffix = locale === 'fr' ? ' (nouvel onglet)' : ' (opens in a new tab)'
            return `<a href="${escapeHtml(link.href)}" target="_blank" rel="noopener noreferrer" class="${proofLinkClass}">${escapeHtml(link.label)}<span class="sr-only">${escapeHtml(suffix)}</span></a>`
          }
          return `<a href="${notePath(link.noteId, locale)}" class="${proofLinkClass}">${escapeHtml(link.label)}</a>`
        })
        .join('')

      return `<li class="glass-top-highlight ph-proof">
                  <div class="ph-proof-top">
                    <span class="ph-proof-num">${String(index + 1).padStart(2, '0')}</span>
                    <span class="ph-proof-metric-wrap">
                      <span class="ph-proof-metric">${escapeHtml(proof.metric)}</span>
                      <span class="ph-proof-metric-label">${escapeHtml(proof.metricLabel)}</span>
                    </span>
                  </div>
                  <h3 class="heading-card ph-h3 ph-proof-title"><span class="heading-fill">${escapeHtml(proof.title)}</span></h3>
                  <p class="ph-proof-desc">${escapeHtml(proof.description)}</p>
                  ${details ? `<ul class="ph-proof-details">${details}</ul>` : ''}
                  ${projectLinks ? `<ul class="ph-proof-projects">${projectLinks}</ul>` : ''}
                  ${links ? `<div class="ph-proof-links">${links}</div>` : ''}
                </li>`
    })
    .join('')

  const steps = copy.steps
    .map(
      (step, index) => `<li class="ph-step">
                    <span class="ph-step-year"><span aria-hidden="true" class="${index === copy.steps.length - 1 ? 'ph-step-dot ph-step-dot--last' : 'ph-step-dot'}"></span>${escapeHtml(step.year)}</span>
                    <span class="ph-step-label">${escapeHtml(step.label)}</span>
                  </li>`,
    )
    .join('')

  const cvButton = profile.hasCv
    ? `<a href="${escapeHtml(profile.cvUrl)}" download target="_blank" rel="noopener noreferrer" class="btn btn-secondary tap-target ph-btn-md">${escapeHtml(copy.cvCta)}<span class="sr-only"> (PDF)</span></a>`
    : ''

  return `<section id="cap-ingenieur" class="ph-cap">
          <div class="ph-rule hairline-divider"></div>
          <div class="ph-wrap-wide ph-cap-body">
            <div class="ph-cap-grid">
              <div class="ph-col ph-col-5">
                <header class="ph-head">
                  <p class="ph-eyebrow">${escapeHtml(copy.eyebrow)}</p>
                  <h2 class="heading-section ph-h2"><span class="heading-fill">${escapeHtml(copy.title)}</span></h2>
                  <p class="ph-lead">${escapeHtml(copy.description)}</p>
                </header>

                <div class="glass-top-highlight ph-target">
                  <p class="ph-target-label">${escapeHtml(copy.targetLabel)}</p>
                  <p class="ph-target-title">${escapeHtml(copy.targetTitle)}</p>
                  <p class="ph-target-detail">${escapeHtml(copy.targetDetail)}</p>
                  <ol class="ph-steps">${steps}</ol>
                  <div class="ph-target-actions">
                    <a href="#contact" class="btn btn-primary tap-target ph-btn-md">${escapeHtml(copy.contactCta)}</a>
                    ${cvButton}
                  </div>
                </div>
              </div>

              <div class="ph-col ph-col-7">
                <div class="ph-proofs-head">
                  <p class="ph-eyebrow">${escapeHtml(copy.proofsLabel)}</p>
                  <span aria-hidden="true" class="ph-proofs-rule"></span>
                </div>
                <ol aria-label="${escapeHtml(copy.proofsLabel)}" class="ph-proofs">${proofs}</ol>
              </div>
            </div>
          </div>
        </section>`
}

function renderSkills(data, locale) {
  const copy = data.skills
  const projectsById = new Map(data.projects.items.map((project) => [project.id, project]))

  const poles = copy.poles
    .map((pole) => {
      const tools = pole.tools
        .map((tool) => `<li class="chip">${escapeHtml(tool.name)}</li>`)
        .join('')
      const projectLinks = pole.projectIds
        .flatMap((projectId) => {
          const project = projectsById.get(projectId)
          return project ? [project] : []
        })
        .map(
          (project) => `<li><a href="${caseStudyPath(project.id, locale)}" aria-label="${escapeHtml(`${copy.projectsLabel} : ${project.title}`)}" class="tap-target chip">${projectTitle(project.title)}</a></li>`,
        )
        .join('')

      return `<article class="ph-pole">
                  <div class="ph-window-bar">
                    <span class="ph-window-file">${escapeHtml(skillWindowFiles[pole.id])}</span>
                  </div>
                  <div class="ph-pole-body">
                    <h3 class="heading-card ph-h3 ph-pole-title"><span class="heading-fill">${escapeHtml(pole.title)}</span></h3>
                    <p class="ph-pole-desc">${escapeHtml(pole.description)}</p>
                    <ul class="ph-tools">${tools}</ul>
                    <div class="ph-pole-foot">
                      <div class="hairline-divider"></div>
                      <ul class="ph-pole-projects">${projectLinks}</ul>
                    </div>
                  </div>
                </article>`
    })
    .join('')

  const workflowSteps = copy.workflow.steps
    .map(
      (step) => `<li><span class="ph-flow-step">${escapeHtml(step)}</span></li>`,
    )
    .join('')

  return `<section id="stack" class="ph-stack">
          <div class="ph-wrap-wide ph-stack-body">
            <header class="ph-head">
              <p class="ph-eyebrow">${escapeHtml(copy.eyebrow)}</p>
              <h2 class="heading-section ph-h2"><span class="heading-fill">${escapeHtml(copy.title)}</span></h2>
              <p class="ph-lead">${escapeHtml(copy.description)}</p>
            </header>

            <div class="ph-poles">${poles}</div>

            <article class="ph-window">
              <div class="ph-window-bar">
                <span class="ph-window-file">workflow.sh</span>
              </div>
              <div class="ph-window-body">
                <div class="ph-flow-head">
                  <h3 class="heading-card ph-h3 ph-flow-title"><span class="heading-fill">${escapeHtml(copy.workflow.title)}</span></h3>
                  <p class="ph-flow-desc">${escapeHtml(copy.workflow.description)}</p>
                </div>
                <div class="hairline-divider ph-flow-rule"></div>
                <ol class="ph-flow-steps">${workflowSteps}</ol>
              </div>
            </article>
          </div>
        </section>`
}

function renderContact(data) {
  const copy = data.contact
  const { profile } = data
  const githubHandle = profile.githubUrl.replace(/^https?:\/\/(www\.)?github\.com\//, '@')
  const emailHref = `mailto:${profile.email}`

  return `<section id="contact" class="ph-contact">
          <div class="ph-rule hairline-divider"></div>
          <div class="ph-wrap-wide ph-contact-body">
            <p class="ph-eyebrow">${escapeHtml(copy.eyebrow)}</p>

            <div class="ph-contact-grid">
              <div class="ph-col ph-col-5">
                <h2 class="heading-section ph-contact-title"><span class="heading-fill">${escapeHtml(copy.title)}</span></h2>
                <p class="ph-contact-desc">${escapeHtml(copy.description)}</p>

                <div class="ph-avail">
                  <p class="ph-avail-row">
                    <span aria-hidden="true" class="ph-dot"></span>
                    <span class="ph-avail-title">${escapeHtml(copy.availabilityLabel)}</span>
                    <span aria-hidden="true" class="ph-avail-dot">·</span>
                    <span class="ph-avail-time">${escapeHtml(copy.responseTime)}</span>
                  </p>
                </div>

                <div class="ph-contact-links">
                  <a href="${escapeHtml(profile.githubUrl)}" target="_blank" rel="noopener noreferrer" class="tap-target ph-contact-link">${escapeHtml(copy.github)} <span class="ph-handle">${escapeHtml(githubHandle)}</span></a>
                  <a href="${escapeHtml(profile.linkedinUrl)}" target="_blank" rel="noopener noreferrer" class="tap-target ph-contact-link">${escapeHtml(copy.linkedin)}</a>
                  ${
                    profile.hasCv
                      ? `<a href="${escapeHtml(profile.cvUrl)}" download target="_blank" rel="noopener noreferrer" aria-label="${escapeHtml(copy.cvLink)} (PDF)" class="tap-target ph-contact-link">${escapeHtml(copy.cvLink)}</a>`
                      : ''
                  }
                </div>
              </div>

              <div class="ph-col ph-col-7">
                <div class="glass-top-highlight ph-mail">
                  <div class="ph-mail-bar">
                    <span class="ph-mail-title">${escapeHtml(copy.windowFallbackTitle)}</span>
                  </div>
                  <div class="ph-mail-body">
                    <p class="ph-mail-label">${escapeHtml(copy.toLabel)}</p>
                    <p class="ph-mail-addr"><a href="${escapeHtml(emailHref)}" class="tap-target ph-mail-chip">${escapeHtml(profile.name)} &lt;${escapeHtml(profile.email)}&gt;</a></p>
                    <p class="ph-mail-desc">${escapeHtml(copy.description)}</p>
                    <div class="ph-mail-actions">
                      <a href="${escapeHtml(emailHref)}" class="btn btn-primary tap-target ph-btn-sm">${escapeHtml(copy.sendButton)}</a>
                      <a href="#top" class="btn btn-secondary tap-target ph-btn-sm">${escapeHtml(data.footer.backToTop)}</a>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>`
}

function renderFooter(data, locale) {
  const { profile, footer } = data
  const notes = notesUi[locale]
  const legal = legalMeta[locale]
  const year = new Date().getFullYear()

  return `<footer data-blueprint-label="${escapeHtml(data.blueprint.sections.footer)}" class="ph-footer">
          <div class="ph-rule hairline-divider"></div>
          <div class="ph-wrap ph-footer-inner">
            <div>
              <p class="ph-footer-name">${escapeHtml(profile.name)}</p>
              <p class="ph-footer-copy">© ${year} · ${escapeHtml(footer.rights)}</p>
              <div class="ph-footer-links">
                <a href="${notesPath(locale)}" class="tap-target">${escapeHtml(notes.eyebrow)}</a>
                <a href="${feedPath(locale)}" class="tap-target">${escapeHtml(notes.rss)}</a>
                <a href="${legalPath(locale, 'notice')}" class="tap-target">${escapeHtml(legal.notice.footerLabel)}</a>
                <a href="${legalPath(locale, 'privacy')}" class="tap-target">${escapeHtml(legal.privacy.footerLabel)}</a>
                <a href="${btsDossierUrl}" download class="tap-target">${escapeHtml(footer.btsDossier)}</a>
              </div>
            </div>
            <p class="ph-signature">${escapeHtml(footer.signature)}</p>
            <a href="#top" class="tap-target ph-footer-top">${escapeHtml(footer.backToTop)}</a>
          </div>
        </footer>`
}

function renderHome(locale) {
  const data = portfolioData[locale]

  return `<div id="page-shell" class="ph">
          <div aria-hidden="true" class="bg-noise ph-grain"></div>
          <a href="#main" class="sr-only ph-skip">${escapeHtml(data.skipToContent)}</a>
${renderNavbar(data)}
          <main id="main" tabindex="-1" class="ph-main">
        ${renderHero(data, locale)}
        ${renderProjects(data, locale)}
        ${renderTimeline(data)}
        ${renderCapEngineer(data, locale)}
        ${renderSkills(data, locale)}
        ${renderContact(data)}
          </main>
        ${renderFooter(data, locale)}
        </div>`
}

function requiredTexts(locale) {
  const data = portfolioData[locale]
  return [
    data.profile.name,
    data.profile.role,
    data.hero.positioning,
    data.projects.title,
    ...data.projects.items.map((project) => project.description),
    data.timeline.title,
    ...data.timeline.personal.milestones.map((item) => item.title),
    data.capEngineer.title,
    ...data.capEngineer.proofs.map((proof) => proof.title),
    data.skills.title,
    ...data.skills.poles.map((pole) => pole.title),
    data.contact.title,
    data.profile.email,
    notesUi[locale].eyebrow,
    legalMeta[locale].notice.footerLabel,
  ]
}

const targets = [
  { locale: 'fr', file: path.join(root, 'dist/index.html') },
  { locale: 'en', file: path.join(root, 'dist/en/index.html') },
]
const placeholder = '<div id="root"></div>'
const sectionIds = [
  'page-shell',
  'main',
  'top',
  'projects',
  'parcours',
  'cap-ingenieur',
  'stack',
  'contact',
  'terminal',
]
let totalCharacters = 0

// Feuille du repli : servie seulement sans JavaScript ou en cas d'échec React.
// On la copie telle quelle (source compacte) et on vérifie que chaque classe
// `ph-*` du HTML existe bien dans la feuille.
const prerenderStyles = await readFile(path.join(root, 'scripts', prerenderStylesheet), 'utf8')
const definedStyles = new Set(
  [...prerenderStyles.matchAll(/\.(ph-[a-z0-9-]+)/g)].map((match) => match[1]),
)
await writeFile(path.join(root, 'dist', prerenderStylesheet), prerenderStyles)

for (const { locale, file } of targets) {
  const html = await readFile(file, 'utf8')
  if (!html.includes(placeholder)) {
    throw new Error(
      `Accueil ${locale} : conteneur #root vide introuvable dans ${path.relative(root, file)}. Lancez « vite build » avant ce script.`,
    )
  }

  const markup = renderHome(locale)
    .replace(/[ \t]+$/gm, '')
    .replace(/^[ \t]+/gm, '')
    .replace(/\n/g, '')
  const leaked = markup.match(/\b(?:undefined|NaN)\b/)
  if (leaked) {
    throw new Error(`Accueil ${locale} : valeur « ${leaked[0]} » dans le HTML pré-rendu`)
  }
  if (markup.includes('prefers-color-scheme')) {
    throw new Error(
      `Accueil ${locale} : le repli ne doit pas choisir ses images avec prefers-color-scheme`,
    )
  }
  const darkProjects = portfolioData[locale].projects.items.filter(
    (project) => project.imageDark && srcSetFor(project.imageDark),
  ).length
  const darkImagePattern = new RegExp(
    `<img [^>]*${darkImageAttrs.src}="[^"]+"[^>]*${darkImageAttrs.srcset}="[^"]+"`,
    'g',
  )
  const darkImages = (markup.match(darkImagePattern) ?? []).length
  if (darkImages !== darkProjects) {
    throw new Error(
      `Accueil ${locale} : ${darkImages} images de repli avec capture sombre au lieu de ${darkProjects}`,
    )
  }
  const h1Count = (markup.match(/<h1\b/g) ?? []).length
  if (h1Count !== 1) {
    throw new Error(`Accueil ${locale} : ${h1Count} titre h1 dans le HTML pré-rendu (1 attendu)`)
  }
  const missingStyles = new Set()
  for (const match of markup.matchAll(/class="([^"]*)"/g)) {
    for (const className of match[1].split(/\s+/)) {
      if (className.startsWith('ph-') && !definedStyles.has(className)) missingStyles.add(className)
    }
  }
  if (missingStyles.size > 0) {
    throw new Error(
      `Accueil ${locale} : classes absentes de ${prerenderStylesheet} : ${[...missingStyles].join(', ')}`,
    )
  }
  // Sans JavaScript, le HTML pré-rendu reste visible pour les robots et les
  // lecteurs sans script, et sa feuille compacte arrive par <noscript>. Avec
  // JavaScript, il est masqué jusqu'au commit React pour éviter un second
  // rendu du contenu principal (LCP) et du travail CPU compté après le premier
  // rendu. Si un script échoue ou si React ne démarre pas, le repli redevient
  // visible et sa feuille est chargée à la demande.
  const guard = `<noscript><link rel="stylesheet" href="/${prerenderStylesheet}"></noscript>
<style>html.js #root[data-prerender]{display:none}</style>
<script>(function () {
  var html = document.documentElement
  html.classList.add('js')
  function reveal() { html.classList.remove('js') }
  function applyFallbackTheme() {
    var root = document.getElementById('root')
    if (!root || !html.classList.contains('dark')) return
    var images = root.querySelectorAll('img[${darkImageAttrs.src}]')
    for (var i = 0; i < images.length; i++) {
      var image = images[i]
      var srcset = image.getAttribute('${darkImageAttrs.srcset}')
      if (srcset) image.setAttribute('srcset', srcset)
      else image.removeAttribute('srcset')
      image.setAttribute('src', image.getAttribute('${darkImageAttrs.src}'))
    }
  }
  function showFallback() {
    var root = document.getElementById('root')
    if (!root || root.dataset.prerender !== 'true' || document.getElementById('prerender-home-css')) return
    applyFallbackTheme()
    var link = document.createElement('link')
    link.id = 'prerender-home-css'
    link.rel = 'stylesheet'
    link.href = '/${prerenderStylesheet}'
    link.onload = link.onerror = reveal
    document.head.appendChild(link)
    setTimeout(reveal, 1500)
  }
  window.addEventListener('error', function (event) {
    var target = event.target
    if (!target || target === window || (target.tagName === 'SCRIPT' && target.type === 'module')) showFallback()
  }, true)
  window.addEventListener('unhandledrejection', showFallback)
  setTimeout(showFallback, 6000)
})()</script>`
  const output = html
    .replace(placeholder, `<div id="root" data-prerender="true">\n${markup}\n    </div>`)
    .replace('</head>', `    ${guard}\n  </head>`)

  for (const text of requiredTexts(locale)) {
    if (!output.includes(escapeHtml(text))) {
      throw new Error(`Accueil ${locale} : texte absent du HTML pré-rendu : « ${text} »`)
    }
  }

  for (const id of sectionIds) {
    const matches = output.match(new RegExp(`id="${id}"`, 'g'))?.length ?? 0
    if (matches !== 1) {
      throw new Error(`Accueil ${locale} : identifiant « ${id} » présent ${matches} fois`)
    }
  }

  if (output.includes(placeholder)) {
    throw new Error(`Accueil ${locale} : le conteneur #root vide est resté dans le fichier`)
  }

  await writeFile(file, output)
  totalCharacters += markup.length
}

console.log(
  `Accueil pré-rendu dans dist/ : 2 pages (FR, EN), ${Math.round(totalCharacters / 1000)} k caractères de HTML statique.`,
)
