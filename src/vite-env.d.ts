/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Identifiant public du site Umami Cloud. Vide = analytique désactivée. */
  readonly VITE_UMAMI_WEBSITE_ID?: string
  /** Domaine(s) autorisé(s), séparés par des virgules. */
  readonly VITE_UMAMI_DOMAIN?: string
  /** Version optionnelle attachée aux erreurs. */
  readonly VITE_UMAMI_RELEASE?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
