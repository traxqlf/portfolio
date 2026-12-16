import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import {
  ArrowUpRight,
  Check,
  CircleAlert,
  Clock,
  Copy,
  Download,
  ExternalLink,
  Github,
  Linkedin,
  LoaderCircle,
  Mail,
  MailCheck,
  Send,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

import { BlurFade, ClipReveal } from './MotionPrimitives'
import { ParisClock } from './ParisClock'
import { identity } from '../data/portfolio'
import type { MailTemplate, MailTemplateId } from '../data/portfolio'
import { useLanguage } from '../hooks/useLanguage'
import { useUiState } from '../hooks/useUiState'

/** Pseudonyme GitHub affiché à côté du lien, sans le préfixe d'URL. */
const githubHandle = identity.githubUrl.replace(/^https?:\/\/(www\.)?github\.com\//, '@')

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

type SendErrorCode = 'rate_limited' | 'too_fast' | 'validation' | 'generic'

function toSendErrorCode(code: string): SendErrorCode {
  if (code === 'rate_limited' || code === 'too_fast' || code === 'validation') return code
  return 'generic'
}

/** Style commun aux canaux de secours du composeur. */
const fallbackButtonClass =
  'tap-target inline-flex items-center justify-center gap-1.5 rounded-full border border-line bg-surface px-2.5 py-2 font-mono text-[0.65rem] tracking-[0.02em] whitespace-nowrap text-muted transition-colors duration-200 hover:bg-elevated hover:text-ink sm:px-3'

interface ProfileLinkProps {
  href: string
  label: string
  icon: LucideIcon
  /** Pseudonyme affiché après le libellé, en mono. */
  handle?: string
  /** Précision lue par les lecteurs d'écran (ex. le format du fichier). */
  ariaLabel?: string
  /** Télécharge la cible au lieu de l'ouvrir (CV en PDF). */
  download?: boolean
  /** Mesure du clic, sans changer la navigation. */
  onClick?: () => void
}

/** Un lien de profil du bloc contact : icône, libellé, puis flèche de sortie. */
function ProfileLink({
  href,
  label,
  icon: Icon,
  handle,
  ariaLabel,
  download,
  onClick,
}: ProfileLinkProps) {
  return (
    <a
      href={href}
      download={download ? '' : undefined}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={ariaLabel}
      onClick={onClick}
      className="tap-target group inline-flex max-w-full items-center gap-2 text-sm text-muted transition-colors hover:text-ink"
    >
      <Icon className="size-4 shrink-0" aria-hidden="true" />
      {label}
      {handle && <span className="font-mono text-xs text-subtle">{handle}</span>}
      <ArrowUpRight
        className="size-3.5 shrink-0 text-subtle transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
        aria-hidden="true"
      />
    </a>
  )
}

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
  const [sendStatus, setSendStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle')
  const [sendError, setSendError] = useState<SendErrorCode | null>(null)
  const [website, setWebsite] = useState('')
  const startedAt = useRef(0)
  const isSending = sendStatus === 'sending'
  // Le libellé est dérivé de la langue courante : une erreur affichée reste
  // traduite si le visiteur bascule FR/EN sans recharger la page.
  const sendErrorMessage = sendError
    ? {
        rate_limited: copy.rateLimitError,
        too_fast: copy.tooFastError,
        validation: copy.validationError,
        generic: copy.sendError,
      }[sendError]
    : ''

  const toTimer = useRef<number | null>(null)
  const draftTimer = useRef<number | null>(null)
  const sentTimer = useRef<number | null>(null)

  // Horodate l'ouverture du formulaire (délai anti-robot) et nettoie les
  // confirmations en cours si le composant est démonté.
  useEffect(() => {
    startedAt.current = Date.now()
    return () => {
      if (toTimer.current !== null) window.clearTimeout(toTimer.current)
      if (draftTimer.current !== null) window.clearTimeout(draftTimer.current)
      if (sentTimer.current !== null) window.clearTimeout(sentTimer.current)
    }
  }, [])

  const activeTemplate = copy.templates.find((template) => template.id === templateId) ?? null
  const windowTitle = subject.trim() || copy.windowFallbackTitle
  const characterCount = new Intl.NumberFormat(locale).format(body.length)
  const draftText = subject.trim()
    ? `${copy.subjectLabel} ${subject.trim()}\n\n${body.trim()}`
    : body.trim()

  // Signature ajoutée au brouillon quand le visiteur renseigne son adresse.
  const signature = from.trim() ? `\n\n${copy.fromLabel} ${from.trim()}` : ''
  const composeLinks = buildComposeLinks(
    profile.email,
    subject.trim(),
    `${body.trimEnd()}${signature}`,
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

  const clearSendFeedback = () => {
    if (sendStatus === 'success' || sendStatus === 'error') {
      setSendStatus('idle')
      setSendError(null)
    }
  }

  const applyTemplate = (template: MailTemplate) => {
    clearSendFeedback()
    setTemplateId(template.id)
    setSubject(template.subject)
    setBody(template.body)
  }

  const handleFromChange = (value: string) => {
    clearSendFeedback()
    setFrom(value)
  }

  // Toute retouche manuelle du brouillon désélectionne le modèle.
  const handleSubjectChange = (value: string) => {
    clearSendFeedback()
    setSubject(value)
    setTemplateId(null)
  }

  const handleBodyChange = (value: string) => {
    clearSendFeedback()
    setBody(value)
    setTemplateId(null)
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (isSending) return

    // `required` et `minLength` comptent les espaces : on vérifie le texte utile.
    if (body.trim().length < 10) {
      setSendStatus('error')
      setSendError('validation')
      return
    }

    setSendStatus('sending')
    setSendError(null)

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          from: from.trim(),
          subject: subject.trim(),
          message: body.trim(),
          website,
          startedAt: startedAt.current || Date.now(),
        }),
      })

      if (!response.ok) {
        let code = ''
        try {
          const payload = (await response.json()) as { error?: unknown }
          if (typeof payload.error === 'string') code = payload.error
        } catch {
          // Réponse non JSON : le message générique reste affiché.
        }

        setSendStatus('error')
        setSendError(toSendErrorCode(code))
        return
      }

      setSendStatus('success')
      triggerIslandNotice(copy.sentConfirmationTitle)
      setFrom('')
      setSubject('')
      setBody('')
      setTemplateId(null)
      setWebsite('')
      startedAt.current = Date.now()
    } catch {
      setSendStatus('error')
      setSendError('generic')
    }
  }

  return (
    <section
      id="contact"
      data-blueprint-label={content.blueprint.sections.contact}
      className="scroll-mt-20"
    >
      <div className="mx-auto w-full max-w-7xl px-6">
        <div className="hairline-divider" />
      </div>

      <div className="mx-auto w-full max-w-7xl px-5 py-16 sm:px-8 md:py-20">
        <BlurFade>
          <p className="font-mono text-[0.7rem] font-medium tracking-[0.18em] text-subtle uppercase">
            {copy.eyebrow}
          </p>
        </BlurFade>

        <div className="defer-render mt-6 grid items-start gap-10 lg:grid-cols-12 lg:gap-14">
          {/* Accroche et disponibilité, à gauche */}
          <div className="min-w-0 lg:col-span-5">
            <ClipReveal delay={0.06}>
              <h2 className="heading-section max-w-lg font-display text-3xl font-semibold text-balance sm:text-4xl lg:text-[2.6rem]">
                <span className="heading-fill">{copy.title}</span>
              </h2>
            </ClipReveal>

            <BlurFade delay={0.12}>
              <p className="mt-5 max-w-md text-base leading-relaxed text-pretty text-muted">
                {copy.description}
              </p>
            </BlurFade>

            {/* Disponibilité, délai de réponse et heure locale en direct */}
            <BlurFade delay={0.18}>
              <div className="mt-8 rounded-2xl border border-line bg-surface/60 px-4 py-3">
                <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span aria-hidden="true" className="relative flex size-2">
                    <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-500/70" />
                    <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
                  </span>
                  <span className="text-sm font-medium text-ink">{copy.availabilityLabel}</span>
                  <span aria-hidden="true" className="text-subtle/50">
                    ·
                  </span>
                  <span className="font-mono text-[0.7rem] font-medium tracking-[0.04em] text-emerald-800 uppercase dark:text-emerald-300">
                    {copy.responseTime}
                  </span>
                </p>
                <p className="mt-2 flex items-center gap-1.5 font-mono text-sm tabular-nums">
                  <Clock className="size-3.5 shrink-0 text-subtle" aria-hidden="true" />
                  <ParisClock />
                </p>
                <span className="mt-0.5 block font-mono text-[0.6rem] tracking-[0.16em] text-subtle uppercase">
                  {copy.liveTimeLabel}
                </span>
              </div>
            </BlurFade>

            {/* Les trois liens restent dans la même famille visuelle : icône,
                libellé, puis flèche de sortie. */}
            <BlurFade delay={0.24}>
              <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
                <ProfileLink
                  href={profile.githubUrl}
                  label={copy.github}
                  icon={Github}
                  handle={githubHandle}
                />
                <ProfileLink
                  href={profile.linkedinUrl}
                  label={copy.linkedin}
                  icon={Linkedin}
                />
                {profile.hasCv && (
                  <ProfileLink
                    href={profile.cvUrl}
                    label={copy.cvLink}
                    icon={Download}
                    ariaLabel={`${copy.cvLink} (PDF)`}
                    download
                  />
                )}
              </div>
            </BlurFade>
          </div>

          {/* Fenêtre de rédaction « Nouveau message », à droite */}
          <BlurFade delay={0.1} className="min-w-0 lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              aria-label={copy.formLabel}
              aria-busy={isSending ? true : undefined}
              className="glass-top-highlight relative overflow-hidden rounded-2xl border border-slate-900/15 bg-white/90 shadow-[0_24px_60px_-38px_rgba(2,6,23,0.5)] dark:border-line dark:bg-[#0A1224]/85 dark:shadow-[0_26px_60px_-50px_rgba(2,6,23,0.75)]"
            >
              {/* Champ leurre : invisible pour les visiteurs et les lecteurs d'écran. */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-0 left-[-9999px] h-px w-px overflow-hidden opacity-0"
              >
                <label htmlFor="contact-website">{copy.websiteLabel}</label>
                <input
                  id="contact-website"
                  name="website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={website}
                  onChange={(event) => setWebsite(event.target.value)}
                />
              </div>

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
                  className="tap-target inline-flex size-8 items-center justify-center justify-self-end rounded-full text-blue-600 transition-colors duration-200 hover:bg-blue-500/10 dark:text-sky-400 dark:hover:bg-sky-400/10"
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
                        ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                        : 'border-blue-500/25 bg-blue-500/[0.08] text-blue-700 hover:bg-blue-500/15 dark:border-sky-400/30 dark:bg-sky-400/10 dark:text-sky-300 dark:hover:bg-sky-400/15'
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

                <div className="flex items-center gap-3 rounded-lg px-1 py-2.5 transition-colors duration-200 focus-within:bg-blue-500/[0.04]">
                  <label
                    htmlFor="contact-from"
                    className="w-12 shrink-0 font-mono text-[0.62rem] tracking-[0.04em] text-subtle whitespace-nowrap"
                  >
                    {copy.fromLabel}
                  </label>
                  <input
                    id="contact-from"
                    name="from"
                    type="email"
                    value={from}
                    maxLength={254}
                    disabled={isSending}
                    onChange={(event) => handleFromChange(event.target.value)}
                    placeholder={copy.fromPlaceholder}
                    autoComplete="email"
                    className="tap-target w-full bg-transparent text-sm text-ink placeholder:text-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-inset disabled:opacity-60"
                  />
                </div>

                <div className="hairline-divider" />

                <div className="flex items-center gap-3 rounded-lg px-1 pt-2.5 transition-colors duration-200 focus-within:bg-blue-500/[0.04]">
                  <label
                    htmlFor="contact-subject"
                    className="w-12 shrink-0 font-mono text-[0.62rem] tracking-[0.04em] text-subtle whitespace-nowrap"
                  >
                    {copy.subjectLabel}
                  </label>
                  <input
                    id="contact-subject"
                    name="subject"
                    type="text"
                    value={subject}
                    maxLength={160}
                    disabled={isSending}
                    onChange={(event) => handleSubjectChange(event.target.value)}
                    placeholder={copy.subjectPlaceholder}
                    className="tap-target w-full bg-transparent text-sm font-medium text-ink placeholder:font-normal placeholder:text-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-inset disabled:opacity-60"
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
                        disabled={isSending}
                        onClick={() => applyTemplate(template)}
                        aria-pressed={isActive}
                        className={`tap-target inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[0.62rem] tracking-[0.04em] transition-colors duration-200 disabled:cursor-wait disabled:opacity-60 ${
                          isActive
                            ? 'border-blue-500/40 bg-blue-500/10 text-blue-700 dark:border-sky-400/40 dark:bg-sky-400/10 dark:text-sky-300'
                            : 'border-line text-muted hover:bg-elevated hover:text-ink'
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
                  name="message"
                  rows={5}
                  required
                  minLength={10}
                  maxLength={5000}
                  value={body}
                  disabled={isSending}
                  onChange={(event) => handleBodyChange(event.target.value)}
                  placeholder={copy.bodyPlaceholder}
                  className="mt-3 block w-full resize-none rounded-lg bg-transparent px-1 py-1 text-sm leading-relaxed text-ink transition-colors duration-200 placeholder:text-subtle focus-visible:bg-blue-500/[0.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-inset disabled:opacity-60"
                />
              </div>

              {sendStatus === 'success' && (
                <div
                  role="status"
                  className="mx-3 mb-3 flex items-start gap-2.5 rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-3 py-2.5 text-sm text-emerald-800 dark:border-emerald-400/35 dark:text-emerald-300 sm:mx-4"
                >
                  <MailCheck className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                  <div>
                    <p className="font-medium">{copy.sentConfirmationTitle}</p>
                    <p className="mt-0.5 text-xs leading-relaxed">{copy.sentConfirmation}</p>
                  </div>
                </div>
              )}

              {sendStatus === 'error' && (
                <div
                  role="alert"
                  className="mx-3 mb-3 flex items-start gap-2.5 rounded-xl border border-red-500/35 bg-red-500/10 px-3 py-2.5 text-sm text-red-800 dark:border-red-400/35 dark:text-red-300 sm:mx-4"
                >
                  <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                  <p className="leading-relaxed">{sendErrorMessage || copy.sendError}</p>
                </div>
              )}

              {/* Barre d'outils : compteur, envoi direct puis canaux de secours */}
              <div className="border-t border-line bg-elevated/50 px-3 py-3 sm:px-4">
                <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
                  <p className="flex items-center gap-1.5 font-mono text-[0.6rem] tracking-[0.1em] text-subtle uppercase tabular-nums">
                    <span className="whitespace-nowrap">
                      {characterCount} {copy.charactersLabel}
                    </span>
                    <span aria-hidden="true" className="text-subtle/40">
                      /
                    </span>
                    <span
                      className={`whitespace-nowrap ${
                        sendStatus === 'success'
                          ? 'text-emerald-700 dark:text-emerald-300'
                          : 'text-blue-600 dark:text-sky-400'
                      }`}
                    >
                      {sendStatus === 'success' ? copy.sentConfirmationTitle : copy.readyToSend}
                    </span>
                  </p>

                  <button
                    type="submit"
                    disabled={isSending}
                    className="btn btn-primary tap-target w-full justify-center px-4 py-2.5 text-xs disabled:cursor-wait disabled:opacity-70 sm:w-auto"
                  >
                    {isSending ? (
                      <LoaderCircle
                        className="size-3.5 shrink-0 animate-spin motion-reduce:animate-none"
                        aria-hidden="true"
                      />
                    ) : (
                      <Send className="size-3.5 shrink-0" aria-hidden="true" />
                    )}
                    {isSending ? copy.sendingButton : copy.sendDirectButton}
                  </button>
                </div>

                <div className="mt-3 flex flex-col gap-2 border-t border-line/70 pt-3 sm:flex-row sm:items-center sm:justify-between">
                  <p className="font-mono text-[0.6rem] tracking-[0.1em] text-subtle uppercase">
                    {copy.fallbackLabel}
                  </p>
                  <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center sm:justify-end">
                    <button
                      type="button"
                      onClick={copyDraft}
                      className={`${fallbackButtonClass} ${
                        draftCopied
                          ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                          : ''
                      }`}
                    >
                      {draftCopied ? (
                        <Check className="size-3.5 shrink-0" aria-hidden="true" />
                      ) : (
                        <Copy className="size-3.5 shrink-0" aria-hidden="true" />
                      )}
                      <span className="sm:hidden">
                        {draftCopied ? copy.copiedDraftFeedbackShort : copy.copyDraftButtonShort}
                      </span>
                      <span className="hidden sm:inline">
                        {draftCopied ? copy.copiedDraftFeedback : copy.copyDraftButton}
                      </span>
                    </button>

                    <a
                      href={composeLinks.mailto}
                      onClick={handleOpenInMail}
                      title={copy.sendButton}
                      className={fallbackButtonClass}
                    >
                      <Mail className="size-3.5 shrink-0" aria-hidden="true" />
                      {copy.mailtoButton}
                    </a>

                    {/* Webmails : un nouvel onglet s'ouvre sur le brouillon déjà rempli. */}
                    <a
                      href={composeLinks.gmail}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={fallbackButtonClass}
                    >
                      {copy.gmailButton}
                      <ExternalLink className="size-3 shrink-0 opacity-60" aria-hidden="true" />
                    </a>

                    <a
                      href={composeLinks.outlook}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={fallbackButtonClass}
                    >
                      {copy.outlookButton}
                      <ExternalLink className="size-3 shrink-0 opacity-60" aria-hidden="true" />
                    </a>
                  </div>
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
            </form>
          </BlurFade>
        </div>
      </div>
    </section>
  )
}
