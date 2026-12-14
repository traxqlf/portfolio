import { useEffect, useMemo, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useSpring,
  useTransform,
  useVelocity,
} from 'framer-motion'
import type { MotionValue } from 'framer-motion'
import { ArrowUpRight, Github } from 'lucide-react'

import { ProjectMedia } from './ProjectMedia'
import { ProjectTitle } from './ProjectTitle'
import { projectAccents, projectIcons } from './projectVisuals'
import type { AccentStyles } from './projectVisuals'
import { useLanguage } from '../hooks/useLanguage'
import { useScrollProgress } from '../hooks/useScrollProgress'
import type { ShowcaseProjectState } from '../hooks/useUiState'
import type { Project } from '../data/portfolio'

/* -------------------------------------------------------------------------- */
/*                              Chorégraphie                                  */
/* -------------------------------------------------------------------------- */

interface ShowcaseStep {
  /** Fondu de la couche (colonne texte + maquette), en progression 0 → 1. */
  fade: { input: number[]; output: number[] }
  /** Bornes de la parallaxe de la maquette : entrée, maintien, sortie. */
  parallax: number[]
  /** Position de navigation, en fraction de la distance défilable du conteneur. */
  anchor: number
}

/**
 * Part du segment consacrée aux fondus, et avance du point de bascule sur le
 * segment. Ces proportions reproduisent exactement la scène à 4 projets.
 */
const FADE_IN = 0.12
const FADE_OUT = 0.14
const BOUNDARY_LEAD = 0.06

interface ShowcaseChoreography {
  /** Une séquence de fondu et de parallaxe par projet. */
  steps: ShowcaseStep[]
  /** Points de bascule du projet actif, à chaque passation de relais. */
  breakpoints: number[]
  /** Fenêtre de défilement propre à chaque projet, bornes incluses. */
  boundaries: number[]
}

/**
 * Répartit la scène sur le nombre de projets. Les fondus restent décalés dans
 * les fenêtres de transition : le projet sortant s'efface entièrement avant
 * que le suivant n'apparaisse, sinon les deux narrations se superposeraient.
 */
function createShowcaseChoreography(total: number): ShowcaseChoreography {
  const count = Math.max(1, total)
  const segment = 1 / count
  const fadeIn = FADE_IN * segment
  const fadeOut = FADE_OUT * segment
  const breakpoints = Array.from(
    { length: count - 1 },
    (_, index) => (index + 1 - BOUNDARY_LEAD) / count,
  )
  const boundaries = [0, ...breakpoints, 1]

  const steps: ShowcaseStep[] = Array.from({ length: count }, (_, index) => {
    const start = boundaries[index]
    const end = boundaries[index + 1]

    // Dernier projet (ou seul projet) : il entre puis reste jusqu'au bout.
    if (index === count - 1) {
      return {
        fade: { input: [start, start + fadeIn, 1], output: [0, 1, 1] },
        parallax: [start, start + fadeIn, start + 0.58 * segment, 1],
        anchor: start + 0.58 * segment,
      }
    }

    // Premier projet : il est déjà visible au chargement, puis s'efface.
    if (index === 0) {
      const settle = 0.6 * (end - fadeOut)
      return {
        fade: { input: [0, end - fadeOut, end], output: [1, 1, 0] },
        parallax: [0, settle, end - fadeOut, end],
        anchor: 0.4 * segment,
      }
    }

    return {
      fade: {
        input: [start, start + fadeIn, end - fadeOut, end],
        output: [0, 1, 1, 0],
      },
      parallax: [start, start + fadeIn, end - fadeOut, end],
      anchor: start + 0.48 * segment,
    }
  })

  return { steps, breakpoints, boundaries }
}

function activeIndexAt(progress: number, breakpoints: number[]): number {
  const index = breakpoints.findIndex((breakpoint) => progress < breakpoint)
  return index === -1 ? breakpoints.length : index
}

function useMediaQuery(query: string) {
  const [matches, setMatches] = useState(false)

  useEffect(() => {
    const media = window.matchMedia(query)
    const sync = () => setMatches(media.matches)

    sync()
    media.addEventListener('change', sync)
    return () => media.removeEventListener('change', sync)
  }, [query])

  return matches
}

/**
 * Sous `lg`, la maquette et le sélecteur se partagent une hauteur trop juste
 * pour la parallaxe verticale : on la réserve aux grands écrans.
 */
