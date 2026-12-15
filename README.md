# 👋 Thibault Reverger — Portfolio

Développeur web et logiciel à Montpellier. Je suis en **BTS SIO SLAM** à Ynov Campus Montpellier, en alternance chez **Moto Axxe**, et je prépare une école d’ingénieurs.

Ce dépôt contient mon portfolio : un site bilingue FR/EN pour présenter mon parcours, mes projets et me contacter.

**En ligne :** [https://thibaultreverger.vercel.app/](https://thibaultreverger.vercel.app/)

---

## 🎯 Mon parcours

- **2025 — BTS SIO SLAM, Ynov Campus Montpellier.** Formation en alternance chez **Moto Axxe**, où je consolide mes bases en développement d’applications.
- **2026 — Des apps en production.** Je mets en ligne quatre projets : **Le Plein.** (PWA React/TypeScript), **PulsePS4** (launcher Tauri/Rust), **cactMD** et **trxqlf AutoClicker** (apps macOS en SwiftUI).
- **2027+ — Cap École d’Ingénieurs.** Objectif : un diplôme d’ingénieur **CTI** en alternance, spécialisé en logiciel et en IA.

Ce fil conducteur explique le site : je passe du web au natif, et j’aime comprendre ce qui se passe sous l’interface. Je code surtout en **React/TypeScript**, en **Swift/SwiftUI** pour macOS et en **Rust/Tauri** pour le desktop. J’utilise aussi des agents de code IA pour prototyper vite, mais je garde la main sur l’architecture, le typage strict et les finitions.

---

## ✨ Le site en bref

- Terminal interactif avec commandes (`help`, `whoami`, `open pulseps4`…).
- Palette de commandes (`⌘K`), mode Blueprint (`⌘I`), thème clair/sombre et version FR/EN.
- Parcours, quatre projets détaillés et un formulaire de contact avec modèles de message.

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
npm run preview   # sert dist/
```

Le CV se modifie dans `scripts/cv-source.html` (français) et `scripts/cv-source-en.html` (anglais), avec la feuille commune `scripts/cv.css` : mêmes polices et couleurs que le site. `npm run cv` exporte les deux PDF A4 et refuse un rendu qui dépasse une page. **Les noms de PDF sont stables** : ne pas les renommer, les liens du site pointent dessus. Un QR code en bas de la colonne latérale mène au portfolio.

Les polices sont dans `public/fonts` : le site ne dépend plus de Google Fonts ni de Fontshare. L'export du CV démarre un petit serveur local pour les charger sans blocage `file://`.

## ✅ Contrôles automatiques

La CI (`.github/workflows/checks.yml`) lance `npm run lint`, `npm run build`,
`npm run check:html`, `npm run check:links` et `npm run test:a11y` sur chaque
push sur `main` et sur chaque pull request.

```bash
npm run check:html   # valide le HTML généré dans dist/
npm run check:links  # vérifie les liens internes, routes, assets et ancres
npm run check        # les deux contrôles
npm run test:a11y    # axe + clavier, après un build
```

Les tests d’accessibilité utilisent Playwright et axe-core. Ils couvrent
l’accueil, une étude de cas et la 404, en clair et en sombre, sur mobile et
bureau, puis la palette, la modale, le piège de focus et le retour du focus.
La vitrine est aussi contrôlée en mouvement normal. Une violation WCAG A/AA
fait échouer la CI.

```bash
npx playwright install chromium  # une seule fois sur un poste local
npm run build
npm run test:a11y
```

Le contrôle de liens est statique : il lit le HTML généré et les chaînes de
`src/`. Les liens externes sont comptés mais jamais appelés. Les parcours
palette, modale et focus sont automatisés ; les lecteurs d’écran et les liens
externes restent à vérifier à la main.

## 🧱 Structure

```
src/
  components/   sections, terminal, palette, dialogues
  data/         textes FR/EN, projets, parcours
  hooks/        thème, langue, état de l’interface
  index.css     tokens de design (Tailwind v4)
scripts/
  cv.css             styles communs des deux CV
  cv-source.html     source imprimable française (A4)
  cv-source-en.html  source imprimable anglaise (A4)
  build-cv.mjs       export des deux PDF via Chrome
public/
  Thibault-Reverger-CV.pdf     CV français téléchargeable (nom stable)
  Thibault-Reverger-CV-EN.pdf  CV anglais (nom stable)
  fonts/             Syne, Spline Sans Mono et Ranade, servies par le site
```

## 📈 Mesure

- **Umami Cloud** : pages vues, 404, erreurs, et quatre événements de conversion —
  `project-open`, `cv-download`, `contact` (copie de l’adresse ou client mail) et
  `language-change`.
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
