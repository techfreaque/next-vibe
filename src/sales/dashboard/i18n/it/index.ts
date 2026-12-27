import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Vendite",
  tags: {
    sales: "vendite",
    dashboard: "cruscotto",
  },
  get: {
    title: "Le tue vendite in breve",
    titleShort: "Panoramica",
    description:
      "Preventivi aperti, ordini da spedire e da fatturare e quanto ha venduto questo mese.",
    companyId: {
      label: "Azienda",
      description: "L'azienda di cui vuole vedere le vendite.",
    },
    response: {
      selectedCompanyId: "Azienda",
      canWrite: "Può creare preventivi e ordini",
      openQuoteCount: "Preventivi aperti",
      toDeliverCount: "Da spedire",
      toInvoiceCount: "Da fatturare",
      confirmedThisMonthCount: "Ordini questo mese",
      moneyByCurrency: "Importi per valuta",
      salesByMonth: "Vendite per mese quest'anno",
      recent: "Ultimi ordini e preventivi",
    },
    widget: {
      workQueue: "Attività di vendita",
      invoiceWork: "{{count}} ordini da fatturare",
      invoiceWorkHelp: "Controlla l’ordine e crea la fattura.",
      reviewOrders: "Controlla gli ordini",
      invoices: "Fatture",
      requests: "Richieste",
      drafts: "Bozze di ordine",
      openRequest: "Apri richiesta",
      allRequests: "Tutte le richieste",
      reviewOrder: "Controlla ordine",
      loading: "Carico le vendite...",
      noCompany:
        "Non fa ancora parte di nessuna azienda. Ne crei una o chieda un invito.",
      kpiOpenQuotes: "Preventivi aperti",
      kpiToDeliver: "Da spedire",
      kpiToInvoice: "Da fatturare",
      kpiConfirmedThisMonth: "Ordini questo mese",
      openQuotesValue: "Proposto, non ancora ordinato",
      salesThisMonth: "Venduto questo mese",
      recent: "Ultimi ordini e preventivi",
      noRecent: "Ancora nessun preventivo o ordine. Inizi con un preventivo.",
      colNumber: "Numero",
      colKind: "Tipo",
      colCustomer: "Cliente",
      colDate: "Data",
      colTotal: "Totale",
      kindQuote: "Preventivo",
      kindOrder: "Ordine",
      newQuote: "Nuovo preventivo",
      newOrder: "Nuovo ordine",
      allOrders: "Tutti gli ordini",
      allQuotes: "Tutti i preventivi",
      salesByMonth: "Vendite per mese (quest'anno)",
      noSalesThisYear: "Nessuna vendita registrata quest'anno.",
      colMonth: "Mese",
      colSales: "Vendite",
      allSales: "Tutte le vendite",
    },
    errors: {
      validation: {
        title: "Controlli i dati",
        description: "L'ID dell'azienda non è valido.",
      },
      unauthorized: {
        title: "Acceda prima",
        description: "Acceda per vedere le sue vendite.",
      },
      forbidden: {
        title: "Nessun accesso a questa azienda",
        description: "Non è membro di questa azienda.",
      },
      conflict: {
        title: "I dati sono cambiati",
        description:
          "Qualcosa è cambiato durante il caricamento. Ricarichi la panoramica.",
      },
      server: {
        title: "Vendite non caricate",
        description:
          "Il server non è riuscito a caricare la panoramica. Riprovi.",
      },
      unknown: {
        title: "Qualcosa è andato storto",
        description: "Non è stato possibile caricare la panoramica. Riprovi.",
      },
      network: {
        title: "Nessuna connessione",
        description: "Controlli la connessione a internet e riprovi.",
      },
      notFound: {
        title: "Azienda non trovata",
        description: "Questa azienda non esiste o è stata rimossa.",
      },
      unsavedChanges: {
        title: "Modifiche non salvate",
        description: "Salvi o scarti prima le modifiche.",
      },
    },
    success: {
      title: "Panoramica vendite caricata",
      description: "I suoi preventivi e ordini attuali.",
    },
  },
};
