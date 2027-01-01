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
      paymentRunApproval: "Lotto da approvare",
      taskComplete: "Attività completata",
      taskFailed: "Attività non riuscita",
      earning: "Guadagno",
      dreamerResult: "Risultato Dreamer",
      creditLow: "Crediti in esaurimento",
      system: "Sistema",
      contractNotice: "Scadenza disdetta",
      contractEnding: "Contratto in scadenza",
      waitsForApproval: "In attesa di approvazione",
      paymentRunReturned: "Lotto rimandato",
    },
  },
  templates: {
    paymentRunApproval: {
      body: "Controlla importi e conti, poi approvalo o rimandalo indietro.",
      title: "Il lotto {{name}} ti aspetta",
    },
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
    waitsForApproval: {
      title: "{{name}} aspetta il tuo OK",
      body: "Un’attività in background vuole usare uno strumento. Apri la chat e consenti o rifiuta.",
    },
    fallbackTaskName: "Attività in background",
    paymentRunReturned: {
      title: "Il lotto {{name}} è tornato indietro",
      body: "Modifica ciò che serve e invialo di nuovo. {{note}}",
    },
  },
  list: {
    get: {
      title: "Notifiche",
      titleShort: "Notifiche",
      description:
        "Avvisi sul tuo lavoro e sul tuo account. In cima trovi i più recenti tra quelli da leggere.",
      emptyTitle: "Nessuna notifica",
      emptyHint: "I nuovi avvisi appariranno qui.",
      markAllRead: "Segna tutto come letto",
      unread: "Non lette",
      search: "Cerca nelle notifiche",
      status: "Stato di lettura",
      inboxUnread: "Da leggere in tutta la posta in arrivo",
      group: "Tipo di notifica",
      teamUnread: "Lavoro del team da leggere",
      team: "Lavoro del team",
      technical: "Avvisi tecnici",
      markAllConfirm:
        "Vuoi segnare come lette tutte le notifiche in arrivo, anche quelle fuori da questa vista?",
      cancel: "Annulla",
      markedAll: "Tutte le notifiche sono state segnate come lette",
      response: {
        notifications: {
          id: "ID",
          type: "Tipo",
          title: "Titolo",
          body: "Messaggio",
          link: "Link",
          read: "Stato di lettura",
          readState: "Letta",
          createdAt: "Ricevuta",
        },
        unreadCount: "Non lette",
      },
    },
  },
  record: {
    title: "Notifica",
    description: "Leggi l’avviso e apri l’elemento collegato.",
    openResult: "Apri l’elemento collegato",
    openContract: "Apri contratto",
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
