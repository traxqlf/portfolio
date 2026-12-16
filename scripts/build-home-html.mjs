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
 * Le script s'exécute après `vite build` : il ne touche ni aux sources ni aux
 * pages d'études de cas, de notes ou légales.
 */

const root = fileURLToPath(new URL('..', import.meta.url))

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
  return `${escapeHtml(title.slice(0, -1))}<span class="project-title-dot text-blue-500 dark:text-blue-400">.</span>`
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
  const source = dark
    ? `<source media="(prefers-color-scheme: dark)" srcset="${escapeHtml(dark.srcSet)}" sizes="${sizes}" />`
    : ''
  const attrs = [
    `src="${escapeHtml(light?.fallback ?? project.image ?? '')}"`,
    light ? `srcset="${escapeHtml(light.srcSet)}"` : '',
    `sizes="${sizes}"`,
    `alt="${escapeHtml(`${copy.previewAlt} ${project.title}`)}"`,
    'loading="lazy"',
    'decoding="async"',
    'class="size-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.02]"',
  ]
    .filter(Boolean)
    .join(' ')

  return `<picture>${source}<img ${attrs} /></picture>`
}

const proofAccents = {
  engineering:
    'border-violet-500/25 bg-violet-500/10 text-violet-700 dark:border-violet-400/25 dark:bg-violet-400/10 dark:text-violet-300',
  'work-study':
    'border-teal-500/25 bg-teal-500/10 text-teal-700 dark:border-teal-400/25 dark:bg-teal-400/10 dark:text-teal-300',
}

