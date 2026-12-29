import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    sales: "vendite",
  },
  get: {
    title: "Dati di vendita",
    titleShort: "Dati",
    description:
      "Preventivi aperti, ordini, vendite e documenti in attesa, in numeri per i cruscotti.",
    fields: {
      companyId: {
        label: "Azienda",
        description: "L'azienda di cui vuole vedere le vendite.",
      },
      range: "Periodo",
      figures: "Solo questi dati",
    },
    figures: {
      openQuotes: {
        label: "Preventivi aperti",
      },
      quotedAmount: {
        label: "Proposto, non ancora ordinato",
      },
      ordersToShip: {
        label: "Da spedire",
      },
      ordersToInvoice: {
        label: "Da fatturare",
      },
      confirmedOrders: {
        label: "Ordini",
      },
      soldAmount: {
        label: "Venduto",
      },
      salesByMonth: {
        label: "Vendite per mese",
      },
      requestList: {
        label: "Richieste",
      },
      draftOrderList: {
        label: "Bozze di ordine",
      },
      orderToInvoiceList: {
        label: "Da fatturare",
      },
      latestDocuments: {
        label: "Ultimi ordini e preventivi",
      },
      commission: {
        label: "Provvigione",
        description: "Maturata dai venditori nel periodo",
      },
      commissionByPerson: {
        label: "Provvigione per venditore",
        description: "Vendite e provvigione di ognuno nel periodo",
      },
    },
    columns: {
      salesperson: "Venditore",
      number: "Numero",
      kind: "Tipo",
      customer: "Cliente",
      date: "Data",
      total: "Totale",
      sales: "Vendite",
      request: "Richiesta",
      stage: "Fase",
      status: "Stato",
      value: "Valore",
    },
    kinds: {
      quote: "Preventivo",
      order: "Ordine",
    },
    links: {
      quotes: "Tutti i preventivi",
      orders: "Tutti gli ordini",
      sales: "Tutte le vendite",
      requests: "Tutte le richieste",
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
