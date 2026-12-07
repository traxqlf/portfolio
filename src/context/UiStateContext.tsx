import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'

import {
  UiStateActionsContext,
  UiStateContext,
} from '../hooks/useUiState'
import type {
  ShowcaseProjectState,
  UiState,
  UiStateActions,
  UiStateContextValue,
} from '../hooks/useUiState'

/** Durée d'affichage d'une notification de l'îlot. */
const NOTICE_DURATION_MS = 2200
/**
 * Pas minimal de progression avant de committer un nouvel état (1 % de la
 * scène). L'anneau de l'îlot reste fluide sans re-rendre la navbar à 60 fps.
 */
const PROGRESS_STEP = 0.01

/**
 * État d'interface transverse : îlot contextuel de la navbar et mode
 * Blueprint / X-Ray. Volontairement léger et sans dépendance au routeur.
 */
export function UiStateProvider({ children }: { children: ReactNode }) {
  const [activeShowcaseProject, setActiveShowcaseProject] =
    useState<ShowcaseProjectState | null>(null)
  const [islandNotice, setIslandNotice] = useState<string | null>(null)
  const [isBlueprint, setIsBlueprint] = useState(false)

  const noticeTimer = useRef<number | null>(null)
  const showcaseRef = useRef<ShowcaseProjectState | null>(null)

  // Aucun timer orphelin ne doit survivre au démontage.
  useEffect(() => {
    return () => {
      if (noticeTimer.current !== null) window.clearTimeout(noticeTimer.current)
    }
  }, [])

  const triggerIslandNotice = useCallback((message: string) => {
    // Une nouvelle notification remplace la précédente et relance le délai.
    if (noticeTimer.current !== null) window.clearTimeout(noticeTimer.current)
    setIslandNotice(message)
    noticeTimer.current = window.setTimeout(() => {
      setIslandNotice(null)
      noticeTimer.current = null
    }, NOTICE_DURATION_MS)
  }, [])

  const reportShowcaseProject = useCallback((next: ShowcaseProjectState | null) => {
    const current = showcaseRef.current

    if (next === null) {
      if (current === null) return
      showcaseRef.current = null
      setActiveShowcaseProject(null)
      return
    }

    const isSettled =
      current !== null &&
      current.index === next.index &&
      current.total === next.total &&
      current.title === next.title &&
      Math.abs(current.progress - next.progress) < PROGRESS_STEP

    if (isSettled) return

    showcaseRef.current = next
    setActiveShowcaseProject(next)
  }, [])

  const toggleBlueprint = useCallback(() => setIsBlueprint((enabled) => !enabled), [])

  // Tout le mode Blueprint est piloté par cet attribut (styles dans index.css).
  useEffect(() => {
    const root = document.documentElement
    if (isBlueprint) root.dataset.blueprint = 'true'
    else delete root.dataset.blueprint
  }, [isBlueprint])

  // ⌘I / Ctrl+I bascule le mode, sauf dans un champ de saisie.
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (!(event.metaKey || event.ctrlKey) || event.altKey || event.shiftKey) return
      if (event.key.toLowerCase() !== 'i') return

      const target = event.target
      if (
        target instanceof HTMLElement &&
        target.closest('input, textarea, [contenteditable="true"]')
      ) {
        return
      }

      event.preventDefault()
      setIsBlueprint((enabled) => !enabled)
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  const actions = useMemo<UiStateActions>(
    () => ({ reportShowcaseProject, triggerIslandNotice, toggleBlueprint }),
    [reportShowcaseProject, toggleBlueprint, triggerIslandNotice],
  )

  const state = useMemo<UiState>(
    () => ({ activeShowcaseProject, islandNotice, isBlueprint }),
    [activeShowcaseProject, islandNotice, isBlueprint],
  )

  const value = useMemo<UiStateContextValue>(
    () => ({ ...state, ...actions }),
    [actions, state],
  )

  return (
    <UiStateActionsContext.Provider value={actions}>
      <UiStateContext.Provider value={value}>{children}</UiStateContext.Provider>
    </UiStateActionsContext.Provider>
  )
}