const proofLinkClass =
  'tap-target inline-flex items-center gap-1.5 text-xs font-medium text-blue-700 underline decoration-blue-500/30 decoration-2 underline-offset-4 transition-colors hover:text-blue-800 hover:decoration-blue-500 dark:text-blue-300 dark:hover:text-blue-200'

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

  return `        <div class="fixed top-4 right-5 z-50 flex max-w-[calc(100vw-2.5rem)] items-center sm:right-8">
          <div class="flex min-w-0 items-center rounded-full border border-line bg-surface/60 p-1 shadow-sm shadow-black/5 backdrop-blur-md dark:bg-surface/40">
            <a href="#top" aria-label="${escapeHtml(`${initials} ${data.profile.name} — ${data.footer.backToTop}`)}" class="tap-target flex items-center gap-2 rounded-full border border-control-line bg-elevated px-2.5 py-1 font-mono text-xs whitespace-nowrap text-muted transition-colors hover:text-ink">
              <span aria-hidden="true" class="grid size-5 shrink-0 place-items-center rounded-full bg-blue-600 text-[0.6rem] font-semibold tracking-[0.02em] text-white">${escapeHtml(initials)}</span>
              <span class="hidden max-w-[9rem] truncate sm:inline">${escapeHtml(data.profile.name)}</span>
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
    .map(
      (line) => `<div class="break-words whitespace-pre-wrap text-muted">${escapeHtml(line)}</div>`,
    )
    .join('')
  const quick = quickCommands
    .map(
      (command) =>
        `<span class="tap-target inline-flex items-center justify-center rounded-full border border-line px-2 py-0.5 font-mono text-[0.6rem] text-muted">${escapeHtml(command)}</span>`,
    )
    .join('')

  const featuredMarkup = featured
    ? `<div class="absolute -top-10 right-0 z-20">
                <a href="${caseStudyPath(featured.id, locale)}" class="tap-target group flex items-center gap-2.5 rounded-xl border border-blue-500/25 bg-surface/85 py-2.5 pr-3 pl-2.5 text-left shadow-xl shadow-blue-950/10 backdrop-blur-xl transition-colors duration-200 hover:border-blue-500/50 dark:bg-surface/80 dark:shadow-black/40">
                  <span class="min-w-0">
                    <span class="block font-mono text-[10px] tracking-[0.14em] text-subtle uppercase">${escapeHtml(scene.featured.eyebrow)}</span>
                    <span class="block truncate text-xs font-semibold"><span class="heading-fill">${projectTitle(featured.title)}</span></span>
                    <span class="sr-only">${escapeHtml(scene.featured.cta)}</span>
                  </span>
                </a>
              </div>`
    : ''

  return `<section id="top" class="relative isolate flex min-h-screen min-h-[100dvh] flex-col justify-center overflow-hidden pt-20 pb-24">
          <div aria-hidden="true" class="pointer-events-none absolute inset-0 -z-10">
            <div class="aurora-bg"><div class="aurora-orb"></div></div>
            <div class="absolute inset-0 grid-pattern opacity-20"></div>
            <div class="absolute top-[-22rem] right-[-8rem] h-[40rem] w-[40rem] rounded-full bg-[radial-gradient(closest-side,rgba(37,99,235,0.18),transparent_72%)] dark:bg-[radial-gradient(closest-side,rgba(59,130,246,0.22),transparent_72%)]"></div>
            <div class="absolute bottom-[-16rem] left-[-10rem] h-[30rem] w-[30rem] rounded-full bg-[radial-gradient(closest-side,rgba(14,165,233,0.14),transparent_72%)] dark:bg-[radial-gradient(closest-side,rgba(56,189,248,0.16),transparent_72%)]"></div>
          </div>

          <div class="mx-auto w-full max-w-6xl px-5 sm:px-8">
            <div class="grid grid-cols-1 items-center gap-14 lg:grid-cols-12 lg:gap-10">
              <div class="lg:col-span-6 xl:col-span-7">
                <p class="mt-7 inline-flex max-w-xl items-start gap-2.5 rounded-2xl border border-blue-500/20 bg-surface/65 px-3.5 py-2.5 text-[0.78rem] leading-snug font-medium text-muted shadow-sm shadow-blue-950/5 backdrop-blur-md sm:text-[0.82rem] dark:border-sky-400/25 dark:bg-surface/50">
                  <span aria-hidden="true" class="relative mt-1 flex size-2 shrink-0">
                    <span class="relative inline-flex size-2 rounded-full bg-emerald-500"></span>
                  </span>
                  <span>${escapeHtml(hero.positioning)}</span>
                </p>

                <h1 class="hero-title mt-4 font-display text-[length:min(3rem,11.5vw)] font-extrabold text-balance sm:text-6xl xl:text-[5.25rem]">${nameMarkup}</h1>

                <p class="mt-4 text-xl font-medium text-balance text-muted sm:text-2xl">${escapeHtml(profile.role)}</p>

                <p class="mt-4 max-w-xl text-base leading-relaxed text-pretty text-muted">${escapeHtml(profile.intro)}</p>

                <div class="mt-8 flex flex-wrap items-center gap-3">
                  <div class="inline-flex w-full sm:w-auto">
                    <a href="#projects" class="btn btn-primary tap-target w-full justify-center px-5 py-3 sm:w-auto">${escapeHtml(hero.projectsCta)}</a>
                  </div>
                  <div class="inline-flex min-w-0 flex-1 sm:flex-none">
                    <a href="${escapeHtml(profile.githubUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary tap-target w-full justify-center px-4 py-3 sm:px-5">${escapeHtml(hero.githubCta)}</a>
                  </div>
                  ${
                    profile.hasCv
                      ? `<div class="inline-flex min-w-0 flex-1 sm:flex-none">
                    <a href="${escapeHtml(profile.cvUrl)}" download target="_blank" rel="noopener noreferrer" class="btn btn-secondary tap-target w-full justify-center px-4 py-3 sm:px-5"><span class="sm:hidden">${escapeHtml(hero.cvCtaShort)}</span><span class="hidden sm:inline">${escapeHtml(hero.cvCta)}</span><span class="sr-only"> (PDF)</span></a>
                  </div>`
                      : ''
                  }
                </div>

                <ul class="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2.5 border-t border-line pt-5 text-xs text-subtle">
                  <li>${escapeHtml(hero.locationPrefix)} ${escapeHtml(profile.location)}</li>
                  <li>${escapeHtml(hero.dualSkill)}</li>
                </ul>
              </div>

              <div class="relative lg:col-span-6 xl:col-span-5">
                <div class="relative mx-auto w-full max-w-[26rem] px-1 py-6 sm:max-w-md sm:px-3">
                  <div id="terminal" class="scroll-mt-28 glass-top-highlight overflow-hidden rounded-2xl border border-line bg-surface/80 shadow-2xl shadow-blue-950/10 backdrop-blur-xl dark:shadow-black/50">
                    <div class="flex items-center gap-2 border-b border-line/80 bg-elevated/50 px-3 py-2">
                      <div aria-hidden="true" class="flex shrink-0 items-center gap-1.5">
                        <span class="size-2.5 rounded-full bg-[#ff5f57]"></span>
                        <span class="size-2.5 rounded-full bg-[#febc2e]"></span>
                        <span class="size-2.5 rounded-full bg-[#28c840]"></span>
                      </div>
                      <p class="min-w-0 flex-1 truncate text-center font-mono text-[0.62rem] tracking-wide text-subtle">${escapeHtml(terminal.windowTitle)}</p>
                      <span aria-hidden="true" class="shrink-0 font-mono text-[0.55rem] tracking-[0.14em] text-subtle uppercase">zsh</span>
                    </div>
                    <div class="h-44 overflow-y-auto px-3 py-3 font-mono text-[0.7rem] leading-5 sm:h-56 sm:px-4 sm:text-xs">${banner}</div>
                    <div class="no-scrollbar flex flex-wrap items-center gap-1.5 border-t border-line/60 px-3 pt-2.5 pb-2">
                      <span class="mr-0.5 font-mono text-[0.55rem] tracking-[0.12em] text-subtle uppercase">${escapeHtml(terminal.quickLabel)}</span>
                      ${quick}
                    </div>
                    <div class="flex items-center gap-2 border-t border-line/60 bg-elevated/30 px-3 py-2.5 font-mono text-[0.7rem] sm:text-xs">
                      <span class="shrink-0 text-emerald-700 dark:text-emerald-400">${escapeHtml(terminal.prompt)}</span>
                      <span class="tap-target flex min-w-0 flex-1 items-center text-subtle">${escapeHtml(terminal.placeholder)}</span>
                    </div>
                  </div>

                  ${featuredMarkup}

                  <div class="absolute -bottom-6 left-0 z-20">
                    <div class="flex max-w-[calc(100vw-2.5rem)] items-center gap-2.5 rounded-full border border-line bg-surface/85 py-2 pr-4 pl-2.5 shadow-xl shadow-blue-950/10 backdrop-blur-xl dark:bg-surface/80 dark:shadow-black/40">
                      <span aria-hidden="true" class="grid size-7 shrink-0 place-items-center rounded-full bg-blue-500/12 text-blue-600 dark:text-blue-400">
                        <span class="size-3 rounded-full border-2 border-current"></span>
                      </span>
                      <span class="min-w-0">
                        <span class="block truncate text-[0.7rem] leading-tight font-semibold">${escapeHtml(scene.nativeBadge.title)}</span>
                        <span class="block truncate font-mono text-[10px] leading-tight text-subtle">${escapeHtml(scene.nativeBadge.detail)}</span>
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
        ? `<a href="${escapeHtml(project.demoUrl)}" target="_blank" rel="noopener noreferrer" class="tap-target inline-flex items-center gap-1.5 rounded-full bg-ink px-3 py-1.5 text-xs font-medium text-canvas transition-opacity hover:opacity-90">${escapeHtml(copy.demo)}</a>`
        : ''
      return `<article class="group flex flex-col overflow-hidden rounded-2xl border border-line bg-surface transition-[border-color,box-shadow] duration-300">
                <div class="relative aspect-video overflow-hidden border-b border-line bg-slate-200 dark:bg-slate-800">
                  ${renderProjectImage(project, copy)}
                  <span class="absolute top-3 left-3 rounded-full border border-line bg-canvas/90 px-2.5 py-1 font-mono text-[10px] shadow-sm backdrop-blur-sm">${escapeHtml(copy.categories[project.category])}</span>
                </div>
                <div class="flex flex-1 flex-col p-5">
                  <h3 class="heading-card text-base font-semibold tracking-tight"><span class="heading-fill">${projectTitle(project.title)}</span></h3>
                  <p class="mt-2 text-sm leading-relaxed text-muted">${escapeHtml(project.description)}</p>
                  <ul class="mt-4 flex flex-wrap gap-1.5">${stack}</ul>
                  <div class="mt-auto flex flex-wrap items-center gap-2 pt-6">
                    <a href="${caseStudyPath(project.id, locale)}" aria-label="${escapeHtml(`${copy.caseStudyCta} : ${project.title}`)}" class="btn btn-primary tap-target inline-flex items-center gap-1.5 px-3 py-1.5 text-xs">${escapeHtml(copy.caseStudyCta)}</a>
                    ${demo}
                    <a href="${escapeHtml(project.repoUrl)}" target="_blank" rel="noopener noreferrer" class="tap-target inline-flex items-center gap-1.5 rounded-full border border-control-line px-3 py-1.5 text-xs font-medium text-muted transition-colors hover:bg-elevated hover:text-ink">${escapeHtml(copy.code)}</a>
                  </div>
                </div>
              </article>`
    })
    .join('')

  return `<section id="projects" class="scroll-mt-0">
          <div class="mx-auto w-full max-w-7xl px-5 sm:px-8"><div class="hairline-divider"></div></div>
          <div class="mx-auto w-full max-w-6xl px-5 py-16 sm:px-8 md:py-20">
            <header class="max-w-2xl">
              <p class="font-mono text-[0.7rem] font-medium tracking-[0.18em] text-subtle uppercase">${escapeHtml(copy.eyebrow)}</p>
              <h2 class="heading-section mt-3 text-3xl font-semibold text-balance sm:text-4xl"><span class="heading-fill">${escapeHtml(copy.title)}</span></h2>
              <p class="mt-4 text-base leading-relaxed text-pretty text-muted">${escapeHtml(copy.description)}</p>
            </header>
            <div class="defer-render mt-8 grid gap-4 sm:grid-cols-2 sm:gap-5">${cards}</div>
          </div>
        </section>`
}

