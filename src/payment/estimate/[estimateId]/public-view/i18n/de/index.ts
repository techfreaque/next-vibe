import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  lineShape: {
    positionNumber: "Position",
    section: "Abschnitt",
    unit: "Einheit",
  },
  category: "Angebote",
  tags: {
    payment: "Zahlung",
    estimate: "Angebot",
  },
  get: {
    title: "Ihr Angebot",
    titleShort: "Angebot",
    description: "Angebot lesen und online annehmen oder ablehnen",
    response: {
      id: "Angebots-ID",
      estimateNumber: "Angebotsnummer",
      status: "Status",
      canRespond: "Wartet auf Ihre Antwort",
      companyName: "Von",
      companyEmail: "Kontakt-E-Mail",
      customerName: "Erstellt für",
      title: "Betreff",
      currency: "Währung",
      validUntil: "Gültig bis",
      sentAt: "Versendet am",
      notes: "Hinweise",
      terms: "Konditionen",
      subtotal: "Nettobetrag",
      taxAmount: "USt.",
      total: "Gesamtbetrag",
      acceptedName: "Angenommen von",
      acceptedAt: "Angenommen am",
      declineReason: "Ablehnungsgrund",
      declinedAt: "Abgelehnt am",
      lineId: "Positions-ID",
      lineDescription: "Beschreibung",
      quantity: "Menge",
      unitPrice: "Einzelpreis",
      taxRate: "Steuersatz",
      lineTotal: "Betrag",
    },
    errors: {
      unauthorized: {
        title: "Anmeldung erforderlich",
        description: "Für diese Aktion ist eine Anmeldung nötig",
      },
      validation: {
        title: "Eingaben prüfen",
        description: "Einige Felder fehlen oder sind ungültig",
      },
      server: {
        title: "Serverfehler",
        description:
          "Bei uns ist etwas schiefgelaufen. Bitte in einer Minute erneut versuchen",
      },
      unknown: {
        title: "Unbekannter Fehler",
        description: "Etwas Unerwartetes ist passiert",
      },
      network: {
        title: "Verbindungsproblem",
        description: "Internetverbindung prüfen und erneut versuchen",
      },
      forbidden: {
        title: "Link ungültig",
        description:
          "Dieser Angebotslink ist falsch oder unvollständig. Bitte den Link aus der E-Mail verwenden",
      },
      notFound: {
        title: "Angebot nicht gefunden",
        description:
          "Dieses Angebot existiert nicht oder wurde noch nicht versendet",
      },
      conflict: {
        title: "Angebot bereits beantwortet",
        description: "Dieses Angebot lässt sich nicht mehr ändern",
      },
      unsavedChanges: {
        title: "Nicht gespeicherte Änderungen",
        description: "Es gibt Änderungen, die noch nicht gespeichert sind",
      },
    },
    success: {
      title: "Angebot",
      description: "Ihr Angebot",
    },
  },
  estimateId: {
    label: "Angebot",
    description: "Das Angebot, das dieser Link öffnet",
  },
  token: {
    label: "Zugangscode",
    description: "Der Code aus dem Link in der Angebots-E-Mail",
  },
  widget: {
    submit: "Angebot öffnen",
    quote: "Angebot",
    preparedFor: "Erstellt für",
    respondHint:
      "Nehmen Sie das Angebot an, um verbindlich zu bestellen, oder lehnen Sie es mit kurzer Begründung ab.",
    accept: "Angebot annehmen",
    decline: "Ablehnen",
    accepted: "Sie haben dieses Angebot angenommen.",
    acceptedBy: "Angenommen von {{name}} am {{date}}.",
    declined: "Sie haben dieses Angebot abgelehnt.",
    declinedOn: "Abgelehnt am {{date}}.",
    expired: "Dieses Angebot ist abgelaufen.",
    expiredContact: "Sie brauchen ein neues? Schreiben Sie an {{email}}.",
  },
};
