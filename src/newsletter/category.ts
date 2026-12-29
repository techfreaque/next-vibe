/**
 * Category definition for the Newsletter module.
 * Covers email campaigns, journey variants, queue processing, stats, and subscriber management.
 */

import type { CategoryDefinition } from "next-vibe/help-tool/category-types";
import { appMenuWords, menuLabel } from "next-vibe/help-tool/menu-label";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";

import { USER_ME_ALIAS } from "@/user/private/me/constants";

export const category: CategoryDefinition = {
  toolCopy: {
    "campaign-stats": {
      en: {
        title: "Email campaigns",
        description: "Track sends, opens, clicks and bounces by campaign.",
      },
      de: {
        title: "E-Mail-Kampagnen",
        description:
          "Versand, Öffnungen, Klicks und unzustellbare Mails je Kampagne verfolgen.",
      },
      pl: {
        title: "Kampanie e-mailowe",
        description:
          "Sprawdź wysyłki, otwarcia, kliknięcia i zwroty każdej kampanii.",
      },
      es: {
        title: "Campañas de correo",
        description:
          "Consulta los envíos, aperturas, clics y rebotes de cada campaña.",
      },
      fr: {
        title: "Campagnes e-mail",
        description:
          "Suivez les envois, les ouvertures, les clics et les rejets par campagne.",
      },
      it: {
        title: "Campagne email",
        description:
          "Controlla invii, aperture, clic e mancate consegne per campagna.",
      },
      sk: {
        title: "E-mailové kampane",
        description:
          "Sledujte odoslania, otvorenia, kliknutia a nedoručené správy v kampaniach.",
      },
      hi: {
        title: "ईमेल अभियान",
        description: "हर अभियान में भेजे और खोले गए ईमेल, क्लिक और न पहुँचने वाले ईमेल देखें।",
      },
      pt: {
        title: "Campanhas de e-mail",
        description:
          "Veja envios, aberturas, cliques e falhas de entrega por campanha.",
      },
      id: {
        title: "Kampanye email",
        description:
          "Pantau pengiriman, pembukaan, klik, dan email yang gagal terkirim per kampanye.",
      },
    },
    "email-campaigns": {
      en: {
        title: "Send due campaign emails",
        description: "Process the campaign emails scheduled to go out now.",
      },
      de: {
        title: "Fällige Kampagnen-Mails senden",
        description:
          "Zur geplanten Versandzeit anstehende E-Mails verarbeiten.",
      },
      pl: {
        title: "Wyślij zaplanowane maile",
        description:
          "Obsłuż wiadomości z kampanii, których termin wysyłki już nadszedł.",
      },
      es: {
        title: "Enviar correos pendientes",
        description:
          "Procesa los correos de campaña cuyo envío está previsto para ahora.",
      },
      fr: {
        title: "Envoyer les e-mails prévus",
        description:
          "Traitez les e-mails de campagne dont l’envoi est arrivé à échéance.",
      },
      it: {
        title: "Invia le email in programma",
        description:
          "Elabora le email delle campagne previste per questo momento.",
      },
      sk: {
        title: "Odoslať naplánované e-maily",
        description: "Spracujte správy kampaní, ktoré sa už majú odoslať.",
      },
      hi: {
        title: "तय समय वाले ईमेल भेजें",
        description: "जिन अभियान ईमेल को अब भेजना है, उनकी कतार चलाएँ।",
      },
      pt: {
        title: "Enviar e-mails agendados",
        description:
          "Processe os e-mails de campanha cujo horário de envio chegou.",
      },
      id: {
        title: "Kirim email sesuai jadwal",
        description: "Proses email kampanye yang sudah waktunya dikirim.",
      },
    },
    "leads_campaigns_email-campaigns_GET": {
      en: {
        title: "Campaign send settings",
        description:
          "Review the schedule, batch size and limits for sending campaign emails.",
      },
      de: {
        title: "Versandeinstellungen für Kampagnen",
        description: "Zeitplan, Stapelgröße und Versandlimits prüfen.",
      },
      pl: {
        title: "Ustawienia wysyłki kampanii",
        description: "Sprawdź harmonogram, wielkość partii i limity wysyłki.",
      },
      es: {
        title: "Ajustes de envío de campañas",
        description:
          "Consulta el calendario, el tamaño de los lotes y los límites de envío.",
      },
      fr: {
        title: "Paramètres d’envoi des campagnes",
        description:
          "Consultez le calendrier, la taille des lots et les limites d’envoi.",
      },
      it: {
        title: "Impostazioni di invio delle campagne",
        description:
          "Controlla la programmazione, la dimensione dei lotti e i limiti di invio.",
      },
      sk: {
        title: "Nastavenia odosielania kampaní",
        description:
          "Skontrolujte harmonogram, veľkosť dávok a limity odosielania.",
      },
      hi: {
        title: "अभियान भेजने की सेटिंग",
        description: "भेजने का समय, हर बैच का आकार और भेजने की सीमा देखें।",
      },
      pt: {
        title: "Configurações de envio das campanhas",
        description:
          "Confira os horários, o tamanho dos lotes e os limites de envio.",
      },
      id: {
        title: "Pengaturan pengiriman kampanye",
        description:
          "Lihat jadwal, jumlah email per kelompok, dan batas pengiriman.",
      },
    },
  },
  searchTerms: {
    "campaign-stats": {
      en: [
        "email campaigns",
        "email marketing",
        "campaign dashboard",
        "newsletter campaigns",
      ],
      de: [
        "e mail kampagnen",
        "mailkampagnen",
        "newsletter kampagnen",
        "kampagnenübersicht",
      ],
      pl: ["kampanie e mail", "kampanie mailingowe", "kampanie newsletterowe"],
      es: [
        "campañas de correo",
        "campañas de email",
        "campañas de correo electrónico",
        "email marketing",
      ],
      fr: [
        "campagnes e mail",
        "campagnes par e mail",
        "campagnes emailing",
        "campagnes newsletter",
      ],
      it: ["campagne email", "campagne newsletter", "email marketing"],
      sk: [
        "e mailové kampane",
        "newsletterové kampane",
        "kampane na rozosielanie e mailov",
      ],
      hi: ["ईमेल कैंपेन", "ईमेल अभियान", "न्यूज़लेटर अभियान"],
      pt: [
        "campanhas de e mail",
        "campanhas de email",
        "campanhas de newsletter",
      ],
      id: ["kampanye email", "kampanye buletin", "pemasaran lewat email"],
    },
  },
  key: "newsletter",
  job: "grow",
  space: "newsletter",
  label: menuLabel({
    en: "Email campaigns",
    de: "Rundbriefe und Kundenpost",
    pl: "Kampanie e-mail",
    fr: "Campagnes e-mail",
    it: "Campagne email",
    es: "Campañas de email",
    sk: "E-mailové kampane",
    hi: "ईमेल कैंपेन",
    pt: "Campanhas de e-mail",
    id: "Kampanye email",
  }),
  description: {
    "en-US": "Review subscribers, scheduled campaigns and delivery results.",
    "en-GLOBAL":
      "Review subscribers, scheduled campaigns and delivery results.",
    "de-DE":
      "Schreib Rundbriefe, prüf die Empfänger und sieh dir die Ergebnisse an.",
    "pl-PL": "Sprawdź subskrybentów, zaplanowane kampanie i wyniki wysyłek.",
    "fr-FR":
      "Consultez les abonnés, les campagnes prévues et les résultats des envois.",
    "it-IT":
      "Consulti gli iscritti, le campagne programmate e gli esiti degli invii.",
    "es-ES":
      "Consulte los suscriptores, las campañas programadas y los resultados de los envíos.",
    "sk-SK":
      "Skontrolujte odberateľov, plánované kampane a výsledky doručovania.",
    "hi-IN": "सब्सक्राइबर, शेड्यूल किए कैंपेन और डिलीवरी के नतीजे देखें।",
    "pt-BR":
      "Consulte assinantes, campanhas agendadas e resultados de entrega.",
    "id-ID": "Tinjau pelanggan, kampanye terjadwal, dan hasil pengiriman.",
  },
  group: "analytics",
  icon: "send",
  order: -1,
  launcher: { group: "marketing", order: 2 },
  appHome: ["newsletter-overview"],
  landing: {
    destinations: [
      "newsletter-write",
      "newsletter-recipients",
      "campaign-stats",
      "campaign-queue",
      "lifecycle",
      "campaign-journey-variants",
    ],
    destinationDescriptions: {
      "campaign-stats": {
        "en-US": "Sent, opened, clicked and bounced per journey and locale.",
        "en-GLOBAL":
          "Sent, opened, clicked and bounced per journey and locale.",
        "de-DE":
          "Sieh nach, wie viele E-Mails verschickt, geöffnet und angeklickt wurden oder unzustellbar waren.",
        "pl-PL":
          "Wysłane, otwarte, kliknięte i odbite według ścieżki i języka.",
        "fr-FR": "Envoyés, ouverts, cliqués et rebonds par parcours et langue.",
        "it-IT":
          "Inviate, aperte, cliccate e rimbalzate per percorso e lingua.",
        "es-ES": "Enviados, abiertos, clics y rebotes por recorrido e idioma.",
        "sk-SK":
          "Odoslané, otvorené, kliknuté a nedoručené podľa cesty a jazyka.",
        "hi-IN": "हर जर्नी और भाषा के हिसाब से भेजे, खोले, क्लिक और बाउंस हुए।",
        "pt-BR": "Enviados, abertos, clicados e rejeitados por fluxo e idioma.",
        "id-ID":
          "Terkirim, dibuka, diklik, dan gagal kirim menurut alur dan bahasa.",
      },
      "campaign-queue": {
        "en-US": "Leads waiting for their next campaign email.",
        "en-GLOBAL": "Leads waiting for their next campaign email.",
        "de-DE": "Kontakte, die auf ihre nächste E-Mail warten.",
        "pl-PL": "Leady czekające na kolejny e-mail kampanii.",
        "fr-FR": "Leads en attente de leur prochain e-mail de campagne.",
        "it-IT": "Lead in attesa della prossima email della campagna.",
        "es-ES": "Leads a la espera de su próximo correo de campaña.",
        "sk-SK": "Leady čakajúce na ďalší e-mail kampane.",
        "hi-IN": "अगले कैंपेन ईमेल का इंतज़ार कर रहे लीड।",
        "pt-BR": "Leads aguardando o próximo e-mail da campanha.",
        "id-ID": "Prospek yang menunggu email kampanye berikutnya.",
      },
      lifecycle: {
        "en-US": "Journeys, enrollments and conversions, with the kill switch.",
        "en-GLOBAL":
          "Journeys, enrollments and conversions, with the kill switch.",
        "de-DE":
          "Sieh nach, welche automatischen E-Mails anstehen, und halte sie bei Bedarf an.",
        "pl-PL": "Ścieżki, zapisy i konwersje, z wyłącznikiem awaryjnym.",
        "fr-FR":
          "Parcours, inscriptions et conversions, avec l’arrêt d’urgence.",
        "it-IT":
          "Percorsi, iscrizioni e conversioni, con l’interruttore di emergenza.",
        "es-ES":
          "Recorridos, inscripciones y conversiones, con el interruptor de emergencia.",
        "sk-SK": "Cesty, zápisy a konverzie s núdzovým vypínačom.",
        "hi-IN": "जर्नी, एनरोलमेंट और कन्वर्ज़न, किल स्विच के साथ।",
        "pt-BR":
          "Fluxos, inscrições e conversões, com botão de parada de emergência.",
        "id-ID":
          "Alur, pendaftaran, dan konversi, lengkap dengan sakelar darurat.",
      },
      "campaign-journey-variants": {
        "en-US": "The email journeys leads can be enrolled in.",
        "en-GLOBAL": "The email journeys leads can be enrolled in.",
        "de-DE":
          "Sieh nach, welche E-Mails Kontakte in welcher Reihenfolge bekommen.",
        "pl-PL": "Ścieżki e-mailowe, do których można zapisać leady.",
        "fr-FR": "Les parcours e-mail auxquels un lead peut être inscrit.",
        "it-IT": "I percorsi email a cui iscrivere i lead.",
        "es-ES":
          "Los recorridos de correo en los que se puede inscribir a los leads.",
        "sk-SK": "E-mailové cesty, do ktorých možno zaradiť leady.",
        "hi-IN": "वे ईमेल जर्नी जिनमें लीड जोड़े जा सकते हैं।",
        "pt-BR": "Fluxos de e-mail em que os leads podem ser inscritos.",
        "id-ID": "Alur email yang dapat diikuti oleh prospek.",
      },
    },
  },
  defaultEntry: {
    [UserPermissionRole.ADMIN]: "newsletter-overview",
    [UserPermissionRole.CUSTOMER]: USER_ME_ALIAS,
    [UserPermissionRole.PUBLIC]: USER_ME_ALIAS,
  },
  subcategories: {
    appMenuOverview: {
      icon: "home",
      order: 0,
      label: appMenuWords.overview,
      items: ["newsletter-overview", "campaign-stats"],
    },
    appMenuCampaigns: {
      icon: "send",
      order: 1,
      label: menuLabel({
        en: "Campaigns",
        de: "Kampagnen",
        pl: "Kampanie",
        fr: "Campagnes",
        it: "Campagne",
        es: "Campañas",
        sk: "Kampane",
        hi: "कैंपेन",
        pt: "Campanhas",
        id: "Kampanye",
      }),
      items: [
        "leads_campaigns_email-campaigns_GET",
        {
          alias: "leads_campaigns_campaign-starter_GET",
          label: menuLabel({
            en: "Campaign starter",
            de: "Kampagnenstart",
            pl: "Start kampanii",
            fr: "Lancement des campagnes",
            it: "Avvio campagne",
            es: "Inicio de campañas",
            sk: "Spúšťanie kampaní",
            hi: "कैंपेन स्टार्टर",
            pt: "Início de campanhas",
            id: "Pemicu kampanye",
          }),
        },
        "campaign-queue",
        {
          alias: "leads_campaigns_bounce-processor_GET",
          label: menuLabel({
            en: "Bounce handling",
            de: "Unzustellbare E-Mails",
            pl: "Obsługa odbić",
            fr: "Gestion des rebonds",
            it: "Gestione dei rimbalzi",
            es: "Gestión de rebotes",
            sk: "Spracovanie odrazov",
            hi: "बाउंस हैंडलिंग",
            pt: "Tratamento de devoluções",
            id: "Penanganan bounce",
          }),
        },
      ],
    },
    appMenuJourneys: {
      icon: "git-branch",
      order: 2,
      label: menuLabel({
        en: "Journeys",
        de: "Strecken",
        pl: "Ścieżki",
        fr: "Parcours",
        it: "Percorsi",
        es: "Recorridos",
        sk: "Cesty",
        hi: "जर्नी",
        pt: "Jornadas",
        id: "Alur",
      }),
      items: ["lifecycle", "campaign-journey-variants"],
    },
    appMenuNewsletter: {
      icon: "mail",
      order: 3,
      label: menuLabel({
        en: "Newsletter",
        de: "Rundbriefe",
        pl: "Newsletter",
        fr: "Newsletter",
        it: "Newsletter",
        es: "Newsletter",
        sk: "Newsletter",
        hi: "न्यूज़लेटर",
        pt: "Newsletter",
        id: "Buletin",
      }),
      items: [
        "newsletter-write",
        "newsletter-recipients",
        "newsletter-blast",
        "leads_campaigns_emails_test-mail_POST",
        "newsletter-status",
        "newsletter-credit-bonus",
        "newsletter-admin-remove",
      ],
    },
    emailCampaignsStats: {
      icon: "bar-chart-2",
      order: 0,
      label: {
        "en-US": "Campaign Stats",
        "en-GLOBAL": "Campaign Stats",
        "de-DE": "Kampagnen-Statistiken",
        "pl-PL": "Statystyki kampanii",
        "fr-FR": "Stats des campagnes",
        "it-IT": "Statistiche campagne",
        "es-ES": "Estadísticas de campañas",
        "sk-SK": "Štatistiky kampaní",
        "hi-IN": "कैंपेन आँकड़े",
        "pt-BR": "Estatísticas de campanhas",
        "id-ID": "Statistik Kampanye",
      },
    },
    emailCampaignsProcessing: {
      icon: "mail",
      order: 1,
      label: {
        "en-US": "Campaigns",
        "en-GLOBAL": "Campaigns",
        "de-DE": "Kampagnen",
        "pl-PL": "Kampanie",
        "fr-FR": "Campagnes",
        "it-IT": "Campagne",
        "es-ES": "Campañas",
        "sk-SK": "Kampane",
        "hi-IN": "कैंपेन",
        "pt-BR": "Campanhas",
        "id-ID": "Kampanye",
      },
    },
    emailCampaignsJourneys: {
      icon: "git-branch",
      order: 2,
      label: {
        "en-US": "Journeys",
        "en-GLOBAL": "Journeys",
        "de-DE": "E-Mail-Folgen",
        "pl-PL": "Podróże",
        "fr-FR": "Parcours",
        "it-IT": "Percorsi",
        "es-ES": "Secuencias",
        "sk-SK": "Komunikačné scenáre",
        "hi-IN": "जर्नी",
        "pt-BR": "Fluxos",
        "id-ID": "Alur",
      },
    },
    emailCampaignsQueue: {
      icon: "list",
      order: 3,
      label: {
        "en-US": "Queue",
        "en-GLOBAL": "Queue",
        "de-DE": "Warteschlange",
        "pl-PL": "Kolejka",
        "fr-FR": "File d'attente",
        "it-IT": "Coda",
        "es-ES": "Cola",
        "sk-SK": "Front",
        "hi-IN": "कतार",
        "pt-BR": "Fila",
        "id-ID": "Antrean",
      },
    },
    Subscriptions: {
      icon: "user-check",
      order: 4,
      label: {
        "en-US": "Subscriptions",
        "en-GLOBAL": "Subscriptions",
        "de-DE": "Abonnements",
        "pl-PL": "Subskrypcje",
        "fr-FR": "Abonnements",
        "it-IT": "Abbonamenti",
        "es-ES": "Suscripciones",
        "sk-SK": "Predplatné",
        "hi-IN": "सब्सक्रिप्शन",
        "pt-BR": "Assinaturas",
        "id-ID": "Langganan",
      },
    },
  },
};
