import { useLanguage } from '../hooks/useLanguage'
import {
  analyticsChoiceRequired,
  analyticsConfigured,
  privacySignalEnabled,
  readAnalyticsConsent,
  setAnalyticsConsent,
} from '../lib/analytics'
import { legalPath } from '../lib/routes'
import { Link } from './Link'

const COPY = {
  fr: {
    bannerLabel: 'Choix de mesure d’audience',
    title: 'Mesure d’audience',
    bannerText:
      'Avec votre accord uniquement, Umami Cloud mesure les pages vues, les erreurs et quelques événements d’interface, sans cookie. Vous pouvez refuser ou changer d’avis à tout moment.',
    accept: 'Accepter la mesure d’audience',
    decline: 'Refuser',
    privacy: 'Politique de confidentialité',
    settingsTitle: 'Mesure d’audience : votre choix',
    statusUnconfigured:
      'La mesure d’audience Umami n’est pas configurée sur ce déploiement : aucun script n’est chargé et aucun choix n’est demandé.',
    statusPrivacySignal:
      'Votre navigateur demande de ne pas suivre (DNT ou GPC) : la mesure d’audience reste désactivée et aucun bandeau ne s’affiche.',
    statusGranted:
      'Votre accord est enregistré. Umami Cloud est actif sur ce navigateur ; vous pouvez retirer votre accord à tout moment.',
    statusDenied:
      'Vous avez refusé la mesure d’audience. Umami Cloud reste désactivé sur ce navigateur.',
    statusUnset:
      'Aucun choix n’est enregistré : Umami Cloud reste désactivé tant que vous n’avez pas accepté.',
    withdraw: 'Retirer mon accord',
    acceptShort: 'Accepter la mesure d’audience',
    declineShort: 'Refuser la mesure d’audience',
  },
  en: {
    bannerLabel: 'Analytics choice',
    title: 'Analytics',
    bannerText:
      'Only with your consent, Umami Cloud measures page views, errors and a few interface events, without cookies. You can decline or change your mind at any time.',
    accept: 'Accept analytics',
    decline: 'Decline',
    privacy: 'Privacy policy',
    settingsTitle: 'Analytics: your choice',
    statusUnconfigured:
      'Umami analytics is not configured on this deployment: no script is loaded and no choice is requested.',
    statusPrivacySignal:
      'Your browser requests not to be tracked (DNT or GPC): analytics stays off and no banner is shown.',
    statusGranted:
      'Your consent is recorded. Umami Cloud is active in this browser; you can withdraw your consent at any time.',
    statusDenied: 'You declined analytics. Umami Cloud stays off in this browser.',
    statusUnset:
      'No choice is recorded: Umami Cloud stays off until you accept.',
    withdraw: 'Withdraw my consent',
    acceptShort: 'Accept analytics',
    declineShort: 'Decline analytics',
  },
} as const

/** Bandeau de choix, affiché sur toutes les pages tant qu'aucune décision n'est prise. */
export function AnalyticsConsentBanner() {
  const { locale } = useLanguage()
  if (!analyticsChoiceRequired()) return null
  const copy = COPY[locale]

  return (
    <section
      aria-label={copy.bannerLabel}
      className="fixed inset-x-4 bottom-[calc(1rem+env(safe-area-inset-bottom,0px))] z-60 mx-auto max-w-2xl rounded-2xl border border-line bg-surface/95 p-4 shadow-2xl backdrop-blur-xl sm:p-5"
    >
      <p className="font-display text-base font-bold text-ink">{copy.title}</p>
      <p className="mt-2 text-sm leading-6 text-muted">{copy.bannerText}</p>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setAnalyticsConsent('granted')}
          className="btn btn-primary tap-target px-4 py-2 text-sm"
        >
          {copy.accept}
        </button>
        <button
          type="button"
          onClick={() => setAnalyticsConsent('denied')}
          className="btn btn-secondary tap-target px-4 py-2 text-sm"
        >
          {copy.decline}
        </button>
        <Link
          href={legalPath(locale, 'privacy')}
          className="tap-target inline-flex items-center text-sm text-muted underline decoration-2 underline-offset-4 transition-colors hover:text-ink"
        >
          {copy.privacy}
        </Link>
      </div>
    </section>
  )
}

/** Réglage du choix, intégré à la politique de confidentialité. */
export function AnalyticsConsentSettings() {
  const { locale } = useLanguage()
  const copy = COPY[locale]
  const configured = analyticsConfigured()
  const privacySignal = privacySignalEnabled()
  const consent = configured ? readAnalyticsConsent() : 'unset'
  const status = !configured
    ? copy.statusUnconfigured
    : privacySignal
      ? copy.statusPrivacySignal
      : consent === 'granted'
        ? copy.statusGranted
        : consent === 'denied'
          ? copy.statusDenied
          : copy.statusUnset

  return (
    <section
      id="analytics-choice"
      aria-labelledby="analytics-choice-title"
      className="scroll-mt-24 rounded-2xl border border-line bg-elevated/40 p-5 sm:p-6"
    >
      <h2
        id="analytics-choice-title"
        className="font-display text-2xl leading-tight font-bold text-ink sm:text-[1.7rem]"
      >
        {copy.settingsTitle}
      </h2>
      <p className="mt-3 text-base leading-8 text-muted">{status}</p>
      {configured && !privacySignal && (
        <div className="mt-4 flex flex-wrap gap-2">
          {consent === 'granted' ? (
            <button
              type="button"
              onClick={() => setAnalyticsConsent('denied')}
              className="btn btn-secondary tap-target px-4 py-2 text-sm"
            >
              {copy.withdraw}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setAnalyticsConsent('granted')}
              className="btn btn-primary tap-target px-4 py-2 text-sm"
            >
              {copy.acceptShort}
            </button>
          )}
          {consent === 'unset' && (
            <button
              type="button"
              onClick={() => setAnalyticsConsent('denied')}
              className="btn btn-secondary tap-target px-4 py-2 text-sm"
            >
              {copy.declineShort}
            </button>
          )}
        </div>
      )}
    </section>
  )
}
