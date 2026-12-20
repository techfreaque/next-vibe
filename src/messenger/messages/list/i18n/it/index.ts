import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Email",
  tags: {
    emails: "Email",
  },
  title: "Elenco email",
  titleShort: "Registro email",
  description: "Recupera un elenco paginato di email con filtri e paginazione",
  container: {
    title: "Elenco email",
    description: "Imposta i parametri di ricerca e visualizza i risultati",
  },
  filters: {
    title: "Filtri",
    description: "Filtra e cerca le email",
  },
  displayOptions: {
    title: "Opzioni di visualizzazione",
  },
  fields: {
    dateRange: {
      title: "Intervallo di date",
    },
    page: {
      label: "Pagina",
      description: "Numero di pagina per la paginazione",
      placeholder: "Inserisci il numero di pagina",
    },
    limit: {
      label: "Limite",
      description: "Numero di elementi per pagina",
      placeholder: "Inserisci il limite",
    },
    search: {
      label: "Cerca",
      description: "Cerca email per oggetto, destinatario o mittente",
      placeholder: "Cerca email...",
    },
    status: {
      label: "Stato",
      description: "Filtra per stato dell'email",
      placeholder: "Seleziona stato",
    },
    channel: {
      label: "Canale",
      description: "Filtra per canale del messaggio",
    },
    type: {
      label: "Tipo",
      description: "Filtra per tipo di email",
      placeholder: "Seleziona tipo",
    },
    sortBy: {
      label: "Ordina per",
      description: "Campo per l'ordinamento",
      placeholder: "Seleziona campo di ordinamento",
    },
    sortOrder: {
      label: "Ordine",
      description: "Direzione di ordinamento",
      placeholder: "Seleziona direzione",
    },
    dateFrom: {
      label: "Dal",
      description: "Filtra le email da questa data",
      placeholder: "Seleziona data iniziale",
    },
    dateTo: {
      label: "Al",
      description: "Filtra le email fino a questa data",
      placeholder: "Seleziona data finale",
    },
  },
  response: {
    emails: {
      title: "Email",
      emptyState: {
        title: "Nessuna email trovata",
        description: "Nessuna email corrisponde ai filtri attuali",
      },
      item: {
        title: "Email",
        description: "Dettagli email",
        id: "ID",
        subject: "Oggetto",
        recipientEmail: "Email destinatario",
        recipientName: "Nome destinatario",
        senderEmail: "Email mittente",
        senderName: "Nome mittente",
        type: "Tipo",
        status: "Stato",
        channel: "Canale",
        templateName: "Nome modello",
        emailProvider: "Provider email",
        externalId: "ID esterno",
        sentAt: "Inviata il",
        deliveredAt: "Consegnata il",
        openedAt: "Aperta il",
        clickedAt: "Cliccata il",
        retryCount: "Tentativi",
        error: "Errore",
        userId: "ID utente",
        leadId: "ID lead",
        createdAt: "Creata il",
        updatedAt: "Aggiornata il",
        emailCore: {
          title: "Informazioni principali",
        },
        emailParties: {
          title: "Mittente e destinatario",
        },
        emailMetadata: {
          title: "Metadati",
        },
        emailEngagement: {
          title: "Tracciamento interazioni",
        },
        technicalDetails: {
          title: "Dettagli tecnici",
        },
        associatedIds: {
          title: "ID associati",
        },
        timestamps: {
          title: "Date e orari",
        },
      },
    },
    pagination: {
      title: "Paginazione",
      description: "Informazioni di paginazione",
      page: "Pagina corrente",
      limit: "Elementi per pagina",
      total: "Totale elementi",
      totalPages: "Totale pagine",
    },
    filters: {
      title: "Filtri applicati",
      description: "Filtri attualmente attivi",
      status: "Filtro stato",
      type: "Filtro tipo",
      search: "Ricerca",
      dateFrom: "Data iniziale",
      dateTo: "Data finale",
    },
  },
  errors: {
    validation: {
      title: "Errore di validazione",
      description: "I parametri forniti non sono validi",
    },
    unauthorized: {
      title: "Non autorizzato",
      description: "Devi accedere per visualizzare questa risorsa",
    },
    forbidden: {
      title: "Accesso negato",
      description: "Non hai i permessi per accedere a questa risorsa",
    },
    notFound: {
      title: "Non trovato",
      description: "La risorsa richiesta non è stata trovata",
    },
    server: {
      title: "Errore del server",
      description: "Si è verificato un errore interno del server",
      detail_list: "Impossibile caricare i messaggi: {{error}}",
      detail_get: "Impossibile caricare il messaggio: {{error}}",
      detail_create: "Impossibile salvare il messaggio: {{error}}",
    },
    unknown: {
      title: "Errore sconosciuto",
      description: "Si è verificato un errore imprevisto",
    },
    unsaved: {
      title: "Modifiche non salvate",
      description: "Hai modifiche non salvate",
    },
    conflict: {
      title: "Conflitto",
      description: "La richiesta è in conflitto con lo stato attuale",
    },
    network: {
      title: "Errore di rete",
      description: "Si è verificato un errore di rete",
    },
  },
  success: {
    title: "Fatto",
    description: "Email recuperate con successo",
  },
  widget: {
    to: "A",
    retries: "Tentativi",
    opened: "Aperte",
    clicked: "Cliccate",
    stats: "Statistiche",
    graphs: "Grafici",
    refresh: "Aggiorna",
    searchPlaceholder: "Cerca email...",
    clearSearch: "Cancella",
    emptyState: "Nessuna email trovata",
    emptyFiltered: "Nessuna email corrisponde ai filtri",
    page: "Pagina",
    previousPage: "Pagina precedente",
    nextPage: "Pagina successiva",
    tabs: {
      all: "Tutte",
      sent: "Inviate",
      delivered: "Consegnate",
      opened: "Aperte",
      failed: "Non inviate",
      bounced: "Respinte",
    },
  },
  enums: {
    status: {
      pending: "In attesa",
      sent: "Inviata",
      delivered: "Consegnata",
      opened: "Aperta",
      clicked: "Con clic",
      bounced: "Respinta",
      failed: "Non inviata",
      unsubscribed: "Disiscritto",
    },
    statusFilter: {
      any: "Tutti gli stati",
    },
    type: {
      transactional: "Transazionale",
      marketing: "Marketing",
      notification: "Notifica",
      system: "Sistema",
      leadCampaign: "Campagna lead",
      userCommunication: "Comunicazione utente",
    },
    typeFilter: {
      any: "Tutti i tipi",
    },
    channel: {
      email: "Email",
      sms: "SMS",
      whatsapp: "WhatsApp",
      telegram: "Telegram",
    },
    channelFilter: {
      any: "Tutti i canali",
    },
    sortField: {
      subject: "Oggetto",
      recipientEmail: "Email destinatario",
      recipientName: "Nome destinatario",
      type: "Tipo",
      status: "Stato",
      sentAt: "Inviata il",
      createdAt: "Creata il",
    },
    sortOrder: {
      asc: "Crescente",
      desc: "Decrescente",
    },
  },
};
