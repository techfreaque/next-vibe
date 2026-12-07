import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Angebote",
  tags: {
    payment: "Zahlung",
    estimate: "Angebot",
  },
  post: {
    title: "Angebot annehmen",
    titleShort: "Angebot annehmen",
    description:
      "Angebot mit vollem Namen annehmen. Damit bestellen Sie verbindlich.",
    response: {
      status: "Status",
      acceptedName: "Angenommen von",
      acceptedAt: "Angenommen am",
      orderNumber: "Auftragsnummer",
    },
    errors: {
      unauthorized: {
        title: "Anmeldung erforderlich",
        description: "Für diese Aktion ist eine Anmeldung nötig",
      },
      validation: {
        title: "Eingaben prüfen",
        description: "Einige Felder fehlen oder sind ungültig",
      },
      server: {
        title: "Serverfehler",
        description:
          "Bei uns ist etwas schiefgelaufen. Bitte in einer Minute erneut versuchen",
      },
      unknown: {
        title: "Unbekannter Fehler",
        description: "Etwas Unerwartetes ist passiert",
      },
      network: {
        title: "Verbindungsproblem",
        description: "Internetverbindung prüfen und erneut versuchen",
      },
      forbidden: {
        title: "Link ungültig",
        description:
          "Dieser Angebotslink ist falsch oder unvollständig. Bitte den Link aus der E-Mail verwenden",
      },
      notFound: {
        title: "Angebot nicht gefunden",
        description:
          "Dieses Angebot existiert nicht oder wurde noch nicht versendet",
      },
      conflict: {
        title: "Angebot bereits beantwortet",
        description: "Dieses Angebot lässt sich nicht mehr ändern",
      },
      unsavedChanges: {
        title: "Nicht gespeicherte Änderungen",
        description: "Es gibt Änderungen, die noch nicht gespeichert sind",
      },
      declined:
        "Dieses Angebot wurde abgelehnt und kann nicht mehr angenommen werden.",
      expired:
        "Dieses Angebot ist abgelaufen und kann nicht mehr angenommen werden.",
    },
    success: {
      title: "Angebot angenommen",
      description: "Vielen Dank. Ihre Bestellung ist bestätigt.",
    },
  },
  estimateId: {
    label: "Angebot",
    description: "Das Angebot, das dieser Link öffnet",
  },
  token: {
    label: "Zugangscode",
    description: "Der Code aus dem Link in der Angebots-E-Mail",
  },
  name: {
    label: "Ihr vollständiger Name",
    description: "Gilt als Ihre Unterschrift unter dieses Angebot",
    placeholder: "Erika Mustermann",
  },
  confirmTerms: {
    label: "Ich nehme das Angebot und seine Konditionen an",
    description:
      "Mit der Annahme bestellen Sie verbindlich zu den genannten Preisen",
  },
  widget: {
    intro:
      "Geben Sie Ihren vollständigen Namen als Unterschrift ein. Mit der Annahme bestellen Sie verbindlich zu den genannten Preisen.",
    submit: "Annehmen und bestellen",
    cancel: "Zurück",
    doneTitle: "Angebot angenommen",
    doneBy: "Angenommen von {{name}} am {{date}}. Vielen Dank.",
    doneDescription: "Vielen Dank. Ihre Bestellung ist bestätigt.",
    orderNumber: "Auftragsnummer: {{number}}",
  },
};
