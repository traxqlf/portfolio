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
          'Le traitement des données personnelles (contact, mesure d’audience, performances, journaux techniques, stockage local et exercice des droits) est décrit dans la [politique de confidentialité](/politique-de-confidentialite/).',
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
          'Le site est un portfolio personnel. Il ne propose ni compte utilisateur, ni paiement, ni newsletter, et aucun formulaire n’est envoyé à un serveur. Les informations décrites ci-dessous sont collectées directement auprès de vous (message, préférences) ou automatiquement lors de votre visite (journaux techniques, statistiques et mesures de performance). La fourniture de votre adresse e-mail est nécessaire pour recevoir une réponse ; vous pouvez consulter le site sans transmettre de données de contact. Aucune décision automatisée ni aucun profilage n’est réalisé.',
        ],
      },
      {
        id: 'contact',
        title: 'Contact et messages',
        paragraphs: [
          'Le composeur de contact ne transmet rien depuis le site. Il prépare un brouillon dans votre application de messagerie par défaut (lien mailto), ouvre Gmail ou Outlook avec l’objet et le message préremplis, ou copie le texte pour que vous l’envoyiez depuis votre propre messagerie. Lorsque vous choisissez Gmail ou Outlook, l’objet et le message sont placés dans le lien ouvert vers le service concerné, qui applique sa propre politique de confidentialité. Aucun message n’est envoyé ni stocké par le site.',
          'Si vous écrivez directement à l’éditeur, votre adresse e-mail, votre nom si vous le mentionnez et le contenu de votre message servent uniquement à vous répondre. Ils ne sont ni revendus ni utilisés à des fins publicitaires. Les échanges sont conservés le temps de traiter la demande, puis supprimés au plus tard douze mois après le dernier échange, sauf obligation légale ; vous pouvez demander leur suppression avant ce terme.',
          'Fondement : mesures précontractuelles ou intérêt légitime à répondre à une demande (article 6.1.b et 6.1.f du RGPD).',
        ],
      },
      {
        id: 'analytics',
        title: 'Mesure d’audience',
        paragraphs: [
          'Le site utilise Umami Cloud, édité par Umami Software, Inc. (28 Geary St, Suite 650 #243, San Francisco, CA, États-Unis), pour mesurer l’audience : pages vues, pages introuvables, erreurs JavaScript et événements d’interface (ouverture d’une fiche projet, téléchargement du CV, copie de l’adresse e-mail, ouverture du client de messagerie, changement de langue). Le script n’est chargé qu’en production, lorsqu’un identifiant de site est configuré, et uniquement après votre accord explicite. Sans accord, aucun script Umami n’est chargé. Il reste également désactivé si votre navigateur active Do Not Track (DNT) ou Global Privacy Control (GPC).',
          'Umami fonctionne sans cookie et n’écrit aucune donnée dans le stockage local de votre navigateur ; le script lit uniquement la clé umami.disabled, qui permet de désactiver la mesure d’audience. Il n’effectue aucun suivi d’un site à l’autre. L’adresse IP est traitée de façon transitoire pour dériver un identifiant de session pseudonyme et une localisation approximative (pays, région, ville) ; elle n’est pas enregistrée dans les enregistrements statistiques. Elle peut toutefois apparaître dans les journaux techniques d’Umami ou de son hébergeur, pour le fonctionnement et la sécurité du service, pendant la durée nécessaire à ces finalités.',
          'Umami Cloud conserve les statistiques selon l’offre et les réglages du compte Umami : au moment de la rédaction, l’offre Hobby prévoit six mois de rétention. Umami agit comme sous-traitant. Les données sont hébergées dans la région choisie dans la configuration du compte Umami, aux États-Unis ou en Allemagne.',
          'Cette mesure d’audience repose sur votre consentement (article 6.1.a du RGPD). Vous pouvez le retirer à tout moment depuis la [section « Mesure d’audience : votre choix »](#analytics-choice), sans que cela remette en cause les traitements déjà effectués. Les statistiques ne servent ni à la publicité ni à un recoupement avec des données provenant d’autres sites.',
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
          'Le site ne dépose aucun cookie publicitaire, analytique ou de suivi. Il enregistre dans le stockage local (localStorage) de votre navigateur : portfolio.theme (thème clair ou sombre), portfolio-locale (langue choisie explicitement) et portfolio.analytics-consent (votre accord ou refus pour la mesure d’audience).',
          'Ces valeurs restent sur votre appareil, ne sont pas envoyées au serveur et servent uniquement à appliquer vos choix et à respecter votre décision sur la mesure d’audience. Elles sont conservées jusqu’à ce que vous effaciez les données du site dans votre navigateur.',
          'Le bandeau de choix n’apparaît que si un identifiant Umami est configuré et qu’aucun accord ou refus n’a encore été enregistré. Vous pouvez modifier votre choix à tout moment dans la section « Mesure d’audience : votre choix » de cette politique.',
        ],
      },
      {
        id: 'recipients',
        title: 'Destinataires',
        paragraphs: [
          'Les destinataires sont Vercel Inc. (hébergement, journaux techniques, Vercel Speed Insights), Umami Software, Inc. (mesure d’audience), et, lorsque vous choisissez de l’utiliser, votre application de messagerie, Google (Gmail) ou Microsoft (Outlook).',
          'Aucune donnée n’est vendue, louée ou transmise à des fins publicitaires. Les prestataires agissent sur instruction de l’éditeur pour les traitements décrits ici, dans le cadre de leurs accords de traitement des données.',
        ],
      },
      {
        id: 'transfers',
        title: 'Transferts hors de l’Union européenne',
        paragraphs: [
          'Umami Software, Inc. et Vercel Inc. sont établis aux États-Unis. Umami Cloud propose des régions de données aux États-Unis et en Allemagne ; les données peuvent donc être traitées hors de l’Union européenne.',
          'Les transferts sont encadrés par les clauses contractuelles types de la Commission européenne prévues dans les accords de traitement des données (DPA) de ces prestataires. Vercel Inc. est en outre certifié au titre du cadre de protection des données UE–États-Unis (EU-U.S. Data Privacy Framework).',
        ],
      },
      {
        id: 'retention',
        title: 'Durées de conservation',
        paragraphs: [
          'Les durées applicables sont détaillées dans chaque section : messages e-mail (au plus tard douze mois après le dernier échange), statistiques Umami Cloud (selon l’offre et les réglages du compte ; six mois pour l’offre Hobby au moment de la rédaction), mesures Vercel Speed Insights (selon la politique et l’offre Vercel ; historique consultable de 7, 30 ou 90 jours selon l’offre), journaux techniques Vercel (durée nécessaire à la sécurité et au fonctionnement, une heure pour les journaux d’exécution Hobby) et stockage local (jusqu’à sa suppression dans votre navigateur).',
          'Lorsque la loi impose une conservation plus longue ou qu’un litige est en cours, les données concernées sont conservées jusqu’à la fin de cette obligation ou de la procédure.',
        ],
      },
      {
        id: 'rights',
        title: 'Vos droits',
        paragraphs: [
          'Vous disposez des droits d’accès, de rectification, d’effacement, de limitation, d’opposition et de portabilité prévus par le RGPD et la loi Informatique et Libertés. Vous pouvez demander la communication des données que vous avez transmises, vous opposer aux traitements fondés sur l’intérêt légitime et retirer à tout moment votre consentement à la mesure d’audience depuis cette politique.',
          'Écrivez à [thibault.reverger28@gmail.com](mailto:thibault.reverger28@gmail.com) pour exercer ces droits. Une réponse est apportée dans un délai d’un mois, pouvant être prolongé de deux mois pour les demandes complexes. Vous pouvez aussi adresser une réclamation à la [CNIL](https://www.cnil.fr), 3 place de Fontenoy, TSA 80715, 75334 Paris Cedex 07.',
          'En France, vous pouvez définir des directives relatives au sort de vos données après votre décès. Ces directives peuvent être enregistrées auprès d’un tiers de confiance certifié ou transmises à l’éditeur.',
        ],
      },
      {
        id: 'security',
        title: 'Sécurité',
        paragraphs: [
          'Le site est servi en HTTPS et applique des en-têtes de sécurité (politique de contenu, interdiction d’intégration dans une iframe, contrôle du type MIME). Ces mesures ne garantissent pas une sécurité absolue.',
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
          'Personal data processing (contact, analytics, performance, technical logs, local storage and rights) is described in the [privacy policy](/en/privacy-policy/).',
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
          'This site is a personal portfolio. It has no user account, payment or newsletter, and no form is sent to a server. The information described below is collected directly from you (message, preferences) or automatically during your visit (technical logs, statistics and performance measurements). Providing your email address is necessary to receive a reply; you can browse the site without sending contact data. No automated decision-making or profiling takes place.',
        ],
      },
      {
        id: 'contact',
        title: 'Contact and messages',
        paragraphs: [
          'The contact composer sends nothing from the site. It prepares a draft in your default mail app (mailto link), opens Gmail or Outlook with the subject and body prefilled, or copies the text so you can send it from your own email service. If you choose Gmail or Outlook, the subject and body are placed in the link opened to that service, which applies its own privacy policy. No message is sent to or stored by the site.',
          'If you email the publisher directly, your email address, your name if you give it, and the content of your message are used only to reply. They are never sold or used for advertising. Messages are kept for as long as needed to handle the request, then deleted no later than twelve months after the last exchange, unless a legal obligation requires otherwise; you may ask for them to be deleted sooner.',
          'Legal basis: pre-contractual steps or legitimate interest in replying to an enquiry (Article 6(1)(b) and 6(1)(f) GDPR).',
        ],
      },
      {
        id: 'analytics',
        title: 'Analytics',
        paragraphs: [
          'The site uses Umami Cloud, published by Umami Software, Inc. (28 Geary St, Suite 650 #243, San Francisco, CA, United States), to measure audience: page views, missing pages, JavaScript errors and interface events (opening a project page, downloading the CV, copying the email address, opening the mail client, changing language). The script loads only in production, when a site ID is configured, and only after your explicit consent. Without consent, no Umami script is loaded. It also stays off when your browser enables Do Not Track (DNT) or Global Privacy Control (GPC).',
          'Umami works without cookies and writes nothing to your browser’s local storage; the script only reads the umami.disabled key, which turns analytics off. It performs no cross-site tracking. The IP address is processed transiently to derive a pseudonymous session identifier and an approximate location (country, region, city); it is not stored in analytics records. It may however appear in Umami’s or its hosting provider’s technical logs for service operation and security, for as long as needed for those purposes.',
          'Umami Cloud retains statistics according to the Umami account’s plan and settings: at the time of writing, the Hobby plan provides six months of retention. Umami acts as a processor. Data is hosted in the region selected in the Umami account settings, in the United States or Germany.',
          'Analytics relies on your consent (Article 6(1)(a) GDPR). You may withdraw it at any time from the [“Analytics: your choice” section](#analytics-choice), without affecting processing carried out before withdrawal. Statistics are not used for advertising or combined with data from other sites.',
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
          'The site sets no advertising, analytics or tracking cookies. It stores the following in your browser’s local storage (localStorage): portfolio.theme (light or dark theme), portfolio-locale (explicitly chosen language) and portfolio.analytics-consent (your acceptance or refusal of analytics).',
          'These values stay on your device, are not sent to the server and are used only to apply your choices and honour your analytics decision. They are kept until you clear the site’s data in your browser.',
          'The choice banner only appears when an Umami site ID is configured and no acceptance or refusal has been saved yet. You can change your choice at any time in the “Analytics: your choice” section of this policy.',
        ],
      },
      {
        id: 'recipients',
        title: 'Recipients',
        paragraphs: [
          'Recipients are Vercel Inc. (hosting, technical logs, Vercel Speed Insights), Umami Software, Inc. (analytics), and, when you choose to use it, your mail app, Google (Gmail) or Microsoft (Outlook).',
          'No data is sold, rented or shared for advertising. Providers act on the publisher’s instructions for the processing described here, under their data processing agreements.',
        ],
      },
      {
        id: 'transfers',
        title: 'Transfers outside the European Union',
        paragraphs: [
          'Umami Software, Inc. and Vercel Inc. are established in the United States. Umami Cloud offers data regions in the United States and Germany; data may therefore be processed outside the European Union.',
          'Transfers are covered by the European Commission’s standard contractual clauses in these providers’ data processing agreements (DPAs). Vercel Inc. is also certified under the EU-U.S. Data Privacy Framework.',
        ],
      },
      {
        id: 'retention',
        title: 'Retention periods',
        paragraphs: [
          'The applicable periods are detailed in each section: email messages (no later than twelve months after the last exchange), Umami Cloud statistics (depending on the plan and account settings; six months for the Hobby plan at the time of writing), Vercel Speed Insights measurements (depending on Vercel’s policy and plan; history of 7, 30 or 90 days depending on the plan), Vercel technical logs (as long as needed for security and operation, one hour for Hobby runtime logs) and local storage (until cleared in your browser).',
          'Where the law requires longer retention or a dispute is ongoing, the relevant data is kept until that obligation or proceeding ends.',
        ],
      },
      {
        id: 'rights',
        title: 'Your rights',
        paragraphs: [
          'You have the rights of access, rectification, erasure, restriction, objection and portability under the GDPR and the French Data Protection Act. You may request a copy of the data you provided, object to processing based on legitimate interest and withdraw your consent to analytics at any time from this policy.',
          'Email [thibault.reverger28@gmail.com](mailto:thibault.reverger28@gmail.com) to exercise these rights. A reply is provided within one month, which may be extended by two months for complex requests. You may also lodge a complaint with the French data protection authority, the [CNIL](https://www.cnil.fr), 3 place de Fontenoy, TSA 80715, 75334 Paris Cedex 07, France.',
          'In France, you may set directives regarding the handling of your data after your death. These directives may be registered with a certified trusted third party or sent to the publisher.',
        ],
      },
      {
        id: 'security',
        title: 'Security',
        paragraphs: [
          'The site is served over HTTPS and applies security headers (content security policy, ban on embedding in an iframe, MIME type sniffing protection). These measures do not guarantee absolute security.',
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
