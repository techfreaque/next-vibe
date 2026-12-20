import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Client IMAP",

  title: "Sincronizzazione IMAP",
  titleShort: "Sincronizzazione IMAP",
  description: "Servizio di sincronizzazione IMAP",
  container: {
    title: "Configurazione sincronizzazione IMAP",
    description: "Configura i parametri di sincronizzazione IMAP",
  },
  accountIds: {
    label: "ID account",
    description: "ID degli account IMAP da sincronizzare",
    placeholder: "Inserisci gli ID account separati da virgola",
  },
  force: {
    label: "Forza sincronizzazione",
    description: "Forza la sincronizzazione anche se eseguita di recente",
  },
  dryRun: {
    label: "Simulazione",
    description: "Esegui un test senza applicare modifiche",
  },
  maxMessages: {
    label: "Max messaggi",
    description: "Numero massimo di messaggi da sincronizzare per cartella",
    placeholder: "Inserisci il numero massimo di messaggi",
  },
  post: {
    title: "Sincronizza",
    description: "Servizio di sincronizzazione",
    form: {
      title: "Configurazione sincronizzazione",
      description: "Configura i parametri di sincronizzazione",
    },
    response: {
      title: "Risposta",
      description: "Dati di risposta della sincronizzazione",
      result: {
        title: "Risultati sincronizzazione",
        description: "Risultati dettagliati della sincronizzazione",
        accountsProcessed: "Account elaborati",
        foldersProcessed: "Cartelle elaborate",
        messagesProcessed: "Messaggi elaborati",
        messagesAdded: "Messaggi aggiunti",
        messagesUpdated: "Messaggi aggiornati",
        messagesDeleted: "Messaggi eliminati",
        duration: "Durata",
      },
      errors: {
        error: {
          title: "Errore di sincronizzazione",
          description: "Dettagli dell'errore",
          code: "Codice errore",
          message: "Messaggio di errore",
        },
      },
    },
    errors: {
      unauthorized: {
        title: "Non autorizzato",
        description: "Autenticazione richiesta",
      },
      validation: {
        title: "Errore di validazione",
        description: "Parametri della richiesta non validi",
      },
      server: {
        title: "Errore del server",
        description: "Si è verificato un errore interno del server",
      },
      unknown: {
        title: "Errore sconosciuto",
        description: "Si è verificato un errore imprevisto",
      },
      network: {
        title: "Errore di rete",
        description: "Si è verificato un errore di rete",
      },
      forbidden: {
        title: "Accesso negato",
        description: "Accesso negato",
      },
      notFound: {
        title: "Non trovato",
        description: "Risorsa non trovata",
      },
      conflict: {
        title: "Conflitto",
        description: "Si è verificato un conflitto di dati",
      },
    },
    success: {
      title: "Fatto",
      description: "Operazione completata con successo",
    },
  },
  errors: {
    unauthorized: {
      title: "Non autorizzato",
      description: "Autenticazione richiesta",
    },
    validation: {
      title: "Errore di validazione",
      description: "Parametri della richiesta non validi",
    },
    server: {
      title: "Errore del server",
      description: "Si è verificato un errore interno del server",
      detail_sync: "Sincronizzazione non riuscita: {{error}}",
      detail_status:
        "Impossibile leggere lo stato di sincronizzazione: {{error}}",
    },
    unknown: {
      title: "Errore sconosciuto",
      description: "Si è verificato un errore imprevisto",
    },
    forbidden: {
      title: "Accesso negato",
      description: "Accesso negato",
    },
  },
  success: {
    title: "Fatto",
    description: "Operazione completata con successo",
  },
  widget: {
    title: "Sincronizzazione IMAP completa",
    options: "Opzioni di sincronizzazione",
    noAccounts: "Nessun account IMAP configurato",
    result: "Risultato sincronizzazione",
    duration: "Durata",
    errors: "Errori",
    accountsProcessed: "Account elaborati",
    foldersProcessed: "Cartelle elaborate",
    messagesProcessed: "Messaggi elaborati",
    messagesAdded: "Messaggi aggiunti",
    messagesUpdated: "Messaggi aggiornati",
    messagesDeleted: "Messaggi eliminati",
    submit: "Avvia sincronizzazione",
    submitting: "Sincronizzazione...",
  },
};
