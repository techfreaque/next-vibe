import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Notifiche",

  tags: {
    notifications: "notifiche",
    list: "elenco",
    unread: "non lette",
    read: "lette",
  },

  enums: {
    type: {
      taskComplete: "Attività completata",
      taskFailed: "Attività non riuscita",
      earning: "Guadagno",
      dreamerResult: "Risultato Dreamer",
      creditLow: "Crediti in esaurimento",
      system: "Sistema",
      contractNotice: "Scadenza disdetta",
      contractEnding: "Contratto in scadenza",
    },
  },

  templates: {
    taskComplete: {
      title: "{{name}} completata",
      body: "La tua attività in background è terminata. Apri il risultato.",
    },
    taskFailed: {
      title: "{{name}} non riuscita",
      body: "La tua attività in background ha riscontrato un errore. Aprila per vedere il motivo.",
    },
    earning: {
      title: "Hai guadagnato {{amount}} crediti",
      body: "Commissione sul pagamento del tuo invitato del {{date}}. Ora è spendibile.",
    },
    dreamerResult: {
      title: "{{name}} ha un risultato",
      body: "La tua esecuzione di Dreamer è terminata.",
    },
    creditLow: {
      title: "Crediti quasi esauriti",
      body: "Restano {{amount}} crediti. Ricarica prima che si fermi la prossima esecuzione.",
    },
    system: {
      title: "{{name}}",
      body: "",
    },
    contractNotice: {
      title: "{{name}}: termine di disdetta vicino",
      body: "Restano {{amount}} giorni per dare disdetta, rinegoziare o lasciare che si rinnovi.",
    },
    contractEnding: {
      title: "{{name}} scade a breve",
      body: "Il termine di disdetta è passato. Il contratto scade tra {{amount}} giorni.",
    },
    fallbackTaskName: "Attività in background",
  },

  list: {
    get: {
      title: "Notifiche",
      titleShort: "Notifiche",
      description:
        "Tutto ciò che si è concluso mentre eri via. Prima quelle non lette.",
      emptyTitle: "Nessuna novità",
      emptyHint: "Qui compaiono le attività completate e i guadagni.",
      markAllRead: "Segna tutto come letto",
      unread: "Non lette",
      search: "Cerca nelle notifiche",
      status: "Stato di lettura",
      response: {
        notifications: {
          id: "ID",
          type: "Tipo",
          title: "Titolo",
          body: "Messaggio",
          link: "Link",
          read: "Letta",
          createdAt: "Ricevuta",
        },
        unreadCount: "Non lette",
      },
    },
  },

  record: {
    title: "Notifica",
    description: "Leggi il messaggio e apri il risultato.",
    openResult: "Apri il risultato",
  },

  unreadCount: {
    get: {
      title: "Conteggio notifiche non lette",
      titleShort: "Non lette",
      description: "Quante notifiche non hai ancora aperto.",
      response: {
        unreadCount: "Notifiche non lette",
      },
    },
  },

  read: {
    post: {
      title: "Segna notifiche come lette",
      titleShort: "Segna lette",
      description:
        "Segna una notifica o tutte come lette. Invia un id o all=true.",
      id: {
        label: "ID notifica",
        description: "La notifica da segnare come letta",
      },
      all: {
        label: "Segna tutto come letto",
        description: "Svuota l'intero elenco delle non lette",
      },
      response: {
        updatedCount: "Segnate come lette",
      },
      submit: {
        label: "Segna come lette",
        loading: "Aggiornamento...",
      },
    },
  },

  bell: {
    label: "Notifiche",
    empty: "Sei in pari.",
    markAllRead: "Segna tutto come letto",
    viewAll: "Vedi tutte",
    loading: "Caricamento...",
    unreadBadge: "{{count}} notifiche non lette",
  },

  errors: {
    validation: {
      title: "Errore di convalida",
      description: "Invia un id di notifica o all=true",
    },
    network: {
      title: "Errore di rete",
      description: "Errore di connessione di rete",
    },
    unauthorized: {
      title: "Autenticazione richiesta",
      description: "Accedi per vedere le tue notifiche",
    },
    forbidden: {
      title: "Accesso negato",
      description: "Accesso non consentito",
    },
    notFound: {
      title: "Non trovato",
      description: "Notifica non trovata",
    },
    serverError: {
      title: "Errore del server",
      description: "Si è verificato un errore interno del server",
      detail: "Qualcosa non ha funzionato dal nostro lato: {{error}}",
    },
    unknown: {
      title: "Errore sconosciuto",
      description: "Si è verificato un errore sconosciuto",
    },
    unsavedChanges: {
      title: "Modifiche non salvate",
      description: "Hai modifiche non salvate",
    },
    conflict: {
      title: "Conflitto",
      description: "Conflitto nello stato della notifica",
    },
    idOrAllRequired: "Invia un id di notifica o all=true.",
  },

  success: {
    title: "Operazione riuscita",
    description: "Operazione completata",
  },
};
