/**
 * Source unique de vérité du portfolio.
 * Tous les textes affichés dans les composants proviennent de ce fichier, dans
 * les deux langues : `portfolioData.fr` et `portfolioData.en`.
 */

export type Locale = 'fr' | 'en'

/* -------------------------------------------------------------------------- */
/*                                  Profil                                    */
/* -------------------------------------------------------------------------- */

export interface Profile {
  /** Nom affiché dans le hero, la navbar et le footer. */
  name: string
  role: string
  location: string
  email: string
  cvUrl: string
  /**
   * Passe à `true` une fois les PDF déposés dans
   * `public/Thibault-Reverger-CV.pdf` et `public/Thibault-Reverger-CV-EN.pdf`.
   * Tant que c'est `false`, les boutons sont masqués.
   */
  hasCv: boolean
  intro: string
  githubUrl: string
  /** Profil LinkedIn public, ouvert dans un nouvel onglet. */
  linkedinUrl: string
}

/** Coordonnées et nom, identiques dans les deux langues. */
export const identity = {
  name: 'Thibault Reverger',
  location: 'Montpellier',
  email: 'thibault.reverger28@gmail.com',
  hasCv: true,
  githubUrl: 'https://github.com/traxqlf',
  linkedinUrl: 'https://www.linkedin.com/in/thibault-reverger-a8aba7370/',
} as const

/* -------------------------------------------------------------------------- */
/*                                Navigation                                  */
/* -------------------------------------------------------------------------- */

export interface NavItem {
  /** Identifiant de la section ciblée (ancre `#id`). */
  id: string
  label: string
}

export interface NavContent {
  items: NavItem[]
}

/* -------------------------------------------------------------------------- */
/*                                   Projets                                  */
/* -------------------------------------------------------------------------- */

/** Identifiant stable de catégorie : les libellés vivent dans la langue active. */
export type ProjectCategory = 'web' | 'native'
export type ProjectIcon = 'fuel' | 'gamepad' | 'markdown' | 'cursor'
/** Signature chromatique d'un projet, déclinée par `projectVisuals`. */
export type ProjectAccent = 'emerald' | 'blue' | 'teal' | 'sky'
/** Châssis de la maquette affichée dans la vitrine pilotée au scroll. */
export type ProjectFrame = 'phone' | 'screen' | 'window'

/** Champs non traduits : visuels, liens et stack technique. */
interface ProjectBase {
  stack: string[]
  image?: string
  imageDark?: string
  mobileImage?: string
  portrait?: boolean
  demoUrl?: string
  repoUrl: string
  icon: ProjectIcon
  accentColor: ProjectAccent
  frame: ProjectFrame
}

/** Partie rédigée d'un projet, déclinée par langue. */
interface ProjectCopy {
  title: string
  category: ProjectCategory
  description: string
  architecture: string
  highlights: string[]
}

/** Résultat mesuré, avec sa source vérifiable. */
export interface CaseStudyMetric {
  /** Valeur courte affichée en grand, par exemple « 3,5 Mo ». */
  value: string
  /** Ce que la valeur mesure. */
  label: string
  /** Conditions et date de la mesure, ou version de la release. */
  source: string
  /** Lien vers la mesure ou la release. */
  sourceUrl?: string
}

/** Aperçu vidéo d'une application native. */
export interface CaseStudyMedia {
  src: string
  poster: string
  captions: string
  /** Nom accessible de la vidéo. */
  label: string
  /** Légende visible sous la vidéo. */
  caption: string
}

/** Contenu long d'une page d'étude de cas, décliné par langue. */
export interface ProjectCaseStudy {
  /** Pourquoi le projet existe et pour qui. */
  context: string
  /** Preuve chiffrée réelle, avec sa source. */
  metric: CaseStudyMetric
  /** Contrainte qui a le plus pesé sur les décisions. */
  mainConstraint: string
  /** Trois contraintes concrètes qui ont guidé les choix. */
  constraints: string[]
  /** Trois décisions techniques, avec leur justification. */
  choices: { title: string; body: string }[]
  /** Ce qui est livré et ce que le projet démontre. */
  result: string
  /** Ce qui ne marche pas encore, sans enjolivement. */
  limitation: string
  /** Aperçu vidéo des apps natives, absent pour les projets web. */
  media?: CaseStudyMedia
  role: string
  /** Date de dernière mise à jour de la fiche, au format ISO. */
  updatedAt: string
  status: string
}

export interface Project extends ProjectBase, ProjectCopy {
  id: ProjectId
}

export type ProjectId = 'le-plein' | 'pulseps4' | 'cactmd' | 'trxqlf-autoclicker'

const projectOrder: ProjectId[] = ['le-plein', 'pulseps4', 'cactmd', 'trxqlf-autoclicker']

const projectBase: Record<ProjectId, ProjectBase> = {
  'le-plein': {
    stack: ['React', 'TypeScript', 'PWA', 'Leaflet', 'API REST'],
    image: '/projects/le-plein-clair.jpg',
    imageDark: '/projects/le-plein-sombre.jpg',
    demoUrl: 'https://le-plein.vercel.app',
    repoUrl: 'https://github.com/traxqlf/le-plein-app',
    icon: 'fuel',
    accentColor: 'emerald',
    frame: 'phone',
  },
  pulseps4: {
    stack: ['Tauri v2', 'Rust', 'React', 'TypeScript'],
    image: '/projects/pulseps4.jpg',
    repoUrl: 'https://github.com/traxqlf/ps4-launcher',
    icon: 'gamepad',
    accentColor: 'blue',
    frame: 'screen',
  },
  cactmd: {
    stack: ['Swift', 'SwiftUI', 'AppKit', 'WKWebView'],
    image: '/projects/cactmd-clair.jpg',
    imageDark: '/projects/cactmd-sombre.jpg',
    repoUrl: 'https://github.com/traxqlf/cactMD',
    icon: 'markdown',
    accentColor: 'teal',
    frame: 'window',
  },
  'trxqlf-autoclicker': {
    stack: ['Swift', 'SwiftUI', 'macOS'],
    image: '/projects/autoclicker.png',
    imageDark: '/projects/autoclicker-sombre.jpg',
    portrait: true,
    repoUrl: 'https://github.com/traxqlf/autocliker-for-macos-trxqlf',
    icon: 'cursor',
    accentColor: 'sky',
    frame: 'window',
  },
}

function buildProjects(copy: Record<ProjectId, ProjectCopy>): Project[] {
  return projectOrder.map((id) => ({ ...projectBase[id], ...copy[id], id }))
}

/* -------------------------------------------------------------------------- */
/*                        Scène d'arrivée (macOS / dev)                      */
/* -------------------------------------------------------------------------- */

export interface HeroScene {
  /** Mini-carte flottante du projet mis en avant. */
  featured: {
    eyebrow: string
    /** Identifiant du projet ouvert au clic. */
    projectId: string
    /** Libellé accessible du bouton. */
    cta: string
  }
  /** Pilule flottante des compétences natives. */
  nativeBadge: {
    title: string
    detail: string
  }
}

export interface HeroContent {
  projectsCta: string
  cvCta: string
  /** Variante courte affichée sous 640 px, quand GitHub partage la rangée. */
  cvCtaShort: string
  githubCta: string
  locationPrefix: string
  dualSkill: string
  scene: HeroScene
}

/* -------------------------------------------------------------------------- */
/*                                  Parcours                                  */
/* -------------------------------------------------------------------------- */

/** Cinq repères historiques, réduits à un médaillon et un mot. */
export type HistoryMilestoneId =
  | 'ms-1984'
  | 'ms-1991'
  | 'ms-2005'
  | 'ms-2007'
  | 'ms-2014'

/** Les trois grandes étapes personnelles, seules à recevoir une grande carte. */
export type PersonalMilestoneId = 'ms-2025' | 'ms-2026' | 'ms-2027'

export interface TimelineHistoryMilestone {
  id: HistoryMilestoneId
  year: string
  /** Libellé d'un mot affiché sous le médaillon. */
  label: string
}

/** Grande étape : année monumentale, statut, lieu, titre, phrase et tags. */
export interface TimelinePersonalMilestone {
  id: PersonalMilestoneId
  /** Année clé affichée en très grand dans la carte. */
  year: string
  /** Statut court du type « EN COURS » ou « PRODUCTION ». */
  status: string
  title: string
  /** Lieu, école ou apps : une seule ligne de contexte. */
  subtitle: string
  /** Une à deux lignes maximum, reprises telles quelles dans la carte. */
  summary: string
  tags: [string, string, string]
}

