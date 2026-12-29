import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    inventory: "inventario",
    valuation: "valutazione",
    ageing: "anzianita",
  },
  buckets: {
    "0-30": "0–30 giorni",
    "31-60": "31–60 giorni",
    "61-90": "61–90 giorni",
    "91-180": "91–180 giorni",
    "180+": "180+ giorni",
  },
  expiryStatus: {
    EXPIRED: "Scaduto",
    EXPIRING_SOON: "In scadenza",
    OK: "Valido",
    NONE: "Nessuna scadenza",
  },
  lotStatus: {
    OPEN: "Aperto",
    DEPLETED: "Esaurito",
    EXPIRED: "Scaduto",
    QUARANTINED: "Quarantena",
  },
  report: {
    title: "Valutazione FIFO e anzianità scorte",
    titleShort: "Valutazione e anzianità",
    description:
      "Quanto valgono i lotti, da quanto sono in magazzino e quali scadono presto.",
    success: "Report valutazione scorte caricato",
    empty: "Ancora nessuna merce registrata a lotti",
    pickCompany:
      "Seleziona un'azienda per visualizzare la valutazione FIFO e l'anzianità delle scorte.",
    back: "Indietro",
    receiveLotAction: "Ricevi lotto",
    consumeFifoAction: "Scarica FIFO",
    stocktakeAction: "Inventario fisico",
    totalValueLabel: "Valore FIFO ({{currency}})",
    openQtyLabel: "Unità aperte ({{currency}})",
    expiringSoonLabel: "In scadenza (≤ {{days}}g)",
    expiredLabel: "Lotti scaduti",
    ageingSection: "Ripartizione anzianità scorte ({{currency}})",
    expiryAlertSection: "Avvisi di scadenza",
    expiryAlertEmpty:
      "Nessun lotto è scaduto o in scadenza entro {{days}} giorni.",
    warehouseSection: "Valutazione per magazzino",
    productSection: "Valutazione per prodotto",
    lotSection: "Strati di lotti FIFO aperti",
    daysLeft: "{{days}}g rimasti",
    daysPast: "{{days}}g scaduti",
    emptyHint:
      "Questo report mostra l’età dei lotti e quali scadono. Il valore delle altre scorte è nei livelli di magazzino.",
    stockLevels: "Livelli di magazzino",
  },
  fields: {
    companyId: "Azienda",
    warehouseId: "Magazzino",
    productId: "Prodotto",
    asOfDate: "Alla data",
    expiringWithinDays: "In scadenza entro (giorni)",
    currency: "Valuta",
    bucket: "Fascia anzianità",
    quantity: "Quantità",
    value: "Valore FIFO",
    share: "Quota",
    lotCount: "Lotti",
    warehouseName: "Magazzino",
    productName: "Prodotto",
    lotNumber: "Numero lotto",
    serialNumber: "Seriale",
    binCode: "Ubicazione",
    receivedAt: "Ricevuto",
    expiresAt: "Scade",
    ageDays: "Età (giorni)",
    unitCost: "Costo unitario",
    weightedUnitCost: "Costo unitario medio",
    expiryStatus: "Stato della scadenza",
    status: "Stato",
    currencySummaries: "Riepiloghi valuta",
    warehouseSummaries: "Riepiloghi magazzino",
    productSummaries: "Riepiloghi prodotto",
    lots: "Strati lotti",
  },
  errors: {
    unauthorized: {
      title: "Accesso richiesto",
      description: "Accedi per consultare i report di valutazione scorte.",
    },
    validation: {
      title: "Filtri report non validi",
      description:
        "Controlla i filtri di azienda, data di riferimento e finestra di scadenza.",
    },
    forbidden: {
      title: "Accesso negato",
      description:
        "Non disponi dell'autorizzazione per visualizzare la valutazione scorte di questa azienda.",
    },
    notFound: {
      title: "Non trovato",
      description: "Il magazzino o l'azienda selezionata non esiste.",
    },
    conflict: {
      title: "Conflitto di valutazione",
      description:
        "Impossibile riconciliare la valutazione scorte per questa richiesta.",
    },
    server: {
      title: "Errore del server",
      description: "Impossibile calcolare la valutazione scorte ora.",
    },
    unknown: {
      title: "Errore imprevisto",
      description:
        "Si è verificato un errore imprevisto durante il calcolo della valutazione.",
    },
    network: {
      title: "Errore di rete",
      description:
        "Connessione interrotta durante il caricamento del report di valutazione.",
    },
    unsavedChanges: {
      title: "Modifiche non salvate",
      description: "Ci sono modifiche ai filtri non salvate.",
    },
    invalidDate: "Inserisci una data valida (AAAA-MM-GG).",
  },
};
