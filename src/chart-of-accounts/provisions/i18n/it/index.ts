import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    provisions: "accantonamenti",
    impairment: "svalutazioni",
    accounting: "contabilita",
  },
  list: {
    title: "Accantonamenti",
    titleShort: "Accantonamenti",
    description:
      "Importi messi da parte nei libri per costi attesi: fatture non pagate, garanzie, imposte, ferie, cause legali.",
    success: "Registro accantonamenti caricato",
    empty: "Ancora niente accantonato",
    createAction: "Nuovo accantonamento",
    allKinds: "Tutte le tipologie",
    allStatuses: "Tutti gli stati",
    back: "Indietro",
    pickCompany:
      "Seleziona un'azienda per consultare accantonamenti e svalutazioni.",
    showAgingPreview: "Suggerisci dalle fatture non pagate",
    hideAgingPreview: "Nascondi suggerimento",
    totalProvisions: "Accantonamenti",
    activeBalance: "Ancora accantonato",
    totalUtilized: "Utilizzato",
    totalReleased: "Non più necessario",
    reconciliationTitle: "L'elenco coincide con i libri?",
    registerRemaining: "In questo elenco",
    glNetCredit: "Nei libri",
    variance: "Differenza",
    agingPreviewTitle: "Suggerimento dalle fatture non pagate",
    agingDisclaimer:
      "Più vecchia è la fattura, più si accantona. Chiedi al commercialista che cosa accetta il fisco.",
    agingTiersTitle: "Fasce di anzianità",
    agingInvoicesTitle: "Crediti aperti scaduti",
    agingEmpty:
      "Nessuna fattura è scaduta da più di 90 giorni. Non serve accantonare nulla.",
    createFromAgingAction: "Accantona questo importo",
    eventsHistoryTitle: "Cronologia",
    noEvents: "Una bozza. Non è ancora nei libri.",
    actionPost: "Registra",
    actionIncrease: "Incrementa",
    actionUtilize: "Utilizza",
    actionRelease: "Rilascia",
    openJournal: "Apri registrazione",
    basisLabel: "Come è stato calcolato",
    counterpartyLabel: "Cliente o fornitore",
    sourceDocLabel: "Numero del documento",
    reviewDateLabel: "Ricontrolla il",
    effectiveDateLabel: "Registrato il",
  },
  create: {
    title: "Nuovo accantonamento",
    titleShort: "Nuovo accantonamento",
    description:
      "Metti da parte denaro per un costo atteso. Resta una bozza finché non la registri.",
    success: "Bozza accantonamento creata",
    createdNotice:
      "{{provisionNumber}} è una bozza. Controllala, poi registrala.",
    submitAction: "Salva bozza",
    detailsSection: "Dettagli accantonamento",
    accountsSection: "Conti",
    datesSection: "Importo e date",
    selectAccount: "Seleziona conto",
    viewProvisions: "Tutti gli accantonamenti",
    postNowAction: "Registra ora",
    readOnlyNotice:
      "Hai accesso in sola lettura alla contabilità di questa azienda.",
    back: "Indietro",
  },
  action: {
    title: "Registra o modifica un accantonamento",
    titleShort: "Azione accantonamento",
    description:
      "La modifica viene registrata subito: il costo è arrivato, accantoni di più o non serve più.",
    success: "Registrato",
    idempotentNotice:
      "{{eventType}}: già registrato come {{journalEntryNumber}}. Nulla è stato registrato due volte.",
    appliedNotice:
      "{{provisionNumber}}: {{eventType}}, registrato come {{journalEntryNumber}}.",
    submitAction: "Registra",
    detailsSection: "Che cosa è successo",
    accountingSection: "Conto",
    selectCounterAccount: "Seleziona conto di contropartita",
    counterAccountHint:
      "Dove va l'importo. Obbligatorio quando usi l'accantonamento. Se lo sciogli, vuoto significa il conto di costo originale.",
    viewProvisions: "Tutti gli accantonamenti",
    openJournal: "Apri registrazione",
    readOnlyNotice:
      "Hai accesso in sola lettura alla contabilità di questa azienda.",
    back: "Indietro",
    generateKeyAction: "Nuova chiave",
  },
  kind: {
    BAD_DEBT_ALLOWANCE: "Fondo svalutazione crediti",
    INVENTORY_IMPAIRMENT: "Svalutazione rimanenze",
    ASSET_IMPAIRMENT: "Svalutazione immobilizzazioni",
    LEGAL_PROVISION: "Fondo rischi legali",
    WARRANTY_PROVISION: "Fondo garanzie prodotti",
    TAX_PROVISION: "Fondo imposte",
    UNUSED_VACATION_PROVISION: "Fondo ferie non godute",
    OTHER_PROVISION: "Altro accantonamento",
  },
  status: {
    DRAFT: "Bozza",
    POSTED: "Contabilizzato",
    PARTIALLY_RELEASED: "Parzialmente rilasciato",
    RELEASED: "Rilasciato",
    UTILIZED: "Utilizzato",
  },
  eventType: {
    POST: "Primo accantonamento",
    INCREASE: "Accantona di più",
    UTILIZE: "Il costo è arrivato, usalo",
    RELEASE: "Non serve più, sciogli",
  },
  fields: {
    companyId: "Azienda",
    provisionId: "ID accantonamento",
    provisionNumber: "Numero accantonamento",
    kind: "Tipologia",
    status: "Stato",
    title: "Titolo",
    description: "Descrizione",
    basisSummary: "Come è stato calcolato",
    counterpartyName: "Cliente o fornitore",
    sourceDocumentRef: "Numero del documento",
    currency: "Valuta",
    originalAmountCents: "Importo originale (centesimi)",
    releasedAmountCents: "Rilasciato (centesimi)",
    utilizedAmountCents: "Utilizzato (centesimi)",
    remainingAmountCents: "Residuo (centesimi)",
    expenseAccountId: "Conto di costo",
    provisionAccountId: "Conto fondo / svalutazione",
    effectiveDate: "Registra il",
    reviewDate: "Ricontrolla il",
    includeAgingPreview: "Includi anteprima scadenzario crediti",
    asOfDate: "Data di riferimento (AAAA-MM-GG)",
    tier91To180RatePercent: "Aliquota 91–180 gg (%)",
    tier181To365RatePercent: "Aliquota 181–365 gg (%)",
    tierOver365RatePercent: "Aliquota >365 gg (%)",
    eventType: "Che cosa è successo",
    eventDate: "Data evento",
    amountCents: "Importo (centesimi)",
    counterAccountId: "Conto di contropartita",
    notes: "Note",
    idempotencyKey: "Chiave di idempotenza",
    journalEntryNumber: "Registrazione contabile",
    total: "Totale",
    provisions: "Accantonamenti",
    reconciliationByCurrency: "Riconciliazione per valuta",
    agingPreview: "Anteprima scadenzario AR",
    agingTier: "Scaduta da",
    daysOverdue: "Giorni scaduti",
    ratePercent: "Aliquota (%)",
    overdueAmount: "Importo scaduto",
    suggestedAllowance: "Da accantonare",
    invoiceNumber: "Fattura",
    dueDate: "Scadenza",
    invoiceCount: "Fatture",
    actions: "Azioni",
    originalAmount: "Importo",
    amount: "Importo",
    releasedAmount: "Rilasciato",
    utilizedAmount: "Utilizzato",
    remainingAmount: "Residuo",
    dayRange: "da {{from}} a {{to}} giorni",
    daysOver: "più di {{days}} giorni",
    agingBasis: "Fatture scadute al {{date}}: {{count}}",
  },
  placeholders: {
    title: "es. Fatture non pagate 2026",
    description: "Nota facoltativa",
    basisSummary: "es. metà delle fatture più vecchie di 180 giorni",
    counterpartyName: "es. Esempio Industria S.r.l.",
    sourceDocumentRef: "es. FATT-2026-042",
    effectiveDate: "2026-01-31",
    reviewDate: "2026-06-30",
    asOfDate: "2026-12-31",
    notes: "Nota contabile o riferimento liquidazione",
    idempotencyKey: "es. prv-post-2026-0001",
  },
  errors: {
    unauthorized: {
      title: "Accesso richiesto",
      description: "Accedi per consultare accantonamenti e fondi svalutazione.",
    },
    validation: {
      title: "Dati non validi",
      description:
        "Controlla conti, importi, date e campi obbligatori prima di inviare.",
    },
    forbidden: {
      title: "Accesso negato",
      description:
        "Non disponi dei permessi per eseguire questa azione per questa azienda.",
    },
    notFound: {
      title: "Non trovato",
      description:
        "L'accantonamento o l'azienda richiesta non è stata trovata.",
    },
    conflict: {
      title: "Conflitto di stato",
      description:
        "Questa transizione non è consentita nello stato o periodo corrente.",
    },
    server: {
      title: "Errore del server",
      description:
        "Impossibile elaborare gli accantonamenti in questo momento.",
    },
    unknown: {
      title: "Errore imprevisto",
      description:
        "Si è verificato un errore imprevisto durante l'elaborazione.",
    },
    network: {
      title: "Errore di rete",
      description: "Connessione interrotta durante l'elaborazione.",
    },
    unsavedChanges: {
      title: "Modifiche non salvate",
      description: "Hai modifiche non salvate nel modulo.",
    },
    sameAccounts: "Il conto di costo e il conto fondo devono essere diversi.",
    invalidAccounts:
      "Tutti i conti selezionati devono essere attivi, movimentabili e appartenenti a questa azienda.",
    invalidDate: "Inserisci una data valida nel formato AAAA-MM-GG.",
    reviewBeforeEffective:
      "La data di revisione non può precedere la data di efficacia.",
    invalidCurrency:
      "La valuta deve essere un codice ISO maiuscolo di 3 lettere.",
    currencyMismatch:
      "La valuta dell'accantonamento deve corrispondere alla valuta funzionale aziendale.",
    invalidAmount: "Inserisca un importo maggiore di 0.",
    amountRequired: "Inserisca un importo maggiore di 0.",
    postAmountMismatch:
      "L'importo iniziale di registrazione deve coincidere con l'importo originale.",
    exceedsRemaining:
      "L'importo richiesto supera il saldo residuo attivo dell'accantonamento.",
    counterAccountRequired:
      "Un conto di contropartita è obbligatorio per l'utilizzo.",
    counterAccountSameAsProvision:
      "Il conto di contropartita deve essere diverso dal conto fondo.",
    invalidTransition:
      "Questo evento non è consentito per lo stato corrente dell'accantonamento.",
    idempotencyConflict:
      "Questa chiave di idempotenza è già stata usata per un altro accantonamento o tipo di evento.",
    periodClosed:
      "Nessun periodo contabile aperto copre la data dell'evento selezionata.",
    provisionNotFound: "Accantonamento non trovato per questa azienda.",
  },
};
