import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    assets: "Cespiti",
    lifecycle: "Registrazioni ciclo di vita",
  },
  eventType: {
    ACQUISITION_POST: "Registrazione acquisizione",
    TECHNICAL_IMPROVEMENT: "Miglioria tecnica",
    DISPOSAL_SALE: "Dismissione per vendita",
    DISPOSAL_SCRAP: "Dismissione per rottamazione",
    LOW_VALUE_EXPENSE: "Spesa immediata (beni di modico valore)",
  },
  lineSide: {
    DEBIT: "Dare",
    CREDIT: "Avere",
  },
  lineRole: {
    ASSET: "Conto cespite",
    CLEARING: "Conto transitorio / fornitori",
    ACCUMULATED_DEPRECIATION: "Fondo ammortamento",
    RECEIVABLE_OR_CLEARING: "Credito / transitorio",
    DISPOSAL_GAIN: "Plusvalenza da cessione",
    DISPOSAL_LOSS: "Minusvalenza da cessione",
  },
  fields: {
    companyId: "Azienda",
    assetId: "Cespite",
    eventType: "Evento ciclo di vita",
    eventDate: "Data evento",
    currency: "Valuta",
    amountCents: "Importo lordo (centesimi)",
    accumulatedDepreciationCents: "Ammortamento accumulato (centesimi)",
    proceedsCents: "Ricavo di vendita (centesimi)",
    netBookValueCents: "Valore netto contabile",
    gainOrLossCents: "Plusvalenza / minusvalenza",
    assetAccountId: "Conto cespite",
    clearingAccountId: "Conto acquisizione / transitorio",
    accumulatedDepAccountId: "Conto fondo ammortamento",
    receivableOrClearingAccountId: "Conto credito / transitorio",
    disposalGainAccountId: "Conto plusvalenza",
    disposalLossAccountId: "Conto minusvalenza",
    notes: "Note",
    idempotencyKey: "Chiave di idempotenza",
    journalEntry: "Registrazione contabile",
    total: "Totale eventi",
    events: "Eventi ciclo di vita",
    idempotentReplay: "Ripetizione idempotente",
  },
  placeholders: {
    notes: "Riferimento, fattura o verbale di dismissione",
    idempotencyKey: "Chiave univoca (es. asset-acq-2026-001)",
    selectAccount: "Seleziona conto",
    selectAsset: "Seleziona cespite",
  },
  list: {
    title: "Registrazioni ciclo di vita cespiti",
    titleShort: "Ciclo di vita",
    description:
      "Consulta acquisizioni, migliorie tecniche e dismissioni collegate al libro mastro.",
    success: "Eventi caricati",
    back: "Indietro",
    postAction: "Registra evento",
    taxPlanAction: "Piano ammortamento fiscale",
    allEvents: "Tutti i tipi di evento",
    emptyTitle: "Nessuna registrazione ciclo di vita",
    emptyDescription:
      "Registra un'acquisizione, miglioria tecnica, vendita o rottamazione.",
    metrics: {
      totalEvents: "Eventi registrati",
      capitalizedTotal: "Incrementi capitalizzati",
      disposalNetGainLoss: "Risultato netto dismissioni",
    },
    columns: {
      eventDate: "Data",
      asset: "Cespite",
      eventType: "Evento",
      amount: "Importo lordo",
      nbv: "Valore netto",
      gainLoss: "Plus / minus",
      journalEntry: "Registrazione",
    },
  },
  post: {
    title: "Registra evento ciclo di vita cespite",
    titleShort: "Registra evento",
    description:
      "Registra una scrittura bilanciata in contabilità generale per acquisizione, miglioria, vendita o rottamazione.",
    success: "Evento registrato",
    submitAction: "Registra in contabilità",
    viewListAction: "Visualizza registrazioni",
    previewTitle: "Anteprima scrittura bilanciata",
    receiptTitle: "Ricevuta di registrazione",
    replayNotice:
      "Ripetizione idempotente: restituiti evento e scrittura già registrati.",
    totalDebit: "Totale Dare",
    totalCredit: "Totale Avere",
    columns: {
      role: "Ruolo",
      account: "Conto",
      side: "Sezione",
      amount: "Importo",
    },
  },
  errors: {
    validation: {
      title: "Dati non validi",
      description: "Verifica conti, importi e parametri inseriti.",
    },
    unauthorized: {
      title: "Accesso richiesto",
      description: "Accedi per gestire le registrazioni dei cespiti.",
    },
    forbidden: {
      title: "Accesso negato",
      description:
        "È richiesto il ruolo contabile per registrare eventi dei cespiti.",
    },
    notFound: {
      title: "Cespite non trovato",
      description: "Il cespite selezionato non esiste in questa azienda.",
    },
    conflict: {
      title: "Periodo chiuso o non disponibile",
      description:
        "La data rientra in un esercizio chiuso o privo di periodo aperto.",
    },
    server: {
      title: "Registrazione non riuscita",
      description: "Impossibile registrare la scrittura nel libro mastro.",
    },
    network: {
      title: "Errore di rete",
      description: "Impossibile contattare il server. Riprova.",
    },
    unknown: {
      title: "Errore imprevisto",
      description: "Si è verificato un errore imprevisto.",
    },
    unsavedChanges: {
      title: "Modifiche non salvate",
      description: "Hai modifiche non salvate.",
    },
    accountsInvalid:
      "Tutti i conti selezionati devono essere attivi e movimentabili in questa azienda.",
    invalidAmount:
      "L'importo lordo deve essere un intero positivo in centesimi.",
    invalidAccumulatedDep:
      "Il fondo ammortamento deve essere compreso tra 0 e il costo lordo.",
    invalidProceeds: "Il ricavo di vendita deve essere zero o positivo.",
    missingClearingAccount:
      "È richiesto un conto di acquisizione o transitorio per questo evento.",
    missingAccumulatedDepAccount:
      "È richiesto il conto fondo ammortamento per la dismissione.",
    missingReceivableAccount:
      "È richiesto il conto credito o transitorio per la vendita.",
    missingDisposalGainAccount:
      "È richiesto il conto plusvalenza per la vendita.",
    missingDisposalLossAccount:
      "È richiesto il conto minusvalenza per la dismissione.",
    unbalancedLines: "Le righe contabili calcolate non sono bilanciate.",
    lowValueExpensed:
      "Questo bene è stato spesato come bene di modico valore: non ha valore contabile da registrare.",
    periodClosed: "Impossibile registrare in un esercizio o periodo chiuso.",
    journalPostFailed:
      "Impossibile salvare la registrazione bilanciata nel libro mastro.",
  },
};
