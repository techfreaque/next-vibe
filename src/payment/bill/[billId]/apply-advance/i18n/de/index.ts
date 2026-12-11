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
      "Offener Betrag dieser Rechnung und das Guthaben, das der Lieferant noch für Sie hält.",
    success: {
      title: "Anzahlung geladen",
      description: "Anzahlung beim Lieferanten geladen",
    },
  },
  post: {
    title: "Lieferantenanzahlung verrechnen",
    titleShort: "Anzahlung verrechnen",
    description:
      "Diese Rechnung mit Geld begleichen, das Sie dem Lieferanten vorab gezahlt oder bei einer früheren Rechnung zu viel überwiesen haben.",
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
      description: "Prüfen Sie Ihre Verbindung",
    },
    unauthorized: {
      title: "Nicht angemeldet",
      description: "Melden Sie sich an, um Rechnungen zu bearbeiten",
    },
    forbidden: {
      title: "Zugriff verweigert",
      description:
        "Zum Begleichen von Rechnungen brauchen Sie die Rolle Buchhaltung",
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
      description: "Sie haben ungespeicherte Änderungen",
    },
    conflict: {
      title: "Rechnung nicht ausgleichbar",
      description:
        "Nur genehmigte Rechnungen mit offenem Betrag lassen sich mit einer Anzahlung verrechnen",
    },
    amountPrecision:
      "Geben Sie einen positiven Betrag mit höchstens zwei Nachkommastellen ein.",
    notOpen:
      "Nur genehmigte Rechnungen mit offenem Betrag lassen sich mit einer Anzahlung verrechnen.",
    noSupplier:
      "Diese Rechnung nennt keinen Lieferanten. Tragen Sie ihn zuerst ein.",
    noAdvance:
      "Dieser Lieferant hält in dieser Währung keine Anzahlung von Ihnen.",
    moreThanOpen: "Der Betrag übersteigt den offenen Betrag der Rechnung.",
    moreThanAdvance:
      "Der Betrag übersteigt die Anzahlung, die der Lieferant noch hält.",
    advanceAccount:
      "Diese Firma hat kein aktives Konto für geleistete Anzahlungen. Legen Sie eines mit dem Typ Geleistete Anzahlungen an.",
    approvalPosting:
      "Die Rechnung braucht eine gebuchte Verbindlichkeit, bevor eine Anzahlung verrechnet werden kann.",
    posting: "Prüfen Sie Datum, offene Buchungsperiode und Buchungskonten.",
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
      "Zahlen Sie einem Lieferanten mehr als die Rechnung, erfassen Sie die Zahlung mit der Option, den Überschuss als Anzahlung zu behalten.",
    apply: "Anzahlung verrechnen",
    viewBill: "Rechnung ansehen",
    retry: "Erneut versuchen",
  },
  enums: {
    billStatus: {
      DRAFT: "Entwurf",
      RECEIVED: "Eingegangen",
      APPROVED: "Genehmigt",
      PAID: "Bezahlt",
      DISPUTED: "Strittig",
      VOIDED: "Storniert",
    },
  },
  requestKey: {
    label: "Anfrageschlüssel",
    description:
      "Mit demselben Schlüssel wiederholen Sie die Anfrage, ohne doppelt zu buchen. Für die nächste Buchung einen neuen Schlüssel verwenden.",
  },
};
