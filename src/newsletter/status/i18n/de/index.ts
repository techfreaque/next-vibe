import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Newsletter-Status",
  titleShort: "Newsletter-Status",
  description:
    "Zeigt, ob du den Newsletter bekommst und ob deine Adresse bestätigt ist",
  category: "Newsletter",
  tags: {
    status: "Status",
  },
  response: {
    subscribed: "Abonnementstatus",
    status: "Aktueller Status",
    confirmed: "Bestätigt",
    confirmsAtOnce: "Ohne Link in einer Mail bestätigt",
    email: "E-Mail-Adresse",
  },
  errors: {
    validation: {
      title: "Ungültige E-Mail",
      description: "Bitte geben Sie eine gültige E-Mail-Adresse an",
    },
    internal: {
      title: "Interner Fehler",
      description:
        "Beim Prüfen des Abonnementstatus ist ein Fehler aufgetreten",
      detail: "Statusabfrage fehlgeschlagen: {{error}}",
    },
    unauthorized: {
      title: "Nicht autorisiert",
      description:
        "Sie sind nicht berechtigt, diesen Abonnementstatus zu prüfen",
    },
    notFound: {
      title: "Nicht gefunden",
      description:
        "Keine Abonnementinformationen für diese E-Mail-Adresse gefunden",
    },
  },
  success: {
    title: "Status abgerufen",
    description: "Newsletter-Abonnementstatus erfolgreich abgerufen",
  },
};
