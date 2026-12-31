import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    stockValueByCurrency: "Valore delle scorte in tutti i magazzini",
  },
  category: "Inventario",
  shared: {
    search: "Cerca",
    clearFilters: "Azzera filtri",
    errors: {
      failedToRecordMovement:
        "Impossibile registrare il movimento di magazzino",
      failedToApplyMovement: "Impossibile applicare il movimento di magazzino",
    },
  },
  tags: {
    cancel: "Annulla",
    inventory: "Inventario",
    warehouse: "magazzino",
    stock: "Scorte",
    transfer: "Trasferimento",
    create: "Creare",
    list: "Elenco",
    get: "Consulta",
    update: "Aggiornamento",
    adjust: "Regolare",
    receive: "Ricevi",
    issue: "Fascicolo",
    dispatch: "Spedisci",
  },
  endpointCategories: {
    inventory: "Inventario",
    warehouses: "Magazzini",
    stock: "Giacenze",
    transfers: "Trasferimenti",
  },
  enums: {
    stockStatus: {
      inStock: "Disponibile",
      low: "In esaurimento",
      out: "Esaurito",
    },
    movementType: {
      receipt: "Ricevimento",
      issue: "Fascicolo",
      transferIn: "Trasferimento",
      transferOut: "Trasferimento",
      adjustment: "Regolazione",
      sale: "Vendita",
      return: "Ritorno",
    },
    transferStatus: {
      draft: "Bozza",
      inTransit: "In transito",
      received: "Ricevuto.",
      cancelled: "Annullato",
    },
    valuationSkipReason: {
      missingAccounts:
        "Nel piano dei conti manca un conto Rimanenze di merci o il conto di contropartita.",
      noValue: "Il movimento non ha valore, non c'è nulla da registrare.",
      noOpenPeriod: "Nessun periodo contabile copre questa data.",
    },
    negativeStockPolicy: {
      block: "Blocca giacenza negativa",
      warn: "Consenti con avviso",
      allow: "Consenti giacenza negativa",
    },
  },

  // Warehouse create
  warehouseCreate: {
    post: {
      title: "Creare un magazzino",
      titleShort: "Nuovo magazzino",
      description: "Registrare un nuovo magazzino per una società.",
      widget: {
        additionalDetails: "Altri dati del magazzino",
        openWarehouse: "Apri magazzino",
        createAnother: "Creane un altro",
        backToList: "Torna ai magazzini",
        active: "Attivo",
        inactive: "Inattivo",
        default: "Predefinito",
      },
      companyId: {
        label: "Società",
        description: "Azienda questo magazzino appartiene a",
      },
      name: {
        label: "Nome del magazzino",
        description: "Nome completo del magazzino",
        placeholder: "Magazzino",
      },
      code: {
        label: "Codice",
        description:
          "Lascia il campo vuoto per creare un codice in automatico.",
        placeholder: "WH-01",
      },
      address: {
        label: "Indirizzo",
        description: "Indirizzo fisico del magazzino",
        placeholder: "Via del Magazzino 123",
      },
      isActive: {
        label: "Attivo",
        description: "Se questo magazzino è operativo",
      },
      isDefault: {
        label: "Magazzino di default",
        description: "Impostare come magazzino predefinito per questa azienda",
      },
      negativeStockPolicy: {
        label: "Regola giacenza negativa",
        description:
          "Comportamento delle vendite in cassa e scarichi con giacenza insufficiente",
      },
      errors: {
        validation: {
          title: "Errore di convalida",
          description: "Controlla i campi obbligatori",
        },
        unauthorized: {
          title: "Accedi",
          description: "Accedi per creare magazzini",
        },
        forbidden: {
          title: "Amministrativo richiesto",
          description: "Solo gli amministratori possono creare magazzini",
        },
        conflict: {
          title: "Codice già esistente",
          description: "Un magazzino con questo codice esiste già",
        },
        server: {
          title: "Errore del server",
          description: "Impossibile creare il magazzino. Riprova",
        },
        unknown: {
          title: "Errore sconosciuto",
          description: "Si è verificato un errore imprevisto",
        },
        network: {
          title: "Errore di rete",
          description: "Controlla la connessione e riprova",
        },
        notFound: { title: "Non trovato", description: "Società non trovata" },
        unsavedChanges: {
          title: "Modifiche non salvate",
          description: "Hai modifiche non salvate",
        },
      },
      success: {
        title: "Magazzino creato",
        description: "Magazzino registrato correttamente",
      },
      response: {
        id: "Magazzino ID",
        name: "Nome del magazzino",
        code: "Codice",
        companyId: "ID azienda",
        isActive: "Attivo",
        isDefault: "Predefinito",
        negativeStockPolicy: "Regola giacenza negativa",
      },
    },
  },

  // Warehouse list
  warehouseList: {
    get: {
      title: "Magazzini",
      titleShort: "Magazzini",
      description: "Elenca tutti i magazzini per un'azienda.",
      widget: {
        subtitle:
          "Dove si trova la tua merce. Aprine uno per vedere giacenze e valore.",
        status: "Stato",
        active: "Attivo",
        inactive: "Inattivo",
        default: "Predefinito",
        total: "magazzini",
        createWarehouse: "Nuovo magazzino",
        empty: "Non ci sono ancora magazzini.",
        emptyHint:
          "Crea il tuo primo magazzino per iniziare a tracciare l'inventario.",
        emptyIcon: "🏭",
        back: "Indietro",
        loading: "Caricamento di magazzini...",
        load: "Carico",
        viewStock: "Visualizza stock",
        selectCompany:
          "Inserisci l'ID dell'azienda per caricare i suoi magazzini.",
      },
      search: {
        placeholder: "Cerca per nome, codice o indirizzo",
        empty: "Nessun magazzino corrisponde alla ricerca.",
      },
      companyId: {
        label: "Società",
        description: "Società per elencare magazzini per",
      },
      errors: {
        validation: {
          title: "Errore di convalida",
          description: "Controlla i campi obbligatori",
        },
        unauthorized: {
          title: "Accedi",
          description: "Accedi per elencare i magazzini",
        },
        forbidden: {
          title: "Accesso negato",
          description: "Nessun accesso a questa azienda",
        },
        conflict: { title: "Conflitto", description: "Conflittuale dei dati" },
        server: {
          title: "Errore del server",
          description: "Impossibile caricare l'elenco dei magazzini",
        },
        unknown: {
          title: "Errore sconosciuto",
          description: "Si è verificato un errore imprevisto",
        },
        network: {
          title: "Errore di rete",
          description: "Controlla la connessione e riprova",
        },
        notFound: { title: "Non trovato", description: "Società non trovata" },
        unsavedChanges: {
          title: "Modifiche non salvate",
          description: "Hai modifiche non salvate",
        },
      },
      success: {
        title: "Magazzini carico",
        description: "Elenco dei magazzini recuperati",
      },
      response: {
        id: "Magazzino ID",
        name: "Nome",
        code: "Codice",
        address: "Indirizzo",
        isActive: "Attivo",
        isDefault: "Predefinito",
        createdAt: "Creato a",
      },
    },
  },

  // Warehouse get
  warehouseGet: {
    get: {
      title: "Ottieni magazzino",
      titleShort: "magazzino",
      description: "Recuperare i dettagli per un magazzino specifico.",
      widget: {
        companyName: "Azienda",
        stockedProducts: "Prodotti in magazzino",
        companyInventory: "Inventario aziendale",
        missingValuation: "Costo mancante",
        details: "Dati del magazzino",
        related: "Inventario",
        backToList: "Torna ai magazzini",
        back: "Indietro",
        edit: "Modifica del magazzino",
        viewStock: "Visualizza stock",
        select: "Seleziona il magazzino",
      },
      warehouseId: {
        label: "Magazzino",
        description: "Magazzino per recuperare",
      },
      errors: {
        validation: {
          title: "Errore di convalida",
          description: "ID del magazzino non valido",
        },
        unauthorized: {
          title: "Accedi",
          description: "Accedi per visualizzare i magazzini",
        },
        forbidden: {
          title: "Accesso negato",
          description: "Nessun accesso a questo magazzino",
        },
        conflict: { title: "Conflitto", description: "Conflittuale dei dati" },
        server: {
          title: "Errore del server",
          description: "Impossibile caricare il magazzino",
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
          title: "Magazzino non trovato",
          description: "Il magazzino non esiste",
        },
        unsavedChanges: {
          title: "Modifiche non salvate",
          description: "Hai modifiche non salvate",
        },
      },
      success: {
        title: "Magazzino carico",
        description: "Dettagli del magazzino recuperati",
      },
      response: {
        id: "Magazzino ID",
        companyId: "ID azienda",
        name: "Nome",
        code: "Codice",
        address: "Indirizzo",
        isActive: "Attivo",
        isDefault: "Predefinito",
        negativeStockPolicy: "Regola giacenza negativa",
        createdAt: "Creato a",
        updatedAt: "Ultimo aggiornamento",
      },
    },
  },

  // Warehouse update
  warehouseUpdate: {
    patch: {
      title: "Aggiornamento del magazzino",
      titleShort: "Modifica del magazzino",
      description: "Aggiornare i dettagli del magazzino.",
      widget: {
        backToWarehouse: "Torna a magazzino",
        active: "Attivo",
        inactive: "Inattivo",
      },
      warehouseId: {
        label: "Magazzino",
        description: "Magazzino per aggiornare",
      },
      name: {
        label: "Nome del magazzino",
        description: "Nome completo del magazzino",
        placeholder: "Magazzino",
      },
      code: {
        label: "Codice",
        description: "Identificatore breve",
        placeholder: "WH-01",
      },
      address: {
        label: "Indirizzo",
        description: "Indirizzo fisico",
        placeholder: "Via del Magazzino 123",
      },
      isActive: {
        label: "Attivo",
        description: "Se questo magazzino è operativo",
      },
      isDefault: {
        label: "Magazzino di default",
        description: "Impostare come magazzino predefinito",
      },
      negativeStockPolicy: {
        label: "Regola giacenza negativa",
        description:
          "Comportamento delle vendite in cassa e scarichi con giacenza insufficiente",
      },
      errors: {
        validation: {
          title: "Errore di convalida",
          description: "Controlla i campi obbligatori",
        },
        unauthorized: {
          title: "Accedi",
          description: "Accedi per aggiornare i magazzini",
        },
        forbidden: {
          title: "Amministrativo richiesto",
          description: "Solo gli amministratori possono aggiornare i magazzini",
        },
        conflict: {
          title: "Codice Conflitto",
          description: "Quel codice di magazzino è già preso",
        },
        server: {
          title: "Errore del server",
          description: "Impossibile aggiornare il magazzino",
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
          title: "Magazzino non trovato",
          description: "Il magazzino non esiste",
        },
        unsavedChanges: {
          title: "Modifiche non salvate",
          description: "Hai modifiche non salvate",
        },
      },
      success: {
        title: "Magazzino aggiornato",
        description: "Magazzino aggiornato correttamente",
      },
      response: {
        id: "Magazzino ID",
        name: "Nome",
        code: "Codice",
        isActive: "Attivo",
        isDefault: "Predefinito",
        negativeStockPolicy: "Regola giacenza negativa",
      },
    },
  },

  // Stock list
  stockList: {
    get: {
      search: {
        label: "Cerca",
        description: "Prodotto, codice, magazzino o costo unitario",
        placeholder: "Prodotto, codice, magazzino o costo unitario",
      },
      status: {
        label: "Stato scorte",
        description: "Mostra solo le scorte in questo stato",
      },
      title: "Giacenze",
      titleShort: "Giacenze",
      description:
        "Controlla le disponibilità di un magazzino e vedi quali prodotti stanno per esaurirsi.",
      widget: {
        unnamedProduct: "Nome prodotto non disponibile",
        search: "Prodotto, codice, magazzino o costo unitario",
        stockStatus: "Stato scorte",
        actions: "Azioni",
        noMatches: "Nessuna giacenza corrispondente",
        loadMore: "Mostra altri",

        back: "Indietro",
        defaultLowStockRule:
          "Scorta bassa sotto {{threshold}} unità disponibili",
        reorderPointRule:
          "Scorta bassa con {{threshold}} unità disponibili o meno",
        valueMissing:
          "Hai merce in magazzino. Indica quanto hai pagato per pezzo per vederne il valore.",
        stockValuePrecision:
          "Il valore delle scorte è dato dalla quantità a magazzino × il costo unitario non arrotondato. I costi visualizzati sono arrotondati a due decimali.",
        lowStock: "Basso stock",
        available: "Disponibile",
        onHand: "Giacenza",
        reserved: "Riservato",
        onOrder: "In ordine",
        reorderPoint: "Punto di riordino",
        empty: "Nessuna giacenza registrata.",
        emptyHint: "Registra un carico di merce per vedere qui le giacenze.",
        emptyIcon: "📦",
        loading: "Caricamento dei livelli di stock...",
        filterProduct: "Filtra per prodotto",
        load: "Carico",
        selectWarehouse: "Inserisci l'ID del magazzino per vedere le giacenze.",
        total: "Articolo",
        adjust: "Regolare",
        transfer: "Trasferimento",
        outOfStock: "a titolo di stock",
        belowReorderPoint: "sotto il punto di riordino",
        bulletSeparator: "·",
        stockValue: "Valore di magazzino",
        statusOk: "Disponibile",
      },
      warehouseId: {
        label: "Magazzino",
        description: "Magazzino di cui vuoi vedere le giacenze",
      },
      productId: {
        label: "Prodotto",
        description: "Filtra a un prodotto specifico (opzionale)",
      },
      errors: {
        validation: {
          title: "Errore di convalida",
          description: "Controlla i campi obbligatori",
        },
        unauthorized: {
          title: "Accedi",
          description: "Accedi per vedere le giacenze",
        },
        forbidden: {
          title: "Accesso negato",
          description: "Nessun accesso a questo magazzino",
        },
        conflict: { title: "Conflitto", description: "Conflittuale dei dati" },
        server: {
          title: "Errore del server",
          description: "Impossibile caricare le giacenze",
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
          title: "Magazzino non trovato",
          description: "Il magazzino non esiste",
        },
        unsavedChanges: {
          title: "Modifiche non salvate",
          description: "Hai modifiche non salvate",
        },
      },
      success: {
        title: "Caricamento in corso",
        description: "Livelli di stock recuperati",
      },
      response: {
        sku: "SKU",
        currency: "Valuta",
        id: "Giacenza",
        warehouseId: "Magazzino ID",
        warehouseName: "magazzino",
        productId: "Prodotto ID",
        productName: "Prodotto",
        quantityOnHand: "Giacenza",
        quantityReserved: "Riservato",
        quantityOnOrder: "Su ordine",
        quantityAvailable: "Disponibile",
        reorderPoint: "Punto di riordino",
        reorderQuantity: "Qtà di riordino",
        unitCost: "Costo unitario",
        isLowStock: "Basso stock",
        updatedAt: "Ultimo aggiornamento",
      },
    },
  },

  // Stock adjust
  valuation: {
    quantityOnly:
      "La quantità è salvata. Senza costo d’acquisto, il valore in contabilità resta lo stesso.",
    accountHelp:
      "Per la contabilità: dove vuoi registrare l’altra parte dell’operazione?",
    shortfallCatchUp:
      "Rettifica del costo delle unità scaricate prima dell'arrivo della merce",
    booked: "Registrato in contabilità generale",
    notBooked: "Giacenza aggiornata, nessuna registrazione contabile",
    openChart: "Apri il piano dei conti",
    fields: {
      counterAccountId: {
        label: "Conto di contropartita",
        description:
          "Conto registrato in contropartita alle rimanenze. Lascia vuoto per usare il conto costo del venduto.",
      },
      posted: "Registrato",
      journalEntryId: "Registrazione contabile",
      reason: "Non registrato perché",
    },
    errors: {
      noPeriod:
        "Nessun periodo contabile copre questa data. Crea prima il periodo, poi registra il movimento di magazzino.",
      periodClosed:
        "Il periodo contabile di questa data è chiuso. Riaprilo o scegli un'altra data.",
      invalidAccount:
        "Il conto di contropartita non appartiene a questa azienda o non accetta registrazioni.",
      postingFailed:
        "Non è stato possibile registrare il valore delle rimanenze. Nulla è stato salvato.",
      missingRate:
        "Manca il tasso di cambio per questa valuta e data. Inserisci il tasso e riprova.",
    },
  },
  stockWrite: {
    more: "Altri dati",
    onHandNow: "Giacenza attuale:",
    viewStock: "Vedi giacenze",
    again: "Registra un'altra",
  },
  stockAdjust: {
    post: {
      title: "Rettificare le giacenze",
      titleShort: "Rettificare le giacenze",
      description:
        "Allinea la giacenza alla quantità che hai effettivamente in magazzino.",
      widget: {
        backToStock: "Torna a magazzino",
        reserved: "Riservato",
        preview: "Anteprima",
        quantityChange: "Variazione della quantità",
        positiveHint: "Una quantità positiva aumenta la giacenza",
        negativeHint: "Una quantità negativa riduce la giacenza",
      },
      warehouseId: {
        label: "Magazzino",
        description: "Magazzino in cui vuoi rettificare le giacenze",
      },
      productId: { label: "Prodotto", description: "Prodotto per regolare" },
      quantity: {
        label: "In più o in meno",
        description: "5 ne aggiunge cinque, -5 ne toglie cinque.",
        placeholder: "10",
      },
      reason: {
        label: "Motivazione",
        description: "Perché questo adeguamento è stato fatto",
        placeholder: "Correzione del conteggio fisico",
      },
      unitCost: {
        label: "Costo unitario",
        description: "Costo per unità (opzionale)",
        placeholder: "0.00",
      },
      errors: {
        validation: {
          title: "Errore di convalida",
          description: "Controlla i campi obbligatori",
        },
        unauthorized: {
          title: "Accedi",
          description: "Accedi per regolare lo stock",
        },
        forbidden: {
          title: "Accesso negato",
          description: "Nessun accesso a questo magazzino",
        },
        conflict: {
          title: "Azione insufficiente",
          description:
            "Non abbastanza stock disponibile per questa regolazione",
        },
        server: {
          title: "Errore del server",
          description: "Impossibile rettificare la giacenza",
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
          description: "Magazzino o prodotto non trovato",
        },
        unsavedChanges: {
          title: "Modifiche non salvate",
          description: "Hai modifiche non salvate",
        },
      },
      success: {
        title: "Rettifica delle giacenze",
        description: "Rettifica delle giacenze registrata",
      },
      response: {
        movementId: "Movimento ID",
        productId: "Prodotto ID",
        warehouseId: "Magazzino ID",
        quantityOnHand: "Nuovo sulla mano",
        quantityAvailable: "Disponibile",
      },
    },
  },

  // Stock receive
  stockReceive: {
    post: {
      title: "Ricevimento",
      titleShort: "Ricevimento",
      description:
        "È arrivata merce. Inserisci la quantità e il costo unitario.",
      widget: {
        backToStock: "Torna a magazzino",
      },
      warehouseId: {
        label: "Magazzino",
        description: "Magazzino che riceve la merce",
      },
      productId: { label: "Prodotto", description: "Prodotto ricevuto" },
      quantity: {
        label: "Quantità",
        description: "Numero di unità ricevute",
        placeholder: "100",
      },
      unitCost: {
        label: "Costo unitario",
        description: "Costo per unità ricevuta",
        placeholder: "0.00",
      },
      reference: {
        label: "Riferimento",
        description: "Numero d'ordine di acquisto o nota di consegna",
        placeholder: "PO-2024-001",
      },
      errors: {
        validation: {
          title: "Errore di convalida",
          description: "Controlla i campi obbligatori",
        },
        unauthorized: {
          title: "Accedi",
          description: "Accedi per registrare il carico di merce",
        },
        forbidden: {
          title: "Accesso negato",
          description: "Nessun accesso a questo magazzino",
        },
        conflict: { title: "Conflitto", description: "Conflittuale dei dati" },
        server: {
          title: "Errore del server",
          description: "Impossibile registrare il carico di merce",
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
          description: "Magazzino o prodotto non trovato",
        },
        unsavedChanges: {
          title: "Modifiche non salvate",
          description: "Hai modifiche non salvate",
        },
      },
      success: {
        title: "Azioni ricevute",
        description: "Carico di merce registrato",
      },
      response: {
        movementId: "Movimento ID",
        productId: "Prodotto ID",
        warehouseId: "Magazzino ID",
        quantityOnHand: "Nuovo sulla mano",
        unitCost: "Nuovo costo unitario",
      },
    },
  },

  // Stock issue
  breakage: {
    title: "Segna merce rotta",
    quantity: "Quanti pezzi si sono rotti?",
    saved: "Merce rotta registrata",
    result: "Rimossi {{removed}}. In magazzino ora: {{remaining}}.",
    quantityError: "Inserisci una quantità maggiore di 0 che hai in magazzino.",
  },
  stockIssue: {
    post: {
      title: "Titolo",
      titleShort: "Titolo",
      description:
        "Registra uno scarico. Il sistema controlla che ci sia merce a sufficienza in magazzino.",
      widget: {
        backToStock: "Torna a magazzino",
      },
      warehouseId: {
        label: "Magazzino",
        description: "Magazzino da cui esce la merce",
      },
      productId: { label: "Prodotto", description: "Prodotto da prelevare" },
      quantity: {
        label: "Quantità",
        description: "Numero di unità da prelevare",
        placeholder: "10",
      },
      reference: {
        label: "Riferimento",
        description: "Ordine del lavoro, numero di lavoro o altro riferimento",
        placeholder: "WO-2024-001",
      },
      unitCost: {
        label: "Costo unitario",
        description:
          "Costo per unità (predefiniti alla media ponderata corrente)",
        placeholder: "0.00",
      },
      errors: {
        validation: {
          title: "Errore di convalida",
          description: "Controlla i campi obbligatori",
        },
        unauthorized: {
          title: "Accedi",
          description: "Accedi per registrare lo scarico di merce",
        },
        forbidden: {
          title: "Accesso negato",
          description: "Nessun accesso a questo magazzino",
        },
        conflict: {
          title: "Azione insufficiente",
          description: "La merce a magazzino non basta per questo scarico",
        },
        server: {
          title: "Errore del server",
          description: "Impossibile registrare lo scarico di merce",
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
          description: "Magazzino o prodotto non trovato",
        },
        unsavedChanges: {
          title: "Modifiche non salvate",
          description: "Hai modifiche non salvate",
        },
      },
      success: {
        title: "Scarico di merce",
        description: "Stock rilasciato con successo",
      },
      response: {
        movementId: "Movimento ID",
        productId: "Prodotto ID",
        warehouseId: "Magazzino ID",
        quantityOnHand: "Nuovo sulla mano",
        quantityAvailable: "Disponibile",
      },
    },
  },

  // Transfer create
  transferCreate: {
    post: {
      title: "Creare un trasferimento",
      titleShort: "Nuovo trasferimento",
      description:
        "Crea una richiesta di trasferimento tra magazzini. Viene salvata come bozza.",
      widget: {
        itemsTitle: "Articoli da spostare",
        pickSource: "Scegli il magazzino di origine per vederne le giacenze.",
        noStock: "Questo magazzino non ha giacenze da spostare.",
        available: "{{quantity}} disponibili",
        itemsRequired: "Inserisci una quantità per almeno un prodotto.",
        backToList: "Torna ai trasferimenti",
        viewTransfer: "Visualizza trasferimento",
        browseWarehouses: "Sfoglia i Magazzini",
      },
      companyId: {
        label: "Società",
        description: "Azienda a cui appartiene il trasferimento",
      },
      fromWarehouseId: {
        label: "Magazzino di origine",
        description: "Magazzino di origine",
      },
      toWarehouseId: {
        label: "Magazzino di destinazione",
        description: "Magazzino che riceve",
      },
      reference: {
        label: "Riferimento",
        description: "Numero di riferimento del trasferimento",
        placeholder: "TR-2024-001",
      },
      notes: {
        label: "Osservazioni",
        description: "Note aggiuntive su questo trasferimento",
        placeholder: "Rifornimenti stagionali",
      },
      items: {
        label: "Articoli",
        description: "Prodotti e quantità per il trasferimento",
      },
      errors: {
        validation: {
          title: "Errore di convalida",
          description: "Controlla i campi obbligatori",
        },
        unauthorized: {
          title: "Accedi",
          description: "Accedi per creare trasferimenti",
        },
        forbidden: {
          title: "Accesso negato",
          description: "Nessun accesso a questa azienda",
        },
        conflict: {
          invalidWarehouses:
            "Entrambi i magazzini devono essere attivi e appartenere a questa società.",
          invalidItems:
            "Ogni prodotto una sola volta, con quantità maggiore di zero (fino a 4 decimali).",
          title: "Stesso magazzino",
          description: "Scegli magazzini diversi per la partenza e l'arrivo",
        },
        server: {
          title: "Errore del server",
          description: "Impossibile creare il trasferimento",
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
          description: "Magazzino non trovato",
        },
        unsavedChanges: {
          title: "Modifiche non salvate",
          description: "Hai modifiche non salvate",
        },
      },
      success: {
        title: "Trasferimento Creato",
        description: "Bozza di trasferimento creata",
      },
      response: {
        id: "ID trasferimento",
        status: "Stato",
        reference: "Riferimento",
        fromWarehouseId: "Magazzino di origine",
        toWarehouseId: "Magazzino di destinazione",
      },
    },
  },

  // Transfer list
  transferList: {
    get: {
      title: "Trasferimenti",
      titleShort: "Trasferimenti",
      description: "Elenca i trasferimenti di magazzino per un'azienda.",
      widget: {
        back: "Indietro",
        newTransfer: "Nuovo trasferimento",
        empty: "Non ci sono ancora trasferimenti.",
        emptyHint: "Crea un trasferimento per spostare la merce tra magazzini.",
        emptyIcon: "🔄",
        loading: "Caricamento dei trasferimenti…",
        load: "Carico",
        selectCompany:
          "Inserisci l'ID dell'azienda per caricare i suoi trasferimenti.",
        total: "trasferimenti",
        view: "Vista",
        draft: "Bozza",
        inTransit: "In transito",
        viewTransfer: "Visualizza trasferimento",
        tabAll: "Tutti",
        tabDraft: "In attesa",
        tabInTransit: "In transito",
        tabReceived: "Completato",
        tabCancelled: "Annullato",
        arrowSeparator: "→",
      },
      search: {
        placeholder: "Cerca per riferimento, nome o codice del magazzino",
        empty: "Nessun trasferimento corrisponde ai filtri.",
      },
      companyId: {
        label: "Società",
        description: "Azienda di cui vuoi consultare i trasferimenti",
      },
      errors: {
        validation: {
          title: "Errore di convalida",
          description: "Controlla i campi obbligatori",
        },
        unauthorized: {
          title: "Accedi",
          description: "Accedi per elencare i trasferimenti",
        },
        forbidden: {
          title: "Accesso negato",
          description: "Nessun accesso a questa azienda",
        },
        conflict: { title: "Conflitto", description: "Conflittuale dei dati" },
        server: {
          title: "Errore del server",
          description: "Impossibile caricare l'elenco dei trasferimenti",
        },
        unknown: {
          title: "Errore sconosciuto",
          description: "Si è verificato un errore imprevisto",
        },
        network: {
          title: "Errore di rete",
          description: "Controlla la connessione e riprova",
        },
        notFound: { title: "Non trovato", description: "Società non trovata" },
        unsavedChanges: {
          title: "Modifiche non salvate",
          description: "Hai modifiche non salvate",
        },
      },
      success: {
        title: "Trasferimenti caricati",
        description: "Elenco dei trasferimenti disponibile",
      },
      response: {
        id: "ID trasferimento",
        fromWarehouseId: "ID magazzino di origine",
        fromWarehouseName: "Da",
        toWarehouseId: "ID magazzino di destinazione",
        toWarehouseName: "A",
        status: "Stato",
        reference: "Riferimento",
        createdAt: "Creato a",
        completedAt: "Completato il",
      },
    },
  },

  // Transfer get
  transferGet: {
    get: {
      title: "Consulta trasferimento",
      titleShort: "Trasferimento",
      description: "Consulta il trasferimento con tutte le sue righe.",
      widget: {
        cancel: "Annulla trasferimento",
        retry: "Riprova",
        noItems: "Questo trasferimento non contiene articoli.",
        noItemsHint:
          "Aggiungi i prodotti da spostare quando crei il trasferimento. Senza articoli non può essere spedito.",
        receivedOf: "{{received}} di {{requested}} ricevuti",
        newTransfer: "Nuovo trasferimento",
        back: "Indietro",
        dispatch: "Spedisci trasferimento",
        receive: "Segna come ricevuto",
        status: "Stato",
        select: "Seleziona il trasferimento",
      },
      transferId: {
        label: "Trasferimento",
        description: "Trasferimento da consultare",
      },
      errors: {
        validation: {
          title: "Errore di convalida",
          description: "ID del trasferimento non valido",
        },
        unauthorized: {
          title: "Accedi",
          description: "Accedi per visualizzare i trasferimenti",
        },
        forbidden: {
          title: "Accesso negato",
          description: "Nessun accesso a questo trasferimento",
        },
        conflict: { title: "Conflitto", description: "Conflittuale dei dati" },
        server: {
          title: "Errore del server",
          description: "Impossibile caricare il trasferimento",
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
          title: "Transfer Non trovato",
          description: "Il trasferimento non esiste",
        },
        unsavedChanges: {
          title: "Modifiche non salvate",
          description: "Hai modifiche non salvate",
        },
      },
      success: {
        title: "Trasferimento caricato",
        description: "Dettagli del trasferimento disponibili",
      },
      response: {
        id: "ID trasferimento",
        companyId: "ID azienda",
        fromWarehouseId: "Magazzino di origine",
        fromWarehouseName: "Magazzino di origine",
        toWarehouseId: "Magazzino di destinazione",
        toWarehouseName: "Magazzino di destinazione",
        status: "Stato",
        reference: "Riferimento",
        notes: "Osservazioni",
        createdAt: "Creato il",
        completedAt: "Completato il",
        items: "Articoli",
        itemId: "Articolo ID",
        productId: "Prodotto ID",
        productName: "Prodotto",
        quantityRequested: "Richiesta",
        quantityReceived: "Ricevuto.",
      },
    },
  },

  // Transfer dispatch
  transferCancel: {
    post: {
      title: "Annulla trasferimento",
      titleShort: "Annulla trasferimento",
      description:
        "Ferma questo trasferimento. Se già spedito, la merce torna nel magazzino di origine.",
      widget: {
        backToTransfer: "Torna al trasferimento",
      },
      transferId: {
        label: "Trasferimento",
        description: "Trasferimento da annullare",
      },
      errors: {
        validation: {
          title: "Errore di convalida",
          description: "Trasferimento non valido",
        },
        unauthorized: {
          title: "Accesso non effettuato",
          description: "Accedi per annullare i trasferimenti",
        },
        forbidden: {
          title: "Accesso negato",
          description: "Nessun accesso a questo trasferimento",
        },
        conflict: {
          title: "Impossibile annullare",
          description:
            "Si possono annullare solo bozze e trasferimenti in transito",
        },
        server: {
          title: "Errore del server",
          description: "Impossibile annullare il trasferimento",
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
          title: "Trasferimento non trovato",
          description: "Questo trasferimento non esiste",
        },
        unsavedChanges: {
          title: "Modifiche non salvate",
          description: "Hai modifiche non salvate",
        },
      },
      success: {
        title: "Trasferimento annullato",
        description: "Nulla di questo trasferimento è più in transito.",
      },
      response: {
        id: "Trasferimento",
        status: "Stato",
      },
    },
  },
  transferDispatch: {
    post: {
      title: "Spedisci trasferimento",
      titleShort: "Spedisci",
      description:
        "Segna il trasferimento come in transito. La merce esce dal magazzino di origine.",
      widget: {
        backToTransfer: "Ritorno al trasferimento",
      },
      transferId: {
        label: "Trasferimento",
        description: "Trasferimento da spedire",
      },
      errors: {
        validation: {
          title: "Errore di convalida",
          description: "ID del trasferimento non valido",
        },
        unauthorized: {
          title: "Accedi",
          description: "Accedi per inviare i trasferimenti",
        },
        forbidden: {
          title: "Accesso negato",
          description: "Nessun accesso a questo trasferimento",
        },
        conflict: {
          insufficientStock:
            "Giacenza insufficiente nel magazzino di origine per almeno un articolo.",
          title: "Non un progetto",
          description: "Puoi spedire solo i trasferimenti in bozza",
        },
        server: {
          title: "Errore del server",
          description: "Non è stato possibile inviare il trasferimento",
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
          title: "Transfer Non trovato",
          description: "Il trasferimento non esiste",
        },
        unsavedChanges: {
          title: "Modifiche non salvate",
          description: "Hai modifiche non salvate",
        },
      },
      success: {
        title: "Trasferimento spedito",
        description: "Il trasferimento è ora in transito",
      },
      response: {
        id: "ID trasferimento",
        status: "Stato",
      },
    },
  },

  // Transfer receive
  transferReceive: {
    post: {
      title: "Ricevi trasferimento",
      titleShort: "Ricevi trasferimento",
      description:
        "Segna il trasferimento come ricevuto. Il sistema registra i movimenti di merce e aggiorna le giacenze in entrambi i magazzini.",
      widget: {
        backToTransfer: "Ritorno al trasferimento",
      },
      transferId: {
        label: "Trasferimento",
        description: "Trasferimento da ricevere",
      },
      errors: {
        validation: {
          title: "Errore di convalida",
          description: "ID del trasferimento non valido",
        },
        unauthorized: {
          title: "Accedi",
          description: "Accedi per ricevere i trasferimenti",
        },
        forbidden: {
          title: "Accesso negato",
          description: "Nessun accesso a questo trasferimento",
        },
        conflict: {
          title: "Non in Transit",
          description:
            "Solo i trasferimenti in transito possono essere ricevuti",
        },
        server: {
          title: "Errore del server",
          description: "Impossibile registrare l'arrivo del trasferimento",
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
          title: "Transfer Non trovato",
          description: "Il trasferimento non esiste",
        },
        unsavedChanges: {
          title: "Modifiche non salvate",
          description: "Hai modifiche non salvate",
        },
      },
      success: {
        title: "Trasferimento ricevuto",
        description: "Movimenti di stock creati e aggiornati",
      },
      response: {
        id: "ID trasferimento",
        status: "Stato",
        completedAt: "Completato il",
      },
    },
  },

  // Inventory Dashboard
  company: {
    label: "Società",
    description:
      "Società per mostrare le statistiche di inventario per (opzionale)",
  },
};
