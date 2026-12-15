import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { payment: "zahlung", invoice: "rechnung" },
  invoiceId: {
    label: "Rechnung",
    description: "Rechnung, die mit der Kundenanzahlung beglichen wird",
  },
  amount: {
    label: "Zu verrechnender Betrag",
    description:
      "Leer lassen, um so viel zu verrechnen, wie Rechnung und Anzahlung zulassen.",
    placeholder: "0,00",
  },
  appliedAt: { label: "Datum", description: "Buchungsdatum der Verrechnung" },
  response: {
    currency: "Währung",
    openAmount: "Noch offen",
    availableAdvance: "Verbleibende Kundenanzahlung",
    hasCustomer: "Kunde verknüpft",
    appliedAmount: "Verrechnet",
  },
  get: {
    title: "Kundenanzahlung",
    titleShort: "Anzahlung",
    description:
      "Offener Betrag dieser Rechnung und die Anzahlung, die der Kunde noch gut hat.",
    success: {
      title: "Anzahlung geladen",
      description: "Kundenanzahlung geladen",
    },
  },
  post: {
    title: "Kundenanzahlung verrechnen",
    titleShort: "Anzahlung verrechnen",
    description:
      "Diese Rechnung mit Geld begleichen, das der Kunde vorab gezahlt oder bei einer früheren Rechnung zu viel überwiesen hat.",
    success: {
      title: "Anzahlung verrechnet",
      description: "Die Rechnung wurde mit der Kundenanzahlung beglichen",
    },
  },
  errors: {
    requestKeyConflict:
      "Dieser Anfrageschlüssel gehört bereits zu einer anderen Anfrage.",
    validation: {
      title: "Eingabe prüfen",
      description: "Einige Felder sind ungültig",
    },
    network: { title: "Netzwerkfehler", description: "Verbindung prüfen" },
    unauthorized: {
      title: "Nicht angemeldet",
      description: "Melden Sie sich an, um Rechnungen zu verwalten",
    },
    forbidden: {
      title: "Zugriff verweigert",
      description: "Sie brauchen die Berechtigung, diese Rechnung zu verwalten",
    },
    notFound: {
      title: "Rechnung nicht gefunden",
      description: "Diese Rechnung existiert nicht",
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
      title: "Rechnung kann nicht beglichen werden",
      description:
        "Nur offene Rechnungen mit offenem Betrag lassen sich mit einer Anzahlung verrechnen",
    },
    amountPrecision:
      "Geben Sie einen positiven Betrag mit höchstens zwei Nachkommastellen ein.",
    ledgerRequired:
      "Anzahlungen gehen nur bei Rechnungen, die zu einer Firmenbuchhaltung gehören.",
    notOpen:
      "Nur offene Rechnungen mit offenem Betrag lassen sich mit einer Anzahlung verrechnen.",
    noCustomer:
      "Diese Rechnung nennt keinen Kunden. Verknüpfen Sie zuerst einen Kontakt.",
    noAdvance: "Dieser Kunde hat in dieser Währung keine Anzahlung mehr gut.",
    moreThanOpen: "Der Betrag übersteigt den offenen Betrag der Rechnung.",
    moreThanAdvance:
      "Der Betrag übersteigt die verbleibende Anzahlung des Kunden.",
    advanceAccount:
      "Diese Firma hat kein aktives Konto für erhaltene Anzahlungen. Legen Sie eines mit dem Typ Erhaltene Anzahlungen an.",
    issuancePosting:
      "Die Rechnung braucht eine gebuchte Forderung, bevor eine Anzahlung verrechnet werden kann.",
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
    available: "Anzahlung übrig: {{amount}}",
    noAdvanceTitle: "Keine Anzahlung vorhanden",
    noAdvanceMessage:
      "Zahlt ein Kunde mehr als die Rechnung, erfassen Sie die Zahlung mit der Option, die Überzahlung als Kundenanzahlung zu behalten.",
    apply: "Anzahlung verrechnen",
    viewInvoice: "Rechnung öffnen",
    retry: "Erneut versuchen",
  },
  enums: {
    invoiceStatus: {
      draft: "Entwurf",
      open: "Offen",
      paid: "Bezahlt",
      void: "Storniert",
      uncollectible: "Uneinbringlich",
    },
  },
  requestKey: {
    label: "Anfrageschlüssel",
    description:
      "Mit demselben Schlüssel wiederholen Sie die Anfrage, ohne doppelt zu buchen. Für die nächste Buchung einen neuen Schlüssel verwenden.",
  },
};
