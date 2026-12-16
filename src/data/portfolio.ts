/**
 * Source unique de vérité du portfolio.
 * Tous les textes affichés dans les composants proviennent de ce fichier, dans
 * les deux langues : `portfolioData.fr` et `portfolioData.en`.
 */

export type Locale = 'fr' | 'en'

/* -------------------------------------------------------------------------- */
/*                                  Profil                                    */
/* -------------------------------------------------------------------------- */

interface Profile {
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

interface NavItem {
  /** Identifiant de la section ciblée (ancre `#id`). */
  id: string
  label: string
}

interface NavContent {
  items: NavItem[]
}

/* -------------------------------------------------------------------------- */
/*                                   Projets                                  */
/* -------------------------------------------------------------------------- */

/** Identifiant stable de catégorie : les libellés vivent dans la langue active. */
type ProjectCategory = 'web' | 'native'
export type ProjectIcon = 'fuel' | 'gamepad' | 'markdown' | 'invoice'
/** Signature chromatique d'un projet, déclinée par `projectVisuals`. */
export type ProjectAccent = 'emerald' | 'blue' | 'teal' | 'amber'
/** Châssis de la maquette affichée dans la vitrine pilotée au scroll. */
type ProjectFrame = 'phone' | 'screen' | 'window'

/** Champs non traduits : visuels, liens et stack technique. */
interface ProjectBase {
  stack: string[]
  image?: string
  imageDark?: string
  mobileImage?: string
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

/** Contenu long d'une page d'étude de cas, décliné par langue. */
export interface ProjectCaseStudy {
  /** Pourquoi le projet existe et pour qui. */
  context: string
  /** Contraintes concrètes qui ont guidé les choix. */
  constraints: string[]
  /** Décisions techniques, avec leur justification. */
  choices: { title: string; body: string }[]
  /** Ce qui est livré et ce que le projet démontre. */
  result: string
  /** Preuve chiffrée affichée en tête de fiche. */
  metric: { value: string; label: string; source: string; sourceUrl?: string }
  /** Contrainte qui a le plus pesé sur les choix. */
  mainConstraint: string
  /** Ce qui ne fonctionne pas encore, dit franchement. */
  limitation: string
  /** Vidéo de démonstration, optionnelle. */
  media?: { src: string; poster: string; captions: string; label: string; caption: string }
  role: string
  /** Date ISO de dernière mise à jour de la fiche. */
  updatedAt: string
  status: string
}

export interface Project extends ProjectBase, ProjectCopy {
  id: ProjectId
}

export type ProjectId = 'le-plein' | 'pulseps4' | 'cactmd' | 'tri-factures'

const projectOrder: ProjectId[] = ['le-plein', 'pulseps4', 'cactmd', 'tri-factures']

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
  'tri-factures': {
    stack: ['Python', 'PyWebView', 'SQLite', 'Factur-X', 'Excel'],
    image: '/projects/tri-factures.jpg',
    repoUrl: 'https://github.com/traxqlf/tri-factures',
    icon: 'invoice',
    accentColor: 'amber',
    frame: 'window',
  },
}

function buildProjects(copy: Record<ProjectId, ProjectCopy>): Project[] {
  return projectOrder.map((id) => ({ ...projectBase[id], ...copy[id], id }))
}

/* -------------------------------------------------------------------------- */
/*                        Scène d'arrivée (macOS / dev)                      */
/* -------------------------------------------------------------------------- */

interface HeroScene {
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

interface HeroContent {
  projectsCta: string
  /** Positionnement CTI affiché en tête du premier écran. */
  positioning: string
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

interface TimelineHistoryMilestone {
  id: HistoryMilestoneId
  year: string
  /** Libellé d'un mot affiché sous le médaillon. */
  label: string
}

/** Grande étape : année monumentale, statut, lieu, titre, phrase et tags. */
interface TimelinePersonalMilestone {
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
interface TimelineContent {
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

/** Les huit outils retenus, répartis sur les trois pôles. */
export type SkillToolId =
  | 'react'
  | 'typescript'
  | 'tailwind'
  | 'swift-swiftui'
  | 'tauri-rust'
  | 'python-pywebview'
  | 'git-github'
  | 'vercel'

/** Noms propres : identiques dans les deux langues, donc hors des blocs de copy. */
const skillToolNames: Record<SkillToolId, string> = {
  react: 'React',
  typescript: 'TypeScript',
  tailwind: 'Tailwind CSS',
  'swift-swiftui': 'Swift & SwiftUI',
  'tauri-rust': 'Tauri & Rust',
  'python-pywebview': 'Python & PyWebView',
  'git-github': 'Git & GitHub',
  vercel: 'Vercel',
}

interface SkillTool {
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
    tools: ['swift-swiftui', 'tauri-rust', 'python-pywebview'],
    projectIds: ['cactmd', 'tri-factures', 'pulseps4'],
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
interface SkillWorkflow {
  title: string
  description: string
  /** Trois étapes courtes, déjà numérotées dans le texte. */
  steps: string[]
}

interface SkillsContent {
  eyebrow: string
  title: string
  description: string
  /** Libellé accessible des liens vers les projets d'un pôle. */
  projectsLabel: string
  workflow: SkillWorkflow
  poles: SkillPole[]
}

/* -------------------------------------------------------------------------- */
/*                              Cap ingénieur                                 */
/* -------------------------------------------------------------------------- */

export type CapProofId = 'engineering' | 'shipped' | 'quality' | 'documented' | 'work-study'

export type CapProofLink =
  | { kind: 'notes'; label: string }
  | { kind: 'note'; noteId: 'tbt-mobile' | 'csp' | 'accessibilite'; label: string }
  | { kind: 'dossier'; label: string }
  | { kind: 'external'; href: string; label: string }

/** Une preuve concrète du cap CTI : un repère chiffré, des faits et des liens. */
interface CapProof {
  id: CapProofId
  /** Carte mise en avant sur les deux colonnes de la grille. */
  featured?: boolean
  /** Chiffre ou repère affiché en grand. */
  metric: string
  metricLabel: string
  title: string
  description: string
  /** Faits vérifiables, affichés en liste courte. */
  details: string[]
  /** Projets dont la fiche s'ouvre depuis la carte. */
  projectIds?: ProjectId[]
  links?: CapProofLink[]
}

interface CapEngineerContent {
  eyebrow: string
  title: string
  description: string
  /** Jalon affiché dans le panneau objectif. */
  steps: { year: string; label: string }[]
  targetLabel: string
  targetTitle: string
  targetDetail: string
  proofsLabel: string
  openProject: string
  proofs: CapProof[]
  contactCta: string
  cvCta: string
}

/* -------------------------------------------------------------------------- */
/*                              Textes d'interface                            */
/* -------------------------------------------------------------------------- */

interface TerminalContent {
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

interface DockContent {
  label: string
  top: string
  projects: string
  terminal: string
  timeline: string
  cap: string
  contact: string
  palette: string
  blueprint: string
  language: string
  theme: string
}

interface ProjectsContent {
  eyebrow: string
  title: string
  description: string
  previewAlt: string
  previewMobileAlt: string
  demo: string
  openDetail: string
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
  limitationTitle: string
  videoTitle: string
  videoNote: string
  sourceLabel: string
  updatedLabel: string
  constraintsTitle: string
  choicesTitle: string
  resultTitle: string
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

interface PaletteContent {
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

interface ContextMenuContent {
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
type BlueprintSection =
  | 'hero'
  | 'projects'
  | 'timeline'
  | 'cap'
  | 'skills'
  | 'contact'
  | 'footer'

interface BlueprintContent {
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
interface ContactContent {
  eyebrow: string
  title: string
  description: string
  /** Libellé accessible du formulaire de contact. */
  formLabel: string
  /** Bouton principal : envoie le message directement depuis le site. */
  sendDirectButton: string
  /** Libellé du bouton principal pendant l'envoi. */
  sendingButton: string
  /** Libellé du champ leurre invisible contre les robots. */
  websiteLabel: string
  /** Titre de la confirmation d'envoi direct. */
  sentConfirmationTitle: string
  /** Texte de la confirmation d'envoi direct. */
  sentConfirmation: string
  /** Message d'erreur quand l'envoi direct échoue. */
  sendError: string
  /** Message d'erreur quand trop d'envois ont été tentés. */
  rateLimitError: string
  /** Message d'erreur quand le message part trop vite après le chargement. */
  tooFastError: string
  /** Message d'erreur quand le message est vide ou trop court après nettoyage. */
  validationError: string
  /** Libellé du groupe des canaux de secours. */
  fallbackLabel: string
  /** Libellé court du lien mailto de secours. */
  mailtoButton: string
  /** Badge de disponibilité affiché sous l'accroche. */
  availabilityLabel: string
  /** Délai de réponse annoncé dans le badge. */
  responseTime: string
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
  /** Lien de secours : ouvre la messagerie par défaut de l'appareil via `mailto:`. */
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

interface FooterContent {
  /** Signature éditoriale : villes et pseudonyme. */
  signature: string
  rights: string
  backToTop: string
  /** Libellé du dossier BTS d'une page, téléchargeable en PDF. */
  btsDossier: string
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
  capEngineer: CapEngineerContent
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
        'Portfolio de Thibault Reverger, développeur web et logiciel à Montpellier : React, TypeScript, applications macOS en SwiftUI, Rust / Tauri et Python / PyWebView.',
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
        'Étudiant en BTS SIO à Montpellier et développeur en alternance. Je conçois des applications web en React/TypeScript et des logiciels desktop sur macOS et Windows en Swift, Rust et Python/PyWebView — par curiosité technique et pour résoudre des besoins concrets.',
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
        '  open <nom>   ouvrir une fiche (leplein, pulseps4, cactmd, trifactures)',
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
        '  trifactures  Tri Factures — tri de factures en Python / PyWebView',
        '',
        'Ouvrir une fiche : open <nom>   (ex. open pulseps4)',
      ],
      stack: [
        'Web       React · TypeScript · Vite · Tailwind CSS',
        'Natif     Swift · SwiftUI · AppKit · Rust · Tauri v2',
        'Python    PyWebView · SQLite · Factur-X · Excel',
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
      openUsage: 'usage : open <leplein | pulseps4 | cactmd | trifactures>',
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
      cap: 'Cap ingénieur',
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
        { id: 'cap-ingenieur', label: 'Cap ingénieur' },
        { id: 'stack', label: 'Stack' },
        { id: 'contact', label: 'Contact' },
      ],
    },
    hero: {
      projectsCta: 'Voir mes projets',
      positioning:
        'BTS SIO SLAM en alternance · objectif école d’ingénieurs CTI en alternance · mobilité Alès/Montpellier · disponible',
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
        'Des projets menés seul, du web au logiciel desktop. Les dépôts sont publics — trois sous licence MIT — et chaque fiche détaille les choix techniques.',
      previewAlt: 'Aperçu du projet',
      previewMobileAlt: 'Aperçu mobile du projet',
      demo: 'Démo en ligne',
      openDetail: 'Ouvrir le détail du projet',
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
      limitationTitle: 'Ce qui ne marche pas encore',
      videoTitle: 'Aperçu vidéo',
      videoNote: 'Captures réelles, sans audio.',
      sourceLabel: 'Voir la source',
      updatedLabel: 'Fiche mise à jour',
      constraintsTitle: 'Contraintes',
      choicesTitle: 'Choix techniques',
      resultTitle: 'Résultat',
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
        "le-plein": {
          "context": "Trouver une station-service moins chère demande souvent d’ouvrir plusieurs sites, puis de refaire le calcul soi-même. Le Plein réunit la carte, les prix et le calcul du plein dans une seule PWA, pensée d’abord pour le téléphone.",
          "metric": {
            "value": "1,24 s",
            "label": "LCP mobile (labo)",
            "source": "Médiane de 3 tests du 14 déc. 2026 · 390 px, Slow 4G, CPU ×4"
          },
          "mainConstraint": "Fonctionner sans base de données, avec une API publique et un proxy serverless, rester utilisable sur un réseau lent et calculer côté client le vrai coût d’un détour.",
          "constraints": [
            "Fonctionner sans base de données : les prix viennent d’une API publique via un proxy serverless, et l’interface doit rester utilisable sur un réseau lent.",
            "Rester lisible sur un écran de téléphone, avec une carte et plusieurs filtres.",
            "Éviter de charger tout le moteur cartographique avant que l’utilisateur en ait besoin.",
            "Classer les stations par coût réel, détour aller-retour compris, sans serveur de calcul."
          ],
          "choices": [
            {
              "title": "React + TypeScript, Vite",
              "body": "Une SPA typée, découpée en composants, servie en PWA. Le build Vite garde un premier chargement court."
            },
            {
              "title": "Cache local des prix",
              "body": "Les stations et les filtres sont conservés côté client pour que la liste reste consultable hors connexion."
            },
            {
              "title": "Carte chargée à la demande",
              "body": "Leaflet n’est chargé qu’au moment où la carte devient utile, pour alléger le premier rendu mobile."
            },
            {
              "title": "Plein malin : coût réel du détour",
              "body": "Une fonction TypeScript pure calcule les litres utiles, le carburant brûlé par l’aller-retour et le coût réel de chaque station. 13 tests unitaires dédiés (36 au total) et une CI GitHub Actions verrouillent le calcul."
            }
          ],
          "result": "La PWA est en ligne. Elle rassemble carte, filtres par carburant, calculateur et Plein malin, et son code source est publié sous licence MIT. Le projet m’a servi à travailler le chargement progressif, le cache et un algorithme de décision vérifié en intégration continue.",
          "limitation": "La carte n’est disponible hors connexion que pour les zones déjà consultées : les tuiles sont mises en cache 14 jours (300 max), les zones jamais ouvertes ne s’affichent pas. Plein malin suppose un aller-retour depuis votre position, mesure les distances à vol d’oiseau et ne compte pas le temps de trajet.",
          "media": {
            "src": "/projects/le-plein-apercu.mp4",
            "poster": "/projects/le-plein-clair.jpg",
            "captions": "/projects/le-plein-apercu.fr.vtt",
            "label": "Aperçu visuel de Le Plein.",
            "caption": "Montage de captures réelles de l’application « Le Plein. » (thèmes clair et sombre), sans audio."
          },
          "role": "Solo — cadrage, architecture React/PWA, UI mobile, cache local, algorithme Plein malin, mise en ligne Vercel.",
          "updatedAt": "2026-12-15",
          "status": "En ligne"
        },
        "pulseps4": {
          "context": "Rejouer à sa bibliothèque PC avec une interface proche de la PS4, sans souris ni clavier. PulsePS4 rassemble les jeux installés dans les launchers du quotidien et propose une navigation entièrement à la manette.",
          "metric": {
            "value": "22,5 Mo",
            "label": "Exécutable Windows portable",
            "source": "GitHub Releases v1.0.2 · 25 nov. 2026",
            "sourceUrl": "https://github.com/traxqlf/ps4-launcher/releases/tag/v1.0.2"
          },
          "mainConstraint": "Lire les bibliothèques Steam, Epic et GOG sans API commune, puis lancer les jeux sans bloquer l’interface.",
          "constraints": [
            "Lire plusieurs bibliothèques (Steam, Epic, GOG) sans API commune.",
            "Lancer les jeux sans alourdir l’application ni bloquer l’interface.",
            "Tout piloter à la manette, y compris les retours et le focus."
          ],
          "choices": [
            {
              "title": "Tauri v2 + Rust",
              "body": "Le cœur Rust scanne les dossiers et lance les exécutables ; l’interface React reste légère et communique par commandes IPC."
            },
            {
              "title": "Scan hors du thread UI",
              "body": "La lecture des manifestes et des dossiers tourne en arrière-plan ; l’interface reste fluide pendant la détection."
            },
            {
              "title": "Focus manette explicite",
              "body": "Chaque écran définit ses zones de focus et ses raccourcis, plutôt que de compter sur le comportement du navigateur."
            }
          ],
          "result": "Le code source de l’application est publié sous licence MIT. Elle m’a permis de travailler le pont Rust ↔ WebView, la gestion du focus et l’intégration de plusieurs sources de jeux dans une seule interface.",
          "limitation": "Windows uniquement. L’exécutable n’est pas signé : SmartScreen demande une confirmation au premier lancement.",
          "media": {
            "src": "/projects/pulseps4-apercu.mp4",
            "poster": "/projects/pulseps4.jpg",
            "captions": "/projects/pulseps4-apercu.fr.vtt",
            "label": "Aperçu visuel de PulsePS4",
            "caption": "Capture réelle de PulsePS4 (interface de bureau), avec un léger zoom, sans audio."
          },
          "role": "Solo — architecture Tauri/Rust, scan des bibliothèques, UI React, navigation manette, packaging Windows.",
          "updatedAt": "2026-12-15",
          "status": "Licence MIT"
        },
        "cactmd": {
          "context": "Prendre des notes en Markdown sans quitter macOS, tout en gardant les liens entre les notes visibles. cactMD réunit l’édition, la lecture et un graphe de notes dans une application native.",
          "metric": {
            "value": "3,5 Mo",
            "label": "Installeur macOS (Apple Silicon)",
            "source": "GitHub Releases v1.0.0 · 20 nov. 2026",
            "sourceUrl": "https://github.com/traxqlf/cactMD/releases/tag/v1.0.0"
          },
          "mainConstraint": "Afficher du Markdown et des wikilinks sans serveur, tout en restant fluide sur de longues notes.",
          "constraints": [
            "Rester natif et fluide sur macOS, y compris avec de longues notes.",
            "Rendre le Markdown et les wikilinks sans serveur ni conversion manuelle.",
            "Indexer et rechercher localement, sans envoyer les notes ailleurs."
          ],
          "choices": [
            {
              "title": "SwiftUI + AppKit",
              "body": "L’interface et les fenêtres suivent les conventions macOS ; AppKit gère les parties que SwiftUI ne couvre pas encore."
            },
            {
              "title": "WKWebView pour le rendu",
              "body": "Le Markdown est rendu dans une WKWebView, pilotée par un pont JavaScript pour le scroll et les liens."
            },
            {
              "title": "Index local",
              "body": "Les notes, les backlinks et le graphe sont indexés côté Swift, avec une mise à jour incrémentale à chaque sauvegarde."
            }
          ],
          "result": "Le code source de l’application est publié sous licence MIT. Elle m’a fait travailler le pont Swift ↔ JavaScript, la recherche locale et la représentation d’un graphe de connaissances dans une app native.",
          "limitation": "macOS 14+ sur Apple Silicon uniquement. L’app n’est pas notarisée : Gatekeeper demande « Ouvrir quand même » au premier lancement et après chaque mise à jour.",
          "media": {
            "src": "/projects/cactmd-apercu.mp4",
            "poster": "/projects/cactmd-clair.jpg",
            "captions": "/projects/cactmd-apercu.fr.vtt",
            "label": "Aperçu visuel de cactMD",
            "caption": "Montage de captures réelles de cactMD (thèmes clair et sombre), sans audio."
          },
          "role": "Solo — architecture Swift, pont WKWebView, design, index local.",
          "updatedAt": "2026-12-14",
          "status": "Licence MIT"
        },
        "tri-factures": {
          "context": "Une petite entreprise reçoit ses factures fournisseurs en PDF, entre boîtes mail et dossiers. Tri Factures lit chaque PDF, contrôle les montants et la TVA, range les factures et prépare le dossier du comptable, tout en laissant une validation humaine aux cas douteux.",
          "metric": {
            "value": "87,7 %",
            "label": "Couverture de src (mesure locale)",
            "source": "README du dépôt · seuil CI 85 % · 16 déc. 2026",
            "sourceUrl": "https://github.com/traxqlf/tri-factures/blob/main/README.md"
          },
          "mainConstraint": "Automatiser le tri sans jamais comptabiliser une facture douteuse ni perdre un document.",
          "constraints": [
            "Lire des PDF de formats variés : XML Factur-X d’abord, puis Gemini ou Claude si le XML est absent ou inutilisable.",
            "Vérifier HT + TVA = TTC, le détail de la TVA par taux et les comptes associés (20 %, 10 %, 5,5 %, 2,1 %) avant toute comptabilisation.",
            "Écarter les doublons sans rien supprimer : empreinte SHA-256 et ensemble fournisseur + numéro + type.",
            "Préparer un dossier comptable complet (journal d’achats FEC, CSV, PDF, manifeste SHA-256) sans jamais casser l’ancien dossier en cas de panne.",
            "Protéger les données locales : sauvegardes chiffrées AES-256-GCM, journaux sans secret et restauration vérifiée."
          ],
          "choices": [
            {
              "title": "Python 3.12 + PyWebView",
              "body": "La logique métier est en Python, l’interface HTML/CSS/JS tourne dans PyWebView. SQLite stocke les factures et openpyxl produit les classeurs Excel."
            },
            {
              "title": "Factur-X d’abord, IA en repli",
              "body": "Le XML Factur-X présent dans le PDF est lu en priorité ; s’il manque ou est inutilisable, le PDF part chez Gemini (par défaut) ou Claude."
            },
            {
              "title": "Validation humaine",
              "body": "Une facture douteuse, un destinataire, un SIREN ou un IBAN inhabituel, ou plus de 2 000 € TTC attend une décision dans l’interface : valider, corriger ou refuser. Un refus déplace le PDF, jamais à la poubelle."
            },
            {
              "title": "Export comptable vérifié",
              "body": "Le dossier comptable est construit à part, contrôlé, puis remplacé d’un seul coup. Chaque PDF copié est rouvert et comparé à son empreinte SHA-256 : une panne laisse l’ancien dossier intact."
            }
          ],
          "result": "Le dépôt public contient l’application complète, ses tests et sa CI sur macOS 14 et Windows Server 2022 : test d’intégration, pytest avec un seuil de couverture de 85 % (87,7 % mesurés localement), ruff et mypy. Une seconde tâche de CI, sur macOS 14, mène la revue visuelle Playwright avec axe-core. Le lot témoin de douze factures, toutes sous le seuil de 2 000 €, reste entièrement automatique.",
          "limitation": "Tous les achats sont écrits sur le compte 606300 « Achats non stockés » et toute la TVA est mise en déductible : le comptable doit reclasser les pièces destinées à la revente. ecritures_fec.txt est un journal d’achats au format FEC, pas un FEC légal complet.",
          "role": "Solo — pipeline Python (lecture, contrôle, classement, exports), validation humaine, interface PyWebView, sauvegardes chiffrées, tests et CI.",
          "updatedAt": "2026-12-16",
          "status": "Dépôt public"
        }
      },
      items: buildProjects({
        'le-plein': {
          title: 'Le Plein.',
          category: 'web',
          description:
            'Application web progressive (PWA) pour trouver en temps réel les stations-service les moins chères de France : carte interactive, filtres par carburant, calculateur de plein et algorithme « Plein malin » qui intègre le coût du détour.',
          architecture:
            'SPA React + TypeScript servie en PWA par Vite. L’état des filtres (carburant, rayon, tri) vit côté client, les prix proviennent de l’API publique des carburants et sont mis en cache localement ; la carte est rendue avec Leaflet. Le calcul « Plein malin » est une fonction TypeScript pure, couverte par 36 tests unitaires (dont 13 dédiés au calcul) et vérifiée en CI GitHub Actions.',
          highlights: [
            'Cache local des prix : la liste et les filtres restent utilisables hors connexion.',
            'Filtrage par carburant, distance et prix recalculé sans recharger la carte.',
            'Chargement différé du moteur cartographique pour alléger le premier rendu mobile.',
            'Plein malin : 13 tests dédiés au coût réel (litres utiles + détour), 36 tests au total.',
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
        'tri-factures': {
          title: 'Tri Factures',
          category: 'native',
          description:
            'Application macOS et Windows de tri de factures fournisseurs : lecture des PDF (Factur-X, Gemini ou Claude), contrôle des montants et de la TVA, validation humaine des cas douteux, classement et export comptable.',
          architecture:
            'Application desktop en Python 3.12 et PyWebView. La logique métier lit le XML Factur-X puis interroge Gemini ou Claude en repli, stocke les factures dans SQLite et remplit les classeurs Excel avec openpyxl. Le dossier comptable (journal d’achats FEC, CSV, PDF classés, manifeste SHA-256) est construit à part puis remplacé d’un bloc ; les sauvegardes sont chiffrées en AES-256-GCM.',
          highlights: [
            'Validation humaine : une facture douteuse ou de plus de 2 000 € TTC attend une décision (valider, corriger ou refuser).',
            'Deux verrous anti-doublon : empreinte SHA-256 et ensemble fournisseur + numéro + type.',
            'Contrôle de cohérence HT + TVA = TTC et de la ventilation de TVA par taux avant comptabilisation.',
            'Sauvegardes chiffrées AES-256-GCM avec restauration vérifiée dans un dossier temporaire.',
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
            subtitle: 'Le Plein. · PulsePS4 · cactMD · Tri Factures',
            summary: 'Le Plein., PulsePS4, cactMD et Tri Factures publiés.',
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
    capEngineer: {
      eyebrow: 'Objectif CTI',
      title: 'Cap ingénieur',
      description:
        'Mon cap : intégrer une école d’ingénieurs CTI en alternance et continuer à livrer des logiciels utiles. Ce projet s’appuie sur des preuves concrètes, vérifiables dans le dépôt.',
      targetLabel: 'Cap fixé',
      targetTitle: 'Diplôme d’ingénieur CTI',
      targetDetail: 'En alternance, spécialisé en logiciel et IA.',
      steps: [
        { year: '2025', label: 'BTS SIO SLAM · Moto Axxe' },
        { year: '2026', label: '4 applications publiées' },
        { year: '2027+', label: 'École d’ingénieurs CTI' },
      ],
      proofsLabel: 'Preuves concrètes',
      openProject: 'Ouvrir la fiche',
      proofs: [
        {
          id: 'engineering',
          featured: true,
          metric: '36',
          metricLabel: 'tests unitaires · CI',
          title: 'Plein malin : un algorithme testé',
          description:
            'Pour Le Plein., j’ai écrit un algorithme qui classe les stations par coût réel : prix du plein + carburant brûlé par le détour aller-retour estimé à vol d’oiseau, selon le réservoir, le niveau et la consommation.',
          details: [
            'Fonction TypeScript pure : distance de Haversine (vol d’oiseau), litres utiles, détour, coût réel et départage déterministe',
            '13 tests dédiés au calcul (36 au total, node:test) : seuil de rentabilité, égalités, cas limites, données invalides',
            'CI GitHub Actions : typage strict, tests et build à chaque push et pull request',
          ],
          projectIds: ['le-plein'],
          links: [
            {
              kind: 'external',
              href: 'https://github.com/traxqlf/le-plein-app/blob/main/src/lib/fill-plan.ts',
              label: 'Lire l’algorithme',
            },
            {
              kind: 'external',
              href: 'https://github.com/traxqlf/le-plein-app/blob/main/src/lib/fill-plan.test.ts',
              label: 'Voir les tests',
            },
            {
              kind: 'external',
              href: 'https://github.com/traxqlf/le-plein-app/actions/workflows/ci.yml',
              label: 'Voir la CI',
            },
          ],
        },
        {
          id: 'shipped',
          metric: '4',
          metricLabel: 'applications publiées',
          title: 'Des produits réels',
          description:
            'Quatre applications menées seul, du cadrage au packaging, dont trois avec un dépôt public sous licence MIT.',
          details: [
            'Le Plein. en ligne · releases macOS et Windows publiées · Tri Factures sur GitHub',
          ],
          projectIds: ['le-plein', 'pulseps4', 'cactmd', 'tri-factures'],
        },
        {
          id: 'quality',
          metric: '0',
          metricLabel: 'violation axe-core (pages testées)',
          title: 'Une qualité mesurée',
          description:
            'Accessibilité, performance et régressions visuelles sont contrôlées avant chaque mise en ligne.',
          details: [
            'Playwright + axe-core : pages FR/EN, clair/sombre, mobile/bureau, clavier et focus',
            'Budgets mobiles : LCP < 2,5 s, TBT < 200 ms, CLS < 0,1',
            '12 captures visuelles (écart max 1 %) et 10 tests des règles Vercel',
          ],
          links: [
            { kind: 'note', noteId: 'accessibilite', label: 'Lire la note accessibilité' },
          ],
        },
        {
          id: 'documented',
          metric: '3',
          metricLabel: 'notes techniques',
          title: 'Des choix expliqués',
          description: 'Chaque décision est documentée, mesurée et rattachée à un projet réel.',
          details: [
            'Notes : TBT mobile, CSP stricte, accessibilité',
            '4 études de cas : contexte, contraintes, choix, limites',
            'Dossier BTS d’une page : besoin, veille, tests, résultats, bilan',
          ],
          links: [
            { kind: 'notes', label: 'Lire les notes' },
            { kind: 'dossier', label: 'Dossier BTS (PDF)' },
          ],
        },
        {
          id: 'work-study',
          metric: '2025',
          metricLabel: 'chez Moto Axxe',
          title: 'Apprendre en entreprise',
          description:
            'BTS SIO SLAM à Ynov Campus Montpellier, en alternance chez Moto Axxe depuis septembre 2025.',
          details: [
            'Développement d’un site web et d’une application',
            'Conseil et accompagnement des clients',
            'Mobilité Alès / Montpellier · disponible',
          ],
        },
      ],
      contactCta: 'Échanger avec moi',
      cvCta: 'Télécharger le CV',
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
            'Création d’applications natives macOS, de launchers et d’outils desktop orientés performance.',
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
      formLabel: 'Formulaire de contact',
      sendDirectButton: 'Envoyer le message',
      sendingButton: 'Envoi en cours…',
      websiteLabel: 'Site web (laisser vide)',
      sentConfirmationTitle: 'Message envoyé',
      sentConfirmation: 'Merci, votre message est bien parti. Je vous réponds sous 24–48 h.',
      sendError:
        'Le message n’a pas pu être envoyé. Réessayez dans un instant ou utilisez l’un des canaux ci-dessous.',
      rateLimitError:
        'Trop d’envois récents. Patientez quelques minutes ou utilisez l’un des canaux ci-dessous.',
      tooFastError:
        'Veuillez patienter un instant, puis cliquez à nouveau sur « Envoyer le message ».',
      validationError: 'Votre message doit contenir au moins 10 caractères, espaces exclus.',
      fallbackLabel: 'Ou envoyer autrement :',
      mailtoButton: 'Messagerie',
      availabilityLabel: 'Disponible pour une alternance',
      responseTime: 'Réponse sous 24–48 h',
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
            'Bonjour Thibault,\n\nJe vous contacte au sujet de votre recherche d’alternance. Votre parcours et vos projets, notamment Tri Factures, ont retenu mon attention.\n\nAuriez-vous un créneau pour un échange de quinze minutes cette semaine ? Ce serait un plaisir de vous présenter le poste et d’entendre vos attentes.\n\nBien cordialement,',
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
        cap: 'Cap ingénieur · Preuves',
        skills: 'Stack · Compétences',
        contact: 'Contact',
        footer: 'Footer',
      },
    },
    footer: {
      signature: 'Alès · Montpellier — @traxqlf',
      rights: 'Tous droits réservés.',
      backToTop: 'Revenir en haut',
      btsDossier: 'Dossier BTS (PDF)',
    },
  },

  en: {
    meta: {
      title: 'Thibault Reverger — Web & Software Developer',
      description:
        'Portfolio of Thibault Reverger, web and software developer in Montpellier: React, TypeScript, macOS apps in SwiftUI, Rust / Tauri and Python / PyWebView.',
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
        'BTS SIO student in Montpellier and developer on a work-study contract. I build React/TypeScript web applications and desktop software on macOS and Windows in Swift, Rust and Python/PyWebView — out of technical curiosity and to solve concrete needs.',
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
        '  open <name>  open a project sheet (leplein, pulseps4, cactmd, trifactures)',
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
        '  trifactures  Tri Factures — invoice sorting in Python / PyWebView',
        '',
        'Open a sheet: open <name>   (e.g. open pulseps4)',
      ],
      stack: [
        'Web      React · TypeScript · Vite · Tailwind CSS',
        'Native   Swift · SwiftUI · AppKit · Rust · Tauri v2',
        'Python   PyWebView · SQLite · Factur-X · Excel',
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
      openUsage: 'usage: open <leplein | pulseps4 | cactmd | trifactures>',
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
      cap: 'Engineering track',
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
        { id: 'cap-ingenieur', label: 'Engineering track' },
        { id: 'stack', label: 'Skills' },
        { id: 'contact', label: 'Contact' },
      ],
    },
    hero: {
      projectsCta: 'View projects',
      positioning:
        'BTS SIO SLAM work-study · goal: CTI-accredited engineering school in work-study · mobility Alès/Montpellier · available',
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
        'Projects built alone, from the web to desktop software. The repositories are public — three under the MIT licence — and each project page details the technical choices.',
      previewAlt: 'Project preview',
      previewMobileAlt: 'Project mobile preview',
      demo: 'Live demo',
      openDetail: 'Open project details',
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
      limitationTitle: 'What does not work yet',
      videoTitle: 'Video preview',
      videoNote: 'Real screenshots, no audio.',
      sourceLabel: 'View source',
      updatedLabel: 'Case study updated',
      constraintsTitle: 'Constraints',
      choicesTitle: 'Technical choices',
      resultTitle: 'Result',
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
        "le-plein": {
          "context": "Finding a cheaper petrol station often means opening several sites and doing the maths yourself. Le Plein brings the map, prices and fill-up calculator into one PWA designed for the phone first.",
          "metric": {
            "value": "1.24 s",
            "label": "Mobile LCP (lab)",
            "source": "Median of 3 tests on 14 Dec 2026 · 390 px, Slow 4G, CPU ×4"
          },
          "mainConstraint": "Work without a database, with a public API and a serverless proxy, stay usable on a slow network and compute the real cost of a detour on the client.",
          "constraints": [
            "Work without a database: prices come from a public API through a serverless proxy, and the interface must remain usable on a slow network.",
            "Stay readable on a phone screen with a map and several filters.",
            "Avoid loading the whole map engine before the user needs it.",
            "Rank stations by real cost, round-trip detour included, without a compute server."
          ],
          "choices": [
            {
              "title": "React + TypeScript, Vite",
              "body": "A typed SPA split into components and shipped as a PWA. The Vite build keeps the first load short."
            },
            {
              "title": "Local price cache",
              "body": "Stations and filters are kept on the client so the list stays usable offline."
            },
            {
              "title": "Map loaded on demand",
              "body": "Leaflet loads only when the map becomes useful, which keeps the first mobile render light."
            },
            {
              "title": "Plein malin: real cost of the detour",
              "body": "A pure TypeScript function computes useful litres, fuel burnt on the round trip and each station’s real cost. 13 dedicated unit tests (36 in total) and a GitHub Actions CI lock the calculation down."
            }
          ],
          "result": "The PWA is live. It brings together a map, fuel filters, a calculator and Plein malin, and its source code is released under the MIT licence. The project let me work on progressive loading, caching and a decision algorithm verified in continuous integration.",
          "limitation": "The map is available offline only for areas already viewed: tiles are cached for 14 days (300 max), and areas never opened do not appear. Plein malin assumes a round trip from your position, measures distances as the crow flies and does not count travel time.",
          "media": {
            "src": "/projects/le-plein-apercu.mp4",
            "poster": "/projects/le-plein-clair.jpg",
            "captions": "/projects/le-plein-apercu.en.vtt",
            "label": "Visual preview of Le Plein.",
            "caption": "Montage of real screenshots from the “Le Plein.” app (light and dark themes), no audio."
          },
          "role": "Solo — scoping, React/PWA architecture, mobile UI, local cache, Plein malin algorithm, Vercel deployment.",
          "updatedAt": "2026-12-15",
          "status": "Live"
        },
        "pulseps4": {
          "context": "Playing a PC library again with a PS4-like interface, without a mouse or keyboard. PulsePS4 gathers the games installed in everyday launchers and offers gamepad-only navigation.",
          "metric": {
            "value": "22.5 MB",
            "label": "Portable Windows executable",
            "source": "GitHub Releases v1.0.2 · 25 Nov 2026",
            "sourceUrl": "https://github.com/traxqlf/ps4-launcher/releases/tag/v1.0.2"
          },
          "mainConstraint": "Read the Steam, Epic and GOG libraries without a shared API, then launch games without blocking the interface.",
          "constraints": [
            "Read several libraries (Steam, Epic, GOG) without a shared API.",
            "Launch games without making the app heavy or blocking the interface.",
            "Drive everything from the gamepad, including back actions and focus."
          ],
          "choices": [
            {
              "title": "Tauri v2 + Rust",
              "body": "The Rust core scans folders and launches executables; the React interface stays light and talks to it through IPC commands."
            },
            {
              "title": "Scan off the UI thread",
              "body": "Manifests and folders are read in the background, so the interface stays smooth during detection."
            },
            {
              "title": "Explicit gamepad focus",
              "body": "Each screen defines its focus zones and shortcuts instead of relying on browser behaviour."
            }
          ],
          "result": "The source code of the app is released under the MIT licence. It let me work on the Rust ↔ WebView bridge, focus management and the integration of several game sources in one interface.",
          "limitation": "Windows only. The executable is not signed: SmartScreen asks for confirmation on first launch.",
          "media": {
            "src": "/projects/pulseps4-apercu.mp4",
            "poster": "/projects/pulseps4.jpg",
            "captions": "/projects/pulseps4-apercu.en.vtt",
            "label": "Visual preview of PulsePS4",
            "caption": "Real PulsePS4 screenshot (desktop interface), with a slight zoom, no audio."
          },
          "role": "Solo — Tauri/Rust architecture, library scanning, React UI, gamepad navigation, Windows packaging.",
          "updatedAt": "2026-12-15",
          "status": "MIT licence"
        },
        "cactmd": {
          "context": "Taking Markdown notes without leaving macOS, while keeping the links between notes visible. cactMD combines editing, reading and a note graph in a native application.",
          "metric": {
            "value": "3.5 MB",
            "label": "macOS installer (Apple Silicon)",
            "source": "GitHub Releases v1.0.0 · 20 Nov 2026",
            "sourceUrl": "https://github.com/traxqlf/cactMD/releases/tag/v1.0.0"
          },
          "mainConstraint": "Render Markdown and wikilinks without a server, while staying smooth on long notes.",
          "constraints": [
            "Stay native and smooth on macOS, including with long notes.",
            "Render Markdown and wikilinks without a server or manual conversion.",
            "Index and search locally, without sending notes anywhere else."
          ],
          "choices": [
            {
              "title": "SwiftUI + AppKit",
              "body": "The interface and windows follow macOS conventions; AppKit handles the parts SwiftUI does not cover yet."
            },
            {
              "title": "WKWebView for rendering",
              "body": "Markdown is rendered in a WKWebView driven by a JavaScript bridge for scrolling and links."
            },
            {
              "title": "Local index",
              "body": "Notes, backlinks and the graph are indexed in Swift and updated incrementally on each save."
            }
          ],
          "result": "The source code of the app is released under the MIT licence. It made me work on the Swift ↔ JavaScript bridge, local search and the representation of a knowledge graph in a native app.",
          "limitation": "macOS 14+ on Apple Silicon only. The app is not notarised: Gatekeeper asks to “Open Anyway” on first launch and after each update.",
          "media": {
            "src": "/projects/cactmd-apercu.mp4",
            "poster": "/projects/cactmd-clair.jpg",
            "captions": "/projects/cactmd-apercu.en.vtt",
            "label": "Visual preview of cactMD",
            "caption": "Montage of real cactMD screenshots (light and dark themes), no audio."
          },
          "role": "Solo — Swift architecture, WKWebView bridge, design, local index.",
          "updatedAt": "2026-12-14",
          "status": "MIT licence"
        },
        "tri-factures": {
          "context": "A small company receives supplier invoices as PDFs, scattered across mailboxes and folders. Tri Factures reads each PDF, checks amounts and VAT, files the invoices and prepares the accountant’s folder, while leaving doubtful cases to a human decision.",
          "metric": {
            "value": "87.7%",
            "label": "src coverage (local measurement)",
            "source": "Repository README · 85% CI threshold · 16 Dec 2026",
            "sourceUrl": "https://github.com/traxqlf/tri-factures/blob/main/README.md"
          },
          "mainConstraint": "Automate sorting without ever posting a doubtful invoice or losing a document.",
          "constraints": [
            "Read PDFs in varied formats: Factur-X XML first, then Gemini or Claude when the XML is missing or unusable.",
            "Check HT + VAT = total, the VAT breakdown by rate and the matching accounts (20%, 10%, 5.5%, 2.1%) before any posting.",
            "Reject duplicates without deleting anything: SHA-256 fingerprint and supplier + number + type key.",
            "Build a complete accountant folder (FEC purchase journal, CSV, PDFs, SHA-256 manifest) without ever breaking the previous folder on failure.",
            "Protect local data: AES-256-GCM encrypted backups, secret-free logs and verified restoration."
          ],
          "choices": [
            {
              "title": "Python 3.12 + PyWebView",
              "body": "Business logic runs in Python; the HTML/CSS/JS interface runs in PyWebView. SQLite stores invoices and openpyxl produces the Excel workbooks."
            },
            {
              "title": "Factur-X first, AI as fallback",
              "body": "The Factur-X XML inside the PDF is read first; if it is missing or unusable, the PDF goes to Gemini (by default) or Claude."
            },
            {
              "title": "Human validation",
              "body": "A doubtful invoice, an unusual recipient, SIREN or IBAN, or more than €2,000 incl. tax waits for a decision in the interface: validate, correct or reject. A reject moves the PDF, never to the bin."
            },
            {
              "title": "Verified accounting export",
              "body": "The accountant folder is built aside, checked, then swapped in one go. Every copied PDF is reopened and compared with its SHA-256 fingerprint: a failure leaves the previous folder intact."
            }
          ],
          "result": "The public repository contains the full application, its tests and CI on macOS 14 and Windows Server 2022: integration test, pytest with an 85% coverage threshold (87.7% measured locally), ruff and mypy. A second CI job on macOS 14 runs the Playwright visual review with axe-core. The 12-invoice reference batch, all below the €2,000 threshold, stays fully automatic.",
          "limitation": "Every purchase is posted to account 606300 “Achats non stockés” and all VAT is marked deductible: the accountant must reclassify items meant for resale. ecritures_fec.txt is a purchase journal in FEC format, not a complete statutory FEC.",
          "role": "Solo — Python pipeline (parsing, checks, filing, exports), human validation, PyWebView interface, encrypted backups, tests and CI.",
          "updatedAt": "2026-12-16",
          "status": "Public repository"
        }
      },
      items: buildProjects({
        'le-plein': {
          title: 'Le Plein.',
          category: 'web',
          description:
            'Progressive web app (PWA) that finds the cheapest petrol stations in France in real time: interactive map, fuel filters, fill-up calculator and a “Plein malin” algorithm that includes the cost of the detour.',
          architecture:
            'React + TypeScript SPA shipped as a PWA by Vite. Filter state (fuel, radius, sorting) lives on the client, prices come from the public fuel API and are cached locally; the map is rendered with Leaflet. The “Plein malin” calculation is a pure TypeScript function covered by 36 unit tests (13 dedicated to the calculation) and checked in GitHub Actions CI.',
          highlights: [
            'Local price cache: the list and filters keep working offline.',
            'Fuel, distance and price filtering recomputed without reloading the map.',
            'Map engine lazy-loaded to keep the first mobile render light.',
            'Plein malin: 13 tests dedicated to real cost (useful litres + detour), 36 tests in total.',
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
        'tri-factures': {
          title: 'Tri Factures',
          category: 'native',
          description:
            'macOS and Windows app that sorts supplier invoices: PDF reading (Factur-X, Gemini or Claude), amount and VAT checks, human validation for doubtful cases, filing and accounting export.',
          architecture:
            'Desktop app in Python 3.12 and PyWebView. The business logic reads Factur-X XML then falls back to Gemini or Claude, stores invoices in SQLite and fills the Excel workbooks with openpyxl. The accountant folder (FEC purchase journal, CSV, filed PDFs, SHA-256 manifest) is built aside then swapped in one go; backups are encrypted with AES-256-GCM.',
          highlights: [
            'Human validation: a doubtful invoice or one above €2,000 incl. tax waits for a decision (validate, correct or reject).',
            'Two duplicate locks: SHA-256 fingerprint and supplier + number + type key.',
            'HT + VAT = total and VAT breakdown by rate checked before posting.',
            'AES-256-GCM encrypted backups with restoration verified in a temporary folder.',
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
            subtitle: 'Le Plein. · PulsePS4 · cactMD · Tri Factures',
            summary: 'Le Plein., PulsePS4, cactMD and Tri Factures ship to production.',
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
    capEngineer: {
      eyebrow: 'CTI goal',
      title: 'Engineering track',
      description:
        'My goal: join a CTI-accredited engineering school in work-study and keep shipping useful software. This track rests on concrete evidence anyone can check in the repository.',
      targetLabel: 'Target',
      targetTitle: 'CTI engineering degree',
      targetDetail: 'Work-study, focused on software and AI.',
      steps: [
        { year: '2025', label: 'BTS SIO SLAM · Moto Axxe' },
        { year: '2026', label: '4 apps published' },
        { year: '2027+', label: 'CTI engineering school' },
      ],
      proofsLabel: 'Concrete evidence',
      openProject: 'Open project sheet',
      proofs: [
        {
          id: 'engineering',
          featured: true,
          metric: '36',
          metricLabel: 'unit tests · CI',
          title: 'Plein malin: a tested algorithm',
          description:
            'For Le Plein., I wrote an algorithm that ranks stations by real cost: fuel cost plus fuel burnt on the round-trip detour estimated as the crow flies, based on tank size, fuel level and consumption.',
          details: [
            'Pure TypeScript function: Haversine distance (as the crow flies), useful litres, detour, real cost and deterministic tie-break',
            '13 tests dedicated to the calculation (36 in total, node:test): break-even point, ties, edge cases, invalid data',
            'GitHub Actions CI: strict typecheck, tests and build on every push and pull request',
          ],
          projectIds: ['le-plein'],
          links: [
            {
              kind: 'external',
              href: 'https://github.com/traxqlf/le-plein-app/blob/main/src/lib/fill-plan.ts',
              label: 'Read the algorithm',
            },
            {
              kind: 'external',
              href: 'https://github.com/traxqlf/le-plein-app/blob/main/src/lib/fill-plan.test.ts',
              label: 'View the tests',
            },
            {
              kind: 'external',
              href: 'https://github.com/traxqlf/le-plein-app/actions/workflows/ci.yml',
              label: 'View CI',
            },
          ],
        },
        {
          id: 'shipped',
          metric: '4',
          metricLabel: 'apps published',
          title: 'Real products',
          description:
            'Four applications built alone, from scoping to packaging, three of which have a public repository under the MIT licence.',
          details: ['Le Plein. live · macOS and Windows releases published · Tri Factures on GitHub'],
          projectIds: ['le-plein', 'pulseps4', 'cactmd', 'tri-factures'],
        },
        {
          id: 'quality',
          metric: '0',
          metricLabel: 'axe-core violations (pages tested)',
          title: 'Quality you can measure',
          description:
            'Accessibility, performance and visual regressions are checked before every release.',
          details: [
            'Playwright + axe-core: FR/EN pages, light/dark, mobile/desktop, keyboard and focus',
            'Mobile budgets: LCP < 2.5 s, TBT < 200 ms, CLS < 0.1',
            '12 visual snapshots (max 1% diff) and 10 Vercel rule tests',
          ],
          links: [
            { kind: 'note', noteId: 'accessibilite', label: 'Read the accessibility note' },
          ],
        },
        {
          id: 'documented',
          metric: '3',
          metricLabel: 'technical notes',
          title: 'Decisions explained',
          description: 'Every decision is documented, measured and tied to a real project.',
          details: [
            'Notes: mobile TBT, strict CSP, accessibility',
            '4 case studies: context, constraints, choices, limits',
            'One-page BTS dossier: needs, technology watch, tests, results, review',
          ],
          links: [
            { kind: 'notes', label: 'Read the notes' },
            { kind: 'dossier', label: 'BTS dossier (PDF)' },
          ],
        },
        {
          id: 'work-study',
          metric: '2025',
          metricLabel: 'at Moto Axxe',
          title: 'Learning on the job',
          description:
            'BTS SIO SLAM at Ynov Campus Montpellier, work-study at Moto Axxe since September 2025.',
          details: [
            'Building a website and an application',
            'Advising and supporting customers',
            'Mobility Alès / Montpellier · available',
          ],
        },
      ],
      contactCta: 'Get in touch',
      cvCta: 'Download CV',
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
            'Building native macOS apps, launchers and performance-focused desktop tools.',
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
      formLabel: 'Contact form',
      sendDirectButton: 'Send message',
      sendingButton: 'Sending…',
      websiteLabel: 'Website (leave blank)',
      sentConfirmationTitle: 'Message sent',
      sentConfirmation:
        'Thank you, your message has been sent. I will reply within 24–48 hours.',
      sendError:
        'The message could not be sent. Try again in a moment or use one of the channels below.',
      rateLimitError:
        'Too many recent attempts. Wait a few minutes or use one of the channels below.',
      tooFastError:
        'Please wait a moment, then click “Send message” again.',
      validationError: 'Your message must contain at least 10 characters, excluding spaces.',
      fallbackLabel: 'Or send another way:',
      mailtoButton: 'Mail app',
      availabilityLabel: 'Available for a work-study contract',
      responseTime: 'Reply within 24–48 h',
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
            "Hello Thibault,\n\nI'm reaching out about your search for a work-study contract. Your background and projects, especially Tri Factures, caught my attention.\n\nWould you have fifteen minutes this week for a quick call? I'd be glad to walk you through the role and hear what you're looking for.\n\nBest regards,",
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
        cap: 'Engineering track · Evidence',
        skills: 'Skills · Stack',
        contact: 'Contact',
        footer: 'Footer',
      },
    },
    footer: {
      signature: 'Alès · Montpellier — @traxqlf',
      rights: 'All rights reserved.',
      backToTop: 'Back to top',
      btsDossier: 'BTS dossier (PDF)',
    },
  },
}