function renderTimeline(data) {
  const copy = data.timeline
  const history = copy.history.milestones
    .map(
      (item) => `<li class="flex flex-col items-center text-center">
                    <span aria-hidden="true" class="relative z-10 flex size-10 items-center justify-center rounded-full border border-slate-300/80 bg-white shadow-sm sm:size-12 dark:border-white/15 dark:bg-slate-900"></span>
                    <span class="mt-1.5 font-mono text-[11px] font-semibold tabular-nums text-slate-700 dark:text-slate-200">${escapeHtml(item.year)}</span>
                    <span class="mt-0.5 max-w-[4.5rem] text-[10px] leading-tight font-medium text-subtle sm:max-w-[5rem]">${escapeHtml(item.label)}</span>
                  </li>`,
    )
    .join('')

  const milestones = copy.personal.milestones
    .map((item, index) => {
      const isActive = index === 0
      const indexLabel = String(index + 1).padStart(2, '0')
      const tags = item.tags.map((tag) => `<span class="chip">${escapeHtml(tag)}</span>`).join('')
      return `<article class="relative flex h-full min-h-[18rem] flex-col rounded-3xl border p-5 text-left transition-all duration-300 sm:min-h-[20rem] sm:p-6 ${
        isActive
          ? 'glass-top-highlight -translate-y-1 border-blue-500/60 bg-surface shadow-[0_24px_50px_-30px_rgba(37,99,235,0.75)]'
          : 'border-slate-900/15 bg-white/70 dark:border-line dark:bg-surface/60'
      }">
                  <div class="flex items-center justify-between gap-2">
                    <span class="font-mono text-[10px] font-semibold tracking-[0.1em] text-blue-700 uppercase tabular-nums lg:tracking-[0.16em] dark:text-blue-300">${indexLabel} <span class="text-subtle">//</span> ${escapeHtml(item.status)}</span>
                    <span aria-hidden="true" class="size-1.5 shrink-0 rounded-full ${isActive ? 'bg-blue-500' : 'bg-line'}"></span>
                  </div>
                  <p class="mt-2 font-mono text-[10px] leading-relaxed tracking-[0.1em] text-subtle uppercase md:min-h-[2lh] xl:min-h-0">${escapeHtml(item.subtitle)}</p>
                  <span class="mt-6 inline-block py-1.5">
                    <span class="${isActive ? 'text-slate-900 dark:text-white' : 'bg-gradient-to-br from-blue-700 via-blue-600 to-sky-500 bg-clip-text text-transparent dark:from-blue-300 dark:via-sky-300 dark:to-blue-200'} font-display text-3xl leading-none font-extrabold tracking-[-0.04em] tabular-nums sm:text-4xl xl:text-5xl">${escapeHtml(item.year.replace(/\+$/, ''))}</span>
                  </span>
                  <h3 class="heading-card mt-2 font-display text-xl leading-snug font-bold text-balance text-ink"><span class="heading-fill">${escapeHtml(item.title)}</span></h3>
                  <div class="hairline-divider my-5"></div>
                  <p class="line-clamp-2 text-sm leading-relaxed text-pretty text-slate-600 dark:text-slate-300">${escapeHtml(item.summary)}</p>
                  <div class="mt-auto flex flex-wrap gap-1.5 pt-6">${tags}</div>
                </article>`
    })
    .join('')

  return `<section id="parcours" class="scroll-mt-20 bg-surface/40">
          <div class="mx-auto w-full max-w-7xl px-5 sm:px-8"><div class="hairline-divider"></div></div>
          <div class="mx-auto w-full max-w-7xl px-5 py-16 sm:px-8 md:py-20">
            <header class="mb-8 lg:mb-10">
              <p class="font-mono text-[0.7rem] font-medium tracking-[0.18em] text-subtle uppercase">${escapeHtml(copy.eyebrow)}</p>
              <h2 class="heading-section mt-3 text-3xl font-semibold text-balance sm:text-4xl"><span class="heading-fill">${escapeHtml(copy.title)}</span></h2>
              <p class="mt-3 max-w-4xl text-base leading-relaxed text-pretty text-slate-600 sm:text-lg dark:text-slate-400">${escapeHtml(copy.description)}</p>
            </header>

            <div class="grid gap-2 font-mono text-[10px] font-medium tracking-[0.14em] uppercase lg:grid-cols-[3fr_7fr] lg:gap-0">
              <div class="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 text-muted">${escapeHtml(copy.history.label)} <span class="font-normal tracking-normal text-subtle normal-case tabular-nums">${escapeHtml(copy.history.range)}</span></div>
              <div class="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 text-blue-700 lg:pl-6 dark:text-blue-300">${escapeHtml(copy.personal.label)} <span class="font-normal tracking-normal text-subtle normal-case tabular-nums">${escapeHtml(copy.personal.range)}</span></div>
            </div>

            <div class="defer-render relative mt-5 grid gap-y-8 sm:mt-6 lg:grid-cols-[3fr_7fr] lg:gap-y-0">
              <span aria-hidden="true" class="pointer-events-none absolute top-6 bottom-0 left-[30%] hidden w-px -translate-x-1/2 bg-gradient-to-b from-blue-500 via-blue-500/30 to-transparent lg:block"></span>
              <span aria-hidden="true" class="absolute top-6 left-[30%] z-20 hidden -translate-x-1/2 -translate-y-1/2 rounded-full border border-blue-400/50 bg-blue-600 px-1.5 py-0.5 font-mono text-[10px] font-bold tracking-[0.08em] text-white shadow-[0_0_14px_3px_rgba(37,99,235,0.55)] lg:block">${escapeHtml(copy.pivotYear)}</span>

              <div class="relative">
                <span aria-hidden="true" class="absolute inset-x-0 top-5 h-px bg-gradient-to-r from-slate-300 via-emerald-400 to-slate-300/70 sm:top-6 dark:from-slate-700 dark:via-emerald-500/70 dark:to-slate-700"></span>
                <ol class="relative grid grid-cols-5 gap-1.5 pr-1 sm:pr-6 lg:pr-8">${history}</ol>
              </div>

              <div class="relative">
                <div class="flex h-12 items-center gap-0">
                  <div class="h-3 min-w-0 flex-1 rounded-l-full bg-gradient-to-r from-blue-700 via-blue-600 to-blue-500 shadow-[0_0_26px_-4px_rgba(37,99,235,0.6)]"></div>
                </div>
                <div role="group" aria-label="${escapeHtml(copy.regionLabel)}" class="mt-2 grid gap-4 md:grid-cols-3 lg:pl-6">${milestones}</div>
              </div>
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
      const accent = proofAccents[proof.id]
      const details = proof.details
        .map(
          (detail) => `<li class="flex gap-2 text-xs leading-relaxed text-muted"><span aria-hidden="true" class="mt-0.5 shrink-0 text-blue-600 dark:text-blue-400">✓</span><span>${escapeHtml(detail)}</span></li>`,
        )
        .join('')
      const projectLinks = (proof.projectIds ?? [])
        .flatMap((projectId) => {
          const project = projectsById.get(projectId)
          return project ? [project] : []
        })
        .map(
          (project) => `<li><a href="${caseStudyPath(project.id, locale)}" aria-label="${escapeHtml(`${copy.openProject} : ${project.title}`)}" class="tap-target inline-flex items-center gap-1.5 rounded-full border border-control-line bg-canvas/60 px-3 py-1.5 font-mono text-[0.68rem] text-muted transition-colors hover:border-blue-500/40 hover:bg-blue-500/10 hover:text-blue-700 dark:hover:text-blue-300">${projectTitle(project.title)}</a></li>`,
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

      return `<li class="glass-top-highlight relative flex flex-col overflow-hidden rounded-2xl border border-slate-900/15 bg-white/90 p-5 shadow-[0_24px_60px_-38px_rgba(2,6,23,0.5)] transition-colors duration-300 hover:border-blue-500/35 dark:border-sky-400/20 dark:bg-[#0A1224]/85 dark:hover:border-sky-400/45">
                  <div class="flex items-start justify-between gap-4">
                    <span class="grid size-10 shrink-0 place-items-center rounded-xl border font-mono text-xs font-semibold ${accent}">${String(index + 1).padStart(2, '0')}</span>
                    <span class="text-right">
                      <span class="block font-display text-[1.85rem] leading-none font-extrabold tracking-[-0.03em] text-ink">${escapeHtml(proof.metric)}</span>
                      <span class="mt-1.5 block max-w-[10rem] font-mono text-[10px] leading-snug font-medium tracking-[0.08em] text-subtle uppercase">${escapeHtml(proof.metricLabel)}</span>
                    </span>
                  </div>
                  <h3 class="heading-card mt-4 font-display text-lg leading-snug font-bold text-balance"><span class="heading-fill">${escapeHtml(proof.title)}</span></h3>
                  <p class="mt-2 text-sm leading-relaxed text-pretty text-muted">${escapeHtml(proof.description)}</p>
                  ${details ? `<ul class="mt-4 flex flex-col gap-2 border-t border-line pt-4">${details}</ul>` : ''}
                  ${projectLinks ? `<ul class="mt-4 flex flex-wrap gap-2 border-t border-line py-4">${projectLinks}</ul>` : ''}
                  ${links ? `<div class="mt-auto flex flex-wrap gap-x-4 gap-y-1 border-t border-line pt-4">${links}</div>` : ''}
                </li>`
    })
    .join('')

  const steps = copy.steps
    .map(
      (step, index) => `<li class="rounded-xl border border-line bg-elevated/50 px-3 py-2.5">
                    <span class="flex items-center gap-1.5 font-mono text-[10px] font-semibold tracking-[0.1em] text-blue-700 uppercase dark:text-blue-300"><span aria-hidden="true" class="size-1.5 shrink-0 rounded-full ${index === copy.steps.length - 1 ? 'bg-emerald-500' : 'bg-blue-500 dark:bg-sky-400'}"></span>${escapeHtml(step.year)}</span>
                    <span class="mt-1 block text-xs leading-snug font-medium text-ink">${escapeHtml(step.label)}</span>
                  </li>`,
    )
    .join('')

  return `<section id="cap-ingenieur" class="relative scroll-mt-20 overflow-hidden">
          <div aria-hidden="true" class="pointer-events-none absolute inset-0 -z-10">
            <div class="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-blue-500/35 to-transparent"></div>
          </div>
          <div class="mx-auto w-full max-w-7xl px-5 sm:px-8"><div class="hairline-divider"></div></div>
          <div class="mx-auto w-full max-w-7xl px-5 py-16 sm:px-8 md:py-24">
            <div class="grid gap-10 lg:grid-cols-12 lg:gap-12">
              <div class="min-w-0 lg:col-span-5">
                <header>
                  <p class="font-mono text-[0.7rem] font-medium tracking-[0.18em] text-subtle uppercase">${escapeHtml(copy.eyebrow)}</p>
                  <h2 class="heading-section mt-3 text-3xl font-semibold text-balance sm:text-4xl"><span class="heading-fill">${escapeHtml(copy.title)}</span></h2>
                  <p class="mt-4 text-base leading-relaxed text-pretty text-muted">${escapeHtml(copy.description)}</p>
                </header>

                <div class="glass-top-highlight relative mt-7 overflow-hidden rounded-3xl border border-slate-900/15 bg-white/90 p-5 shadow-[0_24px_60px_-38px_rgba(2,6,23,0.5)] sm:p-6 dark:border-sky-400/20 dark:bg-[#0A1224]/85 dark:shadow-[0_26px_60px_-50px_rgba(2,6,23,0.75)]">
                  <div class="flex items-start gap-3.5">
                    <span aria-hidden="true" class="grid size-11 shrink-0 place-items-center rounded-2xl bg-blue-600 font-mono text-xs font-semibold text-white">CTI</span>
                    <div class="min-w-0">
                      <p class="font-mono text-[10px] font-semibold tracking-[0.16em] text-blue-700 uppercase dark:text-blue-300">${escapeHtml(copy.targetLabel)}</p>
                      <p class="mt-1 font-display text-xl leading-tight font-bold text-ink sm:text-2xl">${escapeHtml(copy.targetTitle)}</p>
                      <p class="mt-1 text-sm leading-relaxed text-muted">${escapeHtml(copy.targetDetail)}</p>
                    </div>
                  </div>
                  <ol class="mt-5 grid gap-2 sm:grid-cols-3">${steps}</ol>
                  <div class="mt-5 flex flex-wrap items-center gap-2.5">
                    <a href="#contact" class="btn btn-primary tap-target px-4 py-2 text-sm">${escapeHtml(copy.contactCta)}</a>
                    ${
                      profile.hasCv
                        ? `<a href="${escapeHtml(profile.cvUrl)}" download target="_blank" rel="noopener noreferrer" class="btn btn-secondary tap-target px-4 py-2 text-sm">${escapeHtml(copy.cvCta)}<span class="sr-only"> (PDF)</span></a>`
                        : ''
                    }
                  </div>
                </div>
              </div>

              <div class="min-w-0 lg:col-span-7">
                <div class="flex items-center gap-3">
                  <p class="font-mono text-[0.7rem] font-medium tracking-[0.18em] text-subtle uppercase">${escapeHtml(copy.proofsLabel)}</p>
                  <span aria-hidden="true" class="h-px flex-1 bg-line"></span>
                </div>
                <ol aria-label="${escapeHtml(copy.proofsLabel)}" class="defer-render mt-4 grid gap-4">${proofs}</ol>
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
        .map(
          (tool) => `<li class="flex items-center gap-1.5 rounded-full border border-line bg-elevated/50 py-1.5 pr-3 pl-2.5"><span class="font-mono text-[0.68rem] text-ink">${escapeHtml(tool.name)}</span></li>`,
        )
        .join('')
      const projectLinks = pole.projectIds
        .flatMap((projectId) => {
          const project = projectsById.get(projectId)
          return project ? [project] : []
        })
        .map(
          (project) => `<li><a href="${caseStudyPath(project.id, locale)}" aria-label="${escapeHtml(`${copy.projectsLabel} : ${project.title}`)}" class="tap-target inline-flex items-center gap-1 rounded-full border border-control-line bg-canvas/60 py-1 pr-2.5 pl-2 font-mono text-[0.66rem] text-muted transition-colors duration-200 hover:border-blue-500/40 hover:bg-blue-500/10 hover:text-blue-600 dark:hover:text-blue-400">${projectTitle(project.title)}</a></li>`,
        )
        .join('')

      return `<article class="group/card relative isolate flex flex-col overflow-hidden rounded-2xl border border-slate-900/15 bg-white/90 shadow-[0_24px_60px_-38px_rgba(2,6,23,0.5)] transition-colors duration-300 hover:border-blue-500/35 dark:border-sky-400/20 dark:bg-[#0A1224]/85 dark:hover:border-sky-400/45">
                  <div class="flex h-9 shrink-0 items-center justify-between border-b border-slate-900/15 bg-slate-900/[0.03] px-4 dark:border-sky-400/10 dark:bg-white/[0.02]">
                    <span aria-hidden="true" class="flex items-center gap-1.5"><span class="size-2.5 rounded-full bg-slate-400/30 dark:bg-slate-600/50"></span><span class="size-2.5 rounded-full bg-slate-400/30 dark:bg-slate-600/50"></span><span class="size-2.5 rounded-full bg-slate-400/30 dark:bg-slate-600/50"></span></span>
                    <span class="font-mono text-[11px] text-subtle">${escapeHtml(skillWindowFiles[pole.id])}</span>
                  </div>
                  <div class="relative flex flex-1 flex-col p-6">
                    <h3 class="heading-card font-display text-xl font-bold"><span class="heading-fill">${escapeHtml(pole.title)}</span></h3>
                    <p class="mt-2 text-sm leading-relaxed text-pretty text-muted">${escapeHtml(pole.description)}</p>
                    <ul class="mt-5 flex flex-wrap gap-2">${tools}</ul>
                    <div class="mt-auto pt-6">
                      <div class="hairline-divider"></div>
                      <ul class="mt-4 flex flex-wrap gap-2">${projectLinks}</ul>
                    </div>
                  </div>
                </article>`
    })
    .join('')

  const workflowSteps = copy.workflow.steps
    .map(
      (step) =>
        `<li><span class="relative rounded-full border border-line bg-canvas/70 px-3.5 py-1.5 font-mono text-[10px] tracking-[0.02em] text-muted">${escapeHtml(step)}</span></li>`,
    )
    .join('')

  return `<section id="stack" class="relative scroll-mt-20 overflow-hidden border-y border-slate-900/10 bg-slate-100/70 dark:border-sky-400/15 dark:bg-[#070E20]/90">
          <div aria-hidden="true" class="pointer-events-none absolute inset-0">
            <div class="stack-halo absolute inset-0"></div>
            <div class="stack-grid absolute inset-0 opacity-30"></div>
          </div>
          <div class="relative mx-auto w-full max-w-7xl px-5 py-16 sm:px-8 md:py-24">
            <header class="max-w-2xl">
              <p class="font-mono text-[0.7rem] font-medium tracking-[0.18em] text-subtle uppercase">${escapeHtml(copy.eyebrow)}</p>
              <h2 class="heading-section mt-3 text-3xl font-semibold text-balance sm:text-4xl"><span class="heading-fill">${escapeHtml(copy.title)}</span></h2>
              <p class="mt-4 text-base leading-relaxed text-pretty text-muted">${escapeHtml(copy.description)}</p>
            </header>

            <div class="defer-render mt-10 grid grid-cols-1 gap-4 lg:mt-12 lg:grid-cols-3 lg:gap-6">${poles}</div>

            <article class="relative isolate mt-6 overflow-hidden rounded-2xl border border-slate-900/15 bg-white/90 shadow-[0_24px_60px_-38px_rgba(2,6,23,0.5)] dark:border-sky-400/20 dark:bg-[#0A1224]/85 dark:shadow-[0_26px_60px_-50px_rgba(2,6,23,0.75)]">
              <div class="flex h-9 shrink-0 items-center justify-between border-b border-slate-900/15 bg-slate-900/[0.03] px-4 dark:border-sky-400/10 dark:bg-white/[0.02]">
                <span aria-hidden="true" class="flex items-center gap-1.5"><span class="size-2.5 rounded-full bg-slate-400/30 dark:bg-slate-600/50"></span><span class="size-2.5 rounded-full bg-slate-400/30 dark:bg-slate-600/50"></span><span class="size-2.5 rounded-full bg-slate-400/30 dark:bg-slate-600/50"></span></span>
                <span class="font-mono text-[11px] text-subtle">workflow.sh</span>
              </div>
              <div class="p-6">
                <div class="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between xl:gap-10">
                  <h3 class="heading-card shrink-0 font-display text-xl font-bold sm:text-2xl"><span class="heading-fill">${escapeHtml(copy.workflow.title)}</span></h3>
                  <p class="max-w-3xl text-sm leading-relaxed text-pretty text-muted xl:text-right">${escapeHtml(copy.workflow.description)}</p>
                </div>
                <div class="hairline-divider mt-7"></div>
                <ol class="mt-6 flex flex-col items-start gap-1.5 md:flex-row md:flex-wrap md:items-center md:gap-2">${workflowSteps}</ol>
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

  return `<section id="contact" class="scroll-mt-20">
          <div class="mx-auto w-full max-w-7xl px-6"><div class="hairline-divider"></div></div>
          <div class="mx-auto w-full max-w-7xl px-5 py-16 sm:px-8 md:py-20">
            <p class="font-mono text-[0.7rem] font-medium tracking-[0.18em] text-subtle uppercase">${escapeHtml(copy.eyebrow)}</p>

            <div class="defer-render mt-6 grid items-start gap-10 lg:grid-cols-12 lg:gap-14">
              <div class="min-w-0 lg:col-span-5">
                <h2 class="heading-section max-w-lg font-display text-3xl font-semibold text-balance sm:text-4xl lg:text-[2.6rem]"><span class="heading-fill">${escapeHtml(copy.title)}</span></h2>
                <p class="mt-5 max-w-md text-base leading-relaxed text-pretty text-muted">${escapeHtml(copy.description)}</p>

                <div class="mt-8 rounded-2xl border border-line bg-surface/60 px-4 py-3">
                  <p class="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span aria-hidden="true" class="relative flex size-2"><span class="relative inline-flex size-2 rounded-full bg-emerald-500"></span></span>
                    <span class="text-sm font-medium text-ink">${escapeHtml(copy.availabilityLabel)}</span>
                    <span aria-hidden="true" class="text-subtle/50">·</span>
                    <span class="font-mono text-[0.7rem] font-medium tracking-[0.04em] text-emerald-800 uppercase dark:text-emerald-300">${escapeHtml(copy.responseTime)}</span>
                  </p>
                </div>

                <div class="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
                  <a href="${escapeHtml(profile.githubUrl)}" target="_blank" rel="noopener noreferrer" class="tap-target group inline-flex max-w-full items-center gap-2 text-sm text-muted transition-colors hover:text-ink">${escapeHtml(copy.github)} <span class="font-mono text-xs text-subtle">${escapeHtml(githubHandle)}</span></a>
                  <a href="${escapeHtml(profile.linkedinUrl)}" target="_blank" rel="noopener noreferrer" class="tap-target group inline-flex max-w-full items-center gap-2 text-sm text-muted transition-colors hover:text-ink">${escapeHtml(copy.linkedin)}</a>
                  ${
                    profile.hasCv
                      ? `<a href="${escapeHtml(profile.cvUrl)}" download target="_blank" rel="noopener noreferrer" aria-label="${escapeHtml(copy.cvLink)} (PDF)" class="tap-target group inline-flex max-w-full items-center gap-2 text-sm text-muted transition-colors hover:text-ink">${escapeHtml(copy.cvLink)}</a>`
                      : ''
                  }
                </div>
              </div>

              <div class="min-w-0 lg:col-span-7">
                <div class="glass-top-highlight relative overflow-hidden rounded-2xl border border-slate-900/15 bg-white/90 shadow-[0_24px_60px_-38px_rgba(2,6,23,0.5)] dark:border-line dark:bg-[#0A1224]/85 dark:shadow-[0_26px_60px_-50px_rgba(2,6,23,0.75)]">
                  <div class="grid grid-cols-[1fr_auto_1fr] items-center gap-2 border-b border-line bg-elevated/50 px-3 py-2.5 sm:px-4">
                    <span aria-hidden="true" class="flex items-center gap-1.5"><span class="size-2.5 rounded-full bg-[#FF5F56]"></span><span class="size-2.5 rounded-full bg-[#FFBD2E]"></span><span class="size-2.5 rounded-full bg-[#27C93F]"></span></span>
                    <span class="max-w-[22ch] truncate text-center font-mono text-[11px] text-subtle sm:max-w-[34ch]">${escapeHtml(copy.windowFallbackTitle)}</span>
                    <span aria-hidden="true"></span>
                  </div>
                  <div class="p-5 sm:p-6">
                    <p class="font-mono text-[0.62rem] tracking-[0.04em] text-subtle uppercase">${escapeHtml(copy.toLabel)}</p>
                    <p class="mt-2"><a href="${escapeHtml(emailHref)}" class="tap-target inline-flex max-w-full items-center rounded-full border border-blue-500/25 bg-blue-500/[0.08] px-3 py-1.5 text-xs text-blue-700 transition-colors hover:bg-blue-500/15 dark:border-sky-400/30 dark:bg-sky-400/10 dark:text-sky-300">${escapeHtml(profile.name)} &lt;${escapeHtml(profile.email)}&gt;</a></p>
                    <p class="mt-5 text-sm leading-relaxed text-muted">${escapeHtml(copy.description)}</p>
                    <div class="mt-5 flex flex-wrap gap-2">
                      <a href="${escapeHtml(emailHref)}" class="btn btn-primary tap-target px-4 py-2.5 text-xs">${escapeHtml(copy.sendButton)}</a>
                      <a href="#top" class="btn btn-secondary tap-target px-4 py-2.5 text-xs">${escapeHtml(data.footer.backToTop)}</a>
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

  return `<footer data-blueprint-label="${escapeHtml(data.blueprint.sections.footer)}" class="pb-[calc(6rem+env(safe-area-inset-bottom,0px))] md:pb-28">
          <div class="mx-auto w-full max-w-7xl px-5 sm:px-8"><div class="hairline-divider"></div></div>
          <div class="mx-auto flex w-full max-w-6xl flex-col gap-6 px-5 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-8">
            <div>
              <p class="text-sm font-medium">${escapeHtml(profile.name)}</p>
              <p class="mt-1 text-xs text-subtle">© ${year} · ${escapeHtml(footer.rights)}</p>
              <div class="mt-3 flex flex-wrap items-center gap-3 text-xs text-subtle">
                <a href="${notesPath(locale)}" class="tap-target inline-flex items-center transition-colors hover:text-ink">${escapeHtml(notes.eyebrow)}</a>
                <a href="${feedPath(locale)}" class="tap-target inline-flex items-center transition-colors hover:text-ink">${escapeHtml(notes.rss)}</a>
                <a href="${legalPath(locale, 'notice')}" class="tap-target inline-flex items-center transition-colors hover:text-ink">${escapeHtml(legal.notice.footerLabel)}</a>
                <a href="${legalPath(locale, 'privacy')}" class="tap-target inline-flex items-center transition-colors hover:text-ink">${escapeHtml(legal.privacy.footerLabel)}</a>
                <a href="${btsDossierUrl}" download class="tap-target inline-flex items-center transition-colors hover:text-ink">${escapeHtml(footer.btsDossier)}</a>
              </div>
            </div>
            <p class="font-mono text-xs text-subtle">${escapeHtml(footer.signature)}</p>
            <a href="#top" class="tap-target inline-flex w-fit items-center gap-1.5 rounded-full border border-control-line px-3 py-1.5 text-xs text-muted transition-colors hover:bg-elevated hover:text-ink">${escapeHtml(footer.backToTop)}</a>
          </div>
        </footer>`
}

