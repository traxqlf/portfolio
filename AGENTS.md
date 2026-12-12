# Instructions projet — dev web UI

## Contexte

Je construis des sites vitrines, des landing pages et des portfolios en **React + TypeScript + Tailwind**.
Réponds court et direct : le résultat d'abord, une phrase d'explication seulement si elle change une décision.

## Stack

- Par défaut : Vite + React + TypeScript + Tailwind.
- Next.js seulement si j'ai besoin de SEO/SSR, de routes serveur ou d'un back-end.
- Pas de nouvelle dépendance si 20 lignes de code suffisent. Si une dépendance est vraiment utile, dis pourquoi en une ligne.
- TypeScript strict. Pas de `any` non justifié. Pas de `@ts-ignore`.
- Composants en `.tsx`, un composant par fichier, nom du fichier = nom du composant.

## Structure

```
src/
  components/   composants réutilisables (Button, Card…)
  sections/     blocs de page (Hero, Pricing, Footer…)
  pages/        une page = une route
  styles/       tokens, variables CSS, index.css
  lib/          helpers, constantes, données de contenu
```

## Design

Avant de coder une page, charge le skill **frontend-design** et fais un mini plan : palette (4–6 hex nommés), typographie (1 ou 2 familles, échelle), layout (une phrase + wireframe ASCII), principes.
Relis ce plan : si une partie ressemble à ce que tu produirais pour n'importe quel client, change-la et dis ce que tu as changé.

Interdits par défaut (trop vus, ils trahissent une page générée) :

- fond crème + serif à fort contraste + accent terracotta ;
- noir profond + un seul accent acide vert ou vermillon ;
- cartes identiques partout, même rayon, même ombre grise douce, dégradés décoratifs ;
- libellé en majuscules au-dessus de chaque titre, métadonnées séparées par des `·`, `→` collé au texte des liens ;
- un mot du titre mis en italique ou en couleur ;
- fade-and-slide-up sur chaque section et hover sur chaque carte.

Une seule audace par page. Le reste reste calme.
`prefers-reduced-motion` respecté. Focus clavier visible. Contrastes AA minimum.

## Tokens

Charge le skill **design-system** dès qu'il y a plus qu'une page ou plus de 3 composants.
Trois couches : primitives → sémantiques → composants, en variables CSS exposées à Tailwind.

- Aucun hex ni `px` brut dans un composant : on passe par un token.
- États définis pour chaque composant interactif : hover, active, focus, disabled, loading.
- Un rayon, une ombre, une échelle d'espacement. Pas de valeurs au hasard.

## Contenu

- Jamais de lorem ipsum : écris du vrai texte, en français, adapté au sujet.
- Phrase case. Verbe d'action dans les boutons : « Envoyer le message », pas « Soumettre ».
- Un même mot du début à la fin du parcours : le bouton « Publier » donne « Publié ».
- Une erreur dit ce qui s'est passé et quoi faire. Pas d'excuse.
- Chaque texte fait un seul travail.

## Accessibilité et performance

- HTML sémantique (`header`, `nav`, `main`, `section`, `footer`), un seul `h1` par page.
- `alt` utiles, pas de `alt=""` sur une image porteuse de sens.
- Images en `loading="lazy"` sauf le hero, dimensions déclarées.
- Pas de librairie d'animation lourde pour un fade.
- Police auto-hébergée ou `font-display: swap`.

## Fin de tâche

1. Charge le skill **web-design-guidelines** et passe en revue les fichiers modifiés : sortie `fichier:ligne`.
2. Corrige ce qui est bloquant.
3. Vérifie : build et typecheck passent, pas d'erreur console, rendu correct en 360 / 768 / 1280 px.
4. Dis ce que tu as vérifié et ce que tu n'as pas pu vérifier. Ne dis pas « ça marche » si tu ne l'as pas vu.

## Ce qu'il ne faut pas ajouter sans demande

Pages en plus, connexion, base de données, formulaire qui envoie vraiment, mode sombre, traductions, analytics, README, refactorisation de code déjà fini.
