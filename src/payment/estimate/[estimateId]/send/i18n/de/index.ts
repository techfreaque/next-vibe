import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Angebote",
  tags: { payment: "zahlung", estimate: "angebot" },
  post: {
    title: "Angebot als versendet markieren",
    titleShort: "Angebot als versendet markieren",
    description: "Angebot als an Kunden versendet markieren",
    form: {
      title: "Angebot als versendet markieren",
      description: "Angebot als an Kunden versendet markieren",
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
      title: "Erfolgreich",
      description: "Angebot als an Kunden versendet markieren",
    },
  },
  estimateId: {
    label: "Angebots-ID",
    description: "Das Angebot, auf das die Aktion angewendet wird",
  },
  widget: {
    back: "Zurück",
    submit: "Als versendet markieren",
    sent: "Angebot als an den Kunden versendet markiert.",
    sendNote:
      "Erfassen Sie, dass Sie das Angebot an den Kunden versendet haben.",
  },
  share: {
    viewUrl: "Kundenlink",
    emailedTo: "Gesendet an",
    emailed:
      "Angebot an {{email}} gesendet, mit Link zum Annehmen oder Ablehnen.",
    noEmail:
      "Keine Kunden-E-Mail hinterlegt. Link kopieren und selbst an den Kunden schicken.",
    copyLink: "Kundenlink kopieren",
    linkCopied: "Link kopiert",
  },
  email: {
    subject: "Angebot {{number}} von {{company}}",
    text: "{{company}} hat Ihnen das Angebot {{number}} geschickt.\n\nHier lesen und online annehmen oder ablehnen:\n{{url}}",
  },
};
