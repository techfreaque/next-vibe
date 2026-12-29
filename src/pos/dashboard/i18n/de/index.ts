import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    pos: "Kasse",
    dashboard: "übersicht",
  },
  get: {
    title: "Kassen und Tagesumsatz",
    titleShort: "Übersicht",
    description:
      "Kassen öffnen und schließen, Schichten prüfen und Verkäufe sowie Erstattungen je Währung ansehen.",
    companyId: {
      label: "Firma",
      description: "Unternehmen für die Übersicht",
    },
    period: "Zeitraum",
    noCompany:
      "Sie gehören noch keinem Unternehmen an. Legen Sie eines an oder lassen Sie sich einladen.",
    noTills: {
      title: "Noch keine Kasse",
      message: "Legen Sie eine Kasse an, um am Tresen zu verkaufen.",
    },
    actions: {
      salesHistory: "Verkäufe und Kassenbelege",
      newTill: "Neue Kasse",
      createTill: "Kasse anlegen",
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
