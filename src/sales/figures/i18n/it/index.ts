import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    commissionWarnings: "Provvigioni: cosa controllare",
    commission: "Provvigioni maturate",
  },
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
      commissionAttribution: "Vendite alla base delle provvigioni",
      commissionSummary: "Provvigioni per valuta",
      productProfit: {
        label: "Quanto resta dopo l’acquisto",
        unknown:
          "Non puoi ancora confrontare i prodotti. Inserisci qui sotto i prezzi di acquisto mancanti.",
        description:
          "Vedi quanto resta dopo l’acquisto, con una classifica per valuta. Usiamo prima i costi registrati. Dove mancano, stimiamo il costo dal prezzo di acquisto per unità. I prodotti senza risultato sono in fondo. Affitto e stipendi sono esclusi.",
        sales: "Vendite al netto delle imposte",
        cost: "Costi d’acquisto registrati",
        missing: "Prezzo di acquisto mancante",
        amount: "Importo rimanente",
        basis: "Base del calcolo",
        estimated: "Stimato",
        recorded: "Costi registrati",
        foreignCurrency: "Vendita in un’altra valuta",
        addPrice: "Inserisci il prezzo di acquisto",
        editPrice: "Modifica il prezzo di acquisto",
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
        label: "Ordini di vendita da fatturare",
      },
      confirmedOrders: {
        label: "Ordini di vendita confermati",
      },
      soldAmount: {
        label: "Importo venduto",
      },
      salesByMonth: {
        label: "Vendite per mese",
      },
      requestList: {
        label: "Richieste dei clienti",
      },
      draftOrderList: {
        label: "Ordini di vendita in bozza",
      },
      orderToInvoiceList: {
        label: "Quali ordini di vendita fatturare",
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
