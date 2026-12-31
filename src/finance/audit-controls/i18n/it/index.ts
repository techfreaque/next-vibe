import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    accounting: "contabilità",
    anomalyDetection: "rilevamento anomalie",
    audit: "controllo",
  },
  rules: {
    UNUSUAL_JOURNAL_ENTRY: "Registrazione contabile anomala",
    SUPPLIER_IBAN_CHANGE: "Cambio di conto bancario del fornitore",
    UNPUBLISHED_SUPPLIER_IBAN: "Conto del fornitore non pubblicato",
    SUSPICIOUS_SUPPLIER_PAYMENT: "Pagamento sospetto a fornitore",
    UNRECORDED_LIABILITY: "Possibile debito non registrato",
    MARGIN_DETERIORATION: "Calo del margine",
    FINANCIAL_WEAKNESS: "Debolezza finanziaria",
    RATIO_ANOMALY: "Salto di un indice",
    CONTRACT_PRICE_MISMATCH: "Prezzo diverso dal contratto",
  },
  severity: {
    HIGH: "Alta",
    MEDIUM: "Media",
    LOW: "Bassa",
  },
  status: {
    OPEN: "Aperta",
    INVESTIGATING: "In verifica",
    RESOLVED_VALID: "Verificata, tutto regolare",
    CONFIRMED_ISSUE: "Problema confermato",
  },
  subKind: {
    WEEKEND_POSTING: "Registrata nel fine settimana",
    ROUND_AMOUNT: "Importo tondo elevato",
    STATISTICAL_OUTLIER: "Molto sopra l'importo abituale",
    UNUSUAL_ACCOUNT_SIDE: "Sezione dare o avere insolita",
    IBAN_CHANGED: "Nuovo conto bancario",
    IBAN_NOT_PUBLISHED: "Conto non nell'elenco pubblicato",
    SPLIT_BELOW_THRESHOLD: "Frazionato sotto la soglia di approvazione",
    RAPID_DUPLICATE_AMOUNT: "Stesso importo due volte",
    POST_CUTOFF_BILL: "Fattura registrata dopo la chiusura",
    POST_CUTOFF_BANK_OUTFLOW: "Pagamento dopo la chiusura",
    GROSS_MARGIN_DROP: "Margine lordo in calo",
    OPERATING_MARGIN_DROP: "Margine operativo in calo",
    NET_MARGIN_DROP: "Margine netto in calo",
    LOW_QUICK_RATIO_L2: "Indice di liquidità sotto 1",
    NEGATIVE_EQUITY: "Patrimonio netto negativo",
    HIGH_DEBT_RATIO: "Indebitamento elevato",
    PERIOD_RATIO_SPIKE: "Variazione brusca di un indice",
    CONTRACT_PRICE_ABOVE: "Fatturato sopra il contratto",
    CONTRACT_PRICE_BELOW: "Fatturato sotto il contratto",
    CONTRACT_ITEM_MISSING: "Voce non prevista dal contratto",
  },
  metric: {
    GROSS_MARGIN: "Margine lordo",
    OPERATING_MARGIN: "Margine operativo",
    NET_MARGIN: "Margine netto",
    QUICK_RATIO_L2: "Indice di liquidità (L2)",
    TOTAL_EQUITY: "Patrimonio netto",
    DEBT_RATIO: "Indice di indebitamento",
    CASH_RATIO: "Liquidità immediata",
    CURRENT_RATIO: "Indice di disponibilità",
    EQUITY_RATIO: "Indice di autonomia finanziaria",
    ASSET_TURNOVER: "Rotazione dell'attivo",
  },
  weekday: {
    SUNDAY: "Domenica",
    MONDAY: "Lunedì",
    TUESDAY: "Martedì",
    WEDNESDAY: "Mercoledì",
    THURSDAY: "Giovedì",
    FRIDAY: "Venerdì",
    SATURDAY: "Sabato",
  },
  side: {
    DEBIT: "Dare",
    CREDIT: "Avere",
  },
  findings: {
    UNUSUAL_JOURNAL_ENTRY: {
      title: "Registrazione contabile anomala",
      summary:
        "Controlli che hanno segnalato la registrazione {{entryNumber}} del {{entryDate}} per {{amount}}: {{kindCount}}.",
    },
    SUPPLIER_IBAN_CHANGE: {
      title: "Il fornitore ha cambiato conto bancario",
      summary:
        "La fattura {{billNumber}} di {{supplierName}} indica il conto {{newIban}}. Le fatture precedenti indicano {{previousIban}}. Prima di pagare, chiama il fornitore e fatti confermare il cambio.",
    },
    UNPUBLISHED_SUPPLIER_IBAN: {
      title: "La fattura indica un conto non pubblicato",
      summary:
        "La fattura {{billNumber}} di {{supplierName}} indica il conto {{newIban}}, che non compare nell'elenco pubblicato dei conti del fornitore (verifica del {{verifiedOn}}). Paga solo su un conto pubblicato, altrimenti potresti rispondere della sua IVA.",
    },
    SUSPICIOUS_SUPPLIER_PAYMENT: {
      title: "Pagamento sospetto a fornitore",
      summarySplit:
        "{{billCount}} fatture di {{supplierName}} in {{windowDays}} giorni sommano {{combinedAmount}}; ognuna resta sotto la soglia di approvazione di {{threshold}}.",
      summaryDuplicate:
        "{{supplierName}} ha fatturato {{amount}} due volte in {{windowDays}} giorni ({{billNumber}}).",
    },
    UNRECORDED_LIABILITY: {
      title: "Possibile debito non registrato",
      summaryBill:
        "La fattura {{billNumber}} di {{supplierName}} è datata {{issueDate}} ma è stata registrata il {{recordedDate}}, dopo la chiusura del periodo al {{periodTo}}.",
      summaryBank:
        "Il pagamento di {{amount}} a {{counterparty}} del {{recordedDate}} potrebbe riguardare il periodo chiuso al {{periodTo}}, senza fattura o rateo corrispondente.",
    },
    MARGIN_DETERIORATION: {
      title: "Margine in calo",
      summary:
        "{{metric}} è sceso da {{prior}} a {{current}} ({{deltaBps}} punti base).",
    },
    FINANCIAL_WEAKNESS: {
      title: "Debolezza finanziaria",
      summaryQuickRatio:
        "L'indice di liquidità è {{current}}, sotto {{threshold}}: l'attivo a breve non copre i debiti a breve.",
      summaryNegativeEquity:
        "Il patrimonio netto è negativo ({{current}}): i debiti superano l'attivo.",
      summaryDebtRatio:
        "L'indice di indebitamento è {{current}}, sopra {{threshold}}.",
    },
    RATIO_ANOMALY: {
      title: "Variazione brusca di un indice",
      summary:
        "{{metric}} è passato da {{prior}} a {{current}} ({{deltaPercent}}) rispetto al periodo precedente.",
    },
    CONTRACT_PRICE_MISMATCH: {
      title: "Prezzo diverso dal contratto",
      summary:
        "{{documentNumber}} di {{counterparty}} fattura {{lineDescription}} a {{billedPrice}}, ma il contratto {{contractNumber}} prevede {{agreedPrice}}. Impatto {{amount}}.",
      summaryNotInContract:
        "{{documentNumber}} di {{counterparty}} fattura {{lineDescription}} a {{billedPrice}}, voce non coperta dal contratto {{contractNumber}}.",
    },
  },
  evidence: {
    agreedPrice: "Prezzo da contratto",
    billedPrice: "Prezzo fatturato",
    contractNumber: "Contratto",
    documentNumber: "Documento",
    lineDescription: "Voce",
    quantity: "Quantità",
    account: "Conto",
    amount: "Importo",
    billNumber: "Fattura",
    billNumbers: "Fatture",
    changeBps: "Variazione (punti base)",
    changePercent: "Variazione",
    combinedAmount: "Importo complessivo",
    counterparty: "Controparte",
    current: "Attuale",
    dayOfWeek: "Giorno",
    entryDate: "Data della scrittura",
    entryNumber: "Scrittura",
    historicalCount: "Scritture precedenti",
    issueDate: "Data fattura",
    mean: "Media",
    median: "Mediana",
    metric: "Indicatore",
    newIban: "Nuovo conto bancario",
    verifiedOn: "Registro verificato il",
    previousBill: "Fattura precedente",
    previousIban: "Conto bancario precedente",
    prior: "Precedente",
    recordedDate: "Registrata il",
    side: "Sezione",
    stddev: "Deviazione standard",
    supplier: "Fornitore",
    supplierTaxId: "Partita IVA del fornitore",
    threshold: "Soglia",
    windowDays: "Finestra (giorni)",
    zScore: "Punteggio Z",
  },
  fields: {
    details: "Dettagli",
    page: "Pagina",
    pageSize: "Segnalazioni per pagina",
    approvalThreshold: "Soglia di approvazione",
    companyId: "Azienda",
    currency: "Valuta",
    existingFindings: "Già note",
    finding: "Segnalazione",
    findingId: "Segnalazione",
    findings: "Segnalazioni",
    newFindings: "Nuove segnalazioni",
    periodFrom: "Dal",
    periodTo: "Al",
    previousStatus: "Stato precedente",
    profileConfigured: "Profilo paese impostato",
    profileId: "Profilo paese",
    resolutionNote: "Nota",
    ruleCode: "Controllo",
    scannedRules: "Controlli eseguiti",
    severity: "Gravità",
    skippedRules: "Controlli saltati",
    status: "Stato",
    summary: "Riepilogo",
    targetStatus: "Nuovo stato",
    total: "Totale",
  },
  placeholders: {
    approvalThreshold: "5000",
    periodFrom: "2026-01-01",
    periodTo: "2026-12-31",
    resolutionNote: "Cosa ha verificato e cosa ha trovato",
  },
  list: {
    title: "Controlli contabili",
    titleShort: "Controlli",
    description:
      "Passa al setaccio la contabilità: scritture nel fine settimana, conti fornitore cambiati, fatture frazionate, debiti registrati in ritardo e margini in calo. Ogni segnalazione rimanda alle sue prove.",
    success: "Segnalazioni caricate",
    scanAction: "Avvia controllo",
    reviewAction: "Valuta",
    openHigh: "Rilievi di controllo aperti, alti",
    openMedium: "Rilievi di controllo aperti, medi",
    openLow: "Rilievi di controllo aperti, bassi",
    empty: "Nessuna segnalazione",
    emptyHint:
      "Avvii un controllo su un periodo: qui comparirà ciò che nei libri è fuori dal normale.",
    draftTitle: "Soglie in bozza",
    draftNotice:
      "Le soglie di questi controlli sono provvisorie per il tuo paese. Chiedi al commercialista di confermarle prima di fidarti di un esito senza segnalazioni.",
    ibanOnly: "Puoi comunque controllare i cambi di conto dei fornitori.",
    notConfiguredTitle: "Non configurato",
    notConfiguredCountry:
      "I controlli non sono ancora configurati per il paese di questa azienda.",
    notConfiguredCurrency:
      "I controlli non sono ancora configurati per la valuta di questa azienda.",
    periodLabel: "Periodo",
    detectedLabel: "Rilevata il",
    reviewedAtLabel: "Valutata il",
    resolutionNoteLabel: "Nota di valutazione",
    affectedAccountsTitle: "Conti dietro la variazione",
    deltaLabel: "Variazione",
  },
  record: {
    title: "Segnalazione",
    description: "Che cosa è emerso, con tutte le cifre.",
    openDocument: "Apri il documento",
  },
  scan: {
    title: "Avvia controllo",
    titleShort: "Controllo",
    description:
      "Esegue tutti i controlli su un periodo. Una segnalazione già valutata non viene mai riaperta né duplicata.",
    success: "Controllo completato",
  },
  resolve: {
    title: "Valuta segnalazione",
    titleShort: "Valuta segnalazione",
    description:
      "Scegli come risolvere la segnalazione e aggiungi una nota. Ogni modifica registra chi l'ha fatta e quando.",
    success: "Segnalazione aggiornata",
  },
  errors: {
    validation: {
      title: "Dati non validi",
      description: "Controlla i campi e riprova.",
    },
    unauthorized: {
      title: "Accesso non effettuato",
      description: "Accedi per vedere i controlli.",
    },
    forbidden: {
      title: "Accesso negato",
      description:
        "Non hai i permessi per vedere i controlli di questa azienda.",
    },
    notFound: {
      title: "Non trovato",
      description: "La segnalazione non è stata trovata.",
    },
    conflict: {
      title: "Conflitto",
      description:
        "La segnalazione è cambiata nel frattempo. Ricaricala e riprova.",
    },
    network: {
      title: "Errore di rete",
      description: "Il server non è raggiungibile. Riprova.",
    },
    server: {
      title: "Errore del server",
      description: "I controlli sono falliti in modo imprevisto.",
    },
    unknown: {
      title: "Errore imprevisto",
      description: "Si è verificato un errore imprevisto.",
    },
    unsavedChanges: {
      title: "Modifiche non salvate",
      description: "Salva o scarta le modifiche prima di uscire.",
    },
    findingNotFound: "La segnalazione non è stata trovata per questa azienda.",
    invalidPeriod:
      "La data di inizio deve essere uguale o precedente alla data di fine.",
    periodTooLong: "Un controllo copre al massimo 10 anni.",
    noChange: "La segnalazione ha già questo stato.",
    noteRequired: "Scrivi cosa hai verificato.",
    notConfiguredCountry:
      "I controlli non sono ancora configurati per il paese di questa azienda.",
    notConfiguredCurrency:
      "I controlli non sono ancora configurati per la valuta di questa azienda.",
  },
};
