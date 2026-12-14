import { useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'

import { ClipReveal } from './MotionPrimitives'
import { TimelineHistoryLogos } from './TimelineArtworks'
import { useLanguage } from '../hooks/useLanguage'
import type { PersonalMilestoneId } from '../data/portfolio'

/**
 * Frise à deux échelles : cinq médaillons compacts pour le contexte historique
 * (30 %) et trois compositions typographiques monumentales pour le parcours de
 * Thibault (70 %). Le rail traverse les deux segments et finit en flèche cobalt.
 */
export function Timeline() {
  const { content } = useLanguage()
  const copy = content.timeline

  // L'étape 2025 est sélectionnée par défaut.
  const [activeId, setActiveId] = useState<PersonalMilestoneId>('ms-2025')
  const cardRefs = useRef<(HTMLButtonElement | null)[]>([])

  const activeIndex = Math.max(
    copy.personal.milestones.findIndex((item) => item.id === activeId),
    0,
  )

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return

    event.preventDefault()
    const direction = event.key === 'ArrowRight' ? 1 : -1
    const nextIndex =
      (activeIndex + direction + copy.personal.milestones.length) %
      copy.personal.milestones.length
    const next = copy.personal.milestones[nextIndex]

    if (!next) return
    setActiveId(next.id)
    cardRefs.current[nextIndex]?.focus({ preventScroll: true })
  }

  return (
    <section
      id="parcours"
      data-blueprint-label={content.blueprint.sections.timeline}
      className="scroll-mt-20 bg-surface/40"
    >
      <div className="mx-auto w-full max-w-7xl px-5 sm:px-8">
        <div className="hairline-divider" />
      </div>

      <div className="mx-auto w-full max-w-7xl px-5 py-16 sm:px-8 md:py-20">
        <header className="mb-8 lg:mb-10">
          <p className="font-mono text-[0.7rem] font-medium tracking-[0.18em] text-subtle uppercase">
            {copy.eyebrow}
          </p>
          <ClipReveal>
            <h2 className="heading-section mt-3 text-3xl font-semibold text-balance sm:text-4xl">
              <span className="heading-fill">{copy.title}</span>
            </h2>
            <p className="mt-3 max-w-4xl text-base leading-relaxed text-pretty text-slate-600 sm:text-lg dark:text-slate-400">
              {copy.description}
            </p>
          </ClipReveal>
        </header>

        {/* Légende minimale des deux échelles, alignée sur la répartition 30 / 70. */}
        <div className="grid gap-2 font-mono text-[10px] font-medium tracking-[0.14em] uppercase lg:grid-cols-[3fr_7fr] lg:gap-0">
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 text-muted">
            <span
              aria-hidden="true"
              className="h-px w-5 bg-gradient-to-r from-slate-400 via-emerald-500 to-slate-400 dark:from-slate-600 dark:via-emerald-400 dark:to-slate-600"
            />
            {copy.history.label}{' '}
            <span className="font-normal tracking-normal text-subtle normal-case tabular-nums">
              {copy.history.range}
            </span>
          </div>
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 text-blue-700 dark:text-blue-300 lg:pl-6">
            <span
              aria-hidden="true"
              className="h-1 w-5 rounded-full bg-blue-600 dark:bg-blue-400"
            />
            {copy.personal.label}{' '}
            <span className="font-normal tracking-normal text-subtle normal-case tabular-nums">
              {copy.personal.range}
            </span>
          </div>
        </div>

        <div className="defer-render relative mt-5 grid gap-y-8 sm:mt-6 lg:grid-cols-[3fr_7fr] lg:gap-y-0">
          {/* Repère pivot : début du parcours actif, aligné à 30 %. */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-6 bottom-0 left-[30%] hidden w-px -translate-x-1/2 bg-gradient-to-b from-blue-500 via-blue-500/30 to-transparent lg:block"
          />
          <span
            aria-hidden="true"
            className="absolute top-6 left-[30%] z-20 hidden -translate-x-1/2 -translate-y-1/2 rounded-full border border-blue-400/50 bg-blue-600 px-1.5 py-0.5 font-mono text-[10px] font-bold tracking-[0.08em] text-white shadow-[0_0_14px_3px_rgba(37,99,235,0.55)] lg:block"
          >
            {copy.pivotYear}
          </span>

          {/* Contexte : 30 %, cinq médaillons, aucun paragraphe. */}
          <div className="relative">
            <span
              aria-hidden="true"
              className="absolute inset-x-0 top-5 h-px bg-gradient-to-r from-slate-300 via-emerald-400 to-slate-300/70 sm:top-6 dark:from-slate-700 dark:via-emerald-500/70 dark:to-slate-700"
            />
            <div className="relative grid grid-cols-5 gap-1.5 pr-1 sm:pr-6 lg:pr-8">
              {copy.history.milestones.map((item) => (
                <div key={item.id} className="flex flex-col items-center text-center">
                  <span className="relative z-10 flex size-10 items-center justify-center rounded-full border border-slate-300/80 bg-white shadow-sm sm:size-12 dark:border-white/15 dark:bg-slate-900">
                    <TimelineHistoryLogos id={item.id} />
                  </span>
                  <span className="mt-1.5 font-mono text-[11px] font-semibold tabular-nums text-slate-700 dark:text-slate-200">
                    {item.year}
                  </span>
                  <span className="mt-0.5 max-w-[4.5rem] text-[10px] leading-tight font-medium text-subtle sm:max-w-[5rem]">
                    {item.label}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Parcours personnel : 70 %, rail cobalt et trois cartes typographiques. */}
          <div className="relative">
            <div className="flex h-12 items-center gap-0">
              {/* Extrémité droite vive : une extrémité arrondie laisserait un croissant clair contre la base du triangle. */}
              <div className="h-3 min-w-0 flex-1 rounded-l-full bg-gradient-to-r from-blue-700 via-blue-600 to-blue-500 shadow-[0_0_26px_-4px_rgba(37,99,235,0.6)]" />
              {/* Pointe solidaire de la tige : même bleu que l'extrémité du dégradé. */}
              <svg
                viewBox="0 0 12 14"
                aria-hidden="true"
                className="-ml-px h-4 w-3 shrink-0 text-blue-500"
              >
                <path d="M0 0l12 7-12 7z" fill="currentColor" />
              </svg>
            </div>

            <div
              role="group"
              aria-label={copy.regionLabel}
              onKeyDown={handleKeyDown}
              className="mt-2 grid gap-4 md:grid-cols-3 lg:pl-6"
            >
              {copy.personal.milestones.map((item, index) => {
                const isActive = item.id === activeId
                const indexLabel = String(index + 1).padStart(2, '0')
                // Le « + » de Syne se déforme à grande taille : on l'isole du nombre.
                const hasPlus = item.year.endsWith('+')
                const yearValue = hasPlus ? item.year.slice(0, -1) : item.year

                return (
                  <button
                    key={item.id}
                    ref={(node) => {
                      cardRefs.current[index] = node
                    }}
                    type="button"
                    onClick={() => setActiveId(item.id)}
                    aria-pressed={isActive}
                    className={`group relative flex h-full min-h-[18rem] flex-col rounded-3xl border p-5 text-left transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 sm:min-h-[20rem] sm:p-6 ${
                      isActive
                        ? 'glass-top-highlight -translate-y-1 border-blue-500/60 bg-surface shadow-[0_24px_50px_-30px_rgba(37,99,235,0.75)]'
                        : 'border-slate-900/15 bg-white/70 hover:-translate-y-0.5 hover:border-blue-400/40 dark:border-line dark:bg-surface/60'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10px] font-semibold tracking-[0.1em] text-blue-700 uppercase tabular-nums lg:tracking-[0.16em] dark:text-blue-300">
                        {indexLabel}{' '}
                        <span className="text-subtle">//</span> {item.status}
                      </span>
                      <span
                        aria-hidden="true"
                        className={`size-1.5 shrink-0 rounded-full ${
                          isActive
                            ? 'bg-blue-500 shadow-[0_0_10px_2px_rgba(37,99,235,0.65)]'
                            : 'bg-line'
                        }`}
                      />
                    </div>

                    {/* Deux lignes réservées : les années restent alignées
                        d'une carte à l'autre, quelle que soit la langue. */}
                    <p className="mt-2 font-mono text-[10px] leading-relaxed tracking-[0.1em] text-subtle uppercase md:min-h-[2lh] xl:min-h-0">
                      {item.subtitle}
                    </p>

                    <span className="mt-6 inline-block py-1.5">
                      <span
                        className={`font-display text-3xl leading-none font-extrabold tracking-[-0.04em] tabular-nums sm:text-4xl xl:text-5xl ${
                          isActive
                            ? 'text-slate-900 dark:text-white'
                            : 'bg-gradient-to-br from-blue-700 via-blue-600 to-sky-500 bg-clip-text text-transparent dark:from-blue-300 dark:via-sky-300 dark:to-blue-200'
                        }`}
                      >
                        {yearValue}
                      </span>
                      {hasPlus ? (
                        <span className="ml-0.5 align-super font-mono text-2xl leading-none font-semibold text-blue-400 xl:text-3xl">
                          +
                        </span>
                      ) : null}
                    </span>

                    <h3 className="heading-card mt-2 font-display text-xl leading-snug font-bold text-balance text-ink">
                      <span className="heading-fill">{item.title}</span>
                    </h3>

                    <div className="hairline-divider my-5" />

                    <p className="line-clamp-2 text-sm leading-relaxed text-pretty text-slate-600 dark:text-slate-300">
                      {item.summary}
                    </p>

                    <div className="mt-auto flex flex-wrap gap-1.5 pt-6">
                      {item.tags.map((tag) => (
                        <span key={tag} className="chip">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
