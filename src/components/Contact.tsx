import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Check, Copy, ExternalLink, Github, Mail, Send } from 'lucide-react'

import { BlurFade, ClipReveal } from './MotionPrimitives'
import { identity } from '../data/portfolio'
import type { MailTemplate, MailTemplateId } from '../data/portfolio'
import { useLanguage } from '../hooks/useLanguage'
import { useUiState } from '../hooks/useUiState'

/** Pseudonyme GitHub affiché à côté du lien, sans le préfixe d'URL. */
const githubHandle = identity.githubUrl.replace(/^https?:\/\/(www\.)?github\.com\//, '@')

/** Heure de Paris, indépendante du fuseau de la machine du visiteur. */
const parisClock = new Intl.DateTimeFormat('fr-FR', {
  timeZone: 'Europe/Paris',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
})

/** Retard commun aux confirmations éphémères (copie, ouverture du client). */
const FEEDBACK_DURATION = 2200

/** Les trois canaux d'envoi, tous préremplis avec le même brouillon. */
interface ComposeLinks {
  /** Messagerie par défaut de l'appareil (Mail, Outlook, Thunderbird, Gmail Android…). */
  mailto: string
  /** Éditeur Gmail Web (`view=cm` ouvre directement la fenêtre de rédaction). */
  gmail: string
  /** Éditeur Outlook Web (lien profond vers la composition). */
  outlook: string
}

/**
 * `mailto:` attend des fins de ligne CRLF (RFC 6068) alors qu'`encodeURIComponent`
 * encode un saut de ligne en `%0A` : sans cette conversion, certains clients
 * fusionnent les paragraphes du brouillon.
 */
const encodeMailtoText = (value: string) =>
  encodeURIComponent(value).replace(/%0A/g, '%0D%0A')

/** Pilule compacte des raccourcis webmail, alignée sur le bouton de copie. */
const webmailButtonClass =
  'tap-target inline-flex items-center justify-center gap-1.5 rounded-full border border-control-line bg-surface px-2 py-2 font-mono text-[0.65rem] tracking-[0.02em] text-muted transition-colors duration-200 hover:bg-elevated hover:text-ink sm:px-2.5'

/**
 * Construit les trois liens d'envoi à partir du même destinataire, du même objet
 * et du même corps, pour que le brouillon soit identique quel que soit le canal.
 */
function buildComposeLinks(
  recipient: string,
  subjectText: string,
  bodyText: string,
): ComposeLinks {
  const to = encodeURIComponent(recipient)
  const subject = encodeURIComponent(subjectText)
  const body = encodeURIComponent(bodyText)

  return {
    mailto: `mailto:${to}?subject=${encodeMailtoText(subjectText)}&body=${encodeMailtoText(bodyText)}`,
    gmail: `https://mail.google.com/mail/?view=cm&fs=1&to=${to}&su=${subject}&body=${body}`,
    outlook: `https://outlook.live.com/mail/0/deeplink/compose?to=${to}&subject=${subject}&body=${body}`,
  }
}

export function Contact() {
  const { content, locale } = useLanguage()
  const { triggerIslandNotice } = useUiState()
  const copy = content.contact
  const { profile } = content

  const [toCopied, setToCopied] = useState(false)
  const [draftCopied, setDraftCopied] = useState(false)
  const [sent, setSent] = useState(false)
  const [from, setFrom] = useState('')
  const [subject, setSubject] = useState('')
  const [body, setBody] = useState('')
  const [templateId, setTemplateId] = useState<MailTemplateId | null>(null)
  const [time, setTime] = useState(() => parisClock.format(new Date()))

  const toTimer = useRef<number | null>(null)
  const draftTimer = useRef<number | null>(null)
  const sentTimer = useRef<number | null>(null)

  // Horloge en direct : une seconde de précision, nettoyée au démontage.
  useEffect(() => {
    const interval = window.setInterval(() => setTime(parisClock.format(new Date())), 1000)
    return () => window.clearInterval(interval)
  }, [])

  // Nettoyage des confirmations en cours si le composant est démonté.
  useEffect(() => {
    return () => {
      if (toTimer.current !== null) window.clearTimeout(toTimer.current)
      if (draftTimer.current !== null) window.clearTimeout(draftTimer.current)
      if (sentTimer.current !== null) window.clearTimeout(sentTimer.current)
    }
  }, [])

  const activeTemplate = copy.templates.find((template) => template.id === templateId) ?? null
  /*
   * Le modèle actif est relu dans le contenu courant : un changement de langue
   * retraduit donc objet et message sans effet de synchronisation. Dès que le
   * visiteur retouche le brouillon, `templateId` repasse à `null` et ses
   * propres valeurs reprennent la main.
   */
  const subjectValue = activeTemplate?.subject ?? subject
  const bodyValue = activeTemplate?.body ?? body
  const windowTitle = subjectValue.trim() || copy.windowFallbackTitle
  const characterCount = new Intl.NumberFormat(locale).format(bodyValue.length)
  const draftText = subjectValue.trim()
    ? `${copy.subjectLabel} ${subjectValue.trim()}\n\n${bodyValue.trim()}`
    : bodyValue.trim()

  // Signature ajoutée au brouillon quand le visiteur renseigne son adresse.
  const signature = from.trim() ? `\n\n${copy.fromLabel} ${from.trim()}` : ''
  const composeLinks = buildComposeLinks(
    profile.email,
    subjectValue.trim(),
    `${bodyValue.trimEnd()}${signature}`,
  )

  const copyAddress = async () => {
    try {
      await navigator.clipboard.writeText(profile.email)
    } catch {
      // Presse-papiers indisponible : on n'affiche pas de fausse confirmation.
      return
    }

    setToCopied(true)
    triggerIslandNotice(copy.copied)
    if (toTimer.current !== null) window.clearTimeout(toTimer.current)
    toTimer.current = window.setTimeout(() => setToCopied(false), FEEDBACK_DURATION)
  }

  const copyDraft = async () => {
    try {
      await navigator.clipboard.writeText(draftText)
    } catch {
      return
    }

    setDraftCopied(true)
    triggerIslandNotice(copy.copiedDraftFeedback)
    if (draftTimer.current !== null) window.clearTimeout(draftTimer.current)
    draftTimer.current = window.setTimeout(() => setDraftCopied(false), FEEDBACK_DURATION)
  }

  const handleOpenInMail = () => {
    setSent(true)
    triggerIslandNotice(copy.sentFeedback)
    if (sentTimer.current !== null) window.clearTimeout(sentTimer.current)
    sentTimer.current = window.setTimeout(() => setSent(false), FEEDBACK_DURATION)
  }

  const applyTemplate = (template: MailTemplate) => {
    setTemplateId(template.id)
    setSubject(template.subject)
    setBody(template.body)
  }

  // Toute retouche manuelle du brouillon désélectionne le modèle.
  const handleSubjectChange = (value: string) => {
    setSubject(value)
    setTemplateId(null)
  }

  const handleBodyChange = (value: string) => {
    setBody(value)
    setTemplateId(null)
  }

  return (
    <section
      id="contact"
      data-blueprint-label={content.blueprint.sections.contact}
      className="scroll-mt-20"
    >
      <div className="mx-auto w-full max-w-7xl px-5 sm:px-8">
        <div className="hairline-divider" />
      </div>

      <div className="mx-auto w-full max-w-7xl px-5 py-20 sm:px-8 md:py-24">
        <BlurFade>
          <p className="font-mono text-[0.7rem] font-medium tracking-[0.18em] text-subtle uppercase">
            {copy.eyebrow}
          </p>
        </BlurFade>

        <div className="mt-6 grid items-start gap-10 lg:grid-cols-12 lg:gap-14">
          {/* Accroche et disponibilité, à gauche */}
          <div className="min-w-0 lg:col-span-5">
            <ClipReveal delay={0.06}>
              <h2 className="max-w-lg font-display text-3xl font-semibold text-balance sm:text-4xl lg:text-[2.6rem]">
                {copy.title}
              </h2>
            </ClipReveal>

            <BlurFade delay={0.12}>
              <p className="mt-5 max-w-md text-base leading-relaxed text-pretty text-muted">
                {copy.description}
              </p>
            </BlurFade>

            {/* Badge télémétrique : heure locale en direct */}
            <BlurFade delay={0.18}>
              <div className="mt-8 inline-flex flex-col gap-1.5 rounded-2xl border border-line bg-surface/60 px-4 py-3">
                <span className="flex items-center gap-2 font-mono text-sm tabular-nums">
                  <span aria-hidden="true" className="relative flex size-1.5">
                    <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-500/70" />
                    <span className="relative inline-flex size-1.5 rounded-full bg-emerald-500" />
                  </span>
                  {time}
                </span>
                <span className="font-mono text-[0.6rem] tracking-[0.16em] text-subtle uppercase">
                  {copy.liveTimeLabel}
                </span>
              </div>
            </BlurFade>

            <BlurFade delay={0.24}>
              <a
                href={profile.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="tap-target group mt-6 inline-flex items-center gap-2 text-sm text-muted transition-colors hover:text-ink"
              >
                <Github className="size-4 shrink-0" aria-hidden="true" />
                {copy.github}
                <span className="font-mono text-xs text-subtle">{githubHandle}</span>
                <ArrowUpRight
                  className="size-3.5 shrink-0 text-subtle transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </a>
            </BlurFade>
          </div>

          {/* Fenêtre de rédaction « Nouveau message », à droite */}
          <BlurFade delay={0.1} className="min-w-0 lg:col-span-7">
            <div className="glass-top-highlight overflow-hidden rounded-2xl border border-slate-900/15 bg-white/90 shadow-[0_24px_60px_-38px_rgba(2,6,23,0.5)] dark:border-line dark:bg-[#0A1224]/85 dark:shadow-[0_26px_60px_-50px_rgba(2,6,23,0.75)]">
              {/* Barre de titre macOS : feux, objet en cours, envoi rapide */}
              <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 border-b border-line bg-elevated/50 px-3 py-2.5 sm:px-4">
                <span aria-hidden="true" className="flex items-center gap-1.5">
                  <span className="size-2.5 rounded-full bg-[#FF5F56]" />
                  <span className="size-2.5 rounded-full bg-[#FFBD2E]" />
                  <span className="size-2.5 rounded-full bg-[#27C93F]" />
                </span>

                <span className="max-w-[22ch] truncate text-center font-mono text-[11px] text-subtle sm:max-w-[34ch]">
                  {windowTitle}
                </span>

                <a
                  href={composeLinks.mailto}
                  onClick={handleOpenInMail}
                  aria-label={`${copy.sendButton} — ${windowTitle}`}
                  title={copy.sendButton}
                  className="tap-target justify-self-end inline-flex size-8 items-center justify-center rounded-full text-blue-600 transition-colors duration-200 hover:bg-blue-500/10 dark:text-sky-400 dark:hover:bg-sky-400/10"
                >
                  <Send className="size-4 -translate-x-px" aria-hidden="true" />
                </a>
              </div>

              {/* En-têtes : destinataire, expéditeur, objet */}
              <div className="px-3 pt-1 sm:px-4">
                <div className="flex min-w-0 items-center gap-3 rounded-lg px-1 py-2.5">
                  <span className="w-12 shrink-0 font-mono text-[0.62rem] tracking-[0.04em] text-subtle whitespace-nowrap">
                    {copy.toLabel}
                  </span>
                  <button
                    type="button"
                    onClick={copyAddress}
                    aria-label={`${copy.toLabel} ${profile.name} <${profile.email}>`}
                    className={`tap-target inline-flex max-w-full min-w-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs transition-colors duration-200 ${
                      toCopied
                        ? 'border-emerald-600 bg-emerald-500/10 text-emerald-700 dark:border-emerald-400 dark:text-emerald-400'
                        : 'border-blue-600 bg-blue-500/[0.08] text-blue-700 hover:bg-blue-500/15 dark:border-sky-400 dark:bg-sky-400/10 dark:text-sky-300 dark:hover:bg-sky-400/15'
                    }`}
                  >
                    <span className="truncate">
                      {toCopied ? (
                        copy.copied
                      ) : (
                        <>
                          {profile.name} &lt;{profile.email}&gt;
                        </>
                      )}
                    </span>
                    {toCopied ? null : (
                      <Copy className="size-3 shrink-0 opacity-60" aria-hidden="true" />
                    )}
                  </button>
                </div>

                <div className="hairline-divider" />

                <div className="flex items-center gap-3 rounded-lg px-1 py-2.5 transition-colors duration-200 focus-within:bg-blue-500/[0.04] focus-within:ring-2 focus-within:ring-blue-500">
                  <label
                    htmlFor="contact-from"
                    className="w-12 shrink-0 font-mono text-[0.62rem] tracking-[0.04em] text-subtle whitespace-nowrap"
                  >
                    {copy.fromLabel}
                  </label>
                  <input
                    id="contact-from"
                    type="email"
                    value={from}
                    onChange={(event) => setFrom(event.target.value)}
                    placeholder={copy.fromPlaceholder}
                    autoComplete="email"
                    className="tap-target w-full rounded-md border border-control-line bg-transparent px-2 py-1 text-base text-ink placeholder:text-subtle focus-visible:outline-none [@media(pointer:fine)]:text-sm"
                  />
                </div>

                <div className="hairline-divider" />

                <div className="flex items-center gap-3 rounded-lg px-1 pt-2.5 transition-colors duration-200 focus-within:bg-blue-500/[0.04] focus-within:ring-2 focus-within:ring-blue-500">
                  <label
                    htmlFor="contact-subject"
                    className="w-12 shrink-0 font-mono text-[0.62rem] tracking-[0.04em] text-subtle whitespace-nowrap"
                  >
                    {copy.subjectLabel}
                  </label>
                  <input
                    id="contact-subject"
                    type="text"
                    value={subjectValue}
                    onChange={(event) => handleSubjectChange(event.target.value)}
                    placeholder={copy.subjectPlaceholder}
                    className="tap-target w-full rounded-md border border-control-line bg-transparent px-2 py-1 text-base font-medium text-ink placeholder:font-normal placeholder:text-subtle focus-visible:outline-none [@media(pointer:fine)]:text-sm"
                  />
                </div>

                {/* Modèles rapides : un clic préremplit objet et message */}
                <div
                  role="group"
                  aria-label={copy.subjectLabel}
                  className="flex flex-wrap items-center gap-2 pt-2 pb-3 sm:pl-16"
                >
                  {copy.templates.map((template) => {
                    const isActive = template.id === activeTemplate?.id

                    return (
                      <button
                        key={template.id}
                        type="button"
                        onClick={() => applyTemplate(template)}
                        aria-pressed={isActive}
                        className={`tap-target inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[0.62rem] tracking-[0.04em] transition-colors duration-200 ${
                          isActive
                            ? 'border-blue-600 bg-blue-500/10 text-blue-700 dark:border-sky-400 dark:bg-sky-400/10 dark:text-sky-300'
                            : 'border-control-line text-muted hover:bg-elevated hover:text-ink'
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className={`size-1 rounded-full transition-colors duration-200 ${
                            isActive ? 'bg-blue-500 dark:bg-sky-400' : 'bg-subtle/40'
                          }`}
                        />
                        {template.label}
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Zone de rédaction */}
              <div className="px-3 pb-1 sm:px-4">
                <div className="hairline-divider" />
                <label htmlFor="contact-body" className="sr-only">
                  {copy.bodyPlaceholder}
                </label>
                <textarea
                  id="contact-body"
                  rows={5}
                  value={bodyValue}
                  onChange={(event) => handleBodyChange(event.target.value)}
                  placeholder={copy.bodyPlaceholder}
                  className="mt-3 block w-full resize-none rounded-lg border border-control-line bg-transparent px-2 py-2 text-base leading-relaxed text-ink transition-colors duration-200 placeholder:text-subtle focus-visible:bg-blue-500/[0.03] focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:outline-none [@media(pointer:fine)]:text-sm"
                />
              </div>

              {/* Barre d'outils : compteur puis copie / envoi */}
              <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2.5 border-t border-line bg-elevated/50 px-3 py-3 sm:px-4">
                <p className="flex items-center gap-1.5 font-mono text-[0.6rem] tracking-[0.1em] text-subtle uppercase tabular-nums">
                  <span className="whitespace-nowrap">
                    {characterCount} {copy.charactersLabel}
                  </span>
                  <span aria-hidden="true" className="text-subtle/60">
                    /
                  </span>
                  <span className="whitespace-nowrap text-blue-600 dark:text-sky-400">
                    {copy.readyToSend}
                  </span>
                </p>

                {/*
                 * Mobile : la CTA principale occupe toute la largeur, sur sa
                 * propre rangée ; les trois actions secondaires se partagent la
                 * rangée du dessous en trois colonnes tactiles égales. À partir
                 * de `sm`, tout revient sur une barre unique calée à droite.
                 */}
                <div className="flex w-full flex-col gap-2 sm:ms-auto sm:w-auto sm:flex-row sm:flex-wrap sm:items-center sm:justify-end">
                  <div className="order-2 grid grid-cols-3 gap-2 sm:order-none sm:flex sm:items-center">
                    <button
                      type="button"
                      onClick={copyDraft}
                      className={`btn tap-target justify-center px-2 py-2 text-xs sm:px-3.5 ${
                        draftCopied
                          ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                          : 'border-control-line bg-surface text-ink hover:bg-elevated'
                      }`}
                    >
                      {draftCopied ? (
                        <Check className="size-3.5 shrink-0" aria-hidden="true" />
                      ) : (
                        <Copy className="size-3.5 shrink-0" aria-hidden="true" />
                      )}
                      {draftCopied ? (
                        <>
                          <span className="sm:hidden">{copy.copiedDraftFeedbackShort}</span>
                          <span className="hidden sm:inline">{copy.copiedDraftFeedback}</span>
                        </>
                      ) : (
                        <>
                          <span className="sm:hidden">{copy.copyDraftButtonShort}</span>
                          <span className="hidden sm:inline">{copy.copyDraftButton}</span>
                        </>
                      )}
                    </button>

                    {/* Webmails : un nouvel onglet s'ouvre sur le brouillon déjà rempli. */}
                    <a
                      href={composeLinks.gmail}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={webmailButtonClass}
                    >
                      {copy.gmailButton}
                      <ExternalLink className="size-3 shrink-0 opacity-60" aria-hidden="true" />
                    </a>

                    <a
                      href={composeLinks.outlook}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={webmailButtonClass}
                    >
                      {copy.outlookButton}
                      <ExternalLink className="size-3 shrink-0 opacity-60" aria-hidden="true" />
                    </a>
                  </div>

                  <a
                    href={composeLinks.mailto}
                    onClick={handleOpenInMail}
                    className="btn btn-primary tap-target order-1 w-full justify-center px-3.5 py-2 text-xs sm:order-none sm:w-auto"
                  >
                    <Mail className="size-3.5 shrink-0" aria-hidden="true" />
                    {copy.sendButton}
                    <ArrowUpRight className="size-3.5 shrink-0 opacity-70" aria-hidden="true" />
                  </a>
                </div>
              </div>

              <p role="status" aria-live="polite" className="sr-only">
                {toCopied
                  ? copy.copied
                  : draftCopied
                    ? copy.copiedDraftFeedback
                    : sent
                      ? copy.sentFeedback
                      : ''}
              </p>
            </div>
          </BlurFade>
        </div>
      </div>
    </section>
  )
}
