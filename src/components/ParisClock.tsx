import { useEffect, useState } from 'react'

/** Heure de Paris, indépendante du fuseau de la machine du visiteur. */
const parisClock = new Intl.DateTimeFormat('fr-FR', {
  timeZone: 'Europe/Paris',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
})

/**
 * L'horloge porte son propre état : sa mise à jour chaque seconde ne re-rend
 * plus toute la section contact, ni ses champs de formulaire.
 */
export function ParisClock() {
  const [time, setTime] = useState(() => parisClock.format(new Date()))

  useEffect(() => {
    const interval = window.setInterval(() => setTime(parisClock.format(new Date())), 1000)
    return () => window.clearInterval(interval)
  }, [])

  return <>{time}</>
}
