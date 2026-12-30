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
        description: "Scegli l'azienda di cui vuoi vedere le vendite.",
      },
      range: "Periodo",
      figures: "Solo questi dati",
    },
    figures: {
      commissionAttribution: "Provvigioni per venditore",
      commissionSummary: "Totale",
      productProfit: {
        unknown:
          "Il margine lordo non si può calcolare. Nessun prodotto ha costi registrati per tutte le vendite e i rimborsi del periodo.",
        label: "Margine lordo con costi di magazzino registrati",
        description:
          "Vendite al netto di imposte e note di credito, meno i costi di magazzino registrati. Il margine compare solo se tutte le vendite e i rimborsi del prodotto hanno un movimento di magazzino di cassa nella valuta aziendale. Le fatture non collegano direttamente tali costi. I costi generali sono esclusi.",
        sales: "Vendite nette",
        cost: "Costi di magazzino registrati",
        missing: "Vendite o rimborsi senza costo associato",
      },
      productRevenue: {
        label:
          "Ricavi dalle vendite prima delle imposte e al netto delle note di credito",
        description:
          "Ordina i prodotti per valuta in base alle vendite fatturate e di cassa contabilizzate nel periodo scelto, al netto di note di credito e rimborsi. I costi sono esclusi. Le note di credito senza prodotto sono a parte.",
        product: "Prodotto",
        rank: "Posizione",
        unallocated: "Note di credito senza prodotto",
      },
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
        title: "Controlla i dati",
        description: "L'ID dell'azienda non è valido.",
      },
      unauthorized: {
        title: "Accedi prima",
        description: "Accedi per vedere le tue vendite.",
      },
      forbidden: {
        title: "Nessun accesso a questa azienda",
        description: "Non fai parte di questa azienda.",
      },
      conflict: {
        title: "I dati sono cambiati",
        description:
          "I dati sono cambiati durante il caricamento. Ricarica il riepilogo.",
      },
      server: {
        title: "Vendite non caricate",
        description:
          "Il server non è riuscito a caricare il riepilogo. Riprova.",
      },
      unknown: {
        title: "Qualcosa è andato storto",
        description: "Non siamo riusciti a caricare il riepilogo. Riprova.",
      },
      network: {
        title: "Nessuna connessione",
        description: "Controlla la connessione a internet e riprova.",
      },
      notFound: {
        title: "Azienda non trovata",
        description: "Questa azienda non esiste o è stata rimossa.",
      },
      unsavedChanges: {
        title: "Modifiche non salvate",
        description: "Prima salva o scarta le tue modifiche.",
      },
    },
    success: {
      title: "Panoramica vendite caricata",
      description: "I tuoi preventivi e ordini attuali.",
    },
  },
};
