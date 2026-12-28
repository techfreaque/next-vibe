import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    purchasing: "Einkauf",
    dashboard: "übersicht",
  },
  get: {
    title: "Einkaufsübersicht",
    titleShort: "Übersicht",
    description:
      "Zahlungen an Lieferanten, neueste Rechnungen, offene Bestellungen und Lieferungen Ihres Unternehmens.",
    companyId: {
      label: "Firma",
      description: "Unternehmen für die Übersicht",
    },
    period: "Zeitraum",
    noCompany:
      "Sie gehören noch keinem Unternehmen an. Legen Sie eines an oder lassen Sie sich einladen.",
    actions: {
      newOrder: "Neue Bestellung",
      newSupplier: "Neuer Lieferant",
    },
    links: {
      orders: "Alle Bestellungen",
      suppliers: "Lieferanten",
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
