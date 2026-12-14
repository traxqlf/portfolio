import { readdirSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

/** Racine du dépôt, partagée par le générateur et le contrôle de fraîcheur. */
export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

/** Une entrée par langue : source imprimable et PDF public. */
export const cvJobs = [
  {
    label: 'français',
    source: 'scripts/cv-source.html',
    output: 'public/Thibault-Reverger-CV.pdf',
  },
  {
    label: 'anglais',
    source: 'scripts/cv-source-en.html',
    output: 'public/Thibault-Reverger-CV-EN.pdf',
  },
]

/** Le QR imprimé renvoie toujours vers la version publiée du portfolio. */
export const qrJobs = [
  {
    label: 'français',
    output: 'scripts/cv-qr.png',
    url: 'https://thibaultreverger.vercel.app',
  },
  {
    label: 'anglais',
    output: 'scripts/cv-qr-en.png',
    url: 'https://thibaultreverger.vercel.app/en/',
  },
]

/** Toutes les polices auto-hébergées peuvent modifier la mise en page du CV. */
const fontFiles = readdirSync(path.join(root, 'public/fonts'), {
  recursive: true,
  withFileTypes: true,
})
  .filter((entry) => entry.isFile() && /\.(woff2?|css)$/i.test(entry.name))
  .map((entry) => path.relative(root, path.join(entry.parentPath, entry.name)))
  .sort()

/**
 * Sources d'impression prises en compte par l'empreinte : contenu, styles, QR
 * générés et polices. Un commentaire dans un script de build ne périme donc
 * pas le CV ; seule une modification visible dans le PDF le fait.
 */
export const sourceFiles = [
  'scripts/cv.css',
  'scripts/cv-source.html',
  'scripts/cv-source-en.html',
  ...qrJobs.map((job) => job.output),
  ...fontFiles,
].sort()

export const manifestFile = 'scripts/cv-manifest.json'
