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
    title: "Inventari",
    titleShort: "Inventari",
    description:
      "Contate ciò che è davvero a scaffale, poi correggete giacenze e contabilità.",
    success: "Sessioni di inventario caricate",
    empty: "Ancora nessun inventario.",
    pickCompany:
      "Seleziona un'azienda per visualizzare le sessioni di inventario.",
    createAction: "Nuovo inventario",
    postAction: "Correggi giacenze e contabilità",
    openJournal: "Apri registrazione",
    allStatuses: "Tutti gli stati",
    back: "Indietro",
    totalLabel: "Inventari",
    postedLabel: "Sessioni contabilizzate",
    openLabel: "Sessioni aperte",
  },
  create: {
    title: "Nuovo inventario",
    titleShort: "Nuovo inventario",
    description:
      "Contate un magazzino. I prodotti lasciati vuoti restano invariati.",
    success: "Conteggio salvato",
    createdNotice:
      "{{sessionNumber}}: {{lineCount}} prodotto/i contati, valore della differenza {{netVariance}}. Le giacenze cambiano solo con la correzione.",
    submitAction: "Salva conteggio",
    postNowAction: "Correggi giacenze e contabilità",
    backToList: "Tutti gli inventari",
    accountsSection: "Data, conti e note",
    addLine: "Aggiungi un altro prodotto",
    removeLine: "Rimuovi",
    countHint:
      "Inserite la quantità contata. Lasciate vuoto ciò che non avete contato.",
    allMatch: "Tutto corrisponde",
    summary: "{{count}} prodotti contati su {{total}}, differenza {{value}}",
    pickWarehouse: "Scegliete un magazzino per vedere i prodotti.",
    noStock:
      "Questo magazzino non ha ancora giacenze. Aggiungete i prodotti trovati.",
    defaultAccount: "Conto standard",
    uncountedOnly: "Solo prodotti ancora da contare",
    noMatchingRows: "Nessun prodotto corrisponde a questi filtri.",
    searchProducts: "Cerca prodotto o codice",
  },
  post: {
    accountsSection: "Conti",
    title: "Correggi giacenze e contabilità",
    titleShort: "Correggi giacenze e contabilità",
    description:
      "Le giacenze passano alle quantità contate e la differenza viene contabilizzata.",
    success: "Giacenze e contabilità corrette",
    postedNotice:
      "{{sessionNumber}}: {{adjustedLineCount}} prodotto/i corretti, valore della differenza {{netVariance}}.",
    replayNotice:
      "Riproduzione idempotente: restituito il risultato contabilizzato esistente per {{sessionNumber}}.",
    submitAction: "Correggi giacenze e contabilità",
    openJournal: "Visualizza registrazione",
    backToList: "Tutti gli inventari",
    consequence:
      "Le giacenze passano alle quantità contate e la differenza di valore viene contabilizzata. L'operazione non è reversibile.",
  },
  fields: {
    id: "ID sessione",
    sessionId: "Sessione inventario",
    companyId: "Azienda",
    warehouseId: "Magazzino",
    warehouseName: "Magazzino",
    sessionNumber: "Numero",
    asOfDate: "Data",
    currency: "Valuta",
    status: "Stato",
    inventoryAssetAccountId: "Conto rimanenze",
    varianceAccountId: "Conto per la differenza",
    varianceJournalEntryId: "Registrazione differenze",
    varianceJournalEntryNumber: "Registrazione contabile",
    notes: "Note",
    idempotencyKey: "Chiave di idempotenza",
    lines: "Righe di conteggio",
    productId: "Prodotto",
    productName: "Prodotto",
    binId: "Ubicazione",
    lotId: "Lotto di costo",
    systemQty: "Previsto",
    countedQty: "Contato",
    varianceQty: "Differenza",
    unitCostCents: "Costo unitario (centesimi)",
    varianceValueCents: "Valore differenza (centesimi)",
    netVarianceValue: "Valore della differenza",
    reason: "Motivo",
    lineCount: "Prodotti",
    varianceLineCount: "Prodotti con differenza",
    adjustedLineCount: "Prodotti corretti",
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
    currency: "Valuta dell'azienda",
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
      "L'azienda non ha un conto per rimanenze o costo del venduto. Scegliete entrambi i conti o aggiungeteli al piano dei conti.",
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
