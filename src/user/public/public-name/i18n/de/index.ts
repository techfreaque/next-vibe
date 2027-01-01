import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Öffentlichen Namen prüfen",
  titleShort: "Öffentlicher Name",
  description:
    "Prüfe, ob ein öffentlicher Name frei ist. Ist er vergeben, bekommst du freie Namen, die ihm ähneln.",
  tag: "Konto",
  fields: {
    name: {
      label: "Öffentlicher Name",
      description: "Der Name, unter dem andere dich sehen sollen.",
      placeholder: "z. B. alex_baut",
    },
    taken: "Vergeben",
    suggestions: "Freie Namen",
  },
  notice: {
    taken:
      "Dieser Name ist vergeben. Wähle einen freien oder gib einen anderen ein.",
    takenNumbered:
      "Dieser Name ist vergeben. Wähle einen freien, sonst hängen wir eine Zahl an.",
    takenOnSave: "Dieser öffentliche Name ist vergeben. Wähle einen anderen.",
  },
  errors: {
    validation: {
      title: "Validierungsfehler",
      description: "Ungültige Anfrageparameter",
    },
    unauthorized: {
      title: "Nicht autorisiert",
      description: "Authentifizierung erforderlich",
    },
    server: {
      title: "Serverfehler",
      description: "Interner Serverfehler aufgetreten",
    },
    unknown: {
      title: "Unbekannter Fehler",
      description: "Ein unbekannter Fehler ist aufgetreten",
    },
    network: {
      title: "Netzwerkfehler",
      description: "Netzwerkfehler aufgetreten",
    },
    forbidden: {
      title: "Verboten",
      description: "Zugriff verboten",
    },
    notFound: {
      title: "Nicht gefunden",
      description: "Ressource nicht gefunden",
    },
    conflict: {
      title: "Konflikt",
      description: "Datenkonflikt aufgetreten",
    },
    unsavedChanges: {
      title: "Nicht gespeicherte Änderungen",
      description: "Änderungen wurden nicht gespeichert",
    },
  },
  success: {
    title: "Geprüft",
    description: "Der Name wurde geprüft",
  },
};
