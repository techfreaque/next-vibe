import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Risiko früherer Zahlungen",
    titleShort: "Zahlungsrisiko",
    description:
      "Bewertet frühere Whop-Kartenzahlungen zur Prüfung nach den aktuellen Regeln.",
    tag: "Zahlungen",
    submit: "Zahlungen bewerten",
    fields: {
      limit: {
        label: "Stapelgröße",
        description: "Höchstzahl der Zahlungen pro Durchlauf",
      },
    },
    response: {
      rulesVersion: "Regelversion",
      scored: "In diesem Durchlauf bewertet",
      remaining: "Ausstehend",
      low: "Niedrig",
      highUnclear: "Identitätsprüfung",
      clear: "Eindeutiges Risiko",
    },
    errors: {
      unauthorized: {
        title: "Anmeldung erforderlich",
        description: "Melde dich als Administrator an.",
      },
      forbidden: {
        title: "Zugriff verweigert",
        description: "Hierfür sind Administratorrechte erforderlich.",
      },
      server: {
        title: "Bewertung fehlgeschlagen",
        description: "Die Risikobewertung konnte nicht abgeschlossen werden.",
      },
      unknown: {
        title: "Unerwarteter Fehler",
        description: "Starte die Bewertung erneut.",
      },
      validation: {
        title: "Ungültige Eingabe",
        description: "Prüfe die Stapelgröße.",
      },
    },
    success: {
      title: "Durchlauf abgeschlossen",
      description:
        "Die Risikobewertungen früherer Zahlungen stehen zur Prüfung bereit.",
    },
  },
  task: {
    name: "Risiko früherer Zahlungen",
    description:
      "Bewertet frühere Whop-Kartenzahlungen zur Prüfung nach den aktuellen Regeln.",
  },
};
