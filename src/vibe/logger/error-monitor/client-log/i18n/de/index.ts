import type { translations as enTranslations } from "../en";
export const translations: typeof enTranslations = {
  category: "System",

  enums: {
    level: {
      error: "Fehler",
      warn: "Warnung",
    },
  },

  post: {
    title: "Client-Fehler melden",
    titleShort: "Fehler protokollieren",
    description:
      "Client-seitigen Fehler oder Warnung im Fehlerprotokoll speichern",
    tags: {
      monitoring: "Monitoring",
    },
    fields: {
      level: {
        label: "Level",
        description: "Log-Level: error oder warn",
      },
      message: {
        label: "Nachricht",
        description: "Fehlermeldung",
        placeholder: "Ein Fehler ist aufgetreten",
      },
      metadata: {
        label: "Metadaten",
        description: "Zusätzlicher strukturierter Kontext",
      },
    },
    response: {
      ok: {
        title: "Akzeptiert",
      },
      notice: {
        title: "Hinweis für die Person",
      },
      noticeClose: {
        title: "Beschriftung der Schließen-Taste",
      },
    },
    changedFile: {
      text: "Etwas in deinem Netzwerk hat eine Datei dieser Seite verändert, deshalb funktioniert ein Teil davon nicht. Das können ein Inhaltsfilter, ein Virenschutz, ein VPN oder ein Werbeblocker sein. Schalte ihn für diese Seite aus oder wechsle das Netzwerk und lade die Seite neu.",
      close: "Schließen",
    },
    success: {
      title: "Gespeichert",
      description: "Client-Fehler gespeichert",
    },
    errors: {
      validation: {
        title: "Validierungsfehler",
        description: "Ungültige Anfrage",
      },
      unauthorized: {
        title: "Nicht autorisiert",
        description: "Authentifizierung erforderlich",
      },
      forbidden: {
        title: "Verboten",
        description: "Zugriff verweigert",
      },
      notFound: {
        title: "Nicht gefunden",
        description: "Ressource nicht gefunden",
      },
      network: {
        title: "Netzwerkfehler",
        description: "Netzwerkfehler aufgetreten",
      },
      server: {
        title: "Serverfehler",
        description: "Fehlerprotokoll konnte nicht gespeichert werden",
      },
      unknown: {
        title: "Unbekannter Fehler",
        description: "Ein unbekannter Fehler ist aufgetreten",
      },
      unsavedChanges: {
        title: "Ungespeicherte Änderungen",
        titleChanges: "Ungespeicherte Änderungen",
        description: "Sie haben ungespeicherte Änderungen",
      },
      conflict: {
        title: "Konflikt",
        description: "Datenkonflikt aufgetreten",
      },
    },
  },
};
