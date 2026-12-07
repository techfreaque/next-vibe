import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Angebote",
  tags: {
    payment: "Zahlung",
    estimate: "Angebot",
  },
  post: {
    title: "Angebot ablehnen",
    titleShort: "Angebot ablehnen",
    description: "Angebot ablehnen und dem Anbieter den Grund nennen",
    response: {
      status: "Status",
      declineReason: "Grund",
      declinedAt: "Abgelehnt am",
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
      accepted:
        "Dieses Angebot wurde bereits angenommen. Für Änderungen an der Bestellung wenden Sie sich an den Anbieter.",
      expired:
        "Dieses Angebot ist abgelaufen. Eine Ablehnung ist nicht mehr nötig.",
    },
    success: {
      title: "Angebot abgelehnt",
      description: "Danke für Ihre Rückmeldung.",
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
  reason: {
    label: "Warum lehnen Sie ab?",
    description:
      "Ein kurzer Grund hilft dem Anbieter, ein passenderes Angebot zu machen",
    placeholder: "Preis liegt über unserem Budget",
  },
  widget: {
    intro: "Nennen Sie kurz den Grund. Der Anbieter sieht Ihre Antwort sofort.",
    submit: "Angebot ablehnen",
    cancel: "Zurück",
    doneTitle: "Angebot abgelehnt",
    doneDescription:
      "Danke für Ihre Rückmeldung. Der Anbieter sieht Ihren Grund.",
  },
};
