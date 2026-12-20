import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Utenti",

  widget: {
    intro:
      "Tutti i dispositivi connessi al tuo account. Disconnetti quelli che non riconosci.",
    revokeFailed: "Impossibile disconnettere quel dispositivo. Riprova.",
    back: "Indietro",
    loading: "Caricamento sessioni…",
    empty: "Nessuna sessione attiva",
    emptyHint: "Viene creata una sessione ogni volta che accedi",
    browserSession: "Sessione del browser",
    revoke: "Disconnetti",
    revoking: "Disconnessione…",
    currentSession: "Attuale",
    created: "Creata",
    expires: "Scade",
    never: "Mai",
  },

  list: {
    title: "Dispositivi connessi",
    titleShort: "Le mie sessioni",
    description: "Elenca tutte le sessioni attive del tuo account",
    tag: "Sessioni",
    response: {
      sessions: "Sessioni",
    },
    success: {
      title: "Sessioni recuperate",
      description: "Le tue sessioni attive sono state recuperate",
    },
    errors: {
      unauthorized: {
        title: "Autenticazione richiesta",
        description: "Accedi per continuare",
      },
      validation: {
        title: "Errore di convalida",
        description: "Richiesta non valida",
      },
      server: {
        title: "Errore del server",
        description: "Errore interno del server",
        detail: "Impossibile caricare le tue sessioni: {{error}}",
      },
      unknown: {
        title: "Errore sconosciuto",
        description: "Si è verificato un errore sconosciuto",
      },
      network: {
        title: "Errore di rete",
        description: "Si è verificato un errore di rete",
      },
      forbidden: {
        title: "Accesso negato",
        description: "Accesso non consentito",
      },
      notFound: { title: "Non trovato", description: "Risorsa non trovata" },
      conflict: { title: "Conflitto", description: "Conflitto di dati" },
    },
  },
  create: {
    title: "Crea token di sessione",
    titleShort: "Crea token",
    description: "Crea un token di sessione con nome per l'accesso via API",
    tag: "Sessioni",
    form: {
      name: "Nome del token",
      namePlaceholder: "es. Il mio bot agente",
    },
    response: {
      token: "Token",
      id: "ID sessione",
      name: "Nome",
      message: "Copia ora il token. Non verrà più mostrato.",
    },
    success: {
      title: "Sessione creata",
      description: "Il tuo token di sessione è pronto",
    },
    errors: {
      unauthorized: {
        title: "Autenticazione richiesta",
        description: "Accedi per continuare",
      },
      validation: {
        title: "Errore di convalida",
        description: "Richiesta non valida",
      },
      server: {
        title: "Errore del server",
        description: "Errore interno del server",
        detail: "Impossibile creare il token di sessione: {{error}}",
      },
      unknown: {
        title: "Errore sconosciuto",
        description: "Si è verificato un errore sconosciuto",
      },
      network: {
        title: "Errore di rete",
        description: "Si è verificato un errore di rete",
      },
      forbidden: {
        title: "Accesso negato",
        description: "Accesso non consentito",
      },
      notFound: { title: "Non trovato", description: "Risorsa non trovata" },
      conflict: { title: "Conflitto", description: "Conflitto di dati" },
    },
  },
  revoke: {
    title: "Revoca sessione",
    titleShort: "Revoca sessione",
    description: "Revoca un token di sessione tramite ID",
    tag: "Sessioni",
    response: {
      message: "Sessione revocata",
    },
    success: {
      title: "Sessione revocata",
      description: "La sessione è stata revocata",
    },
    errors: {
      unauthorized: {
        title: "Autenticazione richiesta",
        description: "Accedi per continuare",
      },
      validation: {
        title: "Errore di convalida",
        description: "Richiesta non valida",
      },
      server: {
        title: "Errore del server",
        description: "Errore interno del server",
        detail: "Impossibile revocare la sessione: {{error}}",
      },
      unknown: {
        title: "Errore sconosciuto",
        description: "Si è verificato un errore sconosciuto",
      },
      network: {
        title: "Errore di rete",
        description: "Si è verificato un errore di rete",
      },
      forbidden: {
        title: "Accesso negato",
        description: "Accesso non consentito",
      },
      notFound: {
        title: "Non trovato",
        description: "Sessione non trovata",
        detail:
          "Nessuna sessione con ID {{sessionId}} appartiene al tuo account",
      },
      conflict: { title: "Conflitto", description: "Conflitto di dati" },
    },
  },
};
