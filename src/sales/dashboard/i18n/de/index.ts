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
      "Hier findest du deine Angebote, Aufträge und Verkäufe in diesem Monat.",
    companyId: {
      label: "Unternehmen",
      description: "Wähle das Unternehmen, dessen Verkäufe du sehen möchtest.",
    },
    period: "Zeitraum",
    noCompany:
      "Du gehörst noch keinem Unternehmen an. Lege eines an oder lass dich einladen.",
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
        description: "Melde dich an, um deine Verkäufe zu sehen.",
      },
      forbidden: {
        title: "Kein Zugriff auf dieses Unternehmen",
        description: "Du bist kein Mitglied dieses Unternehmens.",
      },
      conflict: {
        title: "Daten haben sich geändert",
        description:
          "Beim Laden hat sich etwas geändert. Lade die Übersicht neu.",
      },
      server: {
        title: "Verkäufe nicht geladen",
        description:
          "Der Server konnte die Übersicht nicht laden. Versuch es erneut.",
      },
      unknown: {
        title: "Etwas ist schiefgelaufen",
        description:
          "Die Übersicht konnte nicht geladen werden. Versuch es erneut.",
      },
      network: {
        title: "Keine Verbindung",
        description: "Prüfe deine Internetverbindung und versuch es erneut.",
      },
      notFound: {
        title: "Unternehmen nicht gefunden",
        description: "Dieses Unternehmen gibt es nicht oder es wurde gelöscht.",
      },
      unsavedChanges: {
        title: "Ungespeicherte Änderungen",
        description: "Speichere oder verwirf zuerst deine Änderungen.",
      },
    },
    success: {
      title: "Verkaufsübersicht geladen",
      description: "Deine aktuellen Angebote und Aufträge.",
    },
  },
};
