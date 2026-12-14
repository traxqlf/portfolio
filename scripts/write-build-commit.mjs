import { execFileSync } from 'node:child_process'
import { writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

/*
 * Écrit le commit déployé dans `dist/build-commit.txt`.
 *
 * Le contrôle de production attend ce fichier avant de lancer ses vérifications.
 * Il évite de tester l'ancien déploiement quand Vercel construit encore le nouveau.
 * Sur Vercel, `VERCEL_GIT_COMMIT_SHA` est la source fiable ; en CI, `GITHUB_SHA` ;
 * en local, le commit courant.
 */

const root = fileURLToPath(new URL('..', import.meta.url))

function localCommit() {
  try {
    return execFileSync('git', ['rev-parse', 'HEAD'], {
      cwd: root,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim()
  } catch {
    return ''
  }
}

const commit = (
  process.env.VERCEL_GIT_COMMIT_SHA ||
  process.env.GITHUB_SHA ||
  localCommit()
).trim()

if (!commit) {
  console.error('BUILD: impossible de déterminer le commit déployé')
  process.exitCode = 1
} else {
  writeFileSync(new URL('../dist/build-commit.txt', import.meta.url), `${commit}\n`)
  console.log(`BUILD: commit ${commit} écrit dans dist/build-commit.txt`)
}
