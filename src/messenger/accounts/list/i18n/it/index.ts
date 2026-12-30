import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    messaging: "Messaggistica",
  },
  title: "Account di messaggistica",
  titleShort: "Account",
  description: "Elenca tutti gli account di messaggistica su tutti i canali",

  fields: {
    channel: {
      label: "Canale",
      description: "Filtra per canale",
    },
    provider: {
      label: "Provider",
      description: "Filtra per provider",
    },
    status: {
      label: "Stato",
      description: "Filtra per stato dell'account",
    },
    search: {
      label: "Cerca",
      description: "Cerca per nome o descrizione",
      placeholder: "Cerca account...",
    },
    page: {
      label: "Pagina",
      description: "Numero di pagina per la paginazione",
    },
    limit: {
      label: "Limite",
      description: "Numero di account per pagina",
    },
    sortBy: {
      label: "Ordina per",
      description: "Ordina gli account per campo",
    },
    sortOrder: {
      label: "Ordine",
      description: "Direzione di ordinamento (crescente o decrescente)",
    },
  },

  response: {
    account: {
      title: "Account",
      description: "Dettagli dell'account di messaggistica",
      id: "ID",
      name: "Nome",
      channel: "Canale",
      provider: "Provider",
      status: "Stato",
      healthStatus: "Salute",
      priority: "Priorità",
      messagesSentTotal: "Messaggi inviati",
      lastUsedAt: "Ultimo utilizzo",
      createdAt: "Creato",
      isDefault: "Predefinito",
      smtpFromEmail: "Email mittente",
      fromId: "ID mittente",
    },
    pagination: {
      title: "Paginazione",
      description: "Informazioni di paginazione",
      page: "Pagina",
      limit: "Per pagina",
      total: "Totale",
      totalPages: "Totale pagine",
    },
  },

  widget: {
    pickerTitle: "Scegli una casella di posta",
    pickerSearch: "Cerca una casella per nome o indirizzo",
    pickerEmpty: "Nessuna casella corrispondente",
    create: "Aggiungi account",
    graphs: "Grafici",
    refresh: "Aggiorna",
    emptyState: "Nessun account di messaggistica configurato",
    searchPlaceholder: "Cerca account...",
    deleteConfirm: "Eliminare questo account?",
    deleteConfirmYes: "Elimina",
    deleteConfirmNo: "Annulla",
  },

  errors: {
    validation: {
      title: "Errore di validazione",
      description: "Parametri di filtro non validi",
    },
    unauthorized: {
      title: "Non autorizzato",
      description: "Richiesto accesso amministratore",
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
    server: {
      title: "Errore del server",
      description: "Impossibile recuperare gli account",
      detail: "Impossibile caricare gli account: {{error}}",
    },
    networkError: {
      title: "Errore di rete",
      description: "Comunicazione di rete non riuscita",
    },
    unsavedChanges: {
      title: "Modifiche non salvate",
      description: "Hai modifiche non salvate",
    },
    unknown: {
      title: "Errore sconosciuto",
      description: "Si è verificato un errore imprevisto",
    },
  },

  success: {
    title: "Account recuperati",
    description: "Account di messaggistica caricati con successo",
  },

  enums: {
    channel: {
      email: "Email",
      sms: "SMS",
      whatsapp: "WhatsApp",
      telegram: "Telegram",
    },
    channelFilter: {
      any: "Tutti i canali",
    },
    provider: {
      smtp: "SMTP",
      resend: "Resend",
      ses: "Amazon SES",
      mailgun: "Mailgun",
      sendgrid: "SendGrid",
      mailjet: "Mailjet",
      postmark: "Postmark",
      twilio: "Twilio",
      awsSns: "AWS SNS",
      messagebird: "MessageBird",
      http: "HTTP",
      whatsappBusiness: "WhatsApp Business",
      telegramBot: "Telegram Bot",
    },
    providerFilter: {
      any: "Tutti i provider",
    },
    status: {
      active: "Attivo",
      inactive: "Inattivo",
      error: "Errore",
      testing: "In test",
    },
    statusFilter: {
      any: "Tutti gli stati",
    },
    healthStatus: {
      healthy: "Integro",
      degraded: "Degradato",
      unhealthy: "Non integro",
      unknown: "Sconosciuto",
    },
    healthStatusFilter: {
      any: "Tutti",
    },
    sortField: {
      name: "Nome",
      channel: "Canale",
      provider: "Provider",
      status: "Stato",
      priority: "Priorità",
      messagesSentTotal: "Messaggi inviati",
      lastUsedAt: "Ultimo utilizzo",
      createdAt: "Creato",
    },
    sortOrder: {
      asc: "Crescente",
      desc: "Decrescente",
    },
  },
};
