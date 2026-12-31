import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    pos: "Kasse",
  },
  get: {
    title: "Kassenzahlen",
    titleShort: "Zahlen",
    description:
      "Verkäufe, Erstattungen und offene Kassen als Zahlen für Dashboards.",
    fields: {
      companyId: {
        label: "Firma",
        description: "Unternehmen für die Übersicht",
      },
      range: "Zeitraum",
      figures: "Nur diese Zahlen",
    },
    figures: {
      grossSales: {
        label: "Kassenumsatz vor Erstattungen",
      },
      netSales: {
        label: "Kassenumsatz nach Erstattungen",
        description:
          "Abgeschlossene Verkäufe abzüglich der Erstattungen im selben Zeitraum",
      },
      refunds: {
        label: "Erstattungen an der Kasse",
      },
      openTills: {
        label: "Offene Kassen",
      },
      tills: {
        label: "Kassen",
      },
    },
    sales: {
      one: "1 Verkauf",
      many: "{{count}} Verkäufe",
    },
    refunds: {
      one: "1 Erstattung",
      many: "{{count}} Erstattungen",
    },
    tillsActive: "{{active}} von {{total}} aktiv",
    columns: {
      till: "Kasse",
      location: "Standort",
      currency: "Währung",
      expectedCash: "So viel Bargeld soll in der Kasse sein",
      status: "Status",
    },
    states: {
      selling: "Verkauf läuft",
      ready: "Bereit",
      inactive: "Inaktiv",
    },
    actions: {
      openRegister: "Verkaufen",
      reviewShift: "Bargeld prüfen",
      closeTill: "Bargeld zählen",
      openTill: "Kasse öffnen",
    },
    links: {
      sales: "Verkäufe und Kassenbelege",
      tills: "Kassen verwalten",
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
