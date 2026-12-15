import { useEffect, useRef, useState } from 'react'
import type { PointerEvent as ReactPointerEvent } from 'react'
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'framer-motion'
import { ArrowDown, ArrowUpRight, Download, Github, Laptop, Layers, MapPin } from 'lucide-react'

import { InteractiveTerminal } from './InteractiveTerminal'
import { BlurFade, ClipReveal, Magnetic } from './MotionPrimitives'
import { ProjectTitle } from './ProjectTitle'
import { scrollToProjects } from './sectionNavigation'
import { SpatialMatrix } from './SpatialMatrix'
import { projectIcons } from './projectVisuals'
import { useLanguage } from '../hooks/useLanguage'
import { useScrollProgress } from '../hooks/useScrollProgress'
import { trackCvDownload } from '../lib/analytics'
import type { Project } from '../data/portfolio'

interface HeroProps {
  /** Ouvre la modale de détail du projet phare (état porté par App). */
  onOpenProject: (project: Project) => void
}

export function Hero({ onOpenProject }: HeroProps) {
  const { content, locale } = useLanguage()
  const { profile, hero } = content
  const scene = hero.scene
  const featuredProject = content.projects.items.find(
    (project) => project.id === scene.featured.projectId,
  )
  const FeaturedIcon = featuredProject ? projectIcons[featuredProject.icon] : null

  // Le nom est scindé pour ne colorer que la partie significative du titre.
  const [firstName, ...nameRest] = profile.name.split(' ')
  const lastName = nameRest.join(' ')

  /*
   * Effet d'ouverture façon Apple : le bloc recule légèrement en profondeur
   * pendant que le hero quitte l'écran, vers la vitrine de projets.
   */
  const heroRef = useRef<HTMLElement>(null)
  const prefersReduced = useReducedMotion()
  const scrollYProgress = useScrollProgress(heroRef, 'exit')

  const scale = useSpring(useTransform(scrollYProgress, [0, 1], [1, 0.94]), {
    stiffness: 140,
    damping: 30,
    mass: 0.35,
  })
  const heroY = useSpring(useTransform(scrollYProgress, [0, 1], [0, 40]), {
    stiffness: 140,
    damping: 30,
    mass: 0.35,
  })
  const opacity = useSpring(useTransform(scrollYProgress, [0, 1], [1, 0.15]), {
    stiffness: 140,
    damping: 30,
    mass: 0.35,
  })

  /*
   * Parallaxe curseur : réservée aux pointeurs fins, désactivée si l'utilisateur
   * réduit les animations. La position est normalisée entre -0.5 et 0.5.
   */
  const [hasFinePointer, setHasFinePointer] = useState(false)

  useEffect(() => {
    const query = window.matchMedia('(pointer: fine)')
    const update = () => setHasFinePointer(query.matches)

    update()
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])

  const pointerX = useMotionValue(0)
  const pointerY = useMotionValue(0)
  const smoothX = useSpring(pointerX, { stiffness: 120, damping: 22, mass: 0.4 })
  const smoothY = useSpring(pointerY, { stiffness: 120, damping: 22, mass: 0.4 })

  // Déplacements différentiels : la fenêtre bouge peu, les cartes flottantes
  // partent en sens inverse pour accentuer la profondeur.
  const windowX = useTransform(smoothX, [-0.5, 0.5], [-9, 9])
  const windowY = useTransform(smoothY, [-0.5, 0.5], [-7, 7])
  const featuredX = useTransform(smoothX, [-0.5, 0.5], [16, -16])
  const featuredY = useTransform(smoothY, [-0.5, 0.5], [12, -12])
  const badgeX = useTransform(smoothX, [-0.5, 0.5], [-12, 12])
  const badgeY = useTransform(smoothY, [-0.5, 0.5], [10, -10])

  const isParallaxEnabled = !prefersReduced && hasFinePointer

  const handlePointerMove = (event: ReactPointerEvent<HTMLElement>) => {
    if (!isParallaxEnabled) return

    const rect = event.currentTarget.getBoundingClientRect()
    pointerX.set((event.clientX - rect.left) / rect.width - 0.5)
    pointerY.set((event.clientY - rect.top) / rect.height - 0.5)
  }

  const handlePointerLeave = () => {
    pointerX.set(0)
    pointerY.set(0)
  }

  return (
    <section
      ref={heroRef}
      id="top"
      data-blueprint-label={content.blueprint.sections.hero}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative isolate flex min-h-screen min-h-[100dvh] flex-col justify-center overflow-hidden pt-20 pb-24"
    >
      {/* Décor : aurores bleues, trame discrète et halos diffus */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="aurora-bg">
          <div className="aurora-orb" />
        </div>
        {/* La matrice de points porte désormais la trame : la grille statique
            reste en filigrane pour la profondeur, sans créer de moiré. */}
        <div className="absolute inset-0 grid-pattern opacity-20" />
        <SpatialMatrix />
        <div className="absolute top-[-22rem] right-[-8rem] h-[40rem] w-[40rem] rounded-full bg-[radial-gradient(closest-side,rgba(37,99,235,0.18),transparent_72%)] dark:bg-[radial-gradient(closest-side,rgba(59,130,246,0.22),transparent_72%)]" />
        <div className="absolute bottom-[-16rem] left-[-10rem] h-[30rem] w-[30rem] rounded-full bg-[radial-gradient(closest-side,rgba(14,165,233,0.14),transparent_72%)] dark:bg-[radial-gradient(closest-side,rgba(56,189,248,0.16),transparent_72%)]" />
      </div>

      <motion.div
        style={prefersReduced ? undefined : { scale, y: heroY, opacity }}
        className="mx-auto w-full max-w-6xl px-5 sm:px-8"
      >
        <div className="grid grid-cols-1 items-center gap-14 lg:grid-cols-12 lg:gap-10">
          {/* ------------------------------------------------------------ */}
          {/* Colonne gauche : présentation, actions et infos rapides       */}
          {/* ------------------------------------------------------------ */}
          {/* À partir de `xl`, la colonne de gauche prend un douzième de plus :
              « Reverger » est plus large que la moitié de la grille à 84 px et
              empiète sinon sur la gouttière. */}
          <div className="lg:col-span-6 xl:col-span-7">
            <BlurFade delay={0.04}>
              <p className="mt-7 inline-flex max-w-xl items-start gap-2.5 rounded-2xl border border-blue-500/20 bg-surface/65 px-3.5 py-2.5 text-[0.78rem] leading-snug font-medium text-muted shadow-sm shadow-blue-950/5 backdrop-blur-md sm:text-[0.82rem] dark:border-sky-400/25 dark:bg-surface/50">
                <span aria-hidden="true" className="relative mt-1 flex size-2 shrink-0">
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-500/70 motion-reduce:hidden" />
                  <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
                </span>
                <span>{hero.positioning}</span>
              </p>
            </BlurFade>

            <BlurFade delay={0.08}>
              {/* Le relief est peint par `::before` avec la même chaîne
                  (`data-text`). Ce texte généré est déclaré décoratif dans
                  `index.css` (`content: attr(data-text) / ''`) : le nom n'est
                  donc lu qu'une fois, par le vrai texte du titre. */}
              {/* Sur les écrans étroits, la taille suit la largeur pour que
                  « Reverger » garde une marge dans la page. */}
              <h1 className="hero-title mt-4 font-display text-[length:min(3rem,11.5vw)] font-extrabold text-balance sm:text-6xl xl:text-[5.25rem]">
                {lastName ? (
                  <>
                    <span
                      className="hero-title-relief hero-title-relief--ink"
                      data-text={firstName}
                    >
                      {firstName}
                    </span>{' '}
                    <span
                      className="hero-title-relief hero-title-relief--azure"
                      data-text={lastName}
                    >
                      {lastName}
                    </span>
                  </>
                ) : (
                  profile.name
                )}
              </h1>
            </BlurFade>

            <BlurFade delay={0.14}>
              <p className="mt-4 text-xl font-medium text-balance text-muted sm:text-2xl">
                {profile.role}
              </p>
            </BlurFade>

            <BlurFade delay={0.2}>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-pretty text-muted">
                {profile.intro}
              </p>
            </BlurFade>

            {/* Mobile : la CTA principale occupe sa rangée, les actions
                secondaires suivent sans jamais déborder. */}
            <BlurFade delay={0.26} className="mt-8 flex flex-wrap items-center gap-3">
              <Magnetic className="inline-flex w-full sm:w-auto">
                <a
                  href="#projects"
                  onClick={(event) => {
                    event.preventDefault()
                    scrollToProjects(prefersReduced ? 'auto' : 'smooth')
                  }}
                  className="btn btn-primary tap-target w-full justify-center px-5 py-3 sm:w-auto"
                >
                  {hero.projectsCta}
                  <ArrowDown className="size-4" aria-hidden="true" />
                </a>
              </Magnetic>

              {/* Sous 640 px, GitHub et le CV partagent la rangée : le libellé
                  court « Mon CV » tient dans la moitié de la largeur restante. */}
              <Magnetic
                className={`inline-flex min-w-0 sm:flex-none ${profile.hasCv ? 'flex-1' : ''}`}
              >
                <a
                  href={profile.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-secondary tap-target w-full justify-center px-4 py-3 sm:px-5"
                >
                  <Github className="size-4 shrink-0" aria-hidden="true" />
                  {hero.githubCta}
                </a>
              </Magnetic>

              {profile.hasCv && (
                <Magnetic className="inline-flex min-w-0 flex-1 sm:flex-none">
                  <a
                    href={profile.cvUrl}
                    download
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => trackCvDownload(locale)}
                    className="btn btn-secondary tap-target w-full justify-center px-4 py-3 sm:px-5"
                  >
                    <Download className="size-4 shrink-0" aria-hidden="true" />
                    <span className="sm:hidden">{hero.cvCtaShort}</span>
                    <span className="hidden sm:inline">{hero.cvCta}</span>
                    <span className="sr-only"> (PDF)</span>
                  </a>
                </Magnetic>
              )}
            </BlurFade>

            <BlurFade delay={0.32}>
              <ul className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2.5 border-t border-line pt-5 text-xs text-subtle">
                <li className="flex items-center gap-1.5">
                  <MapPin className="size-3.5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                  {hero.locationPrefix} {profile.location}
                </li>
                <li className="flex items-center gap-1.5">
                  <Layers className="size-3.5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                  {hero.dualSkill}
                </li>
              </ul>
            </BlurFade>
          </div>

          {/* ------------------------------------------------------------ */}
          {/* Colonne droite : fenêtre éditeur + cartes flottantes          */}
          {/* ------------------------------------------------------------ */}
          <BlurFade delay={0.18} className="relative lg:col-span-6 xl:col-span-5">
            <div className="relative mx-auto w-full max-w-[26rem] px-1 py-6 sm:max-w-md sm:px-3">
              {/* Halo bleu derrière la composition */}
              <div
                aria-hidden="true"
                className="absolute inset-6 -z-10 rounded-full bg-[radial-gradient(closest-side,rgba(37,99,235,0.22),transparent_72%)] blur-2xl dark:bg-[radial-gradient(closest-side,rgba(59,130,246,0.28),transparent_72%)]"
              />

              {/* Fenêtre principale : terminal interactif */}
              <motion.div
                style={isParallaxEnabled ? { x: windowX, y: windowY } : undefined}
                className="relative z-10"
              >
                <ClipReveal>
                  <InteractiveTerminal
                    projects={content.projects.items}
                    onOpenProject={onOpenProject}
                  />
                </ClipReveal>
              </motion.div>

              {/* Carte flottante — projet phare */}
              {featuredProject && FeaturedIcon && (
                <motion.div
                  style={isParallaxEnabled ? { x: featuredX, y: featuredY } : undefined}
                  className="absolute -top-10 right-0 z-20"
                >
                  <motion.div
                    animate={prefersReduced ? undefined : { y: [0, -8, 0] }}
                    transition={
                      prefersReduced
                        ? undefined
                        : { duration: 5, repeat: Infinity, ease: 'easeInOut' }
                    }
                  >
                    <motion.button
                      type="button"
                      onClick={() => onOpenProject(featuredProject)}
                      aria-haspopup="dialog"
                      aria-label={`${scene.featured.eyebrow} ${featuredProject.title}`}
                      aria-describedby="featured-project-action"
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.98 }}
                      transition={{ type: 'spring', stiffness: 380, damping: 26 }}
                      className="tap-target group flex items-center gap-2.5 rounded-xl border border-blue-500/25 bg-surface/85 py-2.5 pr-3 pl-2.5 text-left shadow-xl shadow-blue-950/10 backdrop-blur-xl transition-colors duration-200 hover:border-blue-500/50 dark:bg-surface/80 dark:shadow-black/40"
                    >
                      <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-blue-500/12 text-blue-600 dark:text-blue-400">
                        <FeaturedIcon className="size-4" strokeWidth={1.75} aria-hidden="true" />
                      </span>
                      <span className="min-w-0">
                        <span className="block font-mono text-[10px] tracking-[0.14em] text-subtle uppercase">
                          {scene.featured.eyebrow}
                        </span>{' '}
                        <span className="block truncate text-xs font-semibold">
                          <ProjectTitle title={featuredProject.title} />
                        </span>
                        <span id="featured-project-action" className="sr-only">
                          {scene.featured.cta}
                        </span>
                      </span>
                      <ArrowUpRight
                        className="size-4 shrink-0 text-blue-500 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </motion.button>
                  </motion.div>
                </motion.div>
              )}

              {/* Carte flottante — compétences natives */}
              <motion.div
                style={isParallaxEnabled ? { x: badgeX, y: badgeY } : undefined}
                className="absolute -bottom-6 left-0 z-20"
              >
                <motion.div
                  animate={prefersReduced ? undefined : { y: [0, 7, 0] }}
                  transition={
                    prefersReduced
                      ? undefined
                      : { duration: 6, repeat: Infinity, ease: 'easeInOut' }
                  }
                  className="flex max-w-[calc(100vw-2.5rem)] items-center gap-2.5 rounded-full border border-line bg-surface/85 py-2 pr-4 pl-2.5 shadow-xl shadow-blue-950/10 backdrop-blur-xl dark:bg-surface/80 dark:shadow-black/40"
                >
                  <span className="grid size-7 shrink-0 place-items-center rounded-full bg-blue-500/12 text-blue-600 dark:text-blue-400">
                    <Laptop className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-[0.7rem] leading-tight font-semibold">
                      {scene.nativeBadge.title}
                    </span>
                    <span className="block truncate font-mono text-[10px] leading-tight text-subtle">
                      {scene.nativeBadge.detail}
                    </span>
                  </span>
                </motion.div>
              </motion.div>
            </div>
          </BlurFade>
        </div>
      </motion.div>
    </section>
  )
}
