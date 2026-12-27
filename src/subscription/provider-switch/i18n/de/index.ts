import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Zahlungen",
  tags: {
    subscription: "Abonnement",
    billing: "Abrechnung",
  },

  get: {
    title: "Abo umziehen",
    titleShort: "Abo umziehen",
    description:
      "Zeigt, ob dein Kartenabo zum neuen Zahlungsanbieter umziehen kann und wann die Abrechnung dort beginnt.",
  },
  post: {
    title: "Abo-Umzug starten",
    titleShort: "Abo umziehen",
    description:
      "Öffnet den Checkout beim neuen Zahlungsanbieter für dein aktuelles Abo. Dein altes Kartenabo endet, sobald das neue bezahlt ist. Keine Doppelabbuchung.",
  },

  form: {
    fields: {
      prefillPaymentEmail: {
        label: "E-Mail auf der Zahlungsseite vorausfüllen",
        description:
          "Nur für Krypto und Kartenzahlung über NOWPayments. Wir geben deine bestätigte E-Mail-Adresse an ChangeNOW weiter, den Betreiber dieser Zahlungsseite, damit du sie nicht abtippen musst. Ausgeschaltet bleibt das Feld leer.",
      },
      provider: {
        label: "Zahlungsart",
        description:
          "Karte (Whop) oder Krypto (NOWPayments). Standard ist die Hauptzahlungsart.",
      },
    },
  },

  response: {
    offer: "Angebot",
    targetProvider: "Neuer Anbieter",
    providers: "Zahlungsarten",
    nowPaymentsAcceptsCards: "Kartenzahlung über NOWPayments",
    cardPaymentsBlocked: "Kartenzahlungen gesperrt",
    cryptoMinUsd: "Niedrigster Krypto-Betrag (USD)",
    plan: "Abo",
    billingInterval: "Abrechnungsintervall",
    pastDue: "Überfällig",
    deadline: "Abo läuft bis",
    billingStartAt: "Neue Abrechnung ab",
    firstPeriodEnd: "Erster neuer Zeitraum endet",
    carryOver: "Übernahme der bezahlten Zeit",
    checkoutUrl: "Checkout-Link",
    sessionId: "Checkout-Sitzung",
  },

  widget: {
    badge: "Handlung nötig",
    title: "Zu frei für unseren Kartenanbieter",
    description:
      "Die haben entschieden: Eine KI, die frei antwortet, passt nicht in ihre Regeln. Wir ändern keine einzige Antwort. Dein Abo und deine Credits sind sicher.",
    deadline:
      "Kein Stress: Dein Abo läuft bis zum {{date}}. Zieh es jederzeit vorher um.",
    carryExtend:
      "Beim Umziehen wird jetzt ein voller Monat berechnet, auch wenn du gerade erst bezahlt hast. Du verlierst nichts: Der Monat kommt nach deinem aktuellen dazu, dein Abo läuft bis zum {{date}}.",
    carryExtendYear:
      "Beim Umziehen wird jetzt ein volles Jahr berechnet, auch wenn du gerade erst bezahlt hast. Du verlierst nichts: Das Jahr kommt nach deinem aktuellen dazu, dein Abo läuft bis zum {{date}}.",
    carryPastDue:
      "Du zahlst heute einen Monat. Dein Abo läuft dann bis zum {{date}}.",
    carryPastDueYear:
      "Du zahlst heute ein Jahr. Dein Abo läuft dann bis zum {{date}}.",
    carryDeferred:
      "Heute wird nichts abgebucht. Die Abrechnung beim neuen Anbieter beginnt am {{date}}, wenn deine bezahlte Zeit endet.",
    pastDue:
      "Deine letzte Verlängerung ist nicht durchgegangen. Zieh jetzt um, um dein Abo zu behalten.",
    unsupportedPlan:
      "Der neue Kartencheckout kann dieses Abo noch nicht monatlich anbieten. Wähl jährliche Abrechnung oder zahl mit Krypto.",
    cta: "Abo umziehen",
    ctaLoading: "Checkout wird geöffnet...",
    noDoubleCharge:
      "Dein altes Kartenabo endet, sobald das neue bezahlt ist. Du zahlst nie doppelt.",
    checkoutReady: "Checkout ist bereit.",
    openCheckout: "Checkout öffnen",
    notEligible: "Kein Kartenabo zum Umziehen.",
  },

  manage: {
    cancelOld: "Altes Kartenabo kündigen",
    moveFirst: "Abo behalten? Zieh es oben um. Kündigen hier beendet es.",
  },

  enums: {
    paymentProvider: {
      nowpayments: "NowPayments",
      stripe: "Stripe",
      whop: "Whop",
    },
    carryOver: {
      extendFirstPeriod:
        "Jetzt abbuchen, bezahlte Zeit verlängert den ersten Zeitraum",
      deferredStart: "Abrechnung beginnt, wenn die bezahlte Zeit endet",
    },
    status: {
      pending: "Checkout gestartet",
      completed: "Umgezogen",
      cancelFailed: "Umgezogen, Kündigung des alten Abos fehlgeschlagen",
    },
    cancelMode: {
      atPeriodEnd: "Zum Periodenende",
      immediate: "Sofort",
    },
    offer: {
      available: "Verfügbar",
      planNotSupported: "Abo nicht unterstützt",
      notEligible: "Nicht berechtigt",
    },
    notice: {
      sending: "Wird gesendet",
      sent: "Gesendet",
      failed: "Fehlgeschlagen",
    },
  },

  errors: {
    validation: {
      title: "Ungültige Anfrage",
      description: "Prüf die Anfrage und versuch es noch mal.",
    },
    unauthorized: {
      title: "Anmeldung erforderlich",
      description: "Melde dich an, um dein Abo umzuziehen.",
    },
    forbidden: {
      title: "Nicht erlaubt",
      description: "Dieses Konto kann kein Abo umziehen.",
    },
    notFound: {
      title: "Kein Kartenabo",
      description: "Auf diesem Konto gibt es kein Kartenabo zum Umziehen.",
    },
    conflict: {
      title: "Nichts umzuziehen",
      description:
        "Der Abo-Umzug ist gerade nicht offen, oder dieses Abo kann nicht umziehen. Ist dein Abo schon beendet, hol es dir auf der Abo-Seite zurück.",
    },
    unsupportedPlan: {
      title: "Abo nicht unterstützt",
      description:
        "Der neue Anbieter kann dieses Abo mit diesem Abrechnungsintervall nicht anbieten.",
    },
    server: {
      title: "Etwas ist kaputt",
      description:
        "Der Checkout konnte nicht geöffnet werden. Versuch es in einer Minute noch mal.",
    },
    network: {
      title: "Netzwerkfehler",
      description: "Server nicht erreichbar. Prüf deine Verbindung.",
    },
    unknown: {
      title: "Unerwarteter Fehler",
      description: "Etwas Unerwartetes ist passiert. Versuch es noch mal.",
    },
    unsavedChanges: {
      title: "Ungespeicherte Änderungen",
      description: "Speichere oder verwirf zuerst deine Änderungen.",
    },
  },

  success: {
    title: "Checkout bereit",
    description: "Schließ die Zahlung ab, um dein Abo umzuziehen.",
  },
};
