import type { Locale } from './portfolio'

/**
 * Métadonnées légères des pages légales : elles restent dans le bundle
 * d'accueil pour les métadonnées de page et le pied de page. Le texte complet
 * vit dans `legal.ts`, chargé avec la page légale uniquement.
 */

export type LegalPageKind = 'notice' | 'privacy'

export interface LegalMeta {
  eyebrow: string
  title: string
  footerLabel: string
  description: string
  loading: string
  updatedLabel: string
  updatedAt: string
  tocTitle: string
  backHome: string
}

export const legalMeta: Record<Locale, Record<LegalPageKind, LegalMeta>> = {
  fr: {
    notice: {
      eyebrow: 'Informations légales',
      title: 'Mentions légales',
      footerLabel: 'Mentions légales',
      description:
        'Éditeur, hébergement, propriété intellectuelle, licences et responsabilité du portfolio de Thibault Reverger.',
      loading: 'Chargement de la page…',
      updatedLabel: 'Dernière mise à jour',
      updatedAt: '2026-12-15',
      tocTitle: 'Sommaire',
      backHome: 'Retour à l’accueil',
    },
    privacy: {
      eyebrow: 'Données personnelles',
      title: 'Politique de confidentialité',
      footerLabel: 'Confidentialité',
      description:
        'Données personnelles, mesures de performance, journaux techniques, stockage local et exercice des droits pour le portfolio de Thibault Reverger.',
      loading: 'Chargement de la page…',
      updatedLabel: 'Dernière mise à jour',
      updatedAt: '2026-12-15',
      tocTitle: 'Sommaire',
      backHome: 'Retour à l’accueil',
    },
  },
  en: {
    notice: {
      eyebrow: 'Legal information',
      title: 'Legal notice',
      footerLabel: 'Legal notice',
      description:
        'Publisher, hosting, intellectual property, licences and liability for Thibault Reverger’s portfolio.',
      loading: 'Loading page…',
      updatedLabel: 'Last updated',
      updatedAt: '2026-12-15',
      tocTitle: 'Contents',
      backHome: 'Back to home',
    },
    privacy: {
      eyebrow: 'Personal data',
      title: 'Privacy policy',
      footerLabel: 'Privacy',
      description:
        'Personal data, performance measurements, technical logs, local storage and how to exercise your rights on Thibault Reverger’s portfolio.',
      loading: 'Loading page…',
      updatedLabel: 'Last updated',
      updatedAt: '2026-12-15',
      tocTitle: 'Contents',
      backHome: 'Back to home',
    },
  },
}
