import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    realtime: "Echtzeit",
  },
  wsTicket: {
    post: {
      title: "WebSocket-Ticket",
      titleShort: "WS-Ticket",
      description:
        "Stellt ein Einmal-Ticket aus, 60 Sekunden gültig, mit dem dieser Browser seine Echtzeit-Verbindung öffnet, wenn der Upgrade-Request keine Cookies mitschickt.",
      reason: {
        label: "Grund",
        description: "Warum die Seite ein Ticket anfordert",
      },
      ticket: {
        label: "Ticket",
        description: "Einmal-Berechtigung für die Socket-URL",
      },
      expiresInSeconds: {
        label: "Gültig (Sekunden)",
        description: "Sekunden bis zum Ablauf des Tickets",
      },
      errors: {
        validation: {
          title: "Validierungsfehler",
          description: "Die Anfrage ist ungültig",
        },
        unauthorized: {
          title: "Nicht autorisiert",
          description: "Anmeldung erforderlich",
        },
        internal: {
          title: "Ticket-Fehler",
          description: "Das Ticket konnte nicht ausgestellt werden",
        },
        forbidden: {
          title: "Verboten",
          description: "Du darfst kein Ticket anfordern",
        },
        notFound: {
          title: "Nicht gefunden",
          description: "Nicht gefunden",
        },
        network: {
          title: "Netzwerkfehler",
          description: "Der Ticket-Endpunkt war nicht erreichbar",
        },
        unknown: {
          title: "Unbekannter Fehler",
          description: "Ein unerwarteter Fehler ist aufgetreten",
        },
        unsaved: {
          title: "Ungespeicherte Änderungen",
          description: "Es gibt ungespeicherte Änderungen",
        },
        conflict: {
          title: "Konflikt",
          description: "Konflikt erkannt",
        },
      },
      success: {
        title: "Ticket ausgestellt",
        description: "Das Socket-Ticket ist für einen Upgrade bereit",
      },
    },
  },
};
