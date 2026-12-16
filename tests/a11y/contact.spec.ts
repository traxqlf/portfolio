import { expect, test } from '@playwright/test'
import type { Locator, Page } from '@playwright/test'

import { expectNoWcagViolations } from './helpers'

const COPY = {
  fr: {
    path: '/',
    formLabel: 'Formulaire de contact',
    send: 'Envoyer le message',
    sending: 'Envoi en cours…',
    sentTitle: 'Message envoyé',
    sentConfirmation: 'Merci, votre message est bien parti. Je vous réponds sous 24–48 h.',
    sendError:
      'Le message n’a pas pu être envoyé. Réessayez dans un instant ou utilisez l’un des canaux ci-dessous.',
    rateLimitError:
      'Trop d’envois récents. Patientez quelques minutes ou utilisez l’un des canaux ci-dessous.',
    validationError: 'Votre message doit contenir au moins 10 caractères, espaces exclus.',
    mailto: 'Messagerie',
    copyDraft: /^Copier/,
  },
  en: {
    path: '/en/',
    formLabel: 'Contact form',
    send: 'Send message',
    sending: 'Sending…',
    sentTitle: 'Message sent',
    sentConfirmation: 'Thank you, your message has been sent. I will reply within 24–48 hours.',
    sendError:
      'The message could not be sent. Try again in a moment or use one of the channels below.',
    rateLimitError:
      'Too many recent attempts. Wait a few minutes or use one of the channels below.',
    validationError: 'Your message must contain at least 10 characters, excluding spaces.',
    mailto: 'Mail app',
    copyDraft: /^Copy/,
  },
} as const

const DRAFT = {
  from: 'visiteur@example.test',
  subject: 'Échange autour d’une alternance',
  body: 'Bonjour, je souhaite échanger au sujet d’une alternance en développement logiciel.',
}

async function openContact(page: Page, path: string) {
  await page.goto(path)
  await page.evaluate(() => {
    for (const element of document.querySelectorAll<HTMLElement>('#contact .defer-render')) {
      element.style.contentVisibility = 'visible'
    }
  })
  await page.locator('#contact').scrollIntoViewIfNeeded()
}

async function fillDraft(form: Locator) {
  await form.locator('#contact-from').fill(DRAFT.from)
  await form.locator('#contact-subject').fill(DRAFT.subject)
  await form.locator('#contact-body').fill(DRAFT.body)
}

for (const [locale, copy] of Object.entries(COPY)) {
  test(`envoi direct : confirmation, champs vidés et secours conservés (${locale})`, async ({
    page,
  }) => {
    const payloads: Array<Record<string, unknown>> = []
    let release: (() => void) | undefined
    const pending = new Promise<void>((resolve) => {
      release = resolve
    })

    await page.route('**/api/contact', async (route) => {
      payloads.push(route.request().postDataJSON() as Record<string, unknown>)
      await pending
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ ok: true }),
      })
    })

    await openContact(page, copy.path)
    const form = page.getByRole('form', { name: copy.formLabel })
    await expect(form).toBeVisible()

    // Le champ leurre reste hors de l'arbre d'accessibilité et du focus clavier.
    const honeypot = form.locator('#contact-website')
    await expect(honeypot).toHaveAttribute('tabindex', '-1')
    expect(
      await honeypot.evaluate((element) => element.closest('[aria-hidden="true"]') !== null),
    ).toBe(true)

    await fillDraft(form)
    await form.getByRole('button', { name: copy.send, exact: true }).click()

    const sending = form.getByRole('button', { name: copy.sending, exact: true })
    await expect(sending).toBeDisabled()
    await expect.poll(() => payloads.length).toBe(1)
    expect(payloads[0]).toMatchObject({
      from: DRAFT.from,
      subject: DRAFT.subject,
      message: DRAFT.body,
      website: '',
    })
    expect(typeof payloads[0].startedAt).toBe('number')

    release?.()

    const sentPanel = page.locator('#contact [role="status"]', { hasText: copy.sentTitle })
    await expect(sentPanel).toBeVisible()
    await expect(sentPanel).toContainText(copy.sentConfirmation)
    await expect(form.getByRole('button', { name: copy.send, exact: true })).toBeEnabled()

    await expect(form.locator('#contact-from')).toHaveValue('')
    await expect(form.locator('#contact-subject')).toHaveValue('')
    await expect(form.locator('#contact-body')).toHaveValue('')

    // Les canaux de secours restent visibles après un envoi réussi.
    await expect(form.getByRole('button', { name: copy.copyDraft })).toBeVisible()
    await expect(form.getByRole('link', { name: copy.mailto, exact: true })).toBeVisible()
    await expect(form.getByRole('link', { name: 'Gmail', exact: true })).toBeVisible()
    await expect(form.getByRole('link', { name: 'Outlook', exact: true })).toBeVisible()

    await expectNoWcagViolations(page, '#contact')
  })
}

