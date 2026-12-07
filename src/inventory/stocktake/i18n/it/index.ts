import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    inventory: "inventario",
    stocktake: "inventario-fisico",
    accounting: "contabilita",
  },
  status: {
    DRAFT: "Bozza",
    COUNTING: "In conteggio",
    POSTED: "Contabilizzato",
    CANCELLED: "Annullato",
  },
  list: {
    title: "Sessioni di inventario fisico",
    titleShort: "Inventario fisico",
    description:
      "Gestisci le sessioni di conteggio fisico, le differenze tra sistema e contato e le registrazioni in contabilità generale.",
    success: "Sessioni di inventario caricate",
    empty:
      "Nessuna sessione di inventario registrata finora per questa azienda.",
    pickCompany:
      "Seleziona un'azienda per visualizzare le sessioni di inventario.",
    createAction: "Nuovo inventario",
    postAction: "Contabilizza differenza",
    openJournal: "Apri registrazione",
    allStatuses: "Tutti gli stati",
    back: "Indietro",
    totalLabel: "Totale sessioni",
    postedLabel: "Sessioni contabilizzate",
    openLabel: "Sessioni aperte",
  },
  create: {
    title: "Crea sessione di inventario",
    titleShort: "Nuovo inventario",
    description:
      "Fotografa le giacenze alla data, registra i conteggi fisici e visualizza le differenze.",
    success: "Sessione di inventario creata",
    createdNotice:
      "Sessione {{sessionNumber}} creata con {{lineCount}} riga/e e differenza netta {{netVariance}}.",
    submitAction: "Crea inventario",
    postNowAction: "Contabilizza differenze in magazzino e CG",
    backToList: "Tutte le sessioni",
    sessionSection: "Parametri sessione",
    accountsSection: "Conti CG per differenze",
    linesSection: "Righe di conteggio",
    addLine: "Aggiungi riga",
    removeLine: "Rimuovi",
  },
  post: {
    title: "Contabilizza differenze inventario",
    titleShort: "Contabilizza inventario",
    description:
      "Registra atomicamente le rettifiche di magazzino, aggiorna i lotti e contabilizza una scrittura CG bilanciata.",
    success: "Inventario contabilizzato",
    postedNotice:
      "Sessione {{sessionNumber}} contabilizzata ({{adjustedLineCount}} rettifiche, differenza netta {{netVariance}}).",
    replayNotice:
      "Riproduzione idempotente: restituito il risultato contabilizzato esistente per {{sessionNumber}}.",
    submitAction: "Contabilizza inventario",
    sectionTitle: "Conferma contabilizzazione",
    openJournal: "Visualizza registrazione",
    backToList: "Tutte le sessioni",
  },
  fields: {
    id: "ID sessione",
    sessionId: "Sessione inventario",
    companyId: "Azienda",
    warehouseId: "Magazzino",
    warehouseName: "Magazzino",
    sessionNumber: "Numero sessione",
    asOfDate: "Alla data",
    currency: "Valuta",
    status: "Stato",
    inventoryAssetAccountId: "Conto attivo magazzino",
    varianceAccountId: "Conto differenze inventario",
    varianceJournalEntryId: "Registrazione differenze",
    varianceJournalEntryNumber: "Registrazione contabile",
    notes: "Note",
    idempotencyKey: "Chiave di idempotenza",
    lines: "Righe di conteggio",
    productId: "Prodotto",
    productName: "Prodotto",
    binId: "Ubicazione",
    lotId: "Lotto di costo",
    systemQty: "Qtà sistema",
    countedQty: "Qtà contata",
    varianceQty: "Differenza qtà",
    unitCostCents: "Costo unitario (centesimi)",
    varianceValueCents: "Valore differenza (centesimi)",
    netVarianceValue: "Differenza netta",
    reason: "Motivo",
    lineCount: "Righe",
    varianceLineCount: "Righe con differenza",
    adjustedLineCount: "Righe rettificate",
    idempotentReplay: "Riproduzione idempotente",
    postedAt: "Contabilizzato il",
    createdAt: "Creato il",
    sessions: "Sessioni",
    total: "Totale",
    actions: "Azioni",
  },
  placeholders: {
    asOfDate: "AAAA-MM-GG",
    notes: "Note sul conteggio o ambito di verifica fisica",
    idempotencyKey: "Chiave univoca per evitare contabilizzazioni duplicate",
    reason: "es. Unità danneggiata, ammanco, eccedenza",
  },
  errors: {
    unauthorized: {
      title: "Accesso richiesto",
      description: "Accedi per consultare le sessioni di inventario.",
    },
    validation: {
      title: "Dettagli inventario non validi",
      description:
        "Controlla magazzino, data di riferimento, quantità contate e conti CG.",
    },
    forbidden: {
      title: "Accesso negato",
      description:
        "Non disponi dell'autorizzazione per gestire l'inventario di questa azienda.",
    },
    notFound: {
      title: "Non trovato",
      description: "Sessione, magazzino, prodotto o lotto non trovato.",
    },
    conflict: {
      title: "Conflitto inventario",
      description:
        "Impossibile contabilizzare la sessione perché già contabilizzata, annullata, viola i limiti di giacenza o ricade in un periodo chiuso.",
    },
    server: {
      title: "Errore del server",
      description: "Impossibile elaborare l'operazione di inventario ora.",
    },
    unknown: {
      title: "Errore imprevisto",
      description: "Si è verificato un errore imprevisto durante l'inventario.",
    },
    network: {
      title: "Errore di rete",
      description: "Connessione interrotta durante l'inventario.",
    },
    unsavedChanges: {
      title: "Modifiche non salvate",
      description: "Ci sono modifiche non salvate in questo modulo.",
    },
    invalidDate: "Inserisci una data valida (AAAA-MM-GG).",
    invalidAccount:
      "I conti di attivo magazzino e differenze devono essere conti attivi e movimentabili di questa azienda.",
    missingAccounts:
      "Entrambi i conti CG sono richiesti per contabilizzare una differenza diversa da zero.",
    periodClosed:
      "Nessun periodo contabile aperto copre la data dell'inventario.",
    alreadyPosted: "Questa sessione di inventario è già stata contabilizzata.",
    sessionCancelled:
      "Le sessioni di inventario annullate non possono essere contabilizzate.",
    invalidLot:
      "Il lotto referenziato non appartiene a questo magazzino e prodotto.",
    lotUnderflow: "La rettifica ridurrebbe il lotto collegato sotto zero.",
    insufficientStock:
      "La rettifica violerebbe la politica di giacenza negativa del magazzino.",
    duplicateIdempotencyKey:
      "Questa chiave di idempotenza è già stata usata da un'altra sessione.",
    lotCurrencyMismatch:
      "La valuta del lotto di costo referenziato non corrisponde alla valuta della sessione.",
    missingExchangeRate:
      "Nessun tasso di cambio disponibile per convertire la valuta dell'inventario nella valuta funzionale aziendale.",
    invalidSerialQty:
      "I lotti serializzati devono avere una quantità contata pari a 0 o 1.",
    unbalancedJournal:
      "Le righe contabili calcolate per la differenza di inventario sono non valide o sbilanciate.",
  },
};
