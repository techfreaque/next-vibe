import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    payment: "zahlung",
    dashboard: "übersicht",
  },
  title: "Geschäftsbelege",
  get: {
    title: "Zahlungsübersicht",
    titleShort: "Übersicht",
    description: "Überblick über Rechnungen, Verbindlichkeiten und Zahlungen",
    companyId: {
      label: "Firma",
      description: "Unternehmen für die Übersicht",
    },
    period: "Zeitraum",
    noCompany:
      "Sie gehören noch keinem Unternehmen an. Legen Sie eines an oder lassen Sie sich einladen.",
    actions: {
      newQuote: "Neues Angebot",
      newInvoice: "Neue Rechnung",
    },
    links: {
      invoices: "Alle Rechnungen",
      quotes: "Angebote",
      bills: "Eingangsrechnungen",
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
};
