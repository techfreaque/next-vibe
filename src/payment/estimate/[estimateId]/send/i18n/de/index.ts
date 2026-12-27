import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Angebote",
  tags: { payment: "zahlung", estimate: "angebot" },
  post: {
    title: "Angebot senden",
    titleShort: "Angebot senden",
    description:
      "Das Angebot per E-Mail an den Kunden schicken oder festhalten, dass Sie es selbst geschickt haben.",
    form: {
      title: "Angebot senden",
      description:
        "Das Angebot per E-Mail an den Kunden schicken oder festhalten, dass Sie es selbst geschickt haben.",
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
      "Das Angebot ist als gesendet markiert, aber die E-Mail ging nicht raus. Kopieren Sie den Link und schicken Sie ihn selbst.",
    emailTo: "Senden an",
    viewUrl: "Kundenlink",
    emailedTo: "Gesendet an",
    emailed:
      "Angebot an {{email}} gesendet, mit Link zum Annehmen oder Ablehnen.",
    noEmail:
      "Es ging keine E-Mail raus. Kopieren Sie den Link, wenn der Kunde online antworten soll.",
    copyLink: "Kundenlink kopieren",
    linkCopied: "Link kopiert",
  },
  email: {
    subject: "Angebot {{number}} von {{company}}",
    text: "{{company}} hat Ihnen das Angebot {{number}} geschickt.\n\nHier lesen und online annehmen oder ablehnen:\n{{url}}",
  },
};
