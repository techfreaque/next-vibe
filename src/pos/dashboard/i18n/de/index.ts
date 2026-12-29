import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    pos: "Kasse",
    dashboard: "übersicht",
  },
  get: {
    title: "Deine Kassen",
    titleShort: "Übersicht",
    description:
      "Verkaufe an deiner Kasse, nimm Artikel zurück und prüfe dein Bargeld.",
    companyId: {
      label: "Firma",
      description: "Unternehmen für die Übersicht",
    },
    period: "Zeitraum",
    noCompany:
      "Du gehörst noch keinem Unternehmen an. Lege eines an oder lass dich einladen.",
    noTills: {
      title: "Noch keine Kasse",
      message: "Lege eine Kasse an, damit du verkaufen kannst.",
    },
    actions: {
      salesHistory: "Verkäufe und Belege",
      newTill: "Neue Kasse",
      createTill: "Kasse anlegen",
    },
    links: {
      sales: "Verkäufe und Belege",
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
