import type { LegalPageKind } from './legalMeta'
import type { Locale } from './portfolio'

/**
 * Corps des mentions légales et de la politique de confidentialité, dans les
 * deux langues. Le texte accepte des liens au format `[libellé](url)`, rendus
 * par `LegalPage`. Les métadonnées légères vivent dans `legalMeta.ts`.
 */

export interface LegalSection {
  id: string
  title: string
  paragraphs: string[]
}

export const legalSections: Record<Locale, Record<LegalPageKind, LegalSection[]>> = {
  fr: {
    notice: [
      {
        id: 'editor',
        title: 'Éditeur du site',
        paragraphs: [
          'Le site [thibaultreverger.vercel.app](https://thibaultreverger.vercel.app/) est un portfolio personnel édité à titre non professionnel par Thibault Reverger, personne physique. Responsable de la publication : Thibault Reverger.',
          'Ce site ne publie pas le domicile ni le numéro de téléphone de l’éditeur. L’article 1-1-II de la loi pour la confiance dans l’économie numérique (LCEN) permet à un éditeur personne physique non professionnel de ne pas publier ses nom, prénoms, domicile et numéro de téléphone, à condition de communiquer ces informations à son hébergeur ; le site publie le nom et l’adresse de l’hébergeur ci-dessous, ainsi que l’adresse e-mail de contact choisie par l’éditeur : [thibault.reverger28@gmail.com](mailto:thibault.reverger28@gmail.com).',
        ],
      },
      {
        id: 'hosting',
        title: 'Hébergement',
        paragraphs: [
          'Le site est hébergé par Vercel Inc., 440 N Barranca Avenue #4133, Covina, CA 91723, États-Unis — [vercel.com](https://vercel.com).',
        ],
      },
      {
        id: 'intellectual-property',
        title: 'Propriété intellectuelle et licences',
        paragraphs: [
          'Le code source des quatre dépôts de projets liés depuis ce site est publié sous [licence MIT](https://opensource.org/license/mit), sauf mention contraire dans chaque dépôt. Les fichiers de licence sont accessibles ici : [Le Plein.](https://github.com/traxqlf/le-plein-app/blob/main/LICENSE), [PulsePS4](https://github.com/traxqlf/ps4-launcher/blob/main/LICENSE), [cactMD](https://github.com/traxqlf/cactMD/blob/main/LICENSE) et [trxqlf AutoClicker](https://github.com/traxqlf/autocliker-for-macos-trxqlf/blob/main/LICENSE). Cette licence autorise l’utilisation, la copie, la modification et la redistribution du code, à condition de conserver la mention de droits d’auteur et le texte de la licence.',
          'Les textes, le design, les visuels, les CV et le code source de ce portfolio restent la propriété de Thibault Reverger. Le dépôt du portfolio est visible publiquement sur GitHub, mais n’est pas publié sous licence libre : toute reproduction, modification ou redistribution hors des fonctionnalités de GitHub nécessite une autorisation écrite préalable.',
          'Les marques, logos et noms de produits tiers cités appartiennent à leurs propriétaires respectifs et ne sont pas couverts par la licence MIT. Le dépôt PulsePS4 contient un fichier NOTICE qui précise l’absence de lien avec Sony Interactive Entertainment.',
        ],
      },
      {
        id: 'liability',
        title: 'Liens et responsabilité',
        paragraphs: [
          'Le site renvoie vers des services tiers (GitHub, LinkedIn, applications en ligne, services de messagerie). Thibault Reverger ne contrôle pas ces services et décline toute responsabilité quant à leur contenu ou à leurs politiques.',
          'Les informations publiées sont fournies à titre indicatif, avec le souci d’être exactes et à jour. Elles ne constituent pas un conseil professionnel. Le site peut être modifié ou interrompu sans préavis.',
        ],
      },
      {
        id: 'personal-data',
        title: 'Données personnelles',
        paragraphs: [
          'Le traitement des données personnelles (contact, mesures de performance, journaux techniques, stockage local et exercice des droits) est décrit dans la [politique de confidentialité](/politique-de-confidentialite/).',
        ],
      },
      {
        id: 'changes',
        title: 'Modification de cette page',
        paragraphs: [
          'Cette page peut être mise à jour pour refléter un changement du site ou de la réglementation. La date de dernière mise à jour figure en haut de page.',
        ],
      },
    ],
    privacy: [
      {
        id: 'controller',
        title: 'Responsable du traitement',
        paragraphs: [
          'Le responsable du traitement des données personnelles liées à ce site est Thibault Reverger, personne physique, Montpellier (Hérault), France. Pour toute question ou demande : [thibault.reverger28@gmail.com](mailto:thibault.reverger28@gmail.com).',
          'Le site est un portfolio personnel. Il ne propose ni compte utilisateur, ni paiement, ni newsletter. Le formulaire de contact permet toutefois d’envoyer un message à l’éditeur : il est traité par une fonction hébergée par Vercel, puis acheminé par e-mail via Resend (voir la section « Contact et messages »). Les informations décrites ci-dessous sont collectées directement auprès de vous (message, préférences) ou automatiquement lors de votre visite (journaux techniques et mesures de performance). L’adresse e-mail demandée par le formulaire est facultative : elle sert uniquement à vous répondre et son absence empêche une réponse, sauf si vous laissez d’autres coordonnées dans le message. Vous pouvez consulter le site sans transmettre de données de contact. Aucune décision automatisée ni aucun profilage n’est réalisé.',
        ],
      },
      {
        id: 'contact',
        title: 'Contact et messages',
        paragraphs: [
          'Le bloc contact propose deux façons d’écrire. Le formulaire envoie directement votre message depuis le site : une fonction Vercel transmet le message, son objet et, si vous le renseignez, votre adresse e-mail à Resend, prestataire d’envoi d’e-mails, qui l’achemine vers la boîte de réception de l’éditeur. Votre adresse e-mail sert uniquement à répondre (champ Reply-To de l’e-mail) ; elle n’est pas obligatoire pour envoyer, mais sans elle aucune réponse n’est possible, sauf si vous laissez d’autres coordonnées dans le message.',
          'Les canaux de secours restent disponibles : ouvrir votre messagerie par défaut (lien mailto), ouvrir Gmail ou Outlook avec l’objet et le message préremplis, ou copier le texte pour l’envoyer depuis votre propre messagerie. Avec Gmail ou Outlook, l’objet et le message sont placés dans le lien ouvert vers le service concerné, qui applique sa propre politique de confidentialité. Ces canaux n’envoient rien depuis le site et ne stockent rien côté site.',
          'Lors d’un envoi direct, la fonction de contact reçoit aussi votre adresse IP et l’heure d’ouverture du formulaire. Elle s’en sert uniquement pour limiter les abus (délai minimal, quota par adresse IP et champ invisible anti-robots) et garde un compteur en mémoire pendant dix minutes ; le contenu du message n’est pas journalisé par le site. Comme pour toute requête, Vercel traite les journaux techniques de connexion (voir la section « Hébergement et journaux techniques »).',
          'Le contenu du message, son objet et votre adresse e-mail éventuelle servent uniquement à vous répondre. Ils ne sont ni revendus ni utilisés à des fins publicitaires. Les messages reçus sont conservés le temps de traiter la demande, puis supprimés au plus tard douze mois après le dernier échange, sauf obligation légale ; vous pouvez demander leur suppression avant ce terme.',
          'Fondement : mesures précontractuelles ou intérêt légitime à répondre à une demande (article 6.1.b et 6.1.f du RGPD). La protection anti-spam repose sur l’intérêt légitime à préserver le formulaire contre les abus (article 6.1.f du RGPD).',
        ],
      },
      {
        id: 'performance',
        title: 'Mesures de performance',
        paragraphs: [
          'Le site charge Vercel Speed Insights, fourni par Vercel Inc., pour mesurer les performances réelles : route, URL, vitesse du réseau, navigateur, type d’appareil, système, pays, Web Vitals, attribution, version du SDK et date de réception. Chaque mesure est anonyme : l’outil ne stocke pas de quoi identifier un visiteur ni relier ses chargements de page entre eux.',
          'Fondement : intérêt légitime à mesurer la qualité technique du site (article 6.1.f du RGPD). Vercel agit comme sous-traitant. L’historique consultable dans le tableau de bord est de 7 jours sur l’offre Hobby, 30 jours sur l’offre Pro et 90 jours sur l’offre Enterprise au moment de la rédaction ; la durée de conservation des mesures suit la politique et l’offre Vercel utilisées.',
        ],
      },
      {
        id: 'hosting',
        title: 'Hébergement et journaux techniques',
        paragraphs: [
          'Le site est hébergé par Vercel Inc. (440 N Barranca Avenue #4133, Covina, CA 91723, États-Unis). Vercel traite des journaux techniques de connexion : adresse IP, date et heure, URL demandée, navigateur et informations système, localisation approximative. Ils servent à assurer la disponibilité, la sécurité et la prévention des abus.',
          'Ces journaux reposent sur l’intérêt légitime à exploiter un site sûr et disponible (article 6.1.f du RGPD). À titre indicatif, Vercel conserve les journaux d’exécution de l’offre Hobby pendant une heure ; les autres journaux de sécurité ou de fonctionnement suivent les durées prévues par Vercel.',
        ],
      },
      {
        id: 'cookies',
        title: 'Cookies et stockage local',
        paragraphs: [
          'Le site ne dépose aucun cookie et n’utilise aucun outil de statistiques de fréquentation ou de publicité. Il enregistre dans le stockage local (localStorage) de votre navigateur : portfolio.theme (thème clair ou sombre) et portfolio-locale (langue choisie explicitement).',
          'Ces valeurs restent sur votre appareil, ne sont pas envoyées au serveur et servent uniquement à appliquer vos choix d’affichage et de langue. Elles sont conservées jusqu’à ce que vous effaciez les données du site dans votre navigateur.',
        ],
      },
      {
        id: 'recipients',
        title: 'Destinataires',
        paragraphs: [
          'Les destinataires sont Vercel Inc. (hébergement, journaux techniques, fonction de contact et Vercel Speed Insights), Resend, Inc. (acheminement des e-mails envoyés depuis le formulaire), Google (Gmail, boîte de réception de l’éditeur), et, lorsque vous choisissez de l’utiliser, votre application de messagerie, Google (Gmail) ou Microsoft (Outlook).',
          'Aucune donnée n’est vendue, louée ou transmise à des fins publicitaires. Vercel et Resend agissent comme sous-traitants sur instruction de l’éditeur pour les traitements décrits ici, dans le cadre de leurs accords de traitement des données ; Google traite les messages reçus dans la boîte Gmail de l’éditeur selon ses propres conditions.',
        ],
      },
      {
        id: 'transfers',
        title: 'Transferts hors de l’Union européenne',
        paragraphs: [
          'Vercel Inc. et Resend, Inc. sont établis aux États-Unis. Les messages envoyés depuis le formulaire sont acheminés par Resend, dont les données sont stockées aux États-Unis ; les données de contact et les journaux techniques peuvent donc être traités hors de l’Union européenne.',
          'Les transferts sont encadrés par les clauses contractuelles types de la Commission européenne prévues dans les accords de traitement des données (DPA) de ces prestataires. Vercel Inc. et Resend, Inc. sont en outre certifiés au titre du cadre de protection des données UE–États-Unis (EU-U.S. Data Privacy Framework).',
        ],
      },
      {
        id: 'retention',
        title: 'Durées de conservation',
        paragraphs: [
          'Les durées applicables sont détaillées dans chaque section : messages reçus par e-mail (au plus tard douze mois après le dernier échange), e-mails et journaux d’envoi chez Resend (30 jours sur les offres Free, Pro et Scale au moment de la rédaction), compteur anti-spam en mémoire (dix minutes), mesures Vercel Speed Insights (selon la politique et l’offre Vercel ; historique consultable de 7, 30 ou 90 jours selon l’offre), journaux techniques Vercel (durée nécessaire à la sécurité et au fonctionnement, une heure pour les journaux d’exécution Hobby) et stockage local (jusqu’à sa suppression dans votre navigateur).',
          'Lorsque la loi impose une conservation plus longue ou qu’un litige est en cours, les données concernées sont conservées jusqu’à la fin de cette obligation ou de la procédure.',
        ],
      },
      {
        id: 'rights',
        title: 'Vos droits',
        paragraphs: [
          'Vous disposez des droits d’accès, de rectification, d’effacement, de limitation, d’opposition et de portabilité prévus par le RGPD et la loi Informatique et Libertés. Vous pouvez demander la communication des données que vous avez transmises et vous opposer aux traitements fondés sur l’intérêt légitime.',
          'Écrivez à [thibault.reverger28@gmail.com](mailto:thibault.reverger28@gmail.com) pour exercer ces droits. Une réponse est apportée dans un délai d’un mois, pouvant être prolongé de deux mois pour les demandes complexes. Vous pouvez aussi adresser une réclamation à la [CNIL](https://www.cnil.fr), 3 place de Fontenoy, TSA 80715, 75334 Paris Cedex 07.',
          'En France, vous pouvez définir des directives relatives au sort de vos données après votre décès. Ces directives peuvent être enregistrées auprès d’un tiers de confiance certifié ou transmises à l’éditeur.',
        ],
      },
      {
        id: 'security',
        title: 'Sécurité',
        paragraphs: [
          'Le site est servi en HTTPS et applique des en-têtes de sécurité (politique de contenu, interdiction d’intégration dans une iframe, contrôle du type MIME). Les messages du formulaire sont transmis à Resend par une connexion chiffrée, et la fonction de contact limite les abus (même origine, délai minimal, quota par adresse IP, champ invisible et validation des champs). Ces mesures ne garantissent pas une sécurité absolue.',
          'Les échanges par e-mail ne sont pas chiffrés de bout en bout : n’envoyez pas de données sensibles par ce moyen.',
        ],
      },
      {
        id: 'changes',
        title: 'Modification de cette politique',
        paragraphs: [
          'Cette politique peut être mise à jour pour refléter un changement du site ou de la réglementation. La date de dernière mise à jour figure en haut de page.',
        ],
      },
    ],
  },
  en: {
    notice: [
      {
        id: 'editor',
        title: 'Site publisher',
        paragraphs: [
          'The website [thibaultreverger.vercel.app](https://thibaultreverger.vercel.app/) is a personal portfolio published on a non-professional basis by Thibault Reverger, a private individual. Publishing editor: Thibault Reverger.',
          'This site does not publish the publisher’s home address or telephone number. Article 1-1-II of the French Law on Confidence in the Digital Economy (LCEN) allows a non-professional individual publisher to withhold their name, first names, home address and telephone number, provided these details are given to the hosting provider; the site publishes the host’s name and address below, together with the contact email chosen by the publisher: [thibault.reverger28@gmail.com](mailto:thibault.reverger28@gmail.com).',
        ],
      },
      {
        id: 'hosting',
        title: 'Hosting',
        paragraphs: [
          'The website is hosted by Vercel Inc., 440 N Barranca Avenue #4133, Covina, CA 91723, United States — [vercel.com](https://vercel.com).',
        ],
      },
      {
        id: 'intellectual-property',
        title: 'Intellectual property and licences',
        paragraphs: [
          'The source code of the four project repositories linked from this site is released under the [MIT licence](https://opensource.org/license/mit), unless otherwise stated in the repository. The licence files are available here: [Le Plein.](https://github.com/traxqlf/le-plein-app/blob/main/LICENSE), [PulsePS4](https://github.com/traxqlf/ps4-launcher/blob/main/LICENSE), [cactMD](https://github.com/traxqlf/cactMD/blob/main/LICENSE) and [trxqlf AutoClicker](https://github.com/traxqlf/autocliker-for-macos-trxqlf/blob/main/LICENSE). The licence allows use, copying, modification and redistribution of the code, provided the copyright notice and licence text are kept.',
          'The texts, design, graphics, CVs and source code of this portfolio remain the property of Thibault Reverger. The portfolio repository is publicly visible on GitHub but is not released under an open-source licence: any reproduction, modification or redistribution outside GitHub’s features requires prior written permission.',
          'Third-party trademarks, logos and product names belong to their respective owners and are not covered by the MIT licence. The PulsePS4 repository contains a NOTICE file stating that it is not affiliated with Sony Interactive Entertainment.',
        ],
      },
      {
        id: 'liability',
        title: 'Links and liability',
        paragraphs: [
          'The site links to third-party services (GitHub, LinkedIn, online applications, email services). Thibault Reverger has no control over these services and accepts no responsibility for their content or policies.',
          'The information published here is provided for guidance only and is kept as accurate and up to date as possible. It does not constitute professional advice. The site may be changed or interrupted without notice.',
        ],
      },
      {
        id: 'personal-data',
        title: 'Personal data',
        paragraphs: [
          'Personal data processing (contact, performance measurements, technical logs, local storage and rights) is described in the [privacy policy](/en/privacy-policy/).',
        ],
      },
      {
        id: 'changes',
        title: 'Changes to this page',
        paragraphs: [
          'This page may be updated to reflect changes to the site or to applicable regulations. The date of the last update appears at the top of the page.',
        ],
      },
    ],
    privacy: [
      {
        id: 'controller',
        title: 'Data controller',
        paragraphs: [
          'The controller for personal data related to this site is Thibault Reverger, a private individual based in Montpellier (Hérault), France. For any question or request: [thibault.reverger28@gmail.com](mailto:thibault.reverger28@gmail.com).',
          'This site is a personal portfolio. It has no user account, payment or newsletter. The contact form does, however, let you send a message to the publisher: it is processed by a function hosted by Vercel and then delivered by email through Resend (see the “Contact and messages” section). The information described below is collected directly from you (message, preferences) or automatically during your visit (technical logs and performance measurements). The email address requested by the form is optional: it is used only to reply, and without it no reply is possible unless you leave other contact details in the message. You can browse the site without sending contact data. No automated decision-making or profiling takes place.',
        ],
      },
      {
        id: 'contact',
        title: 'Contact and messages',
        paragraphs: [
          'The contact block offers two ways to get in touch. The form sends your message directly from the site: a Vercel function passes the message, its subject and, if you provide it, your email address to Resend, an email delivery provider, which delivers it to the publisher’s inbox. Your email address is used only to reply (Reply-To header); it is optional for sending, but without it no reply is possible unless you leave other contact details in the message.',
          'Fallback channels remain available: open your default mail app (mailto link), open Gmail or Outlook with the subject and body prefilled, or copy the text so you can send it from your own email service. With Gmail or Outlook, the subject and body are placed in the link opened to that service, which applies its own privacy policy. These channels send nothing from the site and store nothing on the site.',
          'When a message is sent directly, the contact function also receives your IP address and the time you opened the form. It uses them only to limit abuse (minimum delay, per-IP quota and invisible anti-robot field) and keeps a counter in memory for ten minutes; the message content is not logged by the site. As with any request, Vercel processes technical connection logs (see the “Hosting and technical logs” section).',
          'The message content, its subject and your optional email address are used only to reply to you. They are never sold or used for advertising. Received messages are kept for as long as needed to handle the request, then deleted no later than twelve months after the last exchange, unless a legal obligation requires otherwise; you may ask for them to be deleted sooner.',
          'Legal basis: pre-contractual steps or legitimate interest in replying to an enquiry (Article 6(1)(b) and 6(1)(f) GDPR). Anti-spam protection relies on the legitimate interest in protecting the form against abuse (Article 6(1)(f) GDPR).',
        ],
      },
      {
        id: 'performance',
        title: 'Performance measurements',
        paragraphs: [
          'The site loads Vercel Speed Insights, provided by Vercel Inc., to measure real-world performance: route, URL, network speed, browser, device type, operating system, country, Web Vitals, attribution, SDK version and time received. Each measurement is anonymous: the tool does not store anything that could identify a visitor or link their page loads together.',
          'Legal basis: legitimate interest in measuring the site’s technical quality (Article 6(1)(f) GDPR). Vercel acts as a processor. The history available in the dashboard is 7 days on the Hobby plan, 30 days on the Pro plan and 90 days on the Enterprise plan at the time of writing; retention of the measurements follows Vercel’s policy and the plan in use.',
        ],
      },
      {
        id: 'hosting',
        title: 'Hosting and technical logs',
        paragraphs: [
          'The site is hosted by Vercel Inc. (440 N Barranca Avenue #4133, Covina, CA 91723, United States). Vercel processes technical connection logs: IP address, date and time, requested URL, browser and system information, approximate location. They are used to keep the site available, secure and free from abuse.',
          'These logs rely on the legitimate interest in operating a secure, available site (Article 6(1)(f) GDPR). As an indication, Vercel keeps Hobby plan runtime logs for one hour; other security or operational logs follow the periods set by Vercel.',
        ],
      },
      {
        id: 'cookies',
        title: 'Cookies and local storage',
        paragraphs: [
          'The site sets no cookies and uses no traffic statistics or advertising tools. It stores the following in your browser’s local storage (localStorage): portfolio.theme (light or dark theme) and portfolio-locale (explicitly chosen language).',
          'These values stay on your device, are not sent to the server and are used only to apply your display and language choices. They are kept until you clear the site’s data in your browser.',
        ],
      },
      {
        id: 'recipients',
        title: 'Recipients',
        paragraphs: [
          'Recipients are Vercel Inc. (hosting, technical logs, contact function and Vercel Speed Insights), Resend, Inc. (delivery of emails sent from the form), Google (Gmail, the publisher’s inbox), and, when you choose to use it, your mail app, Google (Gmail) or Microsoft (Outlook).',
          'No data is sold, rented or shared for advertising. Vercel and Resend act as processors on the publisher’s instructions for the processing described here, under their data processing agreements; Google processes messages received in the publisher’s Gmail inbox under its own terms.',
        ],
      },
      {
        id: 'transfers',
        title: 'Transfers outside the European Union',
        paragraphs: [
          'Vercel Inc. and Resend, Inc. are established in the United States. Messages sent from the form are relayed by Resend, whose data is stored in the United States; contact data and technical logs may therefore be processed outside the European Union.',
          'Transfers are covered by the European Commission’s standard contractual clauses in these providers’ data processing agreements (DPAs). Vercel Inc. and Resend, Inc. are also certified under the EU-U.S. Data Privacy Framework.',
        ],
      },
      {
        id: 'retention',
        title: 'Retention periods',
        paragraphs: [
          'The applicable periods are detailed in each section: email messages received (no later than twelve months after the last exchange), emails and delivery logs at Resend (30 days on the Free, Pro and Scale plans at the time of writing), in-memory anti-spam counter (ten minutes), Vercel Speed Insights measurements (depending on Vercel’s policy and plan; history of 7, 30 or 90 days depending on the plan), Vercel technical logs (as long as needed for security and operation, one hour for Hobby runtime logs) and local storage (until cleared in your browser).',
          'Where the law requires longer retention or a dispute is ongoing, the relevant data is kept until that obligation or proceeding ends.',
        ],
      },
      {
        id: 'rights',
        title: 'Your rights',
        paragraphs: [
          'You have the rights of access, rectification, erasure, restriction, objection and portability under the GDPR and the French Data Protection Act. You may request a copy of the data you provided and object to processing based on legitimate interest.',
          'Email [thibault.reverger28@gmail.com](mailto:thibault.reverger28@gmail.com) to exercise these rights. A reply is provided within one month, which may be extended by two months for complex requests. You may also lodge a complaint with the French data protection authority, the [CNIL](https://www.cnil.fr), 3 place de Fontenoy, TSA 80715, 75334 Paris Cedex 07, France.',
          'In France, you may set directives regarding the handling of your data after your death. These directives may be registered with a certified trusted third party or sent to the publisher.',
        ],
      },
      {
        id: 'security',
        title: 'Security',
        paragraphs: [
          'The site is served over HTTPS and applies security headers (content security policy, ban on embedding in an iframe, MIME type sniffing protection). Messages from the form are sent to Resend over an encrypted connection, and the contact function limits abuse (same origin, minimum delay, per-IP quota, invisible field and field validation). These measures do not guarantee absolute security.',
          'Email is not end-to-end encrypted: do not send sensitive data this way.',
        ],
      },
      {
        id: 'changes',
        title: 'Changes to this policy',
        paragraphs: [
          'This policy may be updated to reflect changes to the site or to applicable regulations. The date of the last update appears at the top of the page.',
        ],
      },
    ],
  },
}
