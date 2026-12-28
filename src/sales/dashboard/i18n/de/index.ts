import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Verkauf",
  tags: {
    sales: "Verkauf",
    dashboard: "Übersicht",
  },
  get: {
    title: "Verkaufsübersicht",
    titleShort: "Übersicht",
    description:
      "Offene Angebote, Aufträge zum Ausliefern und Abrechnen und Ihr Umsatz in diesem Monat.",
    companyId: {
      label: "Unternehmen",
      description: "Das Unternehmen, dessen Verkäufe Sie sehen möchten.",
    },
    period: "Zeitraum",
    noCompany:
      "Sie gehören noch keinem Unternehmen an. Legen Sie eines an oder lassen Sie sich einladen.",
    actions: {
      newQuote: "Neues Angebot",
      newOrder: "Neuer Auftrag",
    },
    links: {
      sales: "Alle Verkäufe",
      orders: "Alle Aufträge",
      quotes: "Alle Angebote",
      invoices: "Rechnungen",
    },
    errors: {
      validation: {
        title: "Eingabe prüfen",
        description: "Die Unternehmens-ID ist ungültig.",
      },
      unauthorized: {
        title: "Bitte anmelden",
        description: "Melden Sie sich an, um Ihre Verkäufe zu sehen.",
      },
      forbidden: {
        title: "Kein Zugriff auf dieses Unternehmen",
        description: "Sie sind kein Mitglied dieses Unternehmens.",
      },
      conflict: {
        title: "Daten haben sich geändert",
        description:
          "Beim Laden hat sich etwas geändert. Laden Sie die Übersicht neu.",
      },
      server: {
        title: "Verkäufe nicht geladen",
        description:
          "Der Server konnte die Übersicht nicht laden. Versuchen Sie es erneut.",
      },
      unknown: {
        title: "Etwas ist schiefgelaufen",
        description:
          "Die Übersicht ließ sich nicht laden. Versuchen Sie es erneut.",
      },
      network: {
        title: "Keine Verbindung",
        description:
          "Prüfen Sie Ihre Internetverbindung und versuchen Sie es erneut.",
      },
      notFound: {
        title: "Unternehmen nicht gefunden",
        description: "Dieses Unternehmen gibt es nicht oder es wurde gelöscht.",
      },
      unsavedChanges: {
        title: "Ungespeicherte Änderungen",
        description: "Speichern oder verwerfen Sie zuerst Ihre Änderungen.",
      },
    },
    success: {
      title: "Verkaufsübersicht geladen",
      description: "Ihre aktuellen Angebote und Aufträge.",
    },
  },
};
