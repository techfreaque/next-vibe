import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Angebote",
  tags: { payment: "zahlung", estimate: "angebot" },
  post: {
    title: "Angebot versenden oder Versand erfassen",
    titleShort: "Angebot senden",
    description:
      "Verschick das Angebot per E-Mail an den Kunden oder halte fest, dass du es schon verschickt hast.",
    form: {
      title: "Angebot senden",
      description:
        "Verschick das Angebot per E-Mail an den Kunden oder halte fest, dass du es schon verschickt hast.",
    },
    response: { success: "Erfolgreich", message: "Statusmeldung" },
    errors: {
      unauthorized: {
        title: "Nicht autorisiert",
        description: "Authentifizierung erforderlich",
      },
      validation: {
        title: "Validierungsfehler",
        description: "Ungültige Parameter",
      },
      server: { title: "Serverfehler", description: "Interner Serverfehler" },
      unknown: {
        title: "Unbekannter Fehler",
        description: "Unbekannter Fehler",
      },
      network: { title: "Netzwerkfehler", description: "Netzwerkfehler" },
      forbidden: {
        title: "Zugriff verweigert",
        description: "Zugriff verweigert",
      },
      notFound: {
        title: "Nicht gefunden",
        description: "Angebot nicht gefunden",
      },
      conflict: {
        title: "Konflikt",
        description: "Aktion im aktuellen Status nicht möglich",
      },
      unsavedChanges: {
        title: "Nicht gespeichert",
        description: "Nicht gespeicherte Änderungen",
      },
    },
    success: {
      title: "Angebot gesendet",
      description: "Angebot gesendet",
    },
  },
  estimateId: {
    label: "Angebots-ID",
    description: "Das Angebot, auf das die Aktion angewendet wird",
  },
  widget: {
    markOnly: "Als gesendet markieren, ohne E-Mail",
    back: "Zurück",
    submit: "Per E-Mail senden",
    sent: "Angebot gesendet",
    sendNote:
      "Der Kunde bekommt einen Link, über den er das Angebot lesen und online annehmen oder ablehnen kann. Danach lässt es sich nicht mehr ändern.",
  },
  share: {
    emailFailed:
      "Das Angebot ist als gesendet markiert, aber die E-Mail wurde nicht verschickt. Kopiere den Link und schick ihn selbst.",
    emailTo: "Senden an",
    viewUrl: "Kundenlink",
    emailedTo: "Gesendet an",
    emailed:
      "Angebot an {{email}} gesendet, mit Link zum Annehmen oder Ablehnen.",
    noEmail:
      "Es wurde keine E-Mail verschickt. Kopiere den Link, wenn der Kunde online antworten soll.",
    copyLink: "Kundenlink kopieren",
    linkCopied: "Link kopiert",
  },
  email: {
    subject: "Angebot {{number}} von {{company}}",
    text: "{{company}} hat Ihnen das Angebot {{number}} geschickt.\n\nHier lesen und online annehmen oder ablehnen:\n{{url}}",
  },
};