function useCompactScene() {
  return useMediaQuery('(max-width: 1023px)')
}

/** Progression 0 → 1 à l'intérieur du projet, pour l'anneau de l'îlot. */
function projectProgressAt(progress: number, index: number, boundaries: number[]): number {
  const start = boundaries[index]
  const end = boundaries[index + 1]
  return Math.min(1, Math.max(0, (progress - start) / (end - start)))
}

/* -------------------------------------------------------------------------- */
/*                              Maquettes                                     */
/* -------------------------------------------------------------------------- */

interface ShowcaseArtworkProps {
  project: Project
  accent: AccentStyles
  /** `contain` garde la capture entière quand le châssis peut rétrécir. */
  fit?: 'cover' | 'contain'
}

/** Contenu de l'écran : capture du projet, sinon repli dégradé + icône. */
function ShowcaseArtwork({ project, accent, fit = 'cover' }: ShowcaseArtworkProps) {
  const { content } = useLanguage()
  const [imageFailed, setImageFailed] = useState(false)
  // Le châssis téléphone préfère la capture portrait quand elle existe ; elle
  // n'a pas de déclinaison sombre propre, contrairement aux captures d'écran.
  const mobileCapture = project.frame === 'phone' ? project.mobileImage : undefined
  const source = mobileCapture ?? project.image
  const imageSrc = source && !imageFailed ? source : null
  const imageDarkSrc =
    mobileCapture || !project.imageDark || imageFailed ? undefined : project.imageDark
  // Largeur réellement occupée par le châssis : le navigateur peut ainsi
  // choisir une variante adaptée au lieu de la capture pleine résolution.
  const sizes =
    project.frame === 'phone'
      ? '(min-width: 1024px) 20rem, 50vw'
      : project.frame === 'screen'
        ? '(min-width: 1024px) 48rem, 90vw'
        : project.portrait
          ? '(min-width: 1024px) 26rem, 70vw'
          : '(min-width: 1024px) 48rem, 90vw'
  const Icon = projectIcons[project.icon]

  if (!imageSrc) {
    return (
      <div
        className={`relative flex size-full items-center justify-center bg-linear-to-br ${accent.preview}`}
      >
        <div aria-hidden="true" className="absolute inset-0 grid-pattern opacity-60" />
        <div
          className={`relative grid size-14 place-items-center rounded-2xl border border-line bg-surface/70 backdrop-blur-sm ${accent.icon}`}
        >
          <Icon className="size-6" strokeWidth={1.75} aria-hidden="true" />
        </div>
      </div>
    )
  }

  return (
    <ProjectMedia
      src={imageSrc}
      darkSrc={imageDarkSrc}
      alt={`${content.projects.previewAlt} ${project.title}`}
      sizes={sizes}
      onError={() => setImageFailed(true)}
      className={
        fit === 'contain' ? 'size-full object-contain' : 'size-full object-cover object-top'
      }
    />
  )
}

