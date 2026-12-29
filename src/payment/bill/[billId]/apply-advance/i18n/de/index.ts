import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    payment: "zahlung",
    bill: "rechnung",
  },
  billId: {
    label: "Rechnung",
    description:
      "Rechnung, die mit der Anzahlung beim Lieferanten verrechnet wird",
  },
  amount: {
    label: "Zu verrechnender Betrag",
    description:
      "Leer lassen, um so viel zu verrechnen, wie Rechnung und Anzahlung zulassen.",
    placeholder: "0,00",
  },
  appliedAt: {
    label: "Datum",
    description: "Buchungsdatum der Verrechnung",
  },
  response: {
    currency: "Währung",
    openAmount: "Noch offen",
    availableAdvance: "Restliche Anzahlung beim Lieferanten",
    hasSupplier: "Lieferant verknüpft",
    appliedAmount: "Verrechnet",
  },
  get: {
    title: "Anzahlung beim Lieferanten",
    titleShort: "Anzahlung",
    description:
      "Offener Rechnungsbetrag und das Guthaben, das du noch beim Lieferanten hast.",
    success: {
      title: "Anzahlung geladen",
      description: "Anzahlung beim Lieferanten geladen",
    },
  },
  post: {
    title: "Lieferantenanzahlung verrechnen",
    titleShort: "Anzahlung verrechnen",
    description:
      "Begleiche diese Rechnung mit Geld, das du dem Lieferanten vorab gezahlt oder bei einer früheren Rechnung zu viel überwiesen hast.",
    success: {
      title: "Anzahlung verrechnet",
      description:
        "Die Rechnung wurde mit der Anzahlung beim Lieferanten beglichen",
    },
  },
  errors: {
    requestKeyConflict:
      "Dieser Anfrageschlüssel gehört bereits zu einer anderen Anfrage.",
    validation: {
      title: "Eingaben prüfen",
      description: "Einige Felder sind ungültig",
    },
    network: {
      title: "Netzwerkfehler",
      description: "Prüfe deine Verbindung",
    },
    unauthorized: {
      title: "Nicht angemeldet",
      description: "Melde dich an, um Rechnungen zu bearbeiten",
    },
    forbidden: {
      title: "Zugriff verweigert",
      description:
        "Zum Begleichen von Rechnungen brauchst du die Rolle Buchhaltung",
    },
    notFound: {
      title: "Rechnung nicht gefunden",
      description: "Diese Rechnung gibt es nicht",
    },
    server: {
      title: "Serverfehler",
      description: "Die Anzahlung konnte nicht verrechnet werden",
    },
    unknown: {
      title: "Unbekannter Fehler",
      description: "Ein unerwarteter Fehler ist aufgetreten",
    },
    unsavedChanges: {
      title: "Ungespeicherte Änderungen",
      description: "Du hast deine Änderungen noch nicht gespeichert",
    },
    conflict: {
      title: "Rechnung nicht ausgleichbar",
      description:
        "Nur freigegebene Rechnungen mit offenem Betrag lassen sich mit einer Anzahlung verrechnen",
    },
    amountPrecision:
      "Gib einen positiven Betrag mit höchstens zwei Nachkommastellen ein.",
    notOpen:
      "Nur freigegebene Rechnungen mit offenem Betrag lassen sich mit einer Anzahlung verrechnen.",
    noSupplier:
      "Auf dieser Rechnung fehlt der Lieferant. Trage ihn zuerst ein.",
    noAdvance:
      "Du hast bei diesem Lieferanten keine Anzahlung in dieser Währung.",
    moreThanOpen: "Der Betrag übersteigt den offenen Betrag der Rechnung.",
    moreThanAdvance:
      "Der Betrag übersteigt die Anzahlung, die der Lieferant noch hält.",
    advanceAccount:
      "Diese Firma hat kein aktives Konto für geleistete Anzahlungen. Lege ein Konto vom Typ „Geleistete Anzahlungen“ an.",
    approvalPosting:
      "Die Rechnung braucht eine gebuchte Verbindlichkeit, bevor eine Anzahlung verrechnet werden kann.",
    posting:
      "Prüfe das Datum, die offene Buchungsperiode und die Buchungskonten.",
  },
  widget: {
    loading: "Rechnung wird geladen…",
    back: "Zurück",
    details: "Anzahlung verrechnen",
    submit: "Anzahlung verrechnen",
    applied: "{{amount}} verrechnet. {{open}} noch offen.",
    settled: "Rechnung mit der Anzahlung beglichen.",
    open: "Offen: {{amount}}",
    available: "Restliche Anzahlung: {{amount}}",
    noAdvanceTitle: "Keine Anzahlung zum Verrechnen",
    noAdvanceMessage:
      "Hast du einem Lieferanten zu viel überwiesen, erfasse die Zahlung und wähle die Option, den Überschuss als Anzahlung zu behalten.",
    apply: "Anzahlung verrechnen",
    viewBill: "Rechnung ansehen",
    retry: "Erneut versuchen",
  },
  enums: {
    billStatus: {
      DRAFT: "Entwurf",
      RECEIVED: "Eingegangen",
      APPROVED: "Freigegeben",
      PAID: "Bezahlt",
      DISPUTED: "Strittig",
      VOIDED: "Storniert",
    },
  },
  requestKey: {
    label: "Anfrageschlüssel",
    description:
      "Wenn du die Anfrage wiederholst, verwende denselben Schlüssel. So wird nur einmal gebucht. Nimm für die nächste Buchung einen neuen Schlüssel.",
  },
};
