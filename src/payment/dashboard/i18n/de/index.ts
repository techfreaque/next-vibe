import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    payment: "zahlung",
    dashboard: "übersicht",
  },
  get: {
    title: "Zahlungsübersicht",
    titleShort: "Übersicht",
    description: "Überblick über Rechnungen, Verbindlichkeiten und Zahlungen",
    form: {
      title: "Übersicht",
      description: "Zahlungsübersicht für Ihr Unternehmen",
    },
    response: {
      invoiceNumber: "Rechnungsnummer",
      customerName: "Kunde",
      amountDue: "Offener Betrag",
      estimates: "Angebote",
      byCurrency: "Summen je Währung",
      openInvoices: "Offene Rechnungen",
      overdueInvoices: "Überfällig",
      unpaidBills: "Unbezahlte Verbindlichkeiten",
      draftInvoices: "Entwürfe",
      currency: "Währung",
      recentInvoices: "Letzte Rechnungen",
      openCount: "Anzahl offen",
      openTotal: "Gesamtbetrag offen",
      overdueCount: "Anzahl überfällig",
      overdueTotal: "Gesamtbetrag überfällig",
      unpaidCount: "Anzahl unbezahlt",
      unpaidTotal: "Gesamtbetrag unbezahlt",
      draftCount: "Anzahl Entwürfe",
    },
    errors: {
      validation: {
        title: "Validierungsfehler",
        description: "Ungültige Anfrageparameter",
      },
      network: {
        title: "Netzwerkfehler",
        description: "Netzwerkverbindungsfehler",
      },
      unauthorized: {
        title: "Nicht autorisiert",
        description: "Authentifizierung erforderlich",
      },
      forbidden: {
        title: "Verboten",
        description: "Muss Mitglied dieser Firma sein",
      },
      notFound: {
        title: "Nicht gefunden",
        description: "Firma nicht gefunden",
      },
      server: {
        title: "Serverfehler",
        description: "Interner Serverfehler aufgetreten",
      },
      unknown: {
        title: "Unbekannter Fehler",
        description: "Ein unbekannter Fehler ist aufgetreten",
      },
      unsavedChanges: {
        title: "Ungespeicherte Änderungen",
        description: "Es gibt ungespeicherte Änderungen",
      },
      conflict: {
        title: "Konflikt",
        description: "Ein Konflikt ist aufgetreten",
      },
    },
    success: {
      title: "Erfolg",
      description: "Übersichtsdaten geladen",
    },
  },
  companyId: {
    label: "Firma",
    description: "Unternehmen für die Übersicht",
    placeholder: "Firmen-ID eingeben",
  },
  widget: {
    creditNote: "Gutschrift",
    documentCountOne: "1 Beleg",
    estimateDraftOne: "1 Entwurf",
    documentCount: "{{count}} Belege",
    draftHint: "Noch nicht ausgestellt",
    noRecentEstimatesHint:
      "Gesendete Angebote erscheinen hier mit der Antwort des Kunden.",
    columns: {
      number: "Nummer",
      customer: "Kunde",
      status: "Status",
      total: "Summe",
      open: "Offen",
    },
    unnumberedInvoice: "Rechnung ohne Nummer",
    estimatesSent: "Versendete Angebote",
    estimateDrafts: "{{count}} Entwürfe",
    recentEstimates: "Letzte Angebote",
    noRecentEstimates: "Noch keine Angebote",
    validUntil: "Gültig bis {{date}}",
    noRecentInvoicesHint:
      "Schreiben Sie Ihre erste Rechnung. Hier sehen Sie, wann sie fällig ist und wann sie bezahlt wurde.",
    commercialDocuments: "Geschäftsbelege",
    retry: "Erneut versuchen",
    loading: "Übersicht wird geladen...",
    noData: "Kein Unternehmen ausgewählt.",
    noDataHint:
      "Wählen Sie ein Unternehmen, um die Zahlungsübersicht zu sehen.",
    openInvoices: "Offene Rechnungen",
    overdue: "Überfällig",
    unpaidBills: "Offene Verbindlichkeiten",
    draftInvoices: "Rechnungsentwürfe",
    newInvoice: "Neue Rechnung",
    allInvoices: "Alle Rechnungen",
    newEstimate: "Neues Angebot",
    allEstimates: "Angebote",
    recentInvoices: "Letzte Rechnungen",
    noRecentInvoices: "Noch keine Rechnungen ausgestellt",
    view: "Ansehen",
    due: "Fällig",
    status: {
      draft: "Entwurf",
      open: "Offen",
      paid: "Bezahlt",
      void: "Storniert",
      uncollectible: "Uneinbringlich",
    },
  },
};