function renderHome(locale) {
  const data = portfolioData[locale]

  return `<div id="page-shell">
          <div aria-hidden="true" class="bg-noise pointer-events-none fixed inset-0 z-50"></div>
          <div class="flex min-h-screen flex-col bg-canvas">
            <a href="#main" class="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-60 focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-canvas">${escapeHtml(data.skipToContent)}</a>
${renderNavbar(data)}
            <main id="main" tabindex="-1" class="flex-1 focus:outline-none">
        ${renderHero(data, locale)}
        ${renderProjects(data, locale)}
        ${renderTimeline(data)}
        ${renderCapEngineer(data, locale)}
        ${renderSkills(data, locale)}
        ${renderContact(data)}
            </main>
        ${renderFooter(data, locale)}
          </div>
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
  const leaked = markup.match(/\b(?:undefined|NaN)\b/)
  if (leaked) {
    throw new Error(`Accueil ${locale} : valeur « ${leaked[0]} » dans le HTML pré-rendu`)
  }
  const h1Count = (markup.match(/<h1\b/g) ?? []).length
  if (h1Count !== 1) {
    throw new Error(`Accueil ${locale} : ${h1Count} titre h1 dans le HTML pré-rendu (1 attendu)`)
  }
  // Sans JavaScript, le HTML pré-rendu reste visible pour les robots et les
  // lecteurs sans script. Avec JavaScript, il est masqué jusqu'au commit React
  // pour éviter un second rendu du contenu principal (LCP) et du travail CPU
  // compté après le premier rendu. Si un script échoue ou si React ne démarre
  // pas, le repli redevient visible au lieu de laisser la page vide.
  const guard = `<style>html.js #root[data-prerender="true"]{display:none}</style>
    <script>
      ;(function () {
        var html = document.documentElement
        html.classList.add('js')
        function showFallback() {
          html.classList.remove('js')
        }
        window.addEventListener(
          'error',
          function (event) {
            var target = event.target
            if (!target || target === window) showFallback()
            else if (target.tagName === 'SCRIPT' && (target.src || '').indexOf('/assets/') !== -1) showFallback()
          },
          true,
        )
        window.addEventListener('unhandledrejection', showFallback)
        window.setTimeout(showFallback, 6000)
      })()
    </script>`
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
