import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    lotValueByCurrency: "Valore dei lotti",
  },
  tags: {
    inventory: "inventario",
    lots: "lotti",
    fifo: "fifo",
  },
  trackingType: {
    BATCH_LOT: "Lotto",
    SERIAL: "Numero di serie",
  },
  status: {
    OPEN: "In giacenza",
    DEPLETED: "Esaurito",
    EXPIRED: "Scaduto",
    QUARANTINED: "Bloccato",
  },
  expiryStatus: {
    EXPIRED: "Scaduto",
    EXPIRING_SOON: "In scadenza",
    OK: "Valido",
    NONE: "Nessuna scadenza",
  },
  list: {
    title: "Lotti e numeri di serie",
    titleShort: "Lotti",
    description:
      "Ogni consegna con il suo numero di lotto: quanto resta, quanto è costata e quando scade.",
    success: "Lotti caricati",
    empty: "Ancora nessun lotto",
    receiveAction: "Ricevi lotto",
    consumeAction: "Preleva merce",
    back: "Indietro",
    openLabel: "In giacenza",
    expiringLabel: "Scaduti o in scadenza",
    emptyHint:
      "Ricevi merce con un numero di lotto o di serie. Così vedi cosa scade e cosa resta.",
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
    sectionTitle: "Cosa prelevi?",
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
    valuationJournalEntryId: "Registrazione contabile",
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
    trackingType: "Tracciato per",
    lotNumber: "Numero di lotto",
    serialNumber: "Numero di serie",
    receivedAt: "Ricevuto il",
    expiresAt: "Scade il",
    initialQty: "Ricevuti",
    remainingQty: "Rimasti",
    quantity: "Quantità",
    unitCostCents: "Costo unitario (centesimi)",
    unitCost: "Costo unitario",
    totalCostCents: "Costo totale (centesimi)",
    totalValue: "Valore",
    weightedUnitCostCents: "COGS unitario ponderato (centesimi)",
    currency: "Valuta",
    sourceReference: "Documento",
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
    slices: "Lotti usati",
    total: "Totale",
    createdAt: "Creato il",
    search: "Cerca",
  },
  placeholders: {
    lotNumber: "es. LOT-2026-001",
    serialNumber: "Solo per un singolo pezzo numerato",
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
      title: "Non è possibile",
      description: "La merce non basta oppure il numero di serie è già usato.",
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
      "In magazzino non c'è così tanto di questo prodotto. Inserisci una quantità minore o ricevi prima la merce.",
    mixedCurrency:
      "Questi lotti sono stati comprati in valute diverse. Preleva una quantità minore, così riguarda una sola valuta.",
  },
};
