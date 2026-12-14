import { expect, test } from '@playwright/test'

// Fichier temporaire : il doit passer pour vérifier le chemin positif de la
// protection de `main`.
test('contrôle volontairement réussi pour la protection de main', () => {
  expect('contrôle réussi').toBe('contrôle réussi')
})
