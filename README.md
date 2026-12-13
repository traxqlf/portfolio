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

## 🚀 Lancer le projet

```bash
npm install
npm run dev       # serveur local
npm run build     # vérifie les types puis construit dist/
npm run lint      # oxlint
npm run cv        # régénère public/cv.pdf (Chrome requis)
npm run preview   # sert dist/
```

Le CV se modifie dans `scripts/cv-source.html` : mêmes polices et couleurs que le site. `npm run cv` l’exporte en PDF A4 et refuse un rendu qui dépasse une page.

## 🧱 Structure

```
src/
  components/   sections, terminal, palette, dialogues
  data/         textes FR/EN, projets, parcours
  hooks/        thème, langue, état de l’interface
  index.css     tokens de design (Tailwind v4)
scripts/
  cv-source.html  source imprimable du CV (A4)
  build-cv.mjs    export PDF via Chrome
public/
  cv.pdf          CV téléchargeable depuis le site
```

## 📬 Me contacter

- Email : thibault.reverger28@gmail.com
- GitHub : [@traxqlf](https://github.com/traxqlf)
- Ouvert aux échanges autour d’une alternance en ingénierie logicielle.