/** Châssis adapté à la plateforme du projet. */
function ShowcaseFrame({ project, accent }: ShowcaseArtworkProps) {
  if (project.frame === 'phone') {
    return (
      /* Le rapport est celui de la capture (1170 × 2532) : rien n'est rogné.
         Pas d'îlot logiciel : il recouvrait l'en-tête de l'app sur les petits
         téléphones. Le châssis seul suffit à lire le format téléphone. */
      <div className="relative aspect-[1170/2532] h-full max-h-full w-auto max-w-full rounded-[2.2rem] border-[6px] border-zinc-800 bg-zinc-900 shadow-[0_40px_90px_-40px_rgba(0,0,0,0.75)] sm:rounded-[2.4rem] sm:border-[7px] lg:h-[min(60svh,34rem)] lg:rounded-[2.6rem] dark:border-zinc-700">
        <div className="absolute inset-0 overflow-hidden rounded-[1.8rem] bg-canvas sm:rounded-[2rem]">
          <ShowcaseArtwork project={project} accent={accent} />
        </div>
      </div>
    )
  }

  if (project.frame === 'screen') {
    return (
      <div className="showcase-screen relative aspect-video max-h-full w-full max-w-3xl overflow-hidden rounded-xl bg-zinc-950 shadow-[0_40px_90px_-40px_rgba(0,0,0,0.75)] ring-1 ring-white/10 sm:rounded-2xl lg:max-h-[60svh]">
        <ShowcaseArtwork project={project} accent={accent} />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-linear-to-t from-black/35 via-transparent to-white/5"
        />
      </div>
    )
  }

  // Chaque cadre reprend le format de sa capture (portrait 4:5, paysage 16:9)
  // pour que l'aperçu ne soit jamais rogné. La fenêtre paysage occupe toute la
  // colonne du visuel, le portrait reste compact.
  const isPortrait = project.portrait === true

  return (
    /* Portrait : 741 × (900 px de capture + 36 px de barre de fenêtre).
       La hauteur disponible pilote la largeur, à toutes les tailles, pour que
       la fenêtre ne dépasse jamais la scène ni le sélecteur. */
    <div
      className={`flex flex-col overflow-hidden rounded-xl border border-line bg-surface shadow-[0_40px_90px_-45px_rgba(0,0,0,0.6)] ${
        isPortrait
          ? 'aspect-[741/936] h-full max-h-full w-auto max-w-full lg:max-h-[min(60svh,30rem)]'
          : 'max-h-full w-full max-w-3xl lg:max-h-[60svh]'
      }`}
    >
      {/* Barre de fenêtre macOS */}
      <div className="flex shrink-0 items-center gap-2 border-b border-line bg-elevated px-3 py-2 sm:px-3.5 sm:py-2.5">
        <div aria-hidden="true" className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-full bg-[#ff5f57]" />
          <span className="size-2.5 rounded-full bg-[#febc2e]" />
          <span className="size-2.5 rounded-full bg-[#28c840]" />
        </div>
      </div>
      {/* Portrait : la hauteur disponible pilote la largeur (rapport capture +
          barre de fenêtre) et la capture reste entière plutôt que rognée. */}
      <div className={`relative bg-canvas ${isPortrait ? 'min-h-0 flex-1' : 'aspect-video'}`}>
        <ShowcaseArtwork project={project} accent={accent} fit={isPortrait ? 'contain' : 'cover'} />
      </div>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/*                                 Couche                                     */
/* -------------------------------------------------------------------------- */

interface ShowcaseLayerProps {
  project: Project
  index: number
  total: number
  progress: MotionValue<number>
  step: ShowcaseStep
  isActive: boolean
  /** Micro-inclinaison et étirement liés à la vitesse du défilement. */
  frameTilt: MotionValue<number>
  frameStretch: MotionValue<number>
  onOpenProject: (project: Project) => void
}

/** Un projet de la vitrine : narration à gauche, maquette à droite. */
function ShowcaseLayer({
  project,
  index,
  total,
  progress,
  step,
  isActive,
  frameTilt,
  frameStretch,
  onOpenProject,
}: ShowcaseLayerProps) {
  const { content } = useLanguage()
  const prefersReduced = useReducedMotion()
  const isCompact = useCompactScene()
  // En portrait court, le texte décalé recouvrait la maquette. Ailleurs, la
  // parallaxe reste active : le paysage a deux colonnes, les grands écrans
  // ont assez de place.
  const isShortPortrait = useMediaQuery(
    '(max-width: 1023px) and (max-height: 700px) and (orientation: portrait)',
  )
  const copy = content.projects
  const accent = projectAccents[project.accentColor]
  // Les captures paysage reçoivent une colonne plus large que les portraits.
  const isWide = project.frame !== 'phone' && project.portrait !== true

  const opacity = useTransform(progress, step.fade.input, step.fade.output)
  /*
   * Glissement directionnel : la couche sortante remonte, la suivante arrive
   * d'en bas. Pendant le chevauchement du fondu croisé, les deux narrations
   * restent ainsi distinctes au lieu de se superposer au même endroit.
   */
  const textY = useTransform(progress, step.parallax, [30, 0, 0, -30])
  // Parallaxe de la maquette : elle avance puis recule dans la profondeur.
  const frameScale = useTransform(progress, step.parallax, [0.92, 1, 1, 0.95])
  const frameY = useTransform(progress, step.parallax, [40, 0, 0, -40])

  // Seule la couche active capte les clics et le focus clavier.
  return (
    <motion.div
      style={{ opacity }}
      aria-hidden={!isActive}
      inert={!isActive}
      /* `invisible` sur les couches inactives : leur opacité est déjà à zéro
         au moment de la bascule, et aucune peinture résiduelle ne peut rester
         superposée au projet courant. */
      className={`absolute inset-0 ${isActive ? 'pointer-events-auto visible' : 'pointer-events-none invisible'}`}
    >
      <div className="showcase-layer mx-auto flex h-full w-full max-w-7xl flex-col gap-4 px-5 pt-2 pb-3 sm:gap-5 sm:px-8 sm:pt-4 lg:grid lg:grid-cols-12 lg:items-center lg:gap-12 lg:px-10 lg:pt-0 lg:pb-0">
        {/* Narration & specs */}
        <motion.div
          style={isShortPortrait ? undefined : { y: textY }}
          className={`showcase-copy relative shrink-0 ${isWide ? 'lg:col-span-4' : 'lg:col-span-5'}`}
        >
          <div className="flex items-center gap-2.5 sm:gap-3">
            <p className="flex items-baseline gap-1 font-mono text-[0.68rem] tabular-nums text-subtle sm:text-xs">
              <span className="text-xs font-medium text-ink sm:text-sm">
                {String(index + 1).padStart(2, '0')}
              </span>
              <span aria-hidden="true">/</span>
              <span>{String(total).padStart(2, '0')}</span>
            </p>
            <span aria-hidden="true" className="h-px max-w-10 flex-1 bg-line" />
            <span
              className={`rounded-full border px-2 py-0.5 font-mono text-[10px] sm:px-2.5 sm:py-1 ${accent.badge}`}
            >
              {copy.categories[project.category]}
            </span>
          </div>

          <h3 className="heading-card showcase-copy-title mt-3 text-2xl leading-tight font-semibold tracking-tight text-balance sm:text-3xl lg:mt-5 lg:text-4xl xl:text-5xl">
            <span className="heading-fill">
              <ProjectTitle title={project.title} />
            </span>
          </h3>

          {/* Mobile : la description complète reste lisible, sans coupure. */}
          <p className="showcase-copy-desc mt-2 max-w-md text-sm leading-relaxed text-pretty text-muted sm:mt-3 lg:mt-4 lg:text-base">
            {project.description}
          </p>

          <ul className="mt-4 hidden flex-wrap gap-1.5 lg:mt-6 lg:flex">
            {project.stack.slice(0, 3).map((tech) => (
              <li key={tech} className="chip">
                {tech}
              </li>
            ))}
          </ul>

          {/* Deux actions seulement : ouvrir la fiche (l'architecture y est
              détaillée) et le code source. La maquette reste cliquable. */}
          <div className="mt-3 flex flex-wrap items-center gap-1.5 sm:mt-4 lg:mt-8 lg:gap-2">
            <button
              type="button"
              onClick={() => onOpenProject(project)}
              aria-label={`${copy.viewProject} : ${project.title}`}
              aria-haspopup="dialog"
              className="btn btn-primary tap-target px-3 py-1.5 text-[0.7rem] sm:text-xs lg:px-4 lg:py-2.5"
            >
              <ArrowUpRight className="size-3.5" aria-hidden="true" />
              {copy.viewProject}
            </button>

            <a
              href={project.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-secondary tap-target px-3 py-1.5 text-[0.7rem] sm:text-xs lg:px-4 lg:py-2.5"
            >
              <Github className="size-3.5" aria-hidden="true" />
              {copy.code}
            </a>
          </div>
        </motion.div>

        {/* Maquette + halo d'ambiance */}
        <motion.div
          style={isCompact ? { scale: frameScale } : { scale: frameScale, y: frameY }}
          className={`showcase-visual relative flex min-h-0 flex-1 items-center justify-center ${isWide ? 'lg:col-span-8' : 'lg:col-span-7'}`}
        >
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute top-1/2 left-1/2 -z-10 h-[85%] w-full max-w-full -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl ${accent.scene}`}
          />

          {/* L'inertie du scroll incline et étire très légèrement le châssis. */}
          <motion.div
            style={
              prefersReduced
                ? undefined
                : { rotateX: frameTilt, scale: frameStretch, transformPerspective: 1200 }
            }
            className="showcase-visual-inner flex h-full max-h-full w-full max-w-full items-center justify-center"
          >
            <button
              type="button"
              onClick={() => onOpenProject(project)}
              aria-label={`${copy.viewProject} : ${project.title}`}
              aria-haspopup="dialog"
              className="group relative flex h-full max-h-full max-w-full cursor-pointer items-center justify-center"
            >
              <ShowcaseFrame project={project} accent={accent} />
            </button>
          </motion.div>
        </motion.div>
      </div>
    </motion.div>
  )
}

/* -------------------------------------------------------------------------- */
/*                                 Vitrine                                    */
/* -------------------------------------------------------------------------- */

interface ProjectShowcaseProps {
  onOpenProject: (project: Project) => void
  /** Alimente l'îlot de la navbar ; `null` dès que la scène sort du viewport. */
  onShowcaseChange: (project: ShowcaseProjectState | null) => void
}

/**
 * Scène verrouillée au défilement (façon page produit Apple) : le conteneur
 * mesure un écran de défilement par projet, la scène reste collée en haut de
 * l'écran et la progression du scroll fait défiler les projets en fondu croisé.
 */
export function ProjectShowcase({ onOpenProject, onShowcaseChange }: ProjectShowcaseProps) {
  const { content } = useLanguage()
  const copy = content.projects
  const projects = copy.items
  const choreography = useMemo(
    () => createShowcaseChoreography(projects.length),
    [projects.length],
  )
  const { steps, breakpoints, boundaries } = choreography
  const showcaseRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const pillsRef = useRef<HTMLUListElement>(null)
  const pillRefs = useRef<(HTMLButtonElement | null)[]>([])
  const prefersReduced = useReducedMotion()
  const [activeIndex, setActiveIndex] = useState(0)
  const [isInView, setIsInView] = useState(false)

  const scrollYProgress = useScrollProgress(showcaseRef, 'through')

  useMotionValueEvent(scrollYProgress, 'change', (value) => {
    const nextIndex = activeIndexAt(value, breakpoints)
    setActiveIndex((current) => (current === nextIndex ? current : nextIndex))
  })

  // L'onglet actif reste visible dans la barre de pilules. Sous 30 rem, la
  // barre peut passer sur deux rangées centrées (cf. `.showcase-pills` dans
  // `index.css`) ; ce recentrage reste un filet de sécurité pour les très
  // grandes tailles de police. Défilement local, jamais celui de la page.
  useEffect(() => {
    const list = pillsRef.current
    const pill = pillRefs.current[activeIndex]
    if (!list || !pill) return

    const left = pill.offsetLeft - list.offsetLeft - list.clientWidth / 2 + pill.offsetWidth / 2
    list.scrollTo({ left: Math.max(0, left), behavior: prefersReduced ? 'auto' : 'smooth' })
  }, [activeIndex, prefersReduced])

  /*
   * Physique d'inertie : la vitesse du défilement dans la scène incline
   * légèrement les châssis (rotation X bornée à ±2,5°) et les étire d'un
   * demi-pour-cent. Le ressort lisse la vitesse brute des événements.
   */
  const progressVelocity = useVelocity(scrollYProgress)
  const smoothVelocity = useSpring(progressVelocity, { stiffness: 220, damping: 40 })
  const frameTilt = useTransform(smoothVelocity, [-0.8, 0, 0.8], [-2.5, 0, 2.5], {
    clamp: true,
  })
  const frameStretch = useTransform(smoothVelocity, [-0.8, 0, 0.8], [0.985, 1, 1.015], {
    clamp: true,
  })

  // Avant ou après la scène, l'îlot reprend sa forme de repos.
  useEffect(() => {
    const container = showcaseRef.current
    if (!container) return

    const observer = new IntersectionObserver(
      ([entry]) => setIsInView(entry?.isIntersecting ?? false),
      { threshold: 0 },
    )

    observer.observe(container)
    return () => observer.disconnect()
  }, [])

  // N'alimente le contexte que lorsque la scène est réellement visible.
  useEffect(() => {
    if (!isInView) {
      onShowcaseChange(null)
      return
    }

    const emit = (value: number) => {
      // 0 = scène pas encore épinglée, 1 = scène terminée : l'îlot se repose.
      if (value <= 0 || value >= 1) {
        onShowcaseChange(null)
        return
      }

      const index = activeIndexAt(value, breakpoints)
      const project = projects[index]
      if (!project) {
        onShowcaseChange(null)
        return
      }

      onShowcaseChange({
        index,
        total: projects.length,
        title: project.title,
        progress: projectProgressAt(value, index, boundaries),
      })
    }

    emit(scrollYProgress.get())
    return scrollYProgress.on('change', emit)
  }, [isInView, onShowcaseChange, projects, scrollYProgress, breakpoints, boundaries])

  // Démontage (mouvement réduit activé en cours de visite) : on nettoie l'îlot.
  useEffect(() => () => onShowcaseChange(null), [onShowcaseChange])

  // Les pilules amènent au centre de la fenêtre du projet choisi.
  const scrollToProject = (index: number) => {
    const container = showcaseRef.current
    const step = steps[index]
    if (!container) return

    const containerTop = window.scrollY + container.getBoundingClientRect().top
    // La scène est calée sur `svh`, pas sur `innerHeight` : on mesure la scène
    // elle-même pour que les ancres restent justes quand la barre du navigateur
    // se replie ou se déploie.
    const stageHeight = stageRef.current?.offsetHeight ?? window.innerHeight
    const scrollable = Math.max(container.offsetHeight - stageHeight, 0)

    window.scrollTo({
      top: containerTop + scrollable * step.anchor,
      behavior: prefersReduced ? 'auto' : 'smooth',
    })
  }

  return (
    <div
      ref={showcaseRef}
      style={{ '--showcase-projects': projects.length } as CSSProperties}
      className="showcase-scroll relative"
    >
      {/* Le Dock s'efface pendant cette scène : plus besoin de lui réserver
          une bande basse. Seuls l'encoche et un petit respire restent, ce qui
          rend la maquette plus grande sur les téléphones courts.
          Le `pt` mobile est réduit : aucun îlot n'est affiché sous 768 px.
          Hauteur en `svh` : stable quand la barre du navigateur se replie. */}
      <div
        ref={stageRef}
        className="showcase-stage sticky top-0 flex h-[100svh] flex-col justify-between overflow-hidden pt-4 pb-[calc(1.5rem+env(safe-area-inset-bottom,0px))] md:pt-16 md:pb-10"
      >
        {/* Décor : trame discrète et halo diffus */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute inset-0 grid-pattern opacity-30" />
          <div className="absolute top-1/2 left-1/2 h-[36rem] w-[52rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,var(--glow),transparent)]" />
        </div>

        {/* Le nom de section reste hors écran : la scène porte les titres. */}
        <h2 className="sr-only">{copy.title}</h2>

        {/* Les couches occupent l'espace entre la navbar et le sélecteur. */}
        <div className="relative min-h-0 flex-1">
          {projects.map((project, index) => {
            const step = steps[index]
            // Seules la couche active et ses voisines restent montées : une
            // capture lointaine ne se télécharge pas au premier écran.
            if (Math.abs(index - activeIndex) > 1) return null

            return (
              <ShowcaseLayer
                key={project.id}
                project={project}
                index={index}
                total={projects.length}
                progress={scrollYProgress}
                step={step}
                isActive={index === activeIndex}
                frameTilt={frameTilt}
                frameStretch={frameStretch}
                onOpenProject={onOpenProject}
              />
            )
          })}
        </div>

        {/* Navigation rapide entre les projets, dans le flux sous la scène. */}
        <nav
          aria-label={copy.showcaseNav}
          className="relative z-20 mt-2 flex shrink-0 justify-center px-4"
        >
          <ul
            ref={pillsRef}
            className="showcase-pills no-scrollbar flex max-w-full items-center gap-1 overflow-x-auto rounded-full border border-line bg-canvas/80 p-1 shadow-lg shadow-black/5 backdrop-blur-xl"
          >
            {projects.map((project, index) => {
              const isActive = index === activeIndex

              return (
                <li key={project.id} className="shrink-0">
                  <button
                    ref={(node) => {
                      pillRefs.current[index] = node
                    }}
                    type="button"
                    onClick={() => scrollToProject(index)}
                    aria-current={isActive ? 'true' : undefined}
                    className={`tap-target relative flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[0.68rem] font-medium whitespace-nowrap transition-colors duration-200 sm:gap-2 sm:px-3.5 sm:py-2 sm:text-xs ${
                      isActive
                        ? 'text-canvas dark:text-white'
                        : 'text-muted hover:bg-elevated hover:text-ink'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="showcaseActivePill"
                        aria-hidden="true"
                        className="filter-gradient absolute inset-0 rounded-full"
                        transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                      />
                    )}
                    <span className="relative font-mono text-[0.65rem] tabular-nums">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    {/* Pastille active sur dégradé bleu : le titre reste monochrome. */}
                    <span className="relative">{project.title}</span>
                  </button>
                </li>
              )
            })}
          </ul>
        </nav>
      </div>
    </div>
  )
}
