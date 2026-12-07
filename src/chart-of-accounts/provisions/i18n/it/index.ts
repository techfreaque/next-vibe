import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    provisions: "accantonamenti",
    impairment: "svalutazioni",
    accounting: "contabilita",
  },
  list: {
    title: "Accantonamenti e fondi svalutazione",
    titleShort: "Accantonamenti",
    description:
      "Gestisci fondi rischi e oneri (legali, garanzie, imposte, ferie) e svalutazioni con registrazione in contabilità generale, utilizzo, rilascio e anteprima scadenzario crediti.",
    success: "Registro accantonamenti caricato",
    empty:
      "Non sono ancora stati registrati accantonamenti o fondi svalutazione per questa azienda.",
    createAction: "Nuovo accantonamento",
    allKinds: "Tutte le tipologie",
    allStatuses: "Tutti gli stati",
    back: "Indietro",
    pickCompany:
      "Seleziona un'azienda per consultare accantonamenti e svalutazioni.",
    showAgingPreview: "Mostra anteprima crediti scaduti",
    hideAgingPreview: "Nascondi anteprima crediti scaduti",
    totalProvisions: "Totale accantonamenti",
    activeBalance: "Saldo residuo attivo",
    totalUtilized: "Utilizzato",
    totalReleased: "Rilasciato",
    reconciliationTitle: "Riconciliazione contabilità generale per valuta",
    registerRemaining: "Saldo attivo registro",
    glNetCredit: "Saldo avere contabilità generale",
    variance: "Scostamento",
    agingPreviewTitle: "Anteprima svalutazione crediti (scadenzario AR)",
    agingDisclaimer:
      "Solo proposta in bozza basata sull'anzianità: la deducibilità fiscale di svalutazioni e accantonamenti varia in base alla giurisdizione e richiede revisione contabile.",
    agingTiersTitle: "Fasce di anzianità",
    agingInvoicesTitle: "Crediti aperti scaduti",
    agingEmpty:
      "Nessuna fattura aperta rientra nelle fasce di svalutazione scadute.",
    createFromAgingAction: "Crea bozza da anteprima",
    eventsHistoryTitle: "Eventi e registrazioni contabili",
    noEvents: "Solo bozza - non ancora registrato in contabilità generale.",
    actionPost: "Registra",
    actionIncrease: "Incrementa",
    actionUtilize: "Utilizza",
    actionRelease: "Rilascia",
    openJournal: "Apri registrazione",
    basisLabel: "Criterio di valutazione",
    counterpartyLabel: "Controparte",
    sourceDocLabel: "Documento di origine",
    reviewDateLabel: "Data revisione",
    effectiveDateLabel: "Data efficacia",
  },
  create: {
    title: "Crea accantonamento o fondo svalutazione",
    titleShort: "Nuovo accantonamento",
    description:
      "Registra una bozza di accantonamento o svalutazione prima della contabilizzazione.",
    success: "Bozza accantonamento creata",
    createdNotice:
      "Creata bozza {{provisionNumber}}. Verifica i dettagli e contabilizzala nel libro mastro quando pronto.",
    submitAction: "Crea bozza",
    detailsSection: "Dettagli accantonamento",
    accountsSection: "Conti di costo e fondo",
    datesSection: "Date e valuta",
    selectAccount: "Seleziona conto",
    viewProvisions: "Tutti gli accantonamenti",
    postNowAction: "Registra in contabilità",
    readOnlyNotice:
      "Hai accesso in sola lettura alla contabilità di questa azienda.",
    back: "Indietro",
    amountHint: "Inserisci l'importo in centesimi, es. 150000 per 1.500,00.",
  },
  action: {
    title: "Contabilizza o modifica accantonamento",
    titleShort: "Azione accantonamento",
    description:
      "Esegui registrazione, incremento, utilizzo o rilascio atomico e idempotente in contabilità generale.",
    success: "Evento accantonamento registrato",
    idempotentNotice:
      "Evento {{eventType}} già registrato (ripetizione idempotente, registrazione {{journalEntryNumber}}).",
    appliedNotice:
      "Applicato {{eventType}} a {{provisionNumber}} con registrazione {{journalEntryNumber}}.",
    submitAction: "Registra evento",
    detailsSection: "Dettagli evento",
    accountingSection: "Contropartita e idempotenza",
    selectCounterAccount: "Seleziona conto di contropartita",
    counterAccountHint:
      "Obbligatorio per l'utilizzo (es. storno crediti o regolamento). Facoltativo per il rilascio (predefinito: conto di costo originale).",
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
    POST: "Contabilizzazione iniziale",
    INCREASE: "Incremento",
    UTILIZE: "Utilizzo",
    RELEASE: "Rilascio / storno",
  },
  fields: {
    companyId: "Azienda",
    provisionId: "ID accantonamento",
    provisionNumber: "Numero accantonamento",
    kind: "Tipologia",
    status: "Stato",
    title: "Titolo",
    description: "Descrizione",
    basisSummary: "Base di calcolo",
    counterpartyName: "Controparte",
    sourceDocumentRef: "Riferimento documento",
    currency: "Valuta",
    originalAmountCents: "Importo originale (centesimi)",
    releasedAmountCents: "Rilasciato (centesimi)",
    utilizedAmountCents: "Utilizzato (centesimi)",
    remainingAmountCents: "Residuo (centesimi)",
    expenseAccountId: "Conto di costo",
    provisionAccountId: "Conto fondo / svalutazione",
    effectiveDate: "Data efficacia (AAAA-MM-GG)",
    reviewDate: "Data revisione (AAAA-MM-GG)",
    includeAgingPreview: "Includi anteprima scadenzario crediti",
    asOfDate: "Data di riferimento (AAAA-MM-GG)",
    tier91To180RatePercent: "Aliquota 91–180 gg (%)",
    tier181To365RatePercent: "Aliquota 181–365 gg (%)",
    tierOver365RatePercent: "Aliquota >365 gg (%)",
    eventType: "Tipo evento",
    eventDate: "Data evento (AAAA-MM-GG)",
    amountCents: "Importo (centesimi)",
    counterAccountId: "Conto di contropartita",
    notes: "Note",
    idempotencyKey: "Chiave di idempotenza",
    journalEntryNumber: "Registrazione contabile",
    total: "Totale",
    provisions: "Accantonamenti",
    reconciliationByCurrency: "Riconciliazione per valuta",
    agingPreview: "Anteprima scadenzario AR",
    agingTier: "Fascia",
    daysOverdue: "Giorni scaduti",
    ratePercent: "Aliquota (%)",
    overdueAmount: "Importo scaduto",
    suggestedAllowance: "Svalutazione suggerita",
    invoiceNumber: "Fattura",
    dueDate: "Scadenza",
    invoiceCount: "Fatture",
    actions: "Azioni",
  },
  placeholders: {
    title: "es. Fondo svalutazione crediti scaduti 2026",
    description: "Note di revisione facoltative",
    basisSummary: "es. Scadenzario crediti > 180 giorni al 50%",
    counterpartyName: "es. Esempio Industria S.r.l.",
    sourceDocumentRef: "es. AR-AGING-2026-Q4",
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
    invalidAmount:
      "L'importo deve essere un numero intero positivo in centesimi.",
    amountRequired: "L'importo in centesimi è obbligatorio per questo evento.",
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
