import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    realtime: "Tempo reale",
  },
  wsTicket: {
    post: {
      title: "Ticket WebSocket",
      titleShort: "Ticket WS",
      description:
        "Emette un ticket monouso, valido 60 secondi, che permette a questo browser di aprire la connessione in tempo reale quando la sua richiesta non porta cookie.",
      reason: {
        label: "Motivo",
        description: "Perché la pagina chiede un ticket",
      },
      ticket: {
        label: "Ticket",
        description: "Credenziale monouso per l'URL del socket",
      },
      expiresInSeconds: {
        label: "Valido (secondi)",
        description: "Secondi prima della scadenza del ticket",
      },
      errors: {
        validation: {
          title: "Errore di validazione",
          description: "La richiesta non è valida",
        },
        unauthorized: {
          title: "Non autorizzato",
          description: "Autenticazione richiesta",
        },
        internal: {
          title: "Errore del ticket",
          description: "Impossibile emettere il ticket",
        },
        forbidden: {
          title: "Vietato",
          description: "Non puoi richiedere un ticket",
        },
        notFound: {
          title: "Non trovato",
          description: "Non trovato",
        },
        network: {
          title: "Errore di rete",
          description: "Endpoint dei ticket non raggiungibile",
        },
        unknown: {
          title: "Errore sconosciuto",
          description: "Si è verificato un errore imprevisto",
        },
        unsaved: {
          title: "Modifiche non salvate",
          description: "Ci sono modifiche non salvate",
        },
        conflict: {
          title: "Conflitto",
          description: "Conflitto rilevato",
        },
      },
      success: {
        title: "Ticket emesso",
        description: "Il ticket del socket è pronto per una connessione",
      },
    },
  },
};
