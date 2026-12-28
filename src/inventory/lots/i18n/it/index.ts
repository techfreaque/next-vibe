import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    inventory: "inventario",
    lots: "lotti",
    fifo: "fifo",
  },
  trackingType: {
    BATCH_LOT: "Lotto / Partita",
    SERIAL: "Numero di serie",
  },
  status: {
    OPEN: "Aperto",
    DEPLETED: "Esaurito",
    EXPIRED: "Scaduto",
    QUARANTINED: "Quarantena",
  },
  expiryStatus: {
    EXPIRED: "Scaduto",
    EXPIRING_SOON: "In scadenza",
    OK: "Valido",
    NONE: "Nessuna scadenza",
  },
  list: {
    title: "Lotti e numeri di serie",
    titleShort: "Lotti e serie",
    description:
      "Consulta lotti, unità serializzate, ubicazioni, strati di costo FIFO residui e date di scadenza.",
    success: "Lotti di magazzino caricati",
    empty: "Nessuno strato di costo corrisponde ai filtri selezionati.",
    receiveAction: "Ricevi lotto",
    consumeAction: "Scarica FIFO",
    back: "Indietro",
    allStatuses: "Tutti gli stati",
    allTrackingTypes: "Tutti i tipi di tracciamento",
    totalLabel: "Totale lotti",
    openLabel: "Lotti aperti",
    expiringLabel: "In scadenza",
    expiredLabel: "Scaduti",
  },
  receive: {
    title: "Ricevi un lotto o un numero di serie",
    titleShort: "Ricevi lotto",
    description:
      "Carica a magazzino un lotto consegnato o un singolo articolo numerato, con costo e scadenza.",
    success: "Caricato a magazzino",
    receivedNotice:
      "Lotto {{lotNumber}} ({{quantity}} unità) ricevuto in {{warehouseName}}.",
    submitAction: "Ricevi lotto",
    sectionTitle: "Che cosa è arrivato",
    backToList: "Tutti i lotti",
    receiveAnother: "Ricevi un altro",
    moreTitle: "Altri dettagli",
  },
  consume: {
    title: "Preleva prima la merce più vecchia",
    titleShort: "Preleva merce",
    description: "Preleva dai lotti più vecchi e ne registra il costo.",
    success: "Merce prelevata",
    consumedNotice:
      "{{quantity}} prelevati da {{sliceCount}} lotti, costo {{totalCost}}.",
    replayNotice:
      "Riproduzione idempotente: restituita l'allocazione FIFO esistente per la chiave {{idempotencyKey}}.",
    submitAction: "Preleva",
    sectionTitle: "Cosa preleva?",
    slicesTitle: "Da questi lotti",
    backToList: "Tutti i lotti",
    consumeAnother: "Altro prelievo",
  },
  fields: {
    counterAccountId: "Conto di contropartita",
    counterAccountIdHint:
      "Conto registrato in contropartita alle rimanenze. Lascia vuoto per usare il conto costo del venduto.",
    valuation: "Registrazione contabile",
    valuationPosted: "Registrato",
    valuationJournalEntryId: "Scrittura contabile",
    valuationReason: "Non registrato perché",
    id: "ID lotto",
    companyId: "Azienda",
    warehouseId: "Magazzino",
    warehouseName: "Magazzino",
    productId: "Prodotto",
    productName: "Prodotto",
    productSku: "SKU",
    binId: "Ubicazione",
    binCode: "Ubicazione",
    trackingType: "Tipo di tracciamento",
    lotNumber: "Numero di lotto",
    serialNumber: "Numero di serie",
    receivedAt: "Ricevuto il",
    expiresAt: "Scade il",
    initialQty: "Qtà iniziale",
    remainingQty: "Qtà residua",
    quantity: "Quantità",
    unitCostCents: "Costo unitario (centesimi)",
    unitCost: "Costo unitario",
    totalCostCents: "Costo totale (centesimi)",
    totalValue: "Valore strato",
    weightedUnitCostCents: "COGS unitario ponderato (centesimi)",
    currency: "Valuta",
    sourceReference: "Riferimento origine",
    movementReference: "Riferimento",
    idempotencyKey: "Chiave di idempotenza",
    issuedAt: "Scaricato il",
    includeExpired: "Usa anche i lotti scaduti",
    notes: "Note",
    status: "Stato",
    expiryStatus: "Scadenza",
    daysUntilExpiry: "Giorni alla scadenza",
    expiringWithinDays: "In scadenza entro (giorni)",
    asOfDate: "Alla data",
    movementId: "ID movimento",
    quantityOnHand: "Giacenza disponibile",
    idempotentReplay: "Riproduzione idempotente",
    lots: "Lotti",
    slices: "Quote FIFO",
    total: "Totale",
    createdAt: "Creato il",
  },
  placeholders: {
    lotNumber: "es. LOT-2026-001",
    serialNumber: "Obbligatorio per SERIAL (univoco per prodotto)",
    expiresAt: "AAAA-MM-GG",
    sourceReference: "es. PO-2026-0142",
    movementReference: "es. SO-2026-0388",
    idempotencyKey: "Chiave univoca per evitare scarichi FIFO duplicati",
    notes: "Nota di magazzino opzionale",
  },
  errors: {
    missingRate:
      "Manca il tasso di cambio per la valuta del lotto in questa data. Inserisci il tasso e riprova.",
    unauthorized: {
      title: "Accesso richiesto",
      description: "Accedi per consultare i lotti di magazzino.",
    },
    validation: {
      title: "Parametri lotto non validi",
      description:
        "Controlla quantità, requisiti numero di serie, costo e date.",
    },
    forbidden: {
      title: "Accesso negato",
      description:
        "Non disponi dell'autorizzazione per gestire i lotti di questa azienda.",
    },
    notFound: {
      title: "Non trovato",
      description: "Magazzino, prodotto, ubicazione o lotto non trovato.",
    },
    conflict: {
      title: "Conflitto di inventario",
      description:
        "Strati FIFO idonei insufficienti o numero di serie duplicato.",
    },
    server: {
      title: "Errore del server",
      description: "Impossibile elaborare l'operazione sui lotti ora.",
    },
    unknown: {
      title: "Errore imprevisto",
      description:
        "Si è verificato un errore imprevisto durante l'elaborazione dei lotti.",
    },
    network: {
      title: "Errore di rete",
      description: "Connessione interrotta durante l'elaborazione dei lotti.",
    },
    unsavedChanges: {
      title: "Modifiche non salvate",
      description: "Ci sono modifiche non salvate in questo modulo.",
    },
    serialRequiresOne:
      "Gli articoli serializzati devono avere quantità pari a 1 e un numero di serie non vuoto.",
    duplicateSerial:
      "Questo numero di serie è già registrato per il prodotto selezionato in questa azienda.",
    invalidBin: "L'ubicazione selezionata non appartiene al magazzino scelto.",
    invalidDate: "Inserisci una data valida (AAAA-MM-GG).",
    insufficientFifoStock:
      "Strati FIFO aperti insufficienti per soddisfare la quantità richiesta.",
    mixedCurrency:
      "Gli strati FIFO idonei hanno valute diverse e non possono essere combinati.",
  },
};
