import { expect, test } from '@playwright/test'

// Fichier temporaire : il doit faire échouer le workflow « Contrôles » pour
// vérifier que la protection de `main` bloque bien la fusion.
test('échec volontaire pour vérifier la protection de main', () => {
  expect('contrôle volontairement en échec').toBe('contrôle réussi')
})
