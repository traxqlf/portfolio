import { createContext, useContext } from 'react'

/** Projet au centre de la scène sticky, tel qu'affiché dans l'îlot de la navbar. */
export interface ShowcaseProjectState {
  /** Position du projet dans la vitrine (0 → total - 1). */
  index: number
  total: number
  title: string
  /** Fraction parcourue à l'intérieur du projet (0 → 1). */
  progress: number
}

export interface UiState {
  activeShowcaseProject: ShowcaseProjectState | null
  /** Notification éphémère affichée dans l'îlot (copie, changement de langue). */
  islandNotice: string | null
  isBlueprint: boolean
}

export interface UiStateActions {
  /**
   * Alimente l'îlot depuis la scène de projets. Les mises à jour de progression
   * sont lissées par le provider : la navbar ne se re-rend pas à chaque frame.
   */
  reportShowcaseProject: (project: ShowcaseProjectState | null) => void
  /** Affiche un message pendant 2,2 s dans l'îlot, puis le retire. */
  triggerIslandNotice: (message: string) => void
  toggleBlueprint: () => void
}

export interface UiStateContextValue extends UiState, UiStateActions {}

/** État + actions : tout ce dont la navbar et le HUD ont besoin. */
export const UiStateContext = createContext<UiStateContextValue | null>(null)

/**
 * Actions seules, exposées par un second contexte de valeur stable : la scène
 * de projets les consomme sans se re-rendre à chaque changement d'état.
 */
export const UiStateActionsContext = createContext<UiStateActions | null>(null)

export function useUiState(): UiStateContextValue {
  const context = useContext(UiStateContext)

  if (!context) {
    throw new Error('useUiState doit être utilisé à l’intérieur de <UiStateProvider>.')
  }

  return context
}

export function useUiStateActions(): UiStateActions {
  const context = useContext(UiStateActionsContext)

  if (!context) {
    throw new Error('useUiStateActions doit être utilisé à l’intérieur de <UiStateProvider>.')
  }

  return context
}
