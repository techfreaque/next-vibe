import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    collectionSummary: "Fatture in questo elenco",
  },
  unpaid: "Da incassare",
  category: "Fatturazione",
  tags: {
    payment: "pagamento",
    invoice: "fattura",
  },
  get: {
    title: "Fatture di vendita",
    titleShort: "Fatture di vendita",
    description:
      "Cerca per numero di documento, ID fattura o ID cliente. Filtra per azienda o stato.",
    form: {
      title: "Filtri delle fatture",
      description: "Filtra l'elenco delle fatture",
    },
    response: {
      customerName: "Cliente",
      total: "Totale",
      invoices: "Fatture",
      id: "ID fattura",
      invoiceSequenceNumber: "Numero fattura",
      customerId: "ID cliente",
      currency: "Valuta",
      status: "Stato",
      amount: "Importo",
      invoiceDate: "Data fattura",
      dueDate: "Data di scadenza",
      notes: "Osservazioni",
      lineCount: "Numero di righe",
      amountPaid: "Importo pagato",
      amountDue: "Da incassare",
      isOverdue: "Scaduta",
      createdAt: "Creata il",
      updatedAt: "Aggiornata il",
    },
    errors: {
      unauthorized: {
        title: "Autenticazione richiesta",
        description: "Accedi per continuare",
      },
      validation: {
        title: "Errore di convalida",
        description: "Parametri dei filtri non validi",
      },
      server: {
        title: "Errore del server",
        description: "Si è verificato un errore interno del server",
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
        description: "Devi far parte di questa azienda",
      },
      notFound: {
        title: "Non trovato",
        description: "Azienda non trovata",
      },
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
      description: "Elenco delle fatture caricato",
    },
  },
  enums: {
    invoiceStatus: {
      draft: "Bozza",
      open: "Da incassare",
      paid: "Pagata",
      void: "Annullata",
      uncollectible: "Inesigibile",
    },
  },
  companyId: {
    label: "ID azienda",
    description: "Filtra le fatture per questa azienda",
    placeholder: "Inserisci l’ID azienda",
  },
  search: {
    label: "Cerca documenti",
    description: "Numero di fattura, cliente o importo",
    placeholder: "N., cliente, importo",
  },
  status: {
    label: "Stato",
    description:
      "Filtra per stato o mostra le fatture scadute con saldo da pagare.",
    placeholder: "Tutti gli stati",
  },
  partnerId: {
    label: "Contatto cliente",
    description: "Mostra solo i documenti di questo cliente.",
  },
  customerId: {
    label: "ID cliente",
    description: "Filtra per cliente",
    placeholder: "Inserisci l’ID cliente",
  },
  page: {
    label: "Pagina",
    description: "Numero di pagina",
  },
  pageSize: {
    label: "Per pagina",
    description: "Risultati per pagina",
  },
  widget: {
    creditNote: "Nota di credito",
    creditable: "Seleziona la fattura da stornare",
    noCreditable: "Nessuna fattura ha un importo da stornare.",
    filters: "Filtri",
    partlyPaid: "Pagata in parte",
    pageCount: "Totale pagine",
    title: "Fatture di vendita",
    newInvoice: "Nuova fattura",
    loading: "Caricamento delle fatture...",
    noInvoices: "Non ci sono ancora fatture.",
    noInvoicesHint: "Crea la tua prima fattura per iniziare.",
    overdue: "Scaduta",
    due: "Scadenza",
    lines: "righe",
    line: "riga",
    view: "Apri",
    back: "Indietro",
    empty: {
      title: "Non ci sono ancora fatture.",
      hint: "Crea la tua prima fattura per iniziare.",
      cta: "Nuova fattura",
    },
    status: {
      draft: "Bozza",
      open: "Da incassare",
      paid: "Pagata",
      void: "Annullata",
      uncollectible: "Inesigibile",
    },
  },
};
