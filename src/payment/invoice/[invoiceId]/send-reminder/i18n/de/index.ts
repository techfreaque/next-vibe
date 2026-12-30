import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Abrechnung",
  tags: {
    payment: "zahlung",
    invoice: "rechnung",
    ar: "forderungen",
  },
  post: {
    title: "Zahlungserinnerung vorbereiten",
    titleShort: "Erinnerung vorbereiten",
    description:
      "Erstelle einen Entwurf mit dem offenen Betrag. Du kannst eine Nachricht hinzufügen.",
    form: {
      title: "Erinnerung vorbereiten",
      description:
        "Prüfe den offenen Betrag, bevor du den Entwurf weitergibst.",
    },
    response: {
      success: "Erinnerungsentwurf bereit",
      message: "Statusmeldung",
    },
    errors: {
      unauthorized: {
        title: "Nicht autorisiert",
        description: "Authentifizierung erforderlich",
      },
      validation: {
        title: "Validierungsfehler",
        description: "Ungültige Parameter",
      },
      server: {
        title: "Entwurf konnte nicht gespeichert werden",
        description: "Interner Entwurf konnte nicht gespeichert werden",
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
        description: "Rechnung nicht gefunden",
      },
      conflict: {
        title: "Nicht überfällig",
        description:
          "Die Rechnung muss offen, unbezahlt oder teilbezahlt und bereits fällig sein.",
      },
      unsavedChanges: {
        title: "Ungespeicherte Änderungen",
        description: "Es gibt ungespeicherte Änderungen",
      },
    },
    success: {
      title: "Erinnerungsentwurf bereit",
      description:
        "Im Rechnungsverlauf gespeichert. Die Erinnerung kann jetzt an den Kunden weitergegeben werden.",
    },
  },
  invoiceId: {
    label: "Rechnung",
    description: "Wähle die überfällige Rechnung.",
    placeholder: "Rechnung wählen",
  },
  message: {
    label: "Eigene Nachricht",
    description: "Optionale persönliche Nachricht für die Erinnerung",
    placeholder: "Persönliche Notiz zur Erinnerung hinzufügen...",
  },
  widget: {
    preview: "Vorschau der Nachricht",
    copy: "Erinnerung kopieren",
    copied: "Erinnerung kopiert",
    copyFailed: "Kopieren fehlgeschlagen. Erneut versuchen",
    download: "Erinnerung herunterladen",
    subject: "Zahlungserinnerung zur Rechnung {{number}}",
    body: "Hallo,\n\nzu deiner Rechnung sind noch {{amount}} offen. Die Zahlung war am {{date}} fällig. Kannst du uns sagen, wann du den Betrag überweisen kannst? Falls du schon bezahlt hast: vielen Dank!",
    back: "Zurück",
    submit: "Entwurf speichern",
    reminderSent:
      "Der Entwurf steht in der Rechnung. Du kannst ihn jetzt herunterladen oder kopieren. Es wurde nichts verschickt.",
    viewInvoice: "Rechnung ansehen",
    automationTitle: "Automatische Erinnerungen",
    policyEnabled: "Automatische Erinnerungen aktiviert",
    policyDisabled: "Automatische Erinnerungen deaktiviert",
    customerExcluded: "Kunde von automatischen Erinnerungen ausgeschlossen",
    holdActive: "Sperre aktiv: {{reason}}",
    lastDelivery: "Letzte automatische Zustellung: {{stage}} ({{status}})",
    openPolicy: "Erinnerungen einstellen",
  },
};
