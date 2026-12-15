import { findNoteMeta } from './notesMeta.ts'
import type { Locale } from './portfolio'
import type { NoteId, NoteMeta } from './notesMeta.ts'

/**
 * Notes techniques : trois retours d'expérience longs, dans les deux langues.
 * Le texte accepte des liens internes au format `[libellé](/chemin/)` et du
 * code inline entre backticks, rendus par `NotesPage`. Aucune dépendance
 * Markdown n'est nécessaire.
 *
 * Ce module contient le texte complet et n'est importé que par la page des
 * notes, chargée à la demande. Les métadonnées légères vivent dans
 * `notesMeta.ts`.
 */

export interface NoteSection {
  title: string
  paragraphs: string[]
  bullets?: string[]
  /** Extrait de configuration ou de code, affiché tel quel. */
  code?: { label: string; content: string }
}

export interface Note extends NoteMeta {
  intro: string
  sections: NoteSection[]
}

const noteContent: Record<
  Locale,
  Record<NoteId, { intro: string; sections: NoteSection[] }>
> = {
  fr: {
    'tbt-mobile': {
      intro:
        'Un portfolio animé reste un site. Sur un téléphone d’entrée de gamme, chaque ressort de Framer Motion et chaque section montée trop tôt devient une longue tâche. J’ai donc traité le TBT comme un budget de build, pas comme une impression visuelle.',
      sections: [
        {
          title: 'Le problème : un budget invisible',
          paragraphs: [
            'Le TBT, ou Total Blocking Time, additionne les portions de longues tâches qui dépassent 50 ms entre le premier rendu et l’interactivité. Il ne se voit pas à l’œil. Il se sent : un menu qui répond en retard, une modale qui arrive après le clic, un défilement qui saccade.',
            'Le budget du projet est fixé à 200 ms de TBT, 2,5 s de LCP et 0,1 de CLS, sur un profil proche de Lighthouse mobile : processeur bridé 4×, réseau « Slow 4G » à 1,6 Mbit/s et 150 ms de latence. Trois passages par page, puis la médiane. Le test vit dans `tests/quality/perf.spec.ts` et tourne avec les autres contrôles de qualité.',
          ],
        },
        {
          title: 'Mesurer avant de couper',
          paragraphs: [
            'Sans mesure, on supprime l’animation la plus visible et on garde le vrai coût. Le test mesure trois pages sur mobile : l’accueil FR, l’accueil EN et la fiche Le Plein. À chaque passage, il attend quatre secondes après le chargement, puis additionne les longues tâches qui commencent après le premier rendu. Les médianes relevées le 15 décembre 2026 restent sous les budgets : LCP entre 2,0 et 2,2 s, TBT sous 50 ms, CLS à 0.',
            'Ce test ne remplace pas une mesure sur un vrai téléphone. Il donne un garde-fou reproductible dans l’intégration continue : chaque nouvelle image ou animation qui allonge une tâche fait monter la médiane.',
          ],
          bullets: [
            'Le TBT se mesure après le premier rendu. Charger moins de JavaScript aide, mais monter moins de composants aide autant.',
            'Un chiffre isolé ne prouve rien. Trois passages et une médiane éliminent les pics de la machine de test.',
            'Le LCP et le TBT ont des causes différentes. Optimiser l’un ne corrige pas l’autre.',
          ],
        },
        {
          title: 'Ce qui a réellement réduit le travail',
          paragraphs: [
            'Trois découpages ont eu le plus d’effet. D’abord, React, Framer Motion et les icônes sortent du bundle applicatif dans des fichiers stables, mis en cache séparément. Ensuite, les sections basses ne sont montées qu’à l’approche du viewport : la scène de projets, la frise et les compétences n’exécutent pas leurs ressorts au chargement. Enfin, les visuels décoratifs et les captures sous la ligne de flottaison restent légers ou différés.',
            'Les images sont servies en WebP avec plusieurs largeurs et un attribut `sizes` qui plafonne la densité sur mobile. La capture d’une fiche ne télécharge pas la variante 1170 px sur un écran de 390 px. Le préchargement au survol ou au focus prépare la fiche suivante sans bloquer le premier écran.',
          ],
          code: {
            label: 'tests/quality/perf.spec.ts — le budget',
            content: "const BUDGETS = { lcp: 2500, tbt: 200, cls: 0.1 }\nconst RUNS = 3\n// 4× CPU, 1,6 Mbit/s, 150 ms de latence",
          },
        },
        {
          title: 'Les compromis assumés',
          paragraphs: [
            'Réduire le TBT ne veut pas dire supprimer le mouvement. Le site respecte `prefers-reduced-motion` et garde les transitions utiles : l’ouverture d’une modale, le changement de thème, le retour du focus. Les animations purement décoratives passent après le contenu.',
            'Le découpage a un coût de complexité : plusieurs fichiers, des chemins de chargement différents, et un test qui doit rester stable. C’est un choix à long terme : le budget protège les prochaines fonctionnalités, au lieu de les laisser ajouter des longues tâches sans garde-fou.',
          ],
        },
        {
          title: 'Ce qui reste à faire',
          paragraphs: [
            'Le test tourne dans Chromium bridé, pas sur un vrai téléphone d’entrée de gamme. Le profil 4× est une approximation. Le TTFB de production, lui, dépend de l’hébergeur et du cache : c’est la prochaine piste pour le LCP, avec [la note sur la CSP](/notes/csp/).',
            'La leçon transférable : un budget chiffré, un profil reproductible et une médiane valent mieux qu’une capture Lighthouse isolée. Le budget devient une décision d’architecture, pas une chasse au score.',
          ],
        },
      ],
    },
    csp: {
      intro:
        'Une Content Security Policy utile n’est pas une ligne copiée dans un en-tête. C’est un inventaire de tout ce que la page charge, puis une décision pour chaque origine. La première version stricte a cassé les logos, les polices et l’analytics. La version finale est plus petite, plus locale, et vérifiée au build.',
      sections: [
        {
          title: 'Partir de ce qui casse',
          paragraphs: [
            'La politique initiale était simple : `default-src \'self\'`. Elle a révélé trois dépendances cachées. Les logos venaient de Wikimedia, les polices de Google, et l’analytics d’Umami. Chaque domaine ajouté à la hâte aurait annulé l’intérêt de la politique.',
            'Le choix a été de rapatrier ce qui peut l’être. Les cinq logos utilisés sont copiés en SVG dans `public/logos/`. Les polices sont auto-hébergées et préchargées. Umami reste le seul service tiers, avec deux origines explicites : le script et la collecte.',
          ],
        },
        {
          title: 'La politique finale',
          paragraphs: [
            'Le reste est fermé par défaut. Les cadres sont interdits, les objets aussi, et la base ne peut pas être détournée. `form-action` limite les envois, `frame-ancestors` empêche l’intégration dans une iframe, et `upgrade-insecure-requests` force HTTPS.',
            'Deux exceptions restent, et il faut les nommer. `script-src` garde `\'unsafe-inline\'` pour le script de thème qui s’exécute avant le premier rendu et pour les données JSON-LD. `style-src` garde la même exception parce que Framer Motion écrit des styles inline pendant les transitions.',
          ],
          code: {
            label: 'vercel.json — l’en-tête',
            content:
              "default-src 'self'; script-src 'self' 'unsafe-inline' https://cloud.umami.is; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https://gateway.umami.is; font-src 'self'; connect-src 'self' https://gateway.umami.is https://cloud.umami.is; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; upgrade-insecure-requests",
          },
        },
        {
          title: 'Vérifier, pas seulement déclarer',
          paragraphs: [
            'Un contrôle de build relit la politique et refuse le retour d’un domaine interdit, notamment `upload.wikimedia.org`. Il vérifie chaque directive attendue et refuse une seconde règle globale ou une directive dupliquée. En production, Vercel applique l’en-tête à chaque réponse.',
            'Les captures de référence échouent si la mise en page change de plus de 1 % des pixels. Elles ne lisent pas la console du navigateur : une ressource bloquée se vérifie encore à la main, et le serveur de prévisualisation local ne pose pas l’en-tête CSP. Le contrôle de build reste la garantie automatique.',
          ],
          bullets: [
            'Chaque origine autorisée doit avoir une raison écrite.',
            'Les ressources critiques se servent depuis le même domaine.',
            'Une politique jamais chargée dans un navigateur est une intention, pas une garantie.',
          ],
        },
        {
          title: 'Ce que la CSP ne règle pas',
          paragraphs: [
            '`\'unsafe-inline\'` reste une faiblesse. Un nonce demanderait un serveur qui génère chaque réponse ; le site est statique. Un hash pour le script de thème est possible, mais il doit rester synchronisé avec l’en-tête à chaque modification. C’est un chantier séparé, avec un vrai risque de régression silencieuse.',
            'La politique ne remplace pas la validation des données ni la mise à jour des dépendances. Elle réduit la surface d’exécution : c’est déjà beaucoup. La suite naturelle est de retirer l’exception de style en isolant les animations, puis de hasher le script de thème. Le [projet Le Plein](/projets/le-plein/) applique la même logique de chargement à la demande : Leaflet n’y est chargé qu’au moment où la carte devient utile.',
          ],
        },
        {
          title: 'La leçon',
          paragraphs: [
            'Une CSP se construit par retrait, pas par ajout. On part de ce qui est indispensable, on rapatrie le reste, et on documente chaque exception. La politique devient alors une contrainte de conception : elle empêche d’ajouter un script tiers sans décision explicite. C’est exactement l’objectif à long terme.',
            'La même méthode s’applique à [l’accessibilité](/notes/accessibilite/) : mesurer, corriger la cause, puis garder un contrôle automatique pour éviter le retour en arrière.',
          ],
        },
      ],
    },
    accessibilite: {
      intro:
        'L’accessibilité se joue dans les détails d’interaction. Un lien bien nommé ne sert à rien si le focus reste derrière une modale. Un contraste correct ne suffit pas si le dock couvre le texte au défilement. J’ai traité ces cas comme des bugs, avec une reproduction et un contrôle.',
      sections: [
        {
          title: 'Le clavier d’abord',
          paragraphs: [
            'La première correction est un lien d’évitement vers le contenu principal. Il est masqué visuellement, puis visible au premier Tab. La page de fiche et la page 404 ont le même point d’entrée.',
            'La deuxième concerne les surfaces modales. La modale de projet et la palette de commandes piègent le focus, se ferment sur Échap et rendent le focus au déclencheur. Le reste de la page devient `inert` : il ne reçoit ni clic ni Tab. Deux dialogues ne se superposent jamais.',
          ],
        },
        {
          title: 'Le focus ne doit pas se perdre',
          paragraphs: [
            'Après une navigation React, le focus part sur le `main` de la nouvelle page, sans provoquer de défilement. Le lecteur d’écran annonce le nouveau contexte, et le clavier continue au bon endroit.',
            'Le dock flottant disparaît quand on descend pour ne pas couvrir le texte. Il sort aussi de l’ordre de tabulation avec `inert`, au lieu de rester focusable hors écran. La zone de défilement réserve la hauteur de l’en-tête avec `scroll-padding-top` : une ancre n’arrive plus sous la barre fixe.',
          ],
          bullets: [
            'Le focus visible est conservé sur tous les contrôles, y compris les boutons d’icône.',
            'Les contrôles marqués `tap-target` font au moins 44 px sur un écran tactile.',
            'Le grain et les traits décoratifs sont masqués aux technologies d’assistance.',
          ],
        },
        {
          title: 'Le zoom et le mouvement',
          paragraphs: [
            'Les tests couvrent deux largeurs : 390 px sur mobile et 1 280 px sur bureau. Les grilles passent à une colonne, les titres ne débordent pas, et le dock reste utilisable. Un contrôle automatique à 200 % de zoom n’existe pas encore : il reste à faire à la main.',
            'Les animations respectent `prefers-reduced-motion`. Le fil de lecture, les ressorts du dock et les transitions de modale se désactivent ou se raccourcissent. Le contenu reste identique : seule la mise en scène change.',
          ],
        },
        {
          title: 'Les contrôles qui protègent',
          paragraphs: [
            'Une suite Playwright charge les pages clés et exécute axe-core. Toute violation WCAG A/AA fait échouer la suite. Douze captures de référence couvrent le clair et le sombre, sur bureau et sur mobile, pour repérer une régression visuelle au-delà de 1 % des pixels. Le budget de performance vérifie aussi que l’accessibilité ne se paie pas en vitesse.',
            'Ces contrôles ne remplacent pas un parcours humain. Ils attrapent les oublis répétitifs : un bouton sans nom, un contraste insuffisant, un ordre de titres incohérent.',
          ],
        },
        {
          title: 'Ce qui reste imparfait',
          paragraphs: [
            'Il n’y a pas eu de test avec un lecteur d’écran physique ni sur un vrai téléphone. Les parcours au clavier sont vérifiés dans Chromium, et la fiche projet aussi dans WebKit. Un test à 200 % de zoom et un test avec VoiceOver ou NVDA restent nécessaires pour valider le zoom, les annonces et le rythme de navigation.',
            'Le dock masqué au défilement est un compromis : il libère la lecture, mais il faut remonter pour le retrouver. Le lien d’évitement et les raccourcis clavier compensent en partie. La prochaine étape est un test utilisateur, pas un nouvel attribut ARIA.',
            'La démarche est la même que pour [le TBT mobile](/notes/tbt-mobile/) : reproduire, mesurer, corriger la cause, puis garder un contrôle. Le [projet Le Plein](/projets/le-plein/) et [l’AutoClicker](/projets/trxqlf-autoclicker/) servent de cas concrets pour ces parcours.',
          ],
        },
      ],
    },
  },
  en: {
    'tbt-mobile': {
      intro:
        'An animated portfolio is still a website. On a low-end phone, every Framer Motion spring and every section mounted too early becomes a long task. So I treated TBT as a build budget, not a visual impression.',
      sections: [
        {
          title: 'The problem: an invisible budget',
          paragraphs: [
            'Total Blocking Time adds up the parts of long tasks above 50 ms between first paint and interactivity. You cannot see it. You feel it: a menu that answers late, a modal that arrives after the click, a scroll that stutters.',
            'The project budget is 200 ms of TBT, 2.5 s of LCP and 0.1 of CLS, on a profile close to Lighthouse mobile: 4× CPU throttle, “Slow 4G” at 1.6 Mbit/s and 150 ms latency. Three runs per page, then the median. The test lives in `tests/quality/perf.spec.ts` and runs with the other quality checks.',
          ],
        },
        {
          title: 'Measure before cutting',
          paragraphs: [
            'Without measurement, you remove the most visible animation and keep the real cost. The test measures three mobile pages: the FR home, the EN home and the Le Plein case study. On each run it waits four seconds after load, then adds up the long tasks that start after first paint. The medians measured on 15 December 2026 stay under budget: LCP between 2.0 and 2.2 s, TBT under 50 ms, CLS at 0.',
            'This test does not replace a real phone measurement. It gives a reproducible guardrail in continuous integration: every new image or animation that lengthens a task raises the median.',
          ],
          bullets: [
            'TBT is measured after first paint. Loading less JavaScript helps, but mounting fewer components helps just as much.',
            'One number proves nothing. Three runs and a median remove machine spikes.',
            'LCP and TBT have different causes. Optimising one does not fix the other.',
          ],
        },
        {
          title: 'What actually reduced the work',
          paragraphs: [
            'Three splits had the most effect. First, React, Framer Motion and icons move out of the app bundle into stable files cached separately. Second, lower sections mount only near the viewport: the project stage, the timeline and the skills do not run their springs on load. Third, decorative visuals and below-the-fold screenshots stay light or deferred.',
            'Images are served as WebP with several widths and a `sizes` attribute that caps density on mobile. A case study cover does not download the 1170 px variant on a 390 px screen. Preloading on hover or focus prepares the next page without blocking the first screen.',
          ],
          code: {
            label: 'tests/quality/perf.spec.ts — the budget',
            content: "const BUDGETS = { lcp: 2500, tbt: 200, cls: 0.1 }\nconst RUNS = 3\n// 4× CPU, 1.6 Mbit/s, 150 ms latency",
          },
        },
        {
          title: 'The trade-offs',
          paragraphs: [
            'Lower TBT does not mean removing motion. The site respects `prefers-reduced-motion` and keeps useful transitions: opening a modal, switching themes, returning focus. Purely decorative animation comes after content.',
            'Splitting has a complexity cost: several files, different load paths, and a test that must stay stable. It is a long-term choice: the budget protects future features instead of letting them add long tasks without a guardrail.',
          ],
        },
        {
          title: 'What is left',
          paragraphs: [
            'The test runs in throttled Chromium, not on a real low-end phone. The 4× profile is an approximation. Production TTFB depends on the host and the cache: that is the next LCP lead, with [the CSP note](/en/notes/csp/).',
            'The transferable lesson: a numeric budget, a reproducible profile and a median beat an isolated Lighthouse screenshot. The budget becomes an architecture decision, not a score chase.',
          ],
        },
      ],
    },
    csp: {
      intro:
        'A useful Content Security Policy is not a line copied into a header. It is an inventory of everything the page loads, then a decision for each origin. The first strict version broke logos, fonts and analytics. The final one is smaller, more local, and checked at build time.',
      sections: [
        {
          title: 'Start with what breaks',
          paragraphs: [
            'The initial policy was simple: `default-src \'self\'`. It exposed three hidden dependencies. Logos came from Wikimedia, fonts from Google, and analytics from Umami. Every domain added in a hurry would have defeated the purpose.',
            'The choice was to bring back what could be local. The five logos in use are copied as SVG into `public/logos/`. Fonts are self-hosted and preloaded. Umami remains the only third party, with two explicit origins: the script and the collection endpoint.',
          ],
        },
        {
          title: 'The final policy',
          paragraphs: [
            'Everything else is closed by default. Frames are forbidden, so are objects, and the base URL cannot be hijacked. `form-action` limits submissions, `frame-ancestors` blocks embedding, and `upgrade-insecure-requests` forces HTTPS.',
            'Two exceptions remain, and they must be named. `script-src` keeps `\'unsafe-inline\'` for the theme script that runs before first paint and for JSON-LD data. `style-src` keeps the same exception because Framer Motion writes inline styles during transitions.',
          ],
          code: {
            label: 'vercel.json — the header',
            content:
              "default-src 'self'; script-src 'self' 'unsafe-inline' https://cloud.umami.is; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https://gateway.umami.is; font-src 'self'; connect-src 'self' https://gateway.umami.is https://cloud.umami.is; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; upgrade-insecure-requests",
          },
        },
        {
          title: 'Verify, do not just declare',
          paragraphs: [
            'A build check reads the policy and rejects the return of a forbidden domain, especially `upload.wikimedia.org`. It checks each expected directive and rejects a second global rule or a duplicate directive. In production, Vercel applies the header to every response.',
            'Reference screenshots fail if the layout changes by more than 1% of pixels. They do not read the browser console: a blocked resource is still checked by hand, and the local preview server does not send the CSP header. The build check remains the automated guarantee.',
          ],
          bullets: [
            'Every allowed origin needs a written reason.',
            'Critical assets are served from the same domain.',
            'A policy never loaded in a browser is an intention, not a guarantee.',
          ],
        },
        {
          title: 'What the CSP does not fix',
          paragraphs: [
            '`\'unsafe-inline\'` is still a weakness. A nonce would need a server that generates each response; the site is static. A hash for the theme script is possible, but it must stay in sync with the header on every change. That is a separate project with a real risk of silent regression.',
            'The policy does not replace input validation or dependency updates. It reduces the execution surface: that is already a lot. The natural next step is to remove the style exception by isolating animations, then hash the theme script. [Le Plein](/en/projects/le-plein/) applies the same on-demand loading logic: Leaflet loads only when the map becomes useful.',
          ],
        },
        {
          title: 'The lesson',
          paragraphs: [
            'A CSP is built by removal, not addition. Start with what is essential, bring the rest local, and document every exception. The policy then becomes a design constraint: it stops a third-party script from being added without an explicit decision. That is the long-term point.',
            'The same method applies to [accessibility](/en/notes/accessibilite/): reproduce, measure, fix the cause, then keep an automated check to prevent a regression.',
          ],
        },
      ],
    },
    accessibilite: {
      intro:
        'Accessibility lives in interaction details. A well-named link is useless if focus stays behind a modal. Good contrast is not enough if the dock covers the text while scrolling. I treated these cases as bugs, with a reproduction and a check.',
      sections: [
        {
          title: 'Keyboard first',
          paragraphs: [
            'The first fix is a skip link to the main content. It is visually hidden, then appears on the first Tab. The case study page and the 404 page have the same entry point.',
            'The second is modal surfaces. The project modal and the command palette trap focus, close on Escape and return focus to the trigger. The rest of the page becomes `inert`: it receives no click and no Tab. Two dialogs never stack.',
          ],
        },
        {
          title: 'Focus must not get lost',
          paragraphs: [
            'After a React navigation, focus moves to the new page `main`, without scrolling. The screen reader announces the new context, and the keyboard continues in the right place.',
            'The floating dock hides when scrolling down so it does not cover text. It also leaves the tab order with `inert`, instead of staying focusable off screen. The scroll container reserves the header height with `scroll-padding-top`: an anchor no longer lands under the fixed bar.',
          ],
          bullets: [
            'Visible focus is kept on every control, including icon buttons.',
            'Controls marked `tap-target` are at least 44 px on a touch screen.',
            'Grain and decorative lines are hidden from assistive technology.',
          ],
        },
        {
          title: 'Zoom and motion',
          paragraphs: [
            'Tests cover two widths: 390 px on mobile and 1,280 px on desktop. Grids collapse to one column, headings do not overflow, and the dock remains usable. There is no automated 200% zoom check yet: it still has to be done by hand.',
            'Animations respect `prefers-reduced-motion`. The reading line, dock springs and modal transitions turn off or shorten. Content stays the same: only the staging changes.',
          ],
        },
        {
          title: 'The checks that protect it',
          paragraphs: [
            'A Playwright suite loads key pages and runs axe-core. Any WCAG A/AA violation fails the suite. Twelve reference screenshots cover light and dark, desktop and mobile, to catch a visual regression beyond 1% of pixels. The performance budget also checks that accessibility is not paid for in speed.',
            'These checks do not replace a human walkthrough. They catch repetitive omissions: a button without a name, insufficient contrast, an incoherent heading order.',
          ],
        },
        {
          title: 'What is still imperfect',
          paragraphs: [
            'There was no test with a physical screen reader or a real phone. Keyboard paths are checked in Chromium, and the case study also in WebKit. A 200% zoom test and a test with VoiceOver or NVDA are still needed to validate zoom, announcements and navigation rhythm.',
            'The dock hiding on scroll is a trade-off: it frees reading space, but you must scroll up to find it again. The skip link and keyboard shortcuts partly compensate. The next step is a user test, not another ARIA attribute.',
            'The approach is the same as for [mobile TBT](/en/notes/tbt-mobile/): reproduce, measure, fix the cause, then keep a check. [Le Plein](/en/projects/le-plein/) and [AutoClicker](/en/projects/trxqlf-autoclicker/) are concrete cases for these paths.',
          ],
        },
      ],
    },
  },
}

/** Retrouve une note par son identifiant, dans la langue active. */
export function findNote(id: string, locale: Locale): Note | undefined {
  const meta = findNoteMeta(id, locale)
  if (!meta) return undefined
  return { ...meta, ...noteContent[locale][meta.id] }
}