/** Contexte compact (30 %) et parcours personnel (70 %). */
export interface TimelineContent {
  eyebrow: string
  title: string
  /** Deux lignes maximum, affichées sous le titre de la section. */
  description: string
  regionLabel: string
  history: {
    label: string
    range: string
    milestones: TimelineHistoryMilestone[]
  }
  personal: {
    label: string
    range: string
    milestones: TimelinePersonalMilestone[]
  }
  /** Année du repère vertical séparant l'histoire du parcours. */
  pivotYear: string
}

/* -------------------------------------------------------------------------- */
/*                              Stack technique                               */
/* -------------------------------------------------------------------------- */

/** Trois pôles suffisent : les technologies secondaires restent dans le CV. */
export type SkillPoleId = 'web-interfaces' | 'native-desktop' | 'versioning-deployment'

/** Les sept outils retenus, répartis sur les trois pôles. */
export type SkillToolId =
  | 'react'
  | 'typescript'
  | 'tailwind'
  | 'swift-swiftui'
  | 'tauri-rust'
  | 'git-github'
  | 'vercel'

/** Noms propres : identiques dans les deux langues, donc hors des blocs de copy. */
const skillToolNames: Record<SkillToolId, string> = {
  react: 'React',
  typescript: 'TypeScript',
  tailwind: 'Tailwind CSS',
  'swift-swiftui': 'Swift & SwiftUI',
  'tauri-rust': 'Tauri & Rust',
  'git-github': 'Git & GitHub',
  vercel: 'Vercel',
}

export interface SkillTool {
  id: SkillToolId
  name: string
}

/** Un pôle : un index, une phrase d'usage, ses outils et les projets qui l'illustrent. */
export interface SkillPole {
  id: SkillPoleId
  /** Numéro affiché en très grand dans la carte (« 01 »). */
  index: string
  title: string
  description: string
  tools: SkillTool[]
  projectIds: ProjectId[]
}

interface SkillPoleBase {
  index: string
  tools: SkillToolId[]
  projectIds: ProjectId[]
}

const skillPoleOrder: SkillPoleId[] = [
  'web-interfaces',
  'native-desktop',
  'versioning-deployment',
]

const skillPoleBase: Record<SkillPoleId, SkillPoleBase> = {
  'web-interfaces': {
    index: '01',
    tools: ['react', 'typescript', 'tailwind'],
    projectIds: ['le-plein', 'pulseps4'],
  },
  'native-desktop': {
    index: '02',
    tools: ['swift-swiftui', 'tauri-rust'],
    projectIds: ['cactmd', 'trxqlf-autoclicker', 'pulseps4'],
  },
  'versioning-deployment': {
    index: '03',
    tools: ['git-github', 'vercel'],
    projectIds: ['le-plein', 'cactmd'],
  },
}

interface SkillPoleCopy {
  title: string
  /** Une phrase d'usage concrète, pas une définition de dictionnaire. */
  description: string
}

function buildSkillPoles(copy: Record<SkillPoleId, SkillPoleCopy>): SkillPole[] {
  return skillPoleOrder.map((id) => {
    const base = skillPoleBase[id]

    return {
      ...base,
      ...copy[id],
      id,
      tools: base.tools.map((toolId) => ({ id: toolId, name: skillToolNames[toolId] })),
    }
  })
}

/** Bloc signature : la méthode de travail, en trois étapes. */
export interface SkillWorkflow {
  title: string
  description: string
  /** Trois étapes courtes, déjà numérotées dans le texte. */
  steps: string[]
}

export interface SkillsContent {
  eyebrow: string
  title: string
  description: string
  /** Libellé accessible des liens vers les projets d'un pôle. */
  projectsLabel: string
  workflow: SkillWorkflow
  poles: SkillPole[]
}

/* -------------------------------------------------------------------------- */
/*                              Textes d'interface                            */
/* -------------------------------------------------------------------------- */

export interface TerminalContent {
  /** Titre affiché dans la barre de la fenêtre. */
  windowTitle: string
  /** Invite affichée avant la saisie. */
  prompt: string
  inputLabel: string
  placeholder: string
  /** Libellé accessible des pilules de commandes rapides. */
  quickLabel: string
  banner: string[]
  help: string[]
  whoami: string[]
  projects: string[]
  stack: string[]
  alternance: string[]
  contact: string[]
  blueprintOn: string
  blueprintOff: string
  /** Modèle : {title} est remplacé par le titre du projet. */
  opening: string
  /** Modèle : {command}. */
  unknown: string
  openUsage: string
  /** Modèle : {name}. */
  openUnknown: string
  copied: string
  copyFailed: string
}

export interface DockContent {
  label: string
  top: string
  projects: string
  terminal: string
  timeline: string
  contact: string
  palette: string
  blueprint: string
  language: string
  theme: string
}

export interface ProjectsContent {
  eyebrow: string
  title: string
  description: string
  previewAlt: string
  previewMobileAlt: string
  demo: string
  openDetail: string
  viewDetail: string
  /** Action principale d'un projet : ouvre sa fiche de détail. */
  viewProject: string
  showcaseNav: string
  closeDetail: string
  architectureTitle: string
  highlightsTitle: string
  code: string
  caseStudyLabel: string
  caseStudyCta: string
  backToProjects: string
  contextTitle: string
  metricTitle: string
  mainConstraintTitle: string
  constraintsTitle: string
  choicesTitle: string
  resultTitle: string
  limitationTitle: string
  videoTitle: string
  videoNote: string
  sourceLabel: string
  updatedLabel: string
  roleLabel: string
  statusLabel: string
  stackLabel: string
  previousProject: string
  nextProject: string
  notFound: string
  categories: Record<ProjectCategory, string>
  caseStudies: Record<ProjectId, ProjectCaseStudy>
  items: Project[]
}

export interface PaletteContent {
  title: string
  placeholder: string
  empty: string
  groupNavigation: string
  groupProjects: string
  groupActions: string
  copyEmail: string
  themeToLight: string
  themeToDark: string
  openGithub: string
  downloadCv: string
  switchLanguage: string
  closeHint: string
  navigateHint: string
  executeHint: string
}

export interface ContextMenuContent {
  /** En-tête discret du menu. */
  header: string
  commandPalette: string
  copyEmail: string
  /** Confirmation affichée après la copie de l'adresse. */
  emailCopied: string
  toggleLanguage: string
  scrollToTop: string
  github: string
  /** Entrer dans le mode Blueprint (raccourci affiché par le menu). */
  enterBlueprint: string
  /** En sortir. */
  exitBlueprint: string
}

/** Zones annotées en mode Blueprint, une étiquette par section. */
export type BlueprintSection = 'hero' | 'projects' | 'timeline' | 'skills' | 'contact' | 'footer'

export interface BlueprintContent {
  /** Libellé de la commande qui active le mode (palette et menu contextuel). */
  enter: string
  /** Libellé de la commande qui le quitte. */
  exit: string
  /** Variante courte pour le bouton du HUD. */
  exitShort: string
  /** Titre affiché dans le HUD flottant. */
  hud: string
  viewport: string
  cursor: string
  sections: Record<BlueprintSection, string>
}

export type MailTemplateId = 'internship' | 'engineering' | 'collab'

export interface MailTemplate {
  /** Identifiant stable : sert d'état pour la pilule active. */
  id: MailTemplateId
  /** Libellé court affiché dans la pilule. */
  label: string
  /** Objet complet du mail prérempli. */
  subject: string
  /** Brouillon concis et professionnel, prêt à envoyer ou à personnaliser. */
  body: string
}

/**
 * Libellés de la fenêtre « Nouveau message », calquée sur le composeur d'Apple
 * Mail : en-têtes, zone de rédaction, modèles rapides et actions.
 */
export interface ContactContent {
  eyebrow: string
  title: string
  description: string
  /** Confirmation de copie de l'adresse, dans la pilule et l'îlot. */
  copied: string
  /** Libellé du lien direct vers le profil GitHub. */
  github: string
  /** Libellé du lien direct vers le profil LinkedIn. */
  linkedin: string
  /** Libellé du lien vers le CV (PDF). */
  cvLink: string
  /** Légende du badge qui affiche l'heure locale en direct. */
  liveTimeLabel: string
  /** Titre de la barre de fenêtre quand aucun objet n'est saisi. */
  windowFallbackTitle: string
  toLabel: string
  fromLabel: string
  fromPlaceholder: string
  subjectLabel: string
  subjectPlaceholder: string
  bodyPlaceholder: string
  /** Bouton principal : ouvre la messagerie par défaut de l'appareil via `mailto:`. */
  sendButton: string
  /** Raccourci vers l'éditeur Gmail Web prérempli. */
  gmailButton: string
  /** Raccourci vers l'éditeur Outlook Web prérempli. */
  outlookButton: string
  /** Bouton secondaire : copie le brouillon pour tout autre webmail. */
  copyDraftButton: string
  /** Variante courte du même bouton, affichée sous 640 px pour garder la barre sur une ligne. */
  copyDraftButtonShort: string
  copiedDraftFeedback: string
  /** Variante courte de la confirmation, pour ne pas élargir la barre sur mobile. */
  copiedDraftFeedbackShort: string
  sentFeedback: string
  /** Unité du compteur de caractères. */
  charactersLabel: string
  /** Statut affiché à côté du compteur. */
  readyToSend: string
  /** Modèles rapides qui préremplissent objet et message. */
  templates: MailTemplate[]
}

