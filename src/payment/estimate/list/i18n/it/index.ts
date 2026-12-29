import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Preventivi",
  tags: {
    payment: "pagamento",
    estimate: "preventivo",
    list: "elenco",
  },
  get: {
    title: "Preventivi",
    titleShort: "Preventivi",
    description:
      "Cerca per riferimento, cliente, email, titolo o ID del preventivo. Filtra per azienda o stato.",
    form: {
      title: "Filtra preventivi",
      description: "Filtra i preventivi e scegli quanti mostrarne per pagina.",
    },
    response: {
      totalCount: "Totale preventivi",
      id: "ID del preventivo",
      estimateNumber: "Numero di preventivo",
      status: "Stato",
      customerId: "ID del cliente",
      customerName: "Nome del cliente",
      currency: "Valuta",
      total: "Totale",
      validUntil: "Valido fino al",
      lineCount: "Numero di righe",
      createdAt: "Data di creazione",
      updatedAt: "Ultima modifica",
    },
    errors: {
      unauthorized: {
        title: "Autenticazione richiesta",
        description: "Accedi per continuare",
      },
      validation: {
        title: "Errore di convalida",
        description: "Parametri non validi",
      },
      server: {
        title: "Errore del server",
        description: "Errore del server interno",
      },
      unknown: {
        title: "Errore sconosciuto",
        description: "Si è verificato un errore sconosciuto",
      },
      network: {
        title: "Errore di rete",
        description: "Si è verificato un errore di rete",
      },
      forbidden: { title: "Accesso negato", description: "Accesso negato" },
      notFound: { title: "Non trovato", description: "Società non trovata" },
      conflict: {
        title: "Conflitto",
        description: "Si è verificato un conflitto",
      },
      unsavedChanges: {
        title: "Modifiche non salvate",
        description: "Ci sono modifiche non salvate",
      },
    },
    success: {
      title: "Operazione riuscita",
      description: "Preventivi caricati",
    },
  },
  enums: {
    estimateStatus: {
      DRAFT: "Bozza",
      SENT: "Inviato",
      ACCEPTED: "Accettato",
      DECLINED: "Rifiutato",
      EXPIRED: "Scaduto",
      CONVERTED: "Fatturato",
    },
  },
  companyId: {
    label: "ID dell’azienda",
    description: "Filtra per azienda",
    placeholder: "Inserisci l’ID dell’azienda",
  },
  search: {
    label: "Cerca",
    description: "Numero di preventivo, cliente, titolo o importo",
    placeholder: "Numero di preventivo, cliente, titolo o importo",
  },
  status: {
    label: "Stato",
    description: "Filtra per stato",
    placeholder: "Tutti gli stati",
  },
  partnerId: {
    label: "Contatto",
    description: "Mostra solo i documenti di questo cliente.",
  },
  customerId: {
    label: "ID del cliente",
    description: "Filtra per cliente",
    placeholder: "Inserisci l’ID del cliente",
  },
  page: {
    label: "Pagina",
    description: "Numero di pagina",
  },
  pageSize: {
    label: "Risultati per pagina",
    description: "Elementi per pagina",
  },
  widget: {
    presetWaiting: "In attesa di risposta",
    presetToInvoice: "Accettati, da fatturare",
    filters: "Filtri",
    pageCount: "Totale pagine",
    back: "Indietro",
    title: "Preventivi",
    newEstimate: "Nuovo preventivo",
    loading: "Caricamento dei preventivi…",
    noEstimates: "Non ci sono ancora preventivi.",
    noEstimatesHint: "Crea il tuo primo preventivo.",
    empty: {
      title: "Non ci sono ancora preventivi.",
      hint: "Crea il tuo primo preventivo.",
      cta: "Nuovo preventivo",
    },
    valid: "Valido fino al",
    lines: "righe",
    line: "riga",
    view: "Apri",
    status: {
      draft: "Bozza",
      sent: "Inviato",
      accepted: "Accettato",
      declined: "Rifiutato",
      expired: "Scaduto",
      converted: "Fatturato",
    },
  },
};
