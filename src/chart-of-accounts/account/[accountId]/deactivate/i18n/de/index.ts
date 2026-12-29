import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Konto deaktivieren",
    titleShort: "Deaktivieren",
    description:
      "Deaktiviere ein Konto. Systemkonten und Konten mit Buchungszeilen bleiben aktiv.",
    accountId: {
      label: "Konto",
      description: "Das zu deaktivierende Konto",
      placeholder: "Konto auswählen",
    },
    errors: {
      unauthorized: {
        title: "Nicht autorisiert",
        description: "Anmeldung erforderlich",
      },
      validation: {
        title: "Validierungsfehler",
        description: "Ungültige Konto-ID",
      },
      forbidden: {
        title: "Zugriff verweigert",
        description: "Systemkonten können nicht deaktiviert werden",
      },
      server: {
        title: "Serverfehler",
        description: "Konto konnte nicht deaktiviert werden",
      },
      unknown: {
        title: "Unbekannter Fehler",
        description: "Ein unerwarteter Fehler ist aufgetreten",
      },
      conflict: {
        title: "Hat Buchungen",
        description: "Konto mit Buchungszeilen kann nicht deaktiviert werden",
      },
      network: {
        title: "Netzwerkfehler",
        description: "Server nicht erreichbar",
      },
      notFound: {
        title: "Nicht gefunden",
        description: "Konto nicht gefunden",
      },
      unsavedChanges: {
        title: "Ungespeicherte Änderungen",
        description: "Du hast ungespeicherte Änderungen",
      },
    },
    success: {
      title: "Konto deaktiviert",
      description: "Das Konto ist jetzt inaktiv",
    },
    widget: {
      confirmWarning:
        "Du kannst dieses Konto deaktivieren, wenn es weder ein Systemkonto ist noch Buchungszeilen hat.",
      doneLabel: "Erledigt",
      confirmTitle: "Konto deaktivieren?",
      confirmDescription:
        "Wenn du das Konto deaktivierst, kannst du es für neue Buchungen nicht mehr verwenden. Bestehende Buchungen bleiben erhalten.",
      confirmButton: "Ja, deaktivieren",
      cancelButton: "Abbrechen",
    },
  },
  title: "Konto deaktivieren",
  description: "Konto soft-deaktivieren",
  category: "Kontenplan",
  tag: "Konto",
};