export interface FooterContent {
  /** Signature éditoriale : villes et pseudonyme. */
  signature: string
  rights: string
  backToTop: string
}

export interface PortfolioContent {
  meta: {
    title: string
    description: string
  }
  notFoundPage: {
    eyebrow: string
    title: string
    description: string
    home: string
    projects: string
    contact: string
    suggestions: string
  }
  profile: Profile
  skipToContent: string
  nav: NavContent
  terminal: TerminalContent
  dock: DockContent
  hero: HeroContent
  projects: ProjectsContent
  timeline: TimelineContent
  skills: SkillsContent
  contact: ContactContent
  commandPalette: PaletteContent
  contextMenu: ContextMenuContent
  blueprint: BlueprintContent
  footer: FooterContent
}

/* -------------------------------------------------------------------------- */
/*                                  Données                                   */
/* -------------------------------------------------------------------------- */

export const portfolioData: Record<Locale, PortfolioContent> = {
  fr: {
    meta: {
      title: 'Thibault Reverger — Développeur Web & Logiciel',
      description:
        'Portfolio de Thibault Reverger, développeur web et logiciel à Montpellier : React, TypeScript, applications natives macOS en SwiftUI et logiciels Rust / Tauri.',
    },
    notFoundPage: {
      eyebrow: 'Erreur 404',
      title: 'Cette page n’existe pas.',
      description:
        'Le lien est peut-être ancien ou mal orthographié. Voici les pages les plus utiles pour continuer.',
      home: 'Revenir à l’accueil',
      projects: 'Voir tous les projets',
      contact: 'Me contacter',
      suggestions: 'Projets à découvrir',
    },
    profile: {
      ...identity,
      cvUrl: '/Thibault-Reverger-CV.pdf',
      role: 'Développeur Web & Logiciel',
      intro:
        'Étudiant en BTS SIO à Montpellier et développeur en alternance. Je conçois des applications web en React/TypeScript et des logiciels natifs sur macOS et Windows en Swift et Rust — par curiosité technique et pour résoudre des besoins concrets.',
    },
    skipToContent: 'Aller au contenu',
    terminal: {
      windowTitle: 'thibault@portfolio — zsh',
      prompt: 'thibault@portfolio ~ %',
      inputLabel: 'Commande du terminal',
      placeholder: 'Tapez une commande…',
      quickLabel: 'Commandes rapides',
      banner: [
        'Bienvenue dans le terminal du portfolio.',
        'Tapez « help » pour lister les commandes.',
      ],
      help: [
        'Commandes disponibles :',
        '  help         cette liste',
        '  whoami       profil et parcours',
        '  projects     les quatre projets',
        '  open <nom>   ouvrir une fiche (leplein, pulseps4, cactmd, autoclicker)',
        '  stack        technologies par environnement',
        '  alternance   critères de recherche et mobilité',
        '  contact      email, copié automatiquement',
        '  blueprint    mode Blueprint / X-Ray',
        '  clear        vider le terminal',
      ],
      whoami: [
        'Thibault Reverger — Développeur Web & Logiciel',
        'BTS SIO option SLAM, en alternance · Alès / Montpellier',
        'Objectif : intégrer une école d’ingénieurs (CTI)',
      ],
      projects: [
        '4 projets dans le portfolio :',
        '  leplein      Le Plein — PWA React de prix de carburants',
        '  pulseps4     PulsePS4 — launcher PS4 en Tauri / Rust',
        '  cactmd       cactMD — éditeur Markdown natif SwiftUI',
        '  autoclicker  AutoClicker — utilitaire macOS SwiftUI',
        '',
        'Ouvrir une fiche : open <nom>   (ex. open pulseps4)',
      ],
      stack: [
        'Web       React · TypeScript · Vite · Tailwind CSS',
        'Natif     Swift · SwiftUI · AppKit · Rust · Tauri v2',
        'Outils    Git · GitHub · Vercel',
      ],
      alternance: [
        'Recherche   alternance en développement web & logiciel',
        'Mobilité    Alès · Montpellier',
        'Objectif    école d’ingénieurs (CTI)',
        'Statut      ouvert aux opportunités',
      ],
      contact: ['Email   thibault.reverger28@gmail.com'],
      blueprintOn: 'Mode Blueprint activé.',
      blueprintOff: 'Mode Blueprint désactivé.',
      opening: 'Ouverture de la fiche {title}…',
      unknown: 'commande inconnue : {command}',
      openUsage: 'usage : open <leplein | pulseps4 | cactmd | autoclicker>',
      openUnknown: 'projet inconnu : {name}',
      copied: 'Adresse copiée dans le presse-papiers.',
      copyFailed: 'Copie impossible : presse-papiers indisponible.',
    },
    dock: {
      label: 'Navigation rapide',
      top: 'Haut de page',
      projects: 'Projets',
      terminal: 'Terminal',
      timeline: 'Parcours',
      contact: 'Contact',
      palette: 'Palette de commandes',
      blueprint: 'Mode Blueprint',
      language: 'Français / English',
      theme: 'Thème clair / sombre',
    },
    nav: {
      items: [
        { id: 'projects', label: 'Projets' },
        { id: 'parcours', label: 'Parcours' },
        { id: 'stack', label: 'Stack' },
        { id: 'contact', label: 'Contact' },
      ],
    },
    hero: {
      projectsCta: 'Voir mes projets',
      cvCta: 'Télécharger le CV',
      cvCtaShort: 'Mon CV',
      githubCta: 'GitHub',
      locationPrefix: 'Basé à',
      dualSkill: 'Web & Natif',
      scene: {
        featured: {
          eyebrow: 'Projet phare',
          projectId: 'le-plein',
          cta: 'Ouvrir le détail du projet phare',
        },
        nativeBadge: {
          title: 'Applications web & natives macOS',
          detail: 'React · SwiftUI · Tauri',
        },
      },
    },
    projects: {
      eyebrow: 'Projets',
      title: 'Une sélection de projets',
      description:
        'Des projets menés seul, du site vitrine au logiciel natif macOS. Le code est public, et chaque fiche détaille les choix techniques.',
      previewAlt: 'Aperçu du projet',
      previewMobileAlt: 'Aperçu mobile du projet',
      demo: 'Démo en ligne',
      openDetail: 'Ouvrir le détail du projet',
      viewDetail: 'Voir le détail',
      viewProject: 'Voir le projet',
      showcaseNav: 'Projets de la vitrine',
      closeDetail: 'Fermer le détail',
      architectureTitle: 'Architecture technique',
      highlightsTitle: 'Points clés',
      code: 'Code source',
      caseStudyLabel: 'Étude de cas',
      caseStudyCta: 'Lire l’étude de cas',
      backToProjects: 'Retour aux projets',
      contextTitle: 'Contexte',
      metricTitle: 'Preuve chiffrée',
      mainConstraintTitle: 'Contrainte principale',
      constraintsTitle: 'Contraintes',
      choicesTitle: 'Choix techniques',
      resultTitle: 'Résultat',
      limitationTitle: 'Ce qui ne marche pas encore',
      videoTitle: 'Aperçu vidéo',
      videoNote: 'Montage de captures réelles, sans audio.',
      sourceLabel: 'Voir la source',
      updatedLabel: 'Fiche mise à jour',
      roleLabel: 'Rôle',
      statusLabel: 'Statut',
      stackLabel: 'Stack',
      previousProject: 'Projet précédent',
      nextProject: 'Projet suivant',
      notFound: 'Étude de cas introuvable',
      categories: {
        web: 'Web',
        native: 'Natif & Desktop',
      },
      caseStudies: {
        'le-plein': {
          context:
            'Trouver une station-service moins chère demande souvent d’ouvrir plusieurs sites, puis de refaire le calcul soi-même. Le Plein réunit la carte, les prix et le calcul du plein dans une seule PWA, pensée d’abord pour le téléphone.',
          metric: {
            value: '1,24 s',
            label: 'LCP mobile (labo)',
            source: 'Médiane de 3 tests du 14 déc. 2026 · 390 px, Slow 4G, CPU ×4',
          },
          mainConstraint:
            'Fonctionner sans base de données, avec une API publique et un proxy serverless, tout en restant utilisable sur un réseau lent.',
          constraints: [
            'Fonctionner sans base de données : les prix viennent d’une API publique via un proxy serverless, et l’interface doit rester utilisable sur un réseau lent.',
            'Rester lisible sur un écran de téléphone, avec une carte et plusieurs filtres.',
            'Éviter de charger tout le moteur cartographique avant que l’utilisateur en ait besoin.',
          ],
          choices: [
            {
              title: 'React + TypeScript, Vite',
              body: 'Une SPA typée, découpée en composants, servie en PWA. Le build Vite garde un premier chargement court.',
            },
            {
              title: 'Cache local des prix',
              body: 'Les stations et les filtres sont conservés côté client pour que la liste reste consultable hors connexion.',
            },
            {
              title: 'Carte chargée à la demande',
              body: 'Leaflet n’est chargé qu’au moment où la carte devient utile, pour alléger le premier rendu mobile.',
            },
          ],
          result:
            'La PWA est en ligne. Elle rassemble carte, filtres par carburant et calculateur, et le code reste public. Le projet m’a servi à travailler le chargement progressif et le cache dans une application réelle.',
          limitation:
            'La carte n’est disponible hors connexion que pour les zones déjà consultées : les tuiles sont mises en cache 14 jours (300 max), les zones jamais ouvertes ne s’affichent pas.',
          role: 'Solo — cadrage, architecture React/PWA, UI mobile, cache local, mise en ligne Vercel.',
          updatedAt: '2026-12-14',
          status: 'En ligne',
        },
        pulseps4: {
          context:
            'Rejouer à sa bibliothèque PC avec une interface proche de la PS4, sans souris ni clavier. PulsePS4 rassemble les jeux installés dans les launchers du quotidien et propose une navigation entièrement à la manette.',
          metric: {
            value: '22,5 Mo',
            label: 'Exécutable Windows portable',
            source: 'GitHub Releases v1.0.2 · 25 nov. 2026',
            sourceUrl: 'https://github.com/traxqlf/ps4-launcher/releases/tag/v1.0.2',
          },
          mainConstraint:
            'Lire les bibliothèques Steam, Epic et GOG sans API commune, puis lancer les jeux sans bloquer l’interface.',
          constraints: [
            'Lire plusieurs bibliothèques (Steam, Epic, GOG) sans API commune.',
            'Lancer les jeux sans alourdir l’application ni bloquer l’interface.',
            'Tout piloter à la manette, y compris les retours et le focus.',
          ],
          choices: [
            {
              title: 'Tauri v2 + Rust',
              body: 'Le cœur Rust scanne les dossiers et lance les exécutables ; l’interface React reste légère et communique par commandes IPC.',
            },
            {
              title: 'Scan hors du thread UI',
              body: 'La lecture des manifestes et des dossiers tourne en arrière-plan ; l’interface reste fluide pendant la détection.',
            },
            {
              title: 'Focus manette explicite',
              body: 'Chaque écran définit ses zones de focus et ses raccourcis, plutôt que de compter sur le comportement du navigateur.',
            },
          ],
          result:
            'L’application est publiée en open source. Elle m’a permis de travailler le pont Rust ↔ WebView, la gestion du focus et l’intégration de plusieurs sources de jeux dans une seule interface.',
          limitation:
            'Windows uniquement. L’exécutable n’est pas signé : SmartScreen demande une confirmation au premier lancement.',
          role: 'Solo — architecture Tauri/Rust, scan des bibliothèques, UI React, navigation manette, packaging Windows.',
          updatedAt: '2026-12-14',
          status: 'Open source',
        },
        cactmd: {
          context:
            'Prendre des notes en Markdown sans quitter macOS, tout en gardant les liens entre les notes visibles. cactMD réunit l’édition, la lecture et un graphe de notes dans une application native.',
          metric: {
            value: '3,5 Mo',
            label: 'Installeur macOS (Apple Silicon)',
            source: 'GitHub Releases v1.0.0 · 20 nov. 2026',
            sourceUrl: 'https://github.com/traxqlf/cactMD/releases/tag/v1.0.0',
          },
          mainConstraint:
            'Afficher du Markdown et des wikilinks sans serveur, tout en restant fluide sur de longues notes.',
          constraints: [
            'Rester natif et fluide sur macOS, y compris avec de longues notes.',
            'Rendre le Markdown et les wikilinks sans serveur ni conversion manuelle.',
            'Indexer et rechercher localement, sans envoyer les notes ailleurs.',
          ],
          choices: [
            {
              title: 'SwiftUI + AppKit',
              body: 'L’interface et les fenêtres suivent les conventions macOS ; AppKit gère les parties que SwiftUI ne couvre pas encore.',
            },
            {
              title: 'WKWebView pour le rendu',
              body: 'Le Markdown est rendu dans une WKWebView, pilotée par un pont JavaScript pour le scroll et les liens.',
            },
            {
              title: 'Index local',
              body: 'Les notes, les backlinks et le graphe sont indexés côté Swift, avec une mise à jour incrémentale à chaque sauvegarde.',
            },
          ],
          result:
            'L’application est disponible en open source. Elle m’a fait travailler le pont Swift ↔ JavaScript, la recherche locale et la représentation d’un graphe de connaissances dans une app native.',
          limitation:
            'macOS 14+ sur Apple Silicon uniquement. L’app n’est pas notarisée : Gatekeeper demande « Ouvrir quand même » au premier lancement et après chaque mise à jour.',
          media: {
            src: '/projects/cactmd-apercu.mp4',
            poster: '/projects/cactmd-clair.jpg',
            captions: '/projects/cactmd-apercu.fr.vtt',
            label: 'Aperçu visuel de cactMD',
            caption: 'Montage de captures réelles de cactMD (thèmes clair et sombre), sans audio.',
          },
          role: 'Solo — architecture Swift, pont WKWebView, design, index local.',
          updatedAt: '2026-12-14',
          status: 'Open source',
        },
        'trxqlf-autoclicker': {
          context:
            'Répéter les mêmes clics à intervalle régulier est vite pénible. trxqlf AutoClicker est un utilitaire macOS minimal : intervalle précis, raccourcis globaux et aucune fenêtre superflue.',
          metric: {
            value: '3,8 Mo',
            label: 'Archive macOS',
            source: 'GitHub Releases v2.0 · 20 nov. 2026',
            sourceUrl: 'https://github.com/traxqlf/autocliker-for-macos-trxqlf/releases/tag/v2.0',
          },
          mainConstraint:
            'Tenir un intervalle court et régulier depuis n’importe quelle app, sans voler le focus.',
          constraints: [
            'Respecter des intervalles courts sans bloquer l’interface.',
            'Fonctionner depuis n’importe quelle application, avec des raccourcis globaux.',
            'Rester léger et discret, sans dépendance lourde.',
          ],
          choices: [
            {
              title: 'SwiftUI + CoreGraphics',
              body: 'L’interface est native ; les événements de clic passent par CoreGraphics pour atteindre l’application active.',
            },
            {
              title: 'Raccourcis globaux',
              body: 'Les raccourcis sont enregistrés au niveau système et déclenchent le cycle sans voler le focus.',
            },
            {
              title: 'Réglages persistants',
              body: 'L’intervalle et les options sont conservés localement, pour retrouver la même configuration au lancement.',
            },
          ],
          result:
            'L’utilitaire est publié en open source. Il m’a permis de travailler les événements système, les permissions macOS et une interface réduite à l’essentiel.',
          limitation:
            'macOS 14+ uniquement. macOS peut bloquer l’ouverture au premier lancement : il faut autoriser l’app dans Réglages Système › Confidentialité et sécurité.',
          media: {
            src: '/projects/autoclicker-apercu.mp4',
            poster: '/projects/autoclicker.png',
            captions: '/projects/autoclicker-apercu.fr.vtt',
            label: 'Aperçu visuel de trxqlf AutoClicker',
            caption:
              'Montage de captures réelles de trxqlf AutoClicker (thèmes clair et sombre), sans audio.',
          },
          role: 'Solo — UI SwiftUI, moteur CoreGraphics, raccourcis globaux, packaging macOS.',
          updatedAt: '2026-12-14',
          status: 'Open source',
        },
      },
      items: buildProjects({
        'le-plein': {
          title: 'Le Plein.',
          category: 'web',
          description:
            'Application web progressive (PWA) pour trouver en temps réel les stations-service les moins chères de France : carte interactive, filtres par carburant et calculateur de plein.',
          architecture:
            'SPA React + TypeScript servie en PWA par Vite. L’état des filtres (carburant, rayon, tri) vit côté client, les prix proviennent de l’API publique des carburants et sont mis en cache localement ; la carte est rendue avec Leaflet.',
          highlights: [
            'Cache local des prix : la liste et les filtres restent utilisables hors connexion.',
            'Filtrage par carburant, distance et prix recalculé sans recharger la carte.',
            'Chargement différé du moteur cartographique pour alléger le premier rendu mobile.',
          ],
        },
        pulseps4: {
          title: 'PulsePS4',
          category: 'native',
          description:
            'Launcher de jeux PC ultra-léger reproduisant fidèlement l’interface dynamique Orbis OS, avec navigation 100 % manette et détection automatique des bibliothèques Steam, Epic et GOG.',
          architecture:
            'Application desktop Tauri v2. Le cœur Rust scanne les bibliothèques Steam, Epic et GOG et lance les exécutables ; l’interface React + TypeScript lui parle par commandes IPC. Navigation clavier/manette et fond animé en CSS.',
          highlights: [
            'Pont Rust ↔ WebView asynchrone : le scan des bibliothèques tourne hors du thread UI.',
            'Fusion des manifestes Steam, des fichiers Epic et de la base GOG en une seule grille.',
            'Navigation 100 % manette avec gestion explicite du focus et des raccourcis.',
          ],
        },
        cactmd: {
          title: 'cactMD',
          category: 'native',
          description:
            'Éditeur et lecteur Markdown natif pour macOS : wikilinks, backlinks, graphe de notes, recherche plein texte et mode Focus.',
          architecture:
            'App macOS native en SwiftUI et AppKit. Les notes sont indexées côté Swift, le rendu Markdown s’affiche dans une WKWebView pilotée par un pont JavaScript ; la recherche plein texte s’appuie sur l’index local.',
          highlights: [
            'Graphe de wikilinks et backlinks recalculé de façon incrémentale à chaque sauvegarde.',
            'Synchronisation Swift ↔ JavaScript pour le rendu et le défilement de la note.',
            'Recherche plein texte locale avec debounce et classement des résultats.',
          ],
        },
        'trxqlf-autoclicker': {
          title: 'trxqlf AutoClicker',
          category: 'native',
          description:
            'Utilitaire d’auto-clic moderne et léger, développé nativement pour macOS, avec intervalles personnalisables et raccourcis globaux.',
          architecture:
            'Utilitaire macOS en SwiftUI. Le moteur de répétition pilote des événements CoreGraphics (CGEvent) sur un timer dédié, les raccourcis globaux sont enregistrés auprès du système et l’interface reste volontairement légère.',
          highlights: [
            'Intervalles à la milliseconde sans dérive, boucle calée sur un timer dédié.',
            'Raccourcis globaux actifs même quand la fenêtre est en arrière-plan.',
            'Mémorisation des positions de clic et réinitialisation propre des raccourcis.',
          ],
        },
      }),
    },
    timeline: {
      eyebrow: 'Trajectoire',
      title: 'Mon parcours',
      description:
        'Des outils qui ont façonné le développement moderne jusqu’à mon alternance en BTS SIO SLAM, mes applications en production et mon objectif d’école d’ingénieurs.',
      regionLabel:
        'Frise du parcours : contexte de 1984 à 2014, puis étapes personnelles de 2025 à 2027',
      pivotYear: '2025',
      history: {
        label: 'Contexte',
        range: '1984 — 2014',
        milestones: [
          { id: 'ms-1984', year: '1984', label: 'Macintosh' },
          { id: 'ms-1991', year: '1991', label: 'Linux' },
          { id: 'ms-2005', year: '2005', label: 'Git' },
          { id: 'ms-2007', year: '2007', label: 'Mobile' },
          { id: 'ms-2014', year: '2014', label: 'Swift' },
        ],
      },
      personal: {
        label: 'Mon parcours',
        range: '2025 — 2027+',
        milestones: [
          {
            id: 'ms-2025',
            year: '2025',
            status: 'EN COURS',
            title: 'BTS SIO SLAM & Moto Axxe',
            subtitle: 'Ynov Campus Montpellier · Alès',
            summary:
              'BTS SIO SLAM à Ynov, en alternance chez Moto Axxe.',
            tags: ['Ynov', 'Moto Axxe', 'React · TS'],
          },
          {
            id: 'ms-2026',
            year: '2026',
            status: 'PRODUCTION',
            title: 'Lancement d’apps',
            subtitle: 'Le Plein. · PulsePS4 · cactMD',
            summary: 'Le Plein., PulsePS4 et cactMD en production.',
            tags: ['PWA', 'Tauri', 'SwiftUI'],
          },
          {
            id: 'ms-2027',
            year: '2027+',
            status: 'CAP CTI',
            title: 'Cap École d’Ingénieurs',
            subtitle: 'CTI · Logiciel & IA',
            summary:
              'Diplôme d’ingénieur CTI en alternance, spécialisé en IA.',
            tags: ['CTI', 'Alternance', 'IA'],
          },
        ],
      },
    },
    skills: {
      eyebrow: 'Stack',
      title: 'Mes outils du quotidien',
      description: 'Mes outils et ma méthode projet après projet.',
      projectsLabel: 'Projets associés',
      workflow: {
        title: 'Comment je construis',
        description:
          'Je privilégie une compréhension claire de l’architecture et du design d’interface plutôt que l’accumulation de syntaxes. J’orchestre des agents de code IA au quotidien pour prototyper vite, tout en gardant la main sur la structure, le typage strict et les finitions.',
        steps: ['01. Architecture & UI', '02. Orchestration IA & Code', '03. Tests & Déploiement'],
      },
      poles: buildSkillPoles({
        'web-interfaces': {
          title: 'Web & Interfaces',
          description:
            'Développement d’interfaces réactives, typées et accessibles pour le web et le mobile.',
        },
        'native-desktop': {
          title: 'Natif & Desktop',
          description:
            'Création d’utilitaires macOS natifs et de launchers desktop légers orientés performance.',
        },
        'versioning-deployment': {
          title: 'Versioning & Déploiement',
          description:
            'Gestion de versions, intégration continue et mise en production automatisée.',
        },
      }),
    },
    contact: {
      eyebrow: 'Contact',
      title: 'Une alternance, un projet, une idée ?',
      description:
        'Échanger autour d’un projet, d’une alternance ou d’une opportunité en ingénierie logicielle ? Écrivez-moi directement.',
      copied: 'Copié ✓',
      github: 'GitHub',
      linkedin: 'LinkedIn',
      cvLink: 'Télécharger le CV',
      liveTimeLabel: 'Heure locale · Alès / Montpellier',
      windowFallbackTitle: 'Nouveau message',
      toLabel: 'À :',
      fromLabel: 'De :',
      fromPlaceholder: 'votre.email@domaine.com (optionnel)',
      subjectLabel: 'Objet :',
      subjectPlaceholder: 'Sujet de votre message...',
      bodyPlaceholder: 'Écrivez votre message ici ou choisissez un modèle ci-dessus...',
      sendButton: 'Ouvrir ma messagerie',
      gmailButton: 'Gmail',
      outlookButton: 'Outlook',
      copyDraftButton: 'Copier le message',
      copyDraftButtonShort: 'Copier',
      copiedDraftFeedback: 'Message copié',
      copiedDraftFeedbackShort: 'Copié',
      sentFeedback: 'Ouverture de votre messagerie...',
      charactersLabel: 'caractères',
      readyToSend: 'Prêt à envoyer',
      templates: [
        {
          id: 'internship',
          label: 'Alternance',
          subject: 'Candidature — alternance en développement logiciel',
          body:
            'Bonjour Thibault,\n\nJe vous contacte au sujet de votre recherche d’alternance. Votre parcours et vos projets, notamment vos utilitaires macOS, ont retenu mon attention.\n\nAuriez-vous un créneau pour un échange de quinze minutes cette semaine ? Ce serait un plaisir de vous présenter le poste et d’entendre vos attentes.\n\nBien cordialement,',
        },
        {
          id: 'engineering',
          label: 'Admission',
          subject: 'Admission en école d’ingénieurs — prise de contact',
          body:
            'Bonjour Thibault,\n\nVotre candidature à notre formation d’ingénieur en alternance a retenu notre attention. Nous aimerions faire le point sur votre dossier et sur vos projets en développement logiciel.\n\nSeriez-vous disponible pour un entretien de trente minutes dans les prochains jours ? Indiquez-moi vos disponibilités et je vous confirmerai le créneau.\n\nBien cordialement,',
        },
        {
          id: 'collab',
          label: 'Projet',
          subject: 'Échange technique autour d’un projet',
          body:
            'Bonjour Thibault,\n\nJe suis tombé sur votre portfolio et votre approche du typage strict comme de l’architecture d’interface m’a parlé. J’aimerais échanger avec vous d’un projet sur lequel nous pourrions collaborer.\n\nLe périmètre est encore ouvert : je serais curieux de connaître votre regard sur la stack et sur la façon de découper le travail.\n\nÀ bientôt,',
        },
      ],
    },
    commandPalette: {
      title: 'Palette de commandes',
      placeholder: 'Rechercher une section, un projet, une action…',
      empty: 'Aucun résultat.',
      groupNavigation: 'Navigation',
      groupProjects: 'Projets',
      groupActions: 'Actions rapides',
      copyEmail: 'Copier l’adresse email',
      themeToLight: 'Passer en thème clair',
      themeToDark: 'Passer en thème sombre',
      openGithub: 'Ouvrir le profil GitHub',
      downloadCv: 'Télécharger le CV',
      switchLanguage: 'Switch to English (EN)',
      closeHint: 'Échap',
      navigateHint: '↑↓ pour naviguer',
      executeHint: 'exécuter',
    },
    contextMenu: {
      header: 'Raccourcis',
      commandPalette: 'Palette de commandes',
      copyEmail: 'Copier mon adresse email',
      emailCopied: 'Email copié !',
      toggleLanguage: 'Passer en anglais (EN)',
      scrollToTop: 'Revenir en haut',
      github: 'GitHub @traxqlf',
      enterBlueprint: 'Activer le mode Blueprint',
      exitBlueprint: 'Quitter le mode Blueprint',
    },
    blueprint: {
      enter: 'Activer le mode Blueprint (⌘I)',
      exit: 'Quitter le mode Blueprint (⌘I)',
      exitShort: 'Quitter',
      hud: 'Blueprint',
      viewport: 'Résolution',
      cursor: 'Curseur',
      sections: {
        hero: 'Hero · Présentation',
        projects: 'Projets · Vitrine',
        timeline: 'Parcours · Alternance',
        skills: 'Stack · Compétences',
        contact: 'Contact',
        footer: 'Footer',
      },
    },
    footer: {
      signature: 'Alès · Montpellier — @traxqlf',
      rights: 'Tous droits réservés.',
      backToTop: 'Revenir en haut',
    },
  },

  en: {
    meta: {
      title: 'Thibault Reverger — Web & Software Developer',
      description:
        'Portfolio of Thibault Reverger, web and software developer based in Montpellier: React, TypeScript, native macOS apps in SwiftUI, and Rust / Tauri software.',
    },
    notFoundPage: {
      eyebrow: '404 error',
      title: 'This page does not exist.',
      description:
        'The link may be old or misspelled. Here are the most useful pages to continue.',
      home: 'Back to home',
      projects: 'View all projects',
      contact: 'Contact me',
      suggestions: 'Projects to explore',
    },
    profile: {
      ...identity,
      cvUrl: '/Thibault-Reverger-CV-EN.pdf',
      role: 'Web & Software Developer',
      intro:
        'BTS SIO student in Montpellier and developer on a work-study contract. I build React/TypeScript web applications and native software on macOS and Windows in Swift and Rust — out of technical curiosity and to solve concrete needs.',
    },
    skipToContent: 'Skip to content',
    terminal: {
      windowTitle: 'thibault@portfolio — zsh',
      prompt: 'thibault@portfolio ~ %',
      inputLabel: 'Terminal command',
      placeholder: 'Type a command…',
      quickLabel: 'Quick commands',
      banner: [
        'Welcome to the portfolio terminal.',
        'Type “help” to list the available commands.',
      ],
      help: [
        'Available commands:',
        '  help         this list',
        '  whoami       profile and background',
        '  projects     the four projects',
        '  open <name>  open a project sheet (leplein, pulseps4, cactmd, autoclicker)',
        '  stack        technologies by environment',
        '  alternance   search criteria and mobility',
        '  contact      email, copied automatically',
        '  blueprint    Blueprint / X-Ray mode',
        '  clear        empty the terminal',
      ],
      whoami: [
        'Thibault Reverger — Web & Software Developer',
        'BTS SIO SLAM work-study programme · Alès / Montpellier',
        'Goal: join a CTI-accredited engineering school',
      ],
      projects: [
        '4 projects in this portfolio:',
        '  leplein      Le Plein — React PWA for fuel prices',
        '  pulseps4     PulsePS4 — PS4 launcher built with Tauri / Rust',
        '  cactmd       cactMD — native SwiftUI Markdown editor',
        '  autoclicker  AutoClicker — SwiftUI macOS utility',
        '',
        'Open a sheet: open <name>   (e.g. open pulseps4)',
      ],
      stack: [
        'Web      React · TypeScript · Vite · Tailwind CSS',
        'Native   Swift · SwiftUI · AppKit · Rust · Tauri v2',
        'Tools    Git · GitHub · Vercel',
      ],
      alternance: [
        'Looking for   a work-study contract in web & software development',
        'Mobility      Alès · Montpellier',
        'Goal          CTI-accredited engineering school',
        'Status        open to opportunities',
      ],
      contact: ['Email   thibault.reverger28@gmail.com'],
      blueprintOn: 'Blueprint mode enabled.',
      blueprintOff: 'Blueprint mode disabled.',
      opening: 'Opening {title}…',
      unknown: 'command not found: {command}',
      openUsage: 'usage: open <leplein | pulseps4 | cactmd | autoclicker>',
      openUnknown: 'unknown project: {name}',
      copied: 'Address copied to the clipboard.',
      copyFailed: 'Copy failed: clipboard unavailable.',
    },
    dock: {
      label: 'Quick navigation',
      top: 'Back to top',
      projects: 'Projects',
      terminal: 'Terminal',
      timeline: 'Experience',
      contact: 'Contact',
      palette: 'Command palette',
      blueprint: 'Blueprint mode',
      language: 'Français / English',
      theme: 'Light / dark theme',
    },
    nav: {
      items: [
        { id: 'projects', label: 'Projects' },
        { id: 'parcours', label: 'Experience' },
        { id: 'stack', label: 'Skills' },
        { id: 'contact', label: 'Contact' },
      ],
    },
    hero: {
      projectsCta: 'View projects',
      cvCta: 'Download CV',
      cvCtaShort: 'My CV',
      githubCta: 'GitHub',
      locationPrefix: 'Based in',
      dualSkill: 'Web & Native',
      scene: {
        featured: {
          eyebrow: 'Featured project',
          projectId: 'le-plein',
          cta: 'Open featured project details',
        },
        nativeBadge: {
          title: 'Web & Native macOS Apps',
          detail: 'React · SwiftUI · Tauri',
        },
      },
    },
    projects: {
      eyebrow: 'Projects',
      title: 'Selected work',
      description:
        'Projects built alone, from the showcase site to a native macOS app. The source is public, and each project page details the technical choices.',
      previewAlt: 'Project preview',
      previewMobileAlt: 'Project mobile preview',
      demo: 'Live demo',
      openDetail: 'Open project details',
      viewDetail: 'View details',
      viewProject: 'View project',
      showcaseNav: 'Showcase projects',
      closeDetail: 'Close project details',
      architectureTitle: 'Technical architecture',
      highlightsTitle: 'Key highlights',
      code: 'Source code',
      caseStudyLabel: 'Case study',
      caseStudyCta: 'Read the case study',
      backToProjects: 'Back to projects',
      contextTitle: 'Context',
      metricTitle: 'Measured proof',
      mainConstraintTitle: 'Main constraint',
      constraintsTitle: 'Constraints',
      choicesTitle: 'Technical choices',
      resultTitle: 'Result',
      limitationTitle: 'What does not work yet',
      videoTitle: 'Video preview',
      videoNote: 'Montage of real screenshots, no audio.',
      sourceLabel: 'View source',
      updatedLabel: 'Case study updated',
      roleLabel: 'Role',
      statusLabel: 'Status',
      stackLabel: 'Stack',
      previousProject: 'Previous project',
      nextProject: 'Next project',
      notFound: 'Case study not found',
      categories: {
        web: 'Web',
        native: 'Native & Desktop',
      },
      caseStudies: {
        'le-plein': {
          context:
            'Finding a cheaper petrol station often means opening several sites and doing the maths yourself. Le Plein brings the map, prices and fill-up calculator into one PWA designed for the phone first.',
          metric: {
            value: '1.24 s',
            label: 'Mobile LCP (lab)',
            source: 'Median of 3 tests on 14 Dec 2026 · 390 px, Slow 4G, CPU ×4',
          },
          mainConstraint:
            'Work without a database, with a public API and a serverless proxy, and stay usable on a slow network.',
          constraints: [
            'Work without a database: prices come from a public API through a serverless proxy, and the interface must remain usable on a slow network.',
            'Stay readable on a phone screen with a map and several filters.',
            'Avoid loading the whole map engine before the user needs it.',
          ],
          choices: [
            {
              title: 'React + TypeScript, Vite',
              body: 'A typed SPA split into components and shipped as a PWA. The Vite build keeps the first load short.',
            },
            {
              title: 'Local price cache',
              body: 'Stations and filters are kept on the client so the list stays usable offline.',
            },
            {
              title: 'Map loaded on demand',
              body: 'Leaflet loads only when the map becomes useful, which keeps the first mobile render light.',
            },
          ],
          result:
            'The PWA is live. It combines a map, fuel filters and a calculator, and the code is public. The project let me work on progressive loading and caching in a real application.',
          limitation:
            'The map is available offline only for areas already viewed: tiles are cached for 14 days (300 max), and areas never opened do not appear.',
          role: 'Solo — scoping, React/PWA architecture, mobile UI, local cache, Vercel deployment.',
          updatedAt: '2026-12-14',
          status: 'Live',
        },
        pulseps4: {
          context:
            'Playing a PC library again with a PS4-like interface, without a mouse or keyboard. PulsePS4 gathers the games installed in everyday launchers and offers gamepad-only navigation.',
          metric: {
            value: '22.5 MB',
            label: 'Portable Windows executable',
            source: 'GitHub Releases v1.0.2 · 25 Nov 2026',
            sourceUrl: 'https://github.com/traxqlf/ps4-launcher/releases/tag/v1.0.2',
          },
          mainConstraint:
            'Read the Steam, Epic and GOG libraries without a shared API, then launch games without blocking the interface.',
          constraints: [
            'Read several libraries (Steam, Epic, GOG) without a shared API.',
            'Launch games without making the app heavy or blocking the interface.',
            'Drive everything from the gamepad, including back actions and focus.',
          ],
          choices: [
            {
              title: 'Tauri v2 + Rust',
              body: 'The Rust core scans folders and launches executables; the React interface stays light and talks to it through IPC commands.',
            },
            {
              title: 'Scan off the UI thread',
              body: 'Manifests and folders are read in the background, so the interface stays smooth during detection.',
            },
            {
              title: 'Explicit gamepad focus',
              body: 'Each screen defines its focus zones and shortcuts instead of relying on browser behaviour.',
            },
          ],
          result:
            'The app is published as open source. It let me work on the Rust ↔ WebView bridge, focus management and the integration of several game sources in one interface.',
          limitation:
            'Windows only. The executable is not signed: SmartScreen asks for confirmation on first launch.',
          role: 'Solo — Tauri/Rust architecture, library scanning, React UI, gamepad navigation, Windows packaging.',
          updatedAt: '2026-12-14',
          status: 'Open source',
        },
        cactmd: {
          context:
            'Taking Markdown notes without leaving macOS, while keeping the links between notes visible. cactMD combines editing, reading and a note graph in a native application.',
          metric: {
            value: '3.5 MB',
            label: 'macOS installer (Apple Silicon)',
            source: 'GitHub Releases v1.0.0 · 20 Nov 2026',
            sourceUrl: 'https://github.com/traxqlf/cactMD/releases/tag/v1.0.0',
          },
          mainConstraint:
            'Render Markdown and wikilinks without a server, while staying smooth on long notes.',
          constraints: [
            'Stay native and smooth on macOS, including with long notes.',
            'Render Markdown and wikilinks without a server or manual conversion.',
            'Index and search locally, without sending notes anywhere else.',
          ],
          choices: [
            {
              title: 'SwiftUI + AppKit',
              body: 'The interface and windows follow macOS conventions; AppKit handles the parts SwiftUI does not cover yet.',
            },
            {
              title: 'WKWebView for rendering',
              body: 'Markdown is rendered in a WKWebView driven by a JavaScript bridge for scrolling and links.',
            },
            {
              title: 'Local index',
              body: 'Notes, backlinks and the graph are indexed in Swift and updated incrementally on each save.',
            },
          ],
          result:
            'The app is available as open source. It made me work on the Swift ↔ JavaScript bridge, local search and the representation of a knowledge graph in a native app.',
          limitation:
            'macOS 14+ on Apple Silicon only. The app is not notarised: Gatekeeper asks to “Open Anyway” on first launch and after each update.',
          media: {
            src: '/projects/cactmd-apercu.mp4',
            poster: '/projects/cactmd-clair.jpg',
            captions: '/projects/cactmd-apercu.en.vtt',
            label: 'Visual preview of cactMD',
            caption: 'Montage of real cactMD screenshots (light and dark themes), no audio.',
          },
          role: 'Solo — Swift architecture, WKWebView bridge, design, local index.',
          updatedAt: '2026-12-14',
          status: 'Open source',
        },
        'trxqlf-autoclicker': {
          context:
            'Repeating the same clicks at a regular interval gets tedious. trxqlf AutoClicker is a minimal macOS utility: precise interval, global shortcuts and no unnecessary window.',
          metric: {
            value: '3.8 MB',
            label: 'macOS archive',
            source: 'GitHub Releases v2.0 · 20 Nov 2026',
            sourceUrl: 'https://github.com/traxqlf/autocliker-for-macos-trxqlf/releases/tag/v2.0',
          },
          mainConstraint:
            'Hold a short, regular interval from any app without stealing focus.',
          constraints: [
            'Honour short intervals without blocking the interface.',
            'Work from any application through global shortcuts.',
            'Stay light and discreet, without a heavy dependency.',
          ],
          choices: [
            {
              title: 'SwiftUI + CoreGraphics',
              body: 'The interface is native; click events go through CoreGraphics to reach the active application.',
            },
            {
              title: 'Global shortcuts',
              body: 'Shortcuts are registered at system level and trigger the cycle without stealing focus.',
            },
            {
              title: 'Persistent settings',
              body: 'The interval and options are stored locally, so the same configuration returns at launch.',
            },
          ],
          result:
            'The utility is published as open source. It let me work on system events, macOS permissions and an interface reduced to the essentials.',
          limitation:
            'macOS 14+ only. macOS may block the first launch: the app must be allowed in System Settings › Privacy & Security.',
          media: {
            src: '/projects/autoclicker-apercu.mp4',
            poster: '/projects/autoclicker.png',
            captions: '/projects/autoclicker-apercu.en.vtt',
            label: 'Visual preview of trxqlf AutoClicker',
            caption:
              'Montage of real trxqlf AutoClicker screenshots (light and dark themes), no audio.',
          },
          role: 'Solo — SwiftUI UI, CoreGraphics engine, global shortcuts, macOS packaging.',
          updatedAt: '2026-12-14',
          status: 'Open source',
        },
      },
      items: buildProjects({
        'le-plein': {
          title: 'Le Plein.',
          category: 'web',
          description:
            'Progressive web app (PWA) that finds the cheapest petrol stations in France in real time: interactive map, fuel filters and fill-up calculator.',
          architecture:
            'React + TypeScript SPA shipped as a PWA by Vite. Filter state (fuel, radius, sorting) lives on the client, prices come from the public fuel API and are cached locally; the map is rendered with Leaflet.',
          highlights: [
            'Local price cache: the list and filters keep working offline.',
            'Fuel, distance and price filtering recomputed without reloading the map.',
            'Map engine lazy-loaded to keep the first mobile render light.',
          ],
        },
        pulseps4: {
          title: 'PulsePS4',
          category: 'native',
          description:
            'Ultra-light PC game launcher faithfully reproducing the Orbis OS dynamic interface, with full gamepad navigation and automatic detection of Steam, Epic and GOG libraries.',
          architecture:
            'Tauri v2 desktop app. A Rust core scans the Steam, Epic and GOG libraries and launches the executables; the React + TypeScript UI talks to it over IPC commands. Keyboard and gamepad navigation, animated CSS background.',
          highlights: [
            'Asynchronous Rust ↔ WebView bridge: library scanning runs off the UI thread.',
            'Steam manifests, Epic files and the GOG database merged into a single grid.',
            'Full gamepad navigation with explicit focus and shortcut handling.',
          ],
        },
        cactmd: {
          title: 'cactMD',
          category: 'native',
          description:
            'Native Markdown editor and reader for macOS: wikilinks, backlinks, note graph, full-text search and Focus mode.',
          architecture:
            'Native macOS app in SwiftUI and AppKit. Notes are indexed in Swift, Markdown is rendered in a WKWebView driven by a JavaScript bridge; full-text search relies on the local index.',
          highlights: [
            'Wikilink and backlink graph recomputed incrementally on every save.',
            'Swift ↔ JavaScript sync for rendering and note scrolling.',
            'Local full-text search with debounce and result ranking.',
          ],
        },
        'trxqlf-autoclicker': {
          title: 'trxqlf AutoClicker',
          category: 'native',
          description:
            'Modern, lightweight auto-clicker built natively for macOS, with customisable intervals and global shortcuts.',
          architecture:
            'SwiftUI macOS utility. The repeat engine drives CoreGraphics events (CGEvent) on a dedicated timer, global shortcuts are registered with the system and the UI stays deliberately light.',
          highlights: [
            'Millisecond intervals without drift, loop paced by a dedicated timer.',
            'Global shortcuts active even when the window is in the background.',
            'Click positions remembered and shortcuts cleanly reset.',
          ],
        },
      }),
    },
    timeline: {
      eyebrow: 'Trajectory',
      title: 'My journey',
      description:
        'From the foundational tools of modern development to my BTS SIO SLAM work-study program, shipped applications, and engineering school goal.',
      regionLabel:
        'Journey timeline: context from 1984 to 2014, then personal milestones from 2025 to 2027',
      pivotYear: '2025',
      history: {
        label: 'Context',
        range: '1984 — 2014',
        milestones: [
          { id: 'ms-1984', year: '1984', label: 'Macintosh' },
          { id: 'ms-1991', year: '1991', label: 'Linux' },
          { id: 'ms-2005', year: '2005', label: 'Git' },
          { id: 'ms-2007', year: '2007', label: 'Mobile' },
          { id: 'ms-2014', year: '2014', label: 'Swift' },
        ],
      },
      personal: {
        label: 'My journey',
        range: '2025 — 2027+',
        milestones: [
          {
            id: 'ms-2025',
            year: '2025',
            status: 'ONGOING',
            title: 'BTS SIO SLAM & Moto Axxe',
            subtitle: 'Ynov Campus Montpellier · Alès',
            summary:
              'BTS SIO SLAM at Ynov, work-study at Moto Axxe.',
            tags: ['Ynov', 'Moto Axxe', 'React · TS'],
          },
          {
            id: 'ms-2026',
            year: '2026',
            status: 'PRODUCTION',
            title: 'Apps launched',
            subtitle: 'Le Plein. · PulsePS4 · cactMD',
            summary: 'Le Plein., PulsePS4 and cactMD ship to production.',
            tags: ['PWA', 'Tauri', 'SwiftUI'],
          },
          {
            id: 'ms-2027',
            year: '2027+',
            status: 'CTI TRACK',
            title: 'Engineering School',
            subtitle: 'CTI · Software & AI',
            summary:
              'A CTI engineering degree in work-study, focused on AI.',
            tags: ['CTI', 'Work-study', 'AI'],
          },
        ],
      },
    },
    skills: {
      eyebrow: 'Skills',
      title: 'My daily tools',
      description: 'My tools and workflow, project after project',
      projectsLabel: 'Related projects',
      workflow: {
        title: 'How I build',
        description:
          'I favour a clear understanding of architecture and interface design over piling up syntaxes. I orchestrate AI coding agents daily to prototype quickly, while staying in control of structure, strict typing and finishing touches.',
        steps: [
          '01. Architecture & UI',
          '02. AI orchestration & code',
          '03. Testing & deployment',
        ],
      },
      poles: buildSkillPoles({
        'web-interfaces': {
          title: 'Web & Interfaces',
          description: 'Building reactive, typed and accessible interfaces for web and mobile.',
        },
        'native-desktop': {
          title: 'Native & Desktop',
          description:
            'Creating native macOS utilities and lightweight, performance-focused desktop launchers.',
        },
        'versioning-deployment': {
          title: 'Versioning & Deployment',
          description: 'Version control, continuous integration and automated production releases.',
        },
      }),
    },
    contact: {
      eyebrow: 'Contact',
      title: 'A work-study contract, a project, an idea?',
      description:
        'A project, a work-study contract or an opportunity in software engineering? Write to me directly.',
      copied: 'Copied ✓',
      github: 'GitHub',
      linkedin: 'LinkedIn',
      cvLink: 'Download CV',
      liveTimeLabel: 'Local time · Alès / Montpellier',
      windowFallbackTitle: 'New Message',
      toLabel: 'To:',
      fromLabel: 'From:',
      fromPlaceholder: 'your.email@domain.com (optional)',
      subjectLabel: 'Subject:',
      subjectPlaceholder: 'Subject of your message...',
      bodyPlaceholder: 'Write your message here or pick a template above...',
      sendButton: 'Open default mail app',
      gmailButton: 'Gmail',
      outlookButton: 'Outlook',
      copyDraftButton: 'Copy message',
      copyDraftButtonShort: 'Copy',
      copiedDraftFeedback: 'Message copied',
      copiedDraftFeedbackShort: 'Copied',
      sentFeedback: 'Opening your email client...',
      charactersLabel: 'characters',
      readyToSend: 'Ready to send',
      templates: [
        {
          id: 'internship',
          label: 'Work-study',
          subject: 'Application — work-study in software development',
          body:
            "Hello Thibault,\n\nI'm reaching out about your search for a work-study contract. Your background and projects, especially your macOS utilities, caught my attention.\n\nWould you have fifteen minutes this week for a quick call? I'd be glad to walk you through the role and hear what you're looking for.\n\nBest regards,",
        },
        {
          id: 'engineering',
          label: 'Admission',
          subject: 'Engineering school admission — getting in touch',
          body:
            "Hello Thibault,\n\nYour application to our work-study engineering programme stood out to us. We'd like to discuss your file and your software projects in more detail.\n\nWould you be available for a thirty-minute interview in the coming days? Send me your availability and I'll confirm a slot.\n\nBest regards,",
        },
        {
          id: 'collab',
          label: 'Project',
          subject: 'Technical exchange around a project',
          body:
            "Hello Thibault,\n\nI came across your portfolio and your stance on strict typing and interface architecture resonated with me. I'd like to talk with you about a project we could collaborate on.\n\nThe scope is still open: I'd be curious to hear your take on the stack and on how to split the work.\n\nTalk soon,",
        },
      ],
    },
    commandPalette: {
      title: 'Command palette',
      placeholder: 'Search a section, a project, an action…',
      empty: 'No results.',
      groupNavigation: 'Navigation',
      groupProjects: 'Projects',
      groupActions: 'Quick actions',
      copyEmail: 'Copy email address',
      themeToLight: 'Switch to light theme',
      themeToDark: 'Switch to dark theme',
      openGithub: 'Open GitHub profile',
      downloadCv: 'Download resume',
      switchLanguage: 'Passer en français (FR)',
      closeHint: 'Esc',
      navigateHint: '↑↓ to navigate',
      executeHint: 'run',
    },
    contextMenu: {
      header: 'Quick Actions',
      commandPalette: 'Command palette',
      copyEmail: 'Copy email address',
      emailCopied: 'Email copied!',
      toggleLanguage: 'Switch to French (FR)',
      scrollToTop: 'Back to top',
      github: 'GitHub @traxqlf',
      enterBlueprint: 'Enable Blueprint mode',
      exitBlueprint: 'Exit Blueprint mode',
    },
    blueprint: {
      enter: 'Enable Blueprint mode (⌘I)',
      exit: 'Exit Blueprint mode (⌘I)',
      exitShort: 'Exit',
      hud: 'Blueprint',
      viewport: 'Viewport',
      cursor: 'Cursor',
      sections: {
        hero: 'Hero · Intro',
        projects: 'Projects · Showcase',
        timeline: 'Experience · Timeline',
        skills: 'Skills · Stack',
        contact: 'Contact',
        footer: 'Footer',
      },
    },
    footer: {
      signature: 'Alès · Montpellier — @traxqlf',
      rights: 'All rights reserved.',
      backToTop: 'Back to top',
    },
  },
}

