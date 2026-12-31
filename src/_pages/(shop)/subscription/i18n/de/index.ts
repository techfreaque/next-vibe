import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  plansPage: {
    other: "Weitere Zahlungsarten",
    benefits:
      "Hol dir jeden Monat mehr Credits, kaufe Pakete ohne Verfallsdatum und nutze die API. Dasselbe Guthaben gilt für Chats, auch mit unzensierten Modellen, sowie für Bilder, Videos und Sprache, soweit verfügbar.",
    renews: "Verlängert sich am {{date}} für {{price}}.",
    renewsOn: "Verlängert sich am {{date}}.",
    ends: "Endet am {{date}}. Danach wird nichts mehr abgebucht.",
    chatBack: "Zurück zu deinem Chat",
    chatUnsent:
      "Was du geschrieben hast, steht noch da. Du musst es nur noch abschicken.",
  },
  buyHeading: "Abos und Credit-Pakete",
  subscription: {
    title: "Credits & Abo",
    description: "Verwalte deine Credits und dein Monatsabo",
    billingInterval: "Abrechnungsintervall",
    currentPeriodStart: "Aktueller Zeitraum Start",
    nextBillingDate: "Nächstes Abrechnungsdatum",
    endsOn: "Abo endet am",
    canceledOn: "Gekündigt am",
    endedOn: "Beendet am",
    cancellation: {
      title: "Abo zur Kündigung vorgemerkt",
      description:
        "Dein Abo endet am {{date}}. Bis dahin kannst du alles weiter nutzen.",
    },
    canceled: {
      title: "Abo gekündigt",
    },
    manage: {
      stripe: {
        button: "Abo verwalten",
      },
      nowpayments: {
        button: "Abo-Details anzeigen",
        info: "Dein Abo läuft per E-Mail. Zahlungslinks und Details stehen in den Mails von NOWPayments.",
      },
      portal: {
        error: "Zahlungsportal ließ sich nicht öffnen. Erneut versuchen.",
      },
    },
    overview: {
      howItWorks: {
        title: "So funktionieren Credits",
        description:
          "Ein Guthaben für alle Modelle. Starte mit Gratis-Credits oder schließe ein Abo ab.",
        expiring: {
          title: "Monatspläne",
          description:
            "Abos von {{minPrice}} bis {{maxPrice}} im Monat, bis zu {{maxCredits}} Credits. Alle {{modelCount}} Modelle.",
        },
        permanent: {
          title: "Credit-Pakete",
          description:
            "Credit-Pakete gibt es nur mit einem aktiven Abo. Ein Paket kostet {{packPrice}} und enthält {{packCredits}} Credits, die nicht verfallen.",
        },
        free: {
          title: "Gratis-Credits",
          description:
            "Ohne Konto sind bis zu {{guest}} Gratis-Credits im Monat möglich. Mit einem bestätigten Konto sind bis zu {{signedIn}} Gratis-Credits im Monat möglich, mit Newsletter-Bonus bis zu {{max}}. Für API-Zugriff und Credit-Pakete gelten die Voraussetzungen der kostenpflichtigen Angebote.",
        },
      },
      plans: {
        title: "Abos",
        chooseLink: "Abos vergleichen und buchen",
        perMonth: "{{price}} / Monat",
        creditsPerMonth: "{{credits}} Credits / Monat",
        perYear: "Jahreszahlung: {{price}} pro Jahr",
      },
      costs: {
        title: "Was es kostet",
        features: {
          title: "Funktionen",
          braveSearchLabel: "Brave-Suche (pro Suche)",
          mojeekSearchLabel: "Mojeek-Suche (pro Suche)",
          yepSearchLabel: "Yep-Suche (pro Suche)",
          kagiSearchLabel: "Kagi-Suche (pro Suche)",
          fetchUrlLabel: "Website als Text (pro Abruf)",
        },
      },
    },
    tabs: {
      overview: "Übersicht",
      buy: "Credits kaufen",
      history: "Verlauf",
      plans: "Abos",
    },
    purchaseSuccess: {
      planHeadline: "Dein Abo ist aktiv",
      packHeadline: "Deine Credits sind da",
      plan: "Abo",
      credits: "Credits",
      creditsMonthly: "{{credits}} Credits pro Monat",
      creditsAdded: "Auf deinem Konto",
      creditsPending: "Kommen in wenigen Sekunden",
      renewsOn: "Verlängert sich am",
      activeUntil: "Aktiv bis",
      balance: "Dein Guthaben",
      reminder:
        "Wir schreiben dir {{days}} Tage vor jeder Verlängerung eine E-Mail.",
      startChatting: "Jetzt chatten",
      manage: "Abo verwalten",
    },
    payment: {
      success: {
        title: "Zahlung erfolgreich",
        subscription: "Dein Abo ist aktiv. Deine Credits sind gleich da.",
        credits: "Dein Credit-Paket ist bezahlt. Deine Credits sind gleich da.",
      },
    },
  },
  meta: {
    category: "Preise",
    imageAlt: "{{appName}} Preise: Credits für jedes KI-Modell",
    keywords:
      "KI-Chat Preise, unzensierte KI Preise, KI pro Nachricht bezahlen, KI-Credits, {{appName}}",
    overview: {
      title: "Unzensierte KI Abo & Preise | {{appName}}",
      heading: "Unzensierte KI: Abo & Preise",
      description:
        "Bis zu {{freeCredits}} Gratis-Credits im Monat, ohne Karte. Abos ab {{subPrice}} ({{subCredits}} bis {{maxCredits}} Credits) für {{modelCount}} unzensierte & Top-KI-Modelle.",
    },
    buyCredits: {
      title: "Abos und Credit-Pakete | {{appName}}",
      description:
        "Abos ab {{subPrice}} für {{subCredits}} Credits pro Monat. Für den Kauf von Credit-Paketen brauchst du ein aktives Abo.",
    },
    prices: {
      title: "Preise aller KI-Modelle | {{appName}}",
      description:
        "Was jedes der {{modelCount}} KI-Modelle in Credits kostet: Chat, Bilder, Video, Musik und Sprache. {{subCredits}} Credits im Monat ab {{subPrice}}.",
    },
    history: {
      title: "Credit-Verlauf | {{appName}}",
      description:
        "Jeder Credit rein und raus: Käufe, monatliche Gutschriften, Empfehlungsprovisionen und was jeder Chat gekostet hat.",
    },
  },
};