test('erreur d’envoi : message clair, brouillon conservé et secours disponibles', async ({
  page,
}) => {
  const copy = COPY.fr
  let calls = 0
  let releaseFirst: (() => void) | undefined
  const firstPending = new Promise<void>((resolve) => {
    releaseFirst = resolve
  })

  await page.route('**/api/contact', async (route) => {
    calls += 1
    if (calls === 1) {
      await firstPending
      await route.fulfill({
        status: 429,
        contentType: 'application/json',
        body: JSON.stringify({ ok: false, error: 'rate_limited' }),
      })
      return
    }
    await route.fulfill({
      status: 502,
      contentType: 'application/json',
      body: JSON.stringify({ ok: false, error: 'delivery_failed' }),
    })
  })

  await openContact(page, copy.path)
  const form = page.getByRole('form', { name: copy.formLabel })
  await fillDraft(form)
  await form.getByRole('button', { name: copy.send, exact: true }).click()
  await expect(form.getByRole('button', { name: copy.sending, exact: true })).toBeDisabled()
  releaseFirst?.()

  const alert = page.locator('#contact [role="alert"]')
  await expect(alert).toBeVisible()
  await expect(alert).toContainText(copy.rateLimitError)

  // Le visiteur ne perd pas son texte et peut passer par un canal de secours.
  await expect(form.locator('#contact-from')).toHaveValue(DRAFT.from)
  await expect(form.locator('#contact-subject')).toHaveValue(DRAFT.subject)
  await expect(form.locator('#contact-body')).toHaveValue(DRAFT.body)
  const mailto = form.getByRole('link', { name: copy.mailto, exact: true })
  await expect(mailto).toBeVisible()
  const mailtoHref = decodeURIComponent((await mailto.getAttribute('href')) ?? '')
  expect(mailtoHref).toContain('mailto:thibault.reverger28@gmail.com')
  expect(mailtoHref).toContain(`subject=${DRAFT.subject}`)
  expect(
    await form.getByRole('link', { name: 'Gmail', exact: true }).getAttribute('href'),
  ).toContain('mail.google.com')
  expect(
    await form.getByRole('link', { name: 'Outlook', exact: true }).getAttribute('href'),
  ).toContain('outlook.live.com')
  await expect(form.getByRole('button', { name: copy.copyDraft })).toBeVisible()

  await form.getByRole('button', { name: copy.send, exact: true }).click()
  await expect.poll(() => calls).toBe(2)
  await expect(alert).toContainText(copy.sendError)
  await expect(form.locator('#contact-body')).toHaveValue(DRAFT.body)

  // Un message fait uniquement d'espaces est refusé côté client, sans requête.
  await form.locator('#contact-body').fill('          ')
  await form.getByRole('button', { name: copy.send, exact: true }).click()
  await expect(alert).toContainText(copy.validationError)
  await expect.poll(() => calls).toBe(2)

  await expectNoWcagViolations(page, '#contact')
})
