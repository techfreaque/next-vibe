import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  sales: {
    title: "Vendite e guadagno per prodotto",
    period: "Periodo",
    description:
      "Confronta le vendite e guarda quanto resta dopo i costi del prodotto registrati.",
    noCompany:
      "Scegli un’azienda per vedere quanto ha incassato vendendo ogni prodotto.",
  },
  tags: {
    products: "Prodotti",
    catalog: "Catalogo",
    list: "Elenco",
  },
  enums: {
    productType: {
      service: "Servizio",
      physical: "Merce",
      digital: "Digitale",
    },
  },
  get: {
    title: "Prodotti",
    titleShort: "Prodotti",
    description:
      "Vedi tutti i prodotti del tuo catalogo. Filtra per azienda, categoria, tipo o stato.",
    companyId: {
      label: "Società",
      description: "Filtra i prodotti appartenenti a questa azienda",
    },
    categoryId: {
      label: "Categoria",
      description: "Filtra i prodotti in questa categoria",
    },
    type: {
      label: "Tipo di prodotto",
      description: "Filtra per servizio, fisico o digitale",
      placeholder: "Tutti i tipi",
    },
    isActive: {
      label: "Solo",
      description: "Mostra solo prodotti attivi",
    },
    page: {
      label: "Pagina",
      description: "Numero di pagina (a partire da 1)",
    },
    pageSize: {
      label: "Per pagina",
      description: "Risultati per pagina (max 100)",
    },
    errors: {
      validation: {
        title: "Errore di convalida",
        description: "Controllare i parametri del filtro e riprovare",
      },
      unauthorized: {
        title: "Accedi",
        description: "Accedi per visualizzare il tuo catalogo",
      },
      forbidden: {
        title: "Accesso negato",
        description: "Non hai il permesso di visualizzare questo catalogo",
      },
      conflict: {
        title: "Conflitto",
        description: "Si è verificato un conflitto",
      },
      server: {
        title: "Errore del server",
        description: "Qualcosa è andato storto alla nostra fine. riprovare",
      },
      unknown: {
        title: "Errore sconosciuto",
        description: "Si è verificato un errore imprevisto",
      },
      network: {
        title: "Errore di rete",
        description: "Controlla la connessione e riprova",
      },
      notFound: {
        title: "Non trovato",
        description: "Nessun prodotto trovato",
      },
      unsavedChanges: {
        title: "Modifiche non salvate",
        description: "Hai modifiche non salvate",
      },
    },
    success: {
      title: "Prodotti recuperati",
      description: "I prodotti del catalogo sono elencati di seguito.",
    },
    customFilters: "Filtri dei campi personalizzati",
    response: {
      defaultTaxRate: "Aliquota IVA del prodotto",
      custom: "Campi personalizzati",
      customFields: "Definizioni dei campi personalizzati",
      id: "Prodotto ID",
      name: "Nome del prodotto",
      type: "Tipologia",
      sku: "SKU",
      basePrice: "Prezzo base",
      currency: "Valuta",
      unit: "Unità",
      isActive: "Attivo",
      isSubscription: "Abbonamento",
      billingInterval: "Frequenza di fatturazione",
      categoryId: "Categoria",
      createdAt: "Creato",
      total: "Totale",
    },
    widget: {
      checkout: "Offerte vendute dalla piattaforma",
      checkoutHint:
        "Consulta i prezzi dei piani e dei pacchetti per questo mercato. Per collegare la vendita alla contabilità, scegli un prodotto aziendale qui sotto e configura la relativa offerta di pagamento.",
      checkoutReference: "Riferimento di pagamento",
      checkoutCredits: "Crediti inclusi",
      oneTime: "Prezzo una tantum",
      searchPage: "Nome, codice articolo o prezzo base",
      noMatches: "Nessun prodotto corrispondente in questa pagina",
      retry: "Riprova",
      previous: "Indietro",
      next: "Avanti",
      status: "Stato",
      import: "Importa",
      addProduct: "Aggiungi prodotto",
      active: "Attivo",
      inactive: "Inattivo",
      empty:
        "Nessun prodotto trovato. Regolare i filtri o aggiungere un nuovo prodotto.",
      columnProduct: "Prodotto",
      columnTypePrice: "Tipo / Prezzo / Stato",
      filterLoad: "Carico",
      filterAllTypes: "Tutti i tipi",
      filterActiveOnly: "Solo attivo",
      filterAllStatus: "Tutto lo stato",
      recurring: "Ripresa",
      billingMonthly: "Mensile",
      billingYearly: "Annuale",
      navCategories: "Categorie",
      navTaxRates: "Aliquote IVA",
      back: "Indietro",
      count: "{{count}} prodotti",
      countOne: "1 prodotto",
      columnSku: "Codice",
      columnPrice: "Prezzo",
      emptyTitle: "Ancora nessun prodotto",
      emptyMessage:
        "Qui trovi i prodotti e servizi che vendi. Fatture, cassa e acquisti ne riprendono prezzo, unità e IVA.",
      clearFilters: "Azzera filtri",
    },
  },
};
