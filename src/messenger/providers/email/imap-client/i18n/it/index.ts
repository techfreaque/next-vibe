import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Client IMAP",
  tag: "Client IMAP",
  tags: {
    health: "Salute",
    monitoring: "Monitoraggio",
    sync: "Sincronizzazione",
    accounts: "Account",
    folders: "Cartelle",
    messages: "Messaggi",
    config: "Configurazione",
  },
  messages: {
    tag: "Messaggi",
    id: {
      widget: {
        markRead: "Segna come letto",
        markUnread: "Segna come non letto",
        flag: "Contrassegna",
        unflag: "Rimuovi contrassegno",
      },
    },
    errors: {
      server: { title: "Errore del server" },
      notFound: { title: "Messaggio non trovato" },
      accountNotFound: { title: "Account non trovato" },
      syncFailed: { title: "Sincronizzazione non riuscita" },
      syncSuccess: { message: "Messaggi sincronizzati con successo" },
      list: {
        get: {
          errors: {
            server: {
              title: "Errore del server durante l'elenco dei messaggi",
            },
          },
        },
      },
    },
  },
  sync: {
    category: "Client IMAP",

    title: "Sincronizzazione IMAP",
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
  },
  imapErrors: {
    accounts: {
      post: {
        error: {
          duplicate: {
            title: "L'account esiste già",
          },
          server: {
            title: "Errore del server durante la creazione dell'account",
          },
        },
      },
      get: {
        error: {
          not_found: {
            title: "Account non trovato",
          },
          server: {
            title: "Errore del server durante il recupero dell'account",
          },
        },
      },
      put: {
        error: {
          not_found: {
            title: "Account non trovato",
          },
          duplicate: {
            title: "Esiste già un account con questa email",
          },
          server: {
            title: "Errore del server durante l'aggiornamento dell'account",
          },
        },
      },
      delete: {
        error: {
          not_found: {
            title: "Account non trovato",
          },
          server: {
            title: "Errore del server durante l'eliminazione dell'account",
          },
        },
        success: {
          title: "Account eliminato con successo",
        },
      },
    },
    folders: {
      get: {
        error: {
          not_found: {
            title: "Cartella non trovata",
          },
          server: {
            title: "Errore del server durante il recupero della cartella",
          },
        },
      },
      sync: {
        error: {
          missing_account: {
            title: "Account non trovato per la sincronizzazione delle cartelle",
          },
        },
      },
    },
    messages: {
      get: {
        error: {
          not_found: {
            title: "Messaggio non trovato",
          },
          server: {
            title: "Errore del server durante il recupero del messaggio",
          },
        },
      },
    },
    connection: {
      failed: "Connessione non riuscita",
      timeout: {
        title: "Timeout di connessione",
      },
      test: {
        failed: "Test di connessione non riuscito",
      },
      close: {
        failed: "Impossibile chiudere la connessione",
      },
      folders: {
        list: {
          failed: "Impossibile elencare le cartelle",
        },
      },
      messages: {
        list: {
          failed: "Impossibile elencare i messaggi",
        },
      },
    },
    sync: {
      failed: "Sincronizzazione non riuscita",
      account: {
        failed: "Sincronizzazione account non riuscita: {{error}}",
      },
      folder: {
        failed: "Sincronizzazione cartella non riuscita",
      },
      message: {
        failed: "Sincronizzazione messaggio non riuscita",
      },
      post: {
        error: {
          server: {
            title: "Errore del server durante la sincronizzazione",
          },
        },
      },
    },
    validation: {
      account: {
        username: {
          required: "Il nome utente è obbligatorio",
        },
        port: {
          invalid: "Numero di porta non valido",
        },
        host: {
          invalid: "Host non valido",
        },
      },
    },
  },
  imap: {
    "example.com": "imap.example.com",
    "gmail.com": "imap.gmail.com",
    connection: {
      test: {
        success: "Test di connessione riuscito",
        failed: "Test di connessione non riuscito",
        timeout: "Timeout del test di connessione",
      },
    },
    sync: {
      messages: {
        accounts: {
          success: "Tutti gli account sincronizzati con successo",
          successWithErrors: "Account sincronizzati con errori",
        },
        account: {
          success: "Account sincronizzato con successo",
          successWithErrors: "Account sincronizzato con errori",
        },
        folders: {
          success: "Cartelle sincronizzate con successo",
          successWithErrors: "Cartelle sincronizzate con errori",
        },
        messages: {
          success: "Messaggi sincronizzati con successo",
          successWithErrors: "Messaggi sincronizzati con errori",
        },
      },
      errors: {
        default: "Sincronizzazione IMAP non riuscita",
        account_failed: "Sincronizzazione account non riuscita: {{error}}",
        folder_sync_failed: "Sincronizzazione cartella non riuscita: {{error}}",
        message_sync_error: "Errore di sincronizzazione del messaggio",
        message_sync_failed: "Sincronizzazione messaggio non riuscita",
      },
    },
  },
  enums: {
    loggingLevel: {
      error: "Errore",
      warn: "Avviso",
      info: "Info",
      debug: "Debug",
    },
    syncStatus: {
      pending: "In attesa",
      syncing: "Sincronizzazione",
      synced: "Sincronizzato",
      error: "Errore",
    },
    overallSyncStatus: {
      idle: "Inattivo",
      running: "In esecuzione",
      completed: "Completata",
      failed: "Non riuscita",
      cancelled: "Annullata",
    },
    sortOrder: {
      asc: "Crescente",
      desc: "Decrescente",
    },
    authMethod: {
      plain: "Plain",
      oauth2: "OAuth2",
      xoauth2: "XOAuth2",
    },
    imapAuthMethod: {
      plain: "Plain",
      oauth2: "OAuth2",
      xoauth2: "XOAuth2",
    },
    specialUseType: {
      inbox: "Posta in arrivo",
      sent: "Posta inviata",
      drafts: "Bozze",
      trash: "Cestino",
      junk: "Spam",
      archive: "Archivio",
    },
    folderSortField: {
      name: "Nome",
      displayName: "Nome visualizzato",
      messageCount: "Numero messaggi",
      unseenCount: "Non letti",
      createdAt: "Creata il",
    },
    accountSortField: {
      name: "Nome",
      email: "Email",
      host: "Host",
      enabled: "Attivo",
      lastSyncAt: "Ultima sincronizzazione",
      createdAt: "Creato il",
    },
    connectionStatus: {
      disconnected: "Disconnesso",
      connecting: "Connessione...",
      connected: "Connesso",
      error: "Errore",
      timeout: "Timeout",
    },
    syncStatusFilter: {
      all: "Tutti gli stati di sincronizzazione",
    },
    accountStatusFilter: {
      all: "Tutti gli stati account",
      enabled: "Attivi",
      disabled: "Disattivi",
    },
    accountFilter: {
      all: "Tutti gli account",
    },
    messageSortField: {
      subject: "Oggetto",
      senderName: "Nome mittente",
      senderEmail: "Email mittente",
      recipientEmail: "Email destinatario",
      recipientName: "Nome destinatario",
      isRead: "Stato lettura",
      isFlagged: "Contrassegnato",
      messageSize: "Dimensione messaggio",
      sentAt: "Inviato il",
      createdAt: "Creato il",
    },
    messageStatusFilter: {
      all: "Tutti i messaggi",
      read: "Letti",
      unread: "Non letti",
      flagged: "Contrassegnati",
      unflagged: "Non contrassegnati",
      draft: "Bozze",
      deleted: "Eliminati",
      hasAttachments: "Con allegati",
      noAttachments: "Senza allegati",
    },
    healthStatus: {
      healthy: "Integro",
      warning: "Avviso",
      error: "Errore",
      maintenance: "Manutenzione",
    },
    performanceStatus: {
      good: "Buono",
      warning: "Avviso",
      error: "Errore",
    },
  },
};
