# 👋 Thibault Reverger — Portfolio

Développeur web et logiciel à Montpellier. Je suis en **BTS SIO SLAM** à Ynov Campus Montpellier, en alternance chez **Moto Axxe**, et je prépare une école d’ingénieurs.

Ce dépôt contient mon portfolio : un site bilingue FR/EN pour présenter mon parcours, mes projets et me contacter.

**En ligne :** [https://thibaultreverger.vercel.app/](https://thibaultreverger.vercel.app/)

---

## 🎯 Mon parcours

- **2025 — BTS SIO SLAM, Ynov Campus Montpellier.** Formation en alternance chez **Moto Axxe**, où je consolide mes bases en développement d’applications.
- **2026 — Des apps en production et une preuve d’ingénierie.** Je mets en ligne quatre applications : **Le Plein.** (PWA React/TypeScript), **PulsePS4** (launcher Tauri/Rust), **cactMD** (éditeur Markdown macOS en SwiftUI) et **Tri Factures** (application macOS et Windows en Python/PyWebView qui trie et contrôle les factures fournisseurs). Pour **Le Plein.**, j’ajoute l’algorithme **Plein malin** (coût réel du plein, détour compris), 13 tests dédiés (36 au total) et une intégration continue GitHub Actions (typage, tests, build).
- **2027+ — Cap École d’Ingénieurs.** Objectif : un diplôme d’ingénieur **CTI** en alternance, spécialisé en logiciel et en IA.

Ce fil conducteur explique le site : je passe du web au natif, et j’aime comprendre ce qui se passe sous l’interface. Je code surtout en **React/TypeScript**, en **Swift/SwiftUI** pour macOS et en **Rust/Tauri** pour le desktop. J’utilise aussi des agents de code IA pour prototyper vite, mais je garde la main sur l’architecture, le typage strict et les finitions.

---

## ✨ Le site en bref

- Terminal interactif avec commandes (`help`, `whoami`, `open pulseps4`…).
- Positionnement CTI dans le premier écran et section « Cap ingénieur » avec deux preuves concrètes : les quatre applications livrées (dont l’algorithme Plein malin testé et sa CI, avec liens directs vers le code, les tests et le workflow) et l’alternance chez Moto Axxe.
- Palette de commandes (`⌘K`), mode Blueprint (`⌘I`), thème clair/sombre et version FR/EN.
- Parcours, quatre projets détaillés, trois notes techniques avec code inline, liens internes et flux RSS, et un bloc contact avec envoi direct, protection anti-spam, modèles de message et canaux de secours (messagerie, Gmail, Outlook, copie).
- Pages mentions légales et politique de confidentialité distinctes, en français et en anglais.
- Dépôts des trois applications liées publiés sous licence MIT, plus le dépôt public Tri Factures, sans fichier de licence.
- Dossier BTS d’une page, téléchargeable en PDF depuis le pied de page.

## 📱 Compatibilité

Base : **iOS 16.2+ / Safari 16.2+**, Chrome 111+, Edge 111+, Firefox 113+.
`color-mix()` fixe ce minimum ; `svh`, `dvh` et `inert` sont pris en charge.
`text-wrap: balance` s'applique à partir de Safari 17.5 et reste ignoré avant,
sans casser la mise en page. La cible est déclarée dans `browserslist`
(`package.json`) et dans `build.target` / `build.cssTarget` de Vite.

## 🚀 Lancer le projet

```bash
npm install
npm run dev       # serveur local
npm run build     # vérifie les types puis construit dist/
npm run lint      # oxlint
npm run cv        # régénère les deux CV PDF (Chrome requis)
npm run bts       # régénère le dossier BTS d’une page (Chrome requis)
npm run preview   # sert dist/
```

Le CV se modifie dans `scripts/cv-source.html` (français) et `scripts/cv-source-en.html` (anglais), avec la feuille commune `scripts/cv.css` : mêmes polices et couleurs que le site. `npm run cv` exporte les deux PDF A4 et refuse un rendu qui dépasse une page. **Les noms de PDF sont stables** : ne pas les renommer, les liens du site pointent dessus. Un QR code en bas de la colonne latérale mène au portfolio.

Les polices sont dans `public/fonts` : le site ne dépend plus de Google Fonts ni de Fontshare. L'export du CV démarre un petit serveur local pour les charger sans blocage `file://`.

### Notes techniques

Les trois notes vivent dans `src/data/notes.ts` (FR/EN), avec leurs métadonnées légères dans `src/data/notesMeta.ts`. Le texte accepte deux notations minimales, sans dépendance Markdown : les liens internes `[libellé](/chemin/)` passent par le routeur React, et le code entre backticks est rendu en `<code>` inline (classe `.inline-code` : la pastille reste d’un seul tenant et descend à la ligne si nécessaire, sans déborder).

Sur l’index, les trois cartes sont empilées sur une colonne sous 768 px, puis alignées sur trois colonnes égales à partir de 768 px. Les métadonnées de date et de lecture passent à la ligne sans laisser de séparateur orphelin.

Sur mobile, les actions clés mesurent au moins 44 px : barre mobile (boutons `size-11`), et contrôles marqués `.tap-target` dans l’en-tête, les retours, le flux RSS, le pied de page, la palette et la modale. Les liens rédigés dans le corps d’un texte gardent l’exception WCAG prévue pour les liens en ligne.

### Dossier BTS

[Thibault-Reverger-Dossier-BTS.pdf](public/Thibault-Reverger-Dossier-BTS.pdf) tient sur une page A4 : besoin, contraintes, planning, veille, tests, résultats, compétences et bilan. Le site le propose aussi dans son pied de page (« Dossier BTS (PDF) » / « BTS dossier (PDF) »).

Sa source est `scripts/bts-source.html` avec `scripts/bts.css`. `npm run bts` exporte le PDF avec Chrome et refuse un rendu qui dépasse une page ; les textes monospace utilisent la pile système (Menlo, Consolas…) pour un rendu stable. `npm run bts:check` vérifie que le PDF correspond toujours à ses sources, et le build bloque un dossier périmé.

## ✅ Contrôles automatiques

Le workflow léger (`.github/workflows/checks.yml`) s’exécute sur chaque push sur
`main` et sur chaque pull request :

1. `npm run og:check` vérifie que le manifeste des cartes Open Graph correspond
   aux sources ;
2. `npm run lint` puis `npm run build` (types, pages FR/EN, études de cas,
   notes, pages légales et flux RSS ; le rendu des cartes Open Graph est sauté
   avec `SKIP_OG=1`, car `og:check` vérifie déjà leur manifeste) ;
3. `npm run seo:check`, `npm run check:html`, `npm run check:links` et
   `npm run test:vercel` contrôlent les métadonnées SEO, le HTML généré, les
   liens et les règles Vercel ;
4. `npm run test:contact` teste la fonction de contact (validation, anti-spam,
   erreurs Resend).

Le workflow complet (`.github/workflows/quality.yml`) tourne après chaque push
sur `main` et à la demande (`workflow_dispatch`). Il installe Chromium et
WebKit, régénère les cartes Open Graph (`npm run og`) et échoue si une carte
(projets ou notes) ou le manifeste a changé, puis construit le site et lance
`npm run test:a11y` (accessibilité, clavier et cibles tactiles) et
`npm run test:quality` (budgets de performance et captures visuelles). Les
cartes commitées sont celles rendues par la CI : un rendu local peut différer
selon la machine.

Le build lance aussi `check-cv`, `check-bts`, `check-seo` (métadonnées, JSON-LD,
sitemap, quatre pages légales en `noindex, follow` et hors sitemap, cartes
1200 × 630) et `check-vercel`. Après Vite, `build-home-html.mjs` pré-rend le
contenu de l’accueil (hero, projets, parcours, cap ingénieur, stack, contact et
pied de page) dans `dist/index.html` et `dist/en/index.html` : Google et les
lecteurs sans JavaScript lisent le texte complet. Le repli utilise des classes
compactes (`ph-*`) et sa propre feuille `scripts/prerender-home.css`, copiée
dans `dist/prerender-home.css` et chargée uniquement sans JavaScript ou en cas
d’échec de React. Elle réutilise les classes et variables de `src/index.css`
(boutons, pastilles, filets, titres, jetons de thème). Quand JavaScript est
disponible, ce repli reste masqué jusqu’au montage de React pour ne pas
dégrader le LCP ni le temps de blocage du fil principal, puis réapparaît si un
script échoue ou si React ne démarre pas. Le build vérifie que chaque classe
`ph-*` du HTML existe dans la feuille. Les captures de projets suivent la classe
`.dark` réellement posée, pas la préférence système : sans JavaScript, elles
restent claires comme la page ; si React échoue en thème sombre, le garde
bascule vers `imageDark`.

Commandes locales :

```bash
npm run lint
npm run og                 # régénère les cartes et le manifeste (Chrome requis)
npm run og:check           # vérifie le manifeste et les cartes
npm run bts:check          # vérifie que le dossier BTS correspond à ses sources
npm run build              # vérifie les types puis construit dist/
npm run check              # Vercel, HTML, liens et manifeste OG
npm run seo:check          # métadonnées, JSON-LD, sitemap et cartes sociales
npm run test:vercel        # règles et redirections Vercel
npm run test:contact       # fonction de contact : validation, anti-spam et erreurs
npm run test:a11y          # axe, clavier et cibles tactiles, après un build
npm run test:quality       # budgets de performance + captures visuelles
npm run test:visual:update # met à jour les captures de référence
```

Les tests d’accessibilité utilisent Playwright et axe-core. Ils couvrent
l’accueil, les quatre études de cas, l’index des notes et la note TBT, les
mentions légales, la politique de confidentialité et la 404, en clair et en
sombre, sur mobile et bureau, puis la palette, la modale, le piège de focus et le
retour du focus. Le bloc contact est aussi contrôlé avec une réponse d’envoi simulée (confirmation, erreur, canaux de secours), sans appel réel à Resend. Des contrôles dédiés vérifient le code inline dans les six notes (FR/EN, sans
débordement à 320 px) et la grille des trois notes (une colonne à 700 px, trois
cartes de même hauteur à 768 px). La vitrine est aussi contrôlée en mouvement
normal et les cibles tactiles mobiles des actions clés — pages, palette et
modale — doivent mesurer au moins 44 px. Une violation WCAG A/AA fait échouer le
workflow Qualité.

```bash
npx playwright install chromium webkit  # une seule fois sur un poste local
npm run build
npm run test:a11y
```

Le contrôle de liens est statique : il lit le HTML généré et les chaînes de
`src/`. Les liens externes sont comptés mais jamais appelés. Les parcours
palette, modale et focus sont automatisés ; les lecteurs d’écran et les liens
externes restent à vérifier à la main. Les captures visuelles échouent au-delà
de 1 % de pixels différents.

## 🧱 Structure

```
api/
  lang.js              redirection de langue
  contact.js           envoi direct du formulaire de contact (Resend)
src/
  components/   sections, terminal, palette, dialogues
  data/         textes FR/EN, projets, parcours, notes, mentions légales
  hooks/        thème, langue, état de l’interface
  index.css     tokens de design (Tailwind v4)
scripts/
  cv.css               styles communs des deux CV
  cv-source.html       source imprimable française (A4)
  cv-source-en.html    source imprimable anglaise (A4)
  build-cv.mjs         export des deux PDF via Chrome
  bts.css              styles du dossier BTS (A4, une page)
  bts-source.html      source imprimable du dossier BTS
  build-bts.mjs        export du PDF du dossier BTS via Chrome
  build-case-html.mjs  pages d’études de cas statiques (FR/EN)
  build-home-html.mjs  pré-rendu de l’accueil dans dist/ (FR/EN)
  prerender-home.css  styles du repli sans JavaScript de l’accueil
  build-note-html.mjs  pages de notes statiques (FR/EN)
  build-legal-html.mjs pages légales statiques (FR/EN)
  build-feed.mjs       flux RSS FR/EN
  build-og.mjs         cartes Open Graph 1200 × 630
  og-manifest.mjs      empreintes des sources des cartes
  check-*.mjs          liens, SEO, CV, dossier BTS, Vercel et cartes OG
public/
  Thibault-Reverger-CV.pdf     CV français téléchargeable (nom stable)
  Thibault-Reverger-CV-EN.pdf  CV anglais (nom stable)
  Thibault-Reverger-Dossier-BTS.pdf  dossier BTS d’une page (nom stable)
  fonts/               Syne, Spline Sans Mono et Ranade, servies par le site
  og/                  cartes Open Graph des projets et des notes
```

## 📈 Mesure

- **Aucune mesure d’audience** : le site ne charge aucun outil de statistiques de
  fréquentation, ne dépose aucun cookie et n’affiche aucun bandeau de consentement.
- **Vercel Speed Insights** : Core Web Vitals des vrais visiteurs, via
  `@vercel/speed-insights`. À activer aussi dans le tableau de bord Vercel
  (projet → Speed Insights → Enable).
- **Search Console** : vérifier le domaine avec la balise HTML fournie par
  Google (emplacement prévu dans `index.html`), puis soumettre
  `https://thibaultreverger.vercel.app/sitemap.xml`.

## 📬 Me contacter

- Email : thibault.reverger28@gmail.com
- GitHub : [@traxqlf](https://github.com/traxqlf)
- Ouvert aux échanges autour d’une alternance en ingénierie logicielle.

### Formulaire de contact (déploiement)

Le bloc contact envoie le message via la fonction Vercel `POST /api/contact`, qui
appelle l’API HTTP de Resend sans SDK. Définissez ces variables serveur dans
Vercel → Settings → Environment Variables (sans préfixe `VITE_`, elles ne
partent jamais dans le bundle client ; voir `.env.example`) :

| Variable | Rôle |
| --- | --- |
| `RESEND_API_KEY` | clé API Resend (obligatoire ; sans elle, la fonction répond `unavailable` et les canaux de secours restent actifs) |
| `CONTACT_TO_EMAIL` | destinataire (défaut : `thibault.reverger28@gmail.com`) |
| `CONTACT_FROM_EMAIL` | expéditeur vérifié dans Resend (défaut : `Portfolio <onboarding@resend.dev>`) |

Avec `onboarding@resend.dev`, Resend n’accepte que l’adresse du compte Resend
comme destinataire. Pour un autre destinataire ou votre propre domaine, vérifiez
le domaine dans Resend et renseignez `CONTACT_FROM_EMAIL`. Le message part en
texte brut, avec le sujet préfixé `[Portfolio]` et `Reply-To` si le visiteur a
laissé son adresse.

Protections dans `api/contact.js` : même origine, JSON uniquement, corps limité à
32 Ko, champ leurre `website`, délai minimal de 1,2 s après l’ouverture du
formulaire, validation des champs (message de 10 à 5 000 caractères, 5 liens
maximum), quota en mémoire de 5 envois par IP sur 10 minutes (par instance de
fonction) et erreurs génériques sans journaliser le message. En cas d’échec, le
bloc propose toujours la messagerie, Gmail, Outlook et la copie du brouillon.

`npm run dev` ne sert que le site (Vite) et pas `/api/contact` : pour tester un
envoi réel en local, utilisez la CLI Vercel (`vercel dev`) avec ces variables
dans l’environnement.
