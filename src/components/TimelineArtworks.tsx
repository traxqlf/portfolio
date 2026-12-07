import { useState } from 'react'
import type { ReactNode } from 'react'

import type { HistoryMilestoneId } from '../data/portfolio'

/* -------------------------------------------------------------------------- */
/*                     Logos officiels des repères historiques                */
/* -------------------------------------------------------------------------- */

const WIKIMEDIA = 'https://upload.wikimedia.org/wikipedia/commons'

interface WikimediaLogo {
  src: string
  /** Dimensions intrinsèques du SVG : réservent la place avant chargement (CLS). */
  width: number
  height: number
  /** Ajustement nécessaire pour rester lisible sur les deux thèmes. */
  imageClassName: string
}

const HISTORY_LOGOS: Record<HistoryMilestoneId, WikimediaLogo> = {
  'ms-1984': {
    src: `${WIKIMEDIA}/f/fa/Apple_logo_black.svg`,
    width: 814,
    height: 1000,
    imageClassName: 'object-contain dark:invert',
  },
  'ms-1991': {
    src: `${WIKIMEDIA}/3/35/Tux.svg`,
    width: 216,
    height: 256,
    imageClassName: 'object-contain',
  },
  'ms-2005': {
    src: `${WIKIMEDIA}/3/3f/Git_icon.svg`,
    width: 97,
    height: 97,
    imageClassName: 'object-contain',
  },
  'ms-2007': {
    src: `${WIKIMEDIA}/9/9f/IPhone_14_Pro_vector.svg`,
    width: 360,
    height: 730,
    imageClassName: 'object-contain grayscale dark:invert',
  },
  'ms-2014': {
    // Le fichier Swift est un logotype horizontal : on recadre sur l'emblème
    // carré de gauche pour qu'il remplisse et centre le médaillon.
    src: `${WIKIMEDIA}/9/9d/Swift_logo.svg`,
    width: 191,
    height: 59,
    imageClassName: 'object-cover object-left',
  },
}

interface HistoryLogosProps {
  id: HistoryMilestoneId
}

/**
 * Logos officiels hébergés sur Wikimedia Commons. En cas d'échec réseau, un
 * pictogramme SVG local prend le relais sans casser l'alignement des médaillons.
 */
export function TimelineHistoryLogos({ id }: HistoryLogosProps) {
  const asset = HISTORY_LOGOS[id]
  const [failed, setFailed] = useState(false)

  if (failed) return <HistoryLogoFallback id={id} />

  return (
    <img
      src={asset.src}
      alt=""
      width={asset.width}
      height={asset.height}
      loading="lazy"
      decoding="async"
      draggable={false}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`size-6 select-none ${asset.imageClassName}`}
    />
  )
}

interface FallbackSvgProps {
  children: ReactNode
}

function FallbackSvg({ children }: FallbackSvgProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="size-6 text-slate-700 dark:text-slate-200"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </svg>
  )
}

interface HistoryLogoFallbackProps {
  id: HistoryMilestoneId
}

function HistoryLogoFallback({ id }: HistoryLogoFallbackProps) {
  if (id === 'ms-1984') {
    return (
      <FallbackSvg>
        <path
          d="M16 12.4c0-2 1.6-3 1.7-3.1-.9-1.4-2.4-1.6-2.9-1.6-1.2-.1-2.4.7-3 .7-.6 0-1.6-.7-2.6-.7-1.3 0-2.6.8-3.3 2-1.4 2.4-.4 6 1 8 .7 1 1.5 2.1 2.5 2 1 0 1.4-.6 2.6-.6s1.5.6 2.6.6 1.8-1 2.4-2c.8-1.1 1.1-2.2 1.1-2.3-.1 0-2.1-.8-2.1-2.9Z"
          fill="currentColor"
          stroke="none"
        />
        <path
          d="M14.2 6.1c.5-.7 1-1.6.9-2.5-.8 0-1.8.5-2.4 1.2-.5.6-1 1.5-.8 2.4.9.1 1.8-.4 2.3-1.1Z"
          fill="currentColor"
          stroke="none"
        />
      </FallbackSvg>
    )
  }

  if (id === 'ms-1991') {
    return (
      <FallbackSvg>
        <rect x="3" y="4" width="18" height="16" rx="2.5" />
        <path d="M7 9l3.5 3L7 15M13 15h4" />
      </FallbackSvg>
    )
  }

  if (id === 'ms-2005') {
    return (
      <FallbackSvg>
        <circle cx="7" cy="6" r="2" />
        <circle cx="7" cy="18" r="2" />
        <circle cx="17" cy="12" r="2" />
        <path d="M7 8v8M9 6h3a5 5 0 0 1 5 5v-.5" />
      </FallbackSvg>
    )
  }

  if (id === 'ms-2007') {
    return (
      <FallbackSvg>
        <rect x="7.5" y="2.5" width="9" height="19" rx="2" />
        <path d="M10.5 19h3" />
      </FallbackSvg>
    )
  }

  return (
    <FallbackSvg>
      <path
        d="M4 16.5c4.2 2.8 9.6 2.5 14.5-1.7-3 .8-5.7-.2-7.5-2.2 3.6 1.4 7 .4 8.8-2.7-2 1.7-4.7 2.3-7.2 1.5 2.2 1.8 2.5 4.1 1.4 5.9-2.7-1.6-4.8-4.5-5.9-8-.5 3 .6 6.3 2.8 8.3-2.1-.3-4.2-1.4-5.9-3.1Z"
        fill="currentColor"
        stroke="none"
      />
    </FallbackSvg>
  )
}
