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
      description: "Melde dich an, um Rechnungen zu verwalten",
    },
    forbidden: {
      title: "Zugriff verweigert",
      description: "Du brauchst die Berechtigung, diese Rechnung zu verwalten",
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
      description: "Du hast deine Änderungen noch nicht gespeichert",
    },
    conflict: {
      title: "Rechnung kann nicht beglichen werden",
      description:
        "Nur offene Rechnungen mit offenem Betrag lassen sich mit einer Anzahlung verrechnen",
    },
    amountPrecision:
      "Gib einen positiven Betrag mit höchstens zwei Nachkommastellen ein.",
    ledgerRequired:
      "Anzahlungen gehen nur bei Rechnungen, die zu einer Firmenbuchhaltung gehören.",
    notOpen:
      "Nur offene Rechnungen mit offenem Betrag lassen sich mit einer Anzahlung verrechnen.",
    noCustomer:
      "Auf dieser Rechnung fehlt der Kunde. Verknüpfe zuerst einen Kontakt.",
    noAdvance: "Dieser Kunde hat in dieser Währung keine Anzahlung mehr gut.",
    moreThanOpen: "Der Betrag übersteigt den offenen Betrag der Rechnung.",
    moreThanAdvance:
      "Der Betrag übersteigt die verbleibende Anzahlung des Kunden.",
    advanceAccount:
      "Diese Firma hat kein aktives Konto für erhaltene Anzahlungen. Lege ein Konto vom Typ „Erhaltene Anzahlungen“ an.",
    issuancePosting:
      "Die Rechnung braucht eine gebuchte Forderung, bevor eine Anzahlung verrechnet werden kann.",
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
    available: "Anzahlung übrig: {{amount}}",
    noAdvanceTitle: "Keine Anzahlung vorhanden",
    noAdvanceMessage:
      "Hat ein Kunde zu viel bezahlt, erfasse die Zahlung mit der Option, die Überzahlung als Kundenanzahlung zu behalten.",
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
      "Wenn du die Anfrage wiederholst, verwende denselben Schlüssel. So wird nur einmal gebucht. Nimm für die nächste Buchung einen neuen Schlüssel.",
  },
};
