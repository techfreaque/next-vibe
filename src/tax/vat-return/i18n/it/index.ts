import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { tax: "Fisco", vatReturn: "Dichiarazione IVA" },
  title: "Bozza dichiarazione IVA",
  titleShort: "Bozza IVA",
  description: "Prepara una bozza IVA ed esporta gli importi per controllarli.",
  company: {
    label: "Azienda",
    description: "L'azienda per cui preparare la dichiarazione",
  },
  workflow: {
    filingDue:
      "Presenta la dichiarazione entro il {{date}} secondo il termine ordinario.",
    excludedNotice:
      "Nella bozza mancano {{amount}} di imposta. Controlla i documenti segnalati.",
    openOriginals: "Apri i documenti originali",
    handOver: "Passa registrazioni e documenti (DATEV)",
    documents: "Vedi fatture e documenti",
    adviser: "Per il commercialista",
    overview: "Riepilogo",
    detail: "Dichiarazione e invio",
    scope:
      "Qui vedi i documenti registrati nel periodo. Per alcuni acquisti l’imposta è calcolata a parte. Gli importi esclusi sono contrassegnati.",
    empty: "Nessun documento corrispondente.",
    search: "Cerca per numero di documento",
    more: "Mostra altri documenti",
    file: "Scarica la tabella per il commercialista",
    saved:
      "La tabella è pronta da scaricare. Consegnala al commercialista con i documenti originali e chiarisci le voci segnalate. La dichiarazione è ancora da inviare.",
    draft: "Bozza · controlla l’importo prima di pagare",
    source: "Tipo di documento",
    date: "Data di conteggio",
    tax: "Importo dell’imposta",
    excluded: "Escluso dalla bozza",
    separate: "Imposta calcolata a parte",
    fileTooLarge:
      "La tabella è troppo grande. Scarica la tabella della dichiarazione e controlla i documenti separatamente.",
    reference: "Numero di documento",
    taxBase: "Importo al netto dell’imposta",
    noPayment: "Nulla da pagare",
    periodError: "Scegli un periodo valido.",
  },
  period: {
    label: "Periodo",
    description:
      "Mese o trimestre. Le piccole imprese tedesche possono indicare anche l’anno solare.",
    month: "{{month}} {{year}}",
    quarter: "T{{quarter}} {{year}}",
  },
  disclaimer:
    "Controlla gli importi prima di presentare la dichiarazione sul portale fiscale.",
  summary: "{{company}}, dal {{from}} al {{to}}",
  formats: {
    DE_UST_ANNUAL: "Dichiarazione IVA annuale tedesca",
    SK_DPH: "Prospetto IVA slovacco (modello DPHv25)",
    DE_USTVA: "Dichiarazione IVA tedesca (UStVA)",
    DE_EUR_SMALL_BUSINESS: "Riepilogo EÜR (regime forfettario § 19 UStG)",
    AT_UVA: "Dichiarazione IVA austriaca (U30)",
    AT_EA_SMALL_BUSINESS: "Riepilogo entrate e uscite (§ 6 c. 1 Z 27 UStG)",
    GENERIC_VAT: "Riepilogo IVA per aliquota",
  },
  dueByFormat: {
    DE_UST_ANNUAL:
      "Inserisci i numeri nella dichiarazione IVA annuale su Mein ELSTER. Gli acconti versati vanno ancora tolti.",
    SK_DPH: "Scadenza: il 25 del mese successivo, in via telematica.",
    DE_USTVA: "Scadenza: il 10 del mese successivo tramite ELSTER.",
    DE_EUR_SMALL_BUSINESS:
      "Riepilogo annuale EÜR con la dichiarazione dei redditi.",
    AT_UVA: "Scadenza: il 15 del secondo mese successivo tramite FinanzOnline.",
    AT_EA_SMALL_BUSINESS: "Riepilogo annuale per piccole imprese.",
    GENERIC_VAT: "La scadenza va verificata con l’autorità fiscale locale.",
  },
  smallBusiness: {
    title: "Nessuna dichiarazione IVA richiesta (regime piccole imprese)",
    body: {
      DE_UST_ANNUAL: "",
      SK_DPH: "Questa azienda non è registrata ai fini IVA.",
      DE_USTVA: "Nessuna UStVA periodica richiesta.",
      DE_EUR_SMALL_BUSINESS:
        "L’esenzione del § 19 riguarda le vendite. Dichiara l’IVA dovuta ai sensi del § 13b nei periodi interessati. Il riepilogo EÜR è qui sotto.",
      AT_UVA: "Nessuna UVA periodica richiesta.",
      AT_EA_SMALL_BUSINESS:
        "Questa azienda applica l’esenzione del § 6 c. 1 Z 27 UStG. Qui sotto trovi il riepilogo delle entrate e delle uscite.",
      GENERIC_VAT: "Nessuna dichiarazione IVA richiesta per questo regime.",
    },
  },
  xmlSection: {
    SK_DPH: "Prospetto di controllo (KV DPH)",
    DE_USTVA: "XML ELSTER UStVA",
    DE_EUR_SMALL_BUSINESS: "Esportazione XML",
    AT_UVA: "XML FinanzOnline UVA (U30)",
    AT_EA_SMALL_BUSINESS: "Esportazione XML",
    GENERIC_VAT: "Esportazione XML",
  },
  enums: {
    vatXmlValidation: {
      noXml: "Questo report è disponibile solo in formato CSV.",
      portalUpload:
        "Scarica il file, accedi a Mein ELSTER, apri la dichiarazione IVA periodica (UStVA) e scegli di caricare i dati del modulo. Il portale compila i campi e li controlla. Confronta i numeri e invia la dichiarazione da lì. Prima non è presentata.",
      draftOnly:
        "Puoi scaricare una bozza XML senza convalida per controllarla.",
      unsupportedPeriod:
        "Nessuno schema XML supportato per questo periodo. Usa il modulo previsto per il periodo selezionato.",
      validatorUnavailable:
        "Il servizio di convalida XML non è disponibile. Riprova più tardi.",
      schemaUnavailable:
        "Lo schema XML locale non è disponibile. Riprova più tardi.",
      invalid:
        "Il file XML non è conforme allo schema XSD. Controlla i dati aziendali e le operazioni.",
      valid:
        "Il file XML è conforme allo schema XSD. Controlla gli importi prima dell’invio.",
    },
  },
  headline: {
    title: "In sintesi",
    outputVat: "IVA a debito",
    outputVatHint: "IVA sulle vendite e IVA a debito da inversione contabile",
    inputVat: "IVA a credito",
    inputVatHint: "Detraibile dalle fatture fornitori",
    netDue: "IVA da versare",
    refund: "IVA a rimborso",
  },
  reconciliation: {
    openDocument: "Apri documento",
    hide: "Nascondi",
    show: "Mostra",
    uncheckedHint:
      "Sono stati registrati senza i dati fiscali, ad esempio con un’importazione. Gli importi sono nella dichiarazione. Confronta l’IVA con il documento originale.",
    unchecked: "Non verificabili in automatico: {{count}}",
    differences: "Non tornano: {{count}}",
    allGood: "Tutti i documenti coincidono con la contabilità.",
    title: "Controllo prima dell’invio",
    summary: "Controlla {{affected}} documenti su {{checked}}.",
    empty:
      "Non risultano fatture di vendita o acquisto contabilizzate nel periodo.",
    scope: "L’IVA di ogni fattura viene confrontata con quella registrata.",
    profileUnavailable:
      "Per il Paese dell’azienda manca un profilo IVA specifico.",
    sourceDelta: "Scostamenti sui documenti {{amount}}",
    inputDelta: "Scostamenti IVA sugli acquisti {{amount}}",
    outputDelta: "Scostamenti IVA sulle vendite {{amount}}",
    reversal: "Storno",
    taxDate: "Data fiscale {{date}}",
    line: "Riga {{number}}",
    openJournal: "Apri registrazione",
    document: {
      invoice: "Fattura di vendita",
      creditNote: "Nota di credito",
      bill: "Fattura fornitore",
      expenseReport: "Nota spese",
      supplierCreditNote: "Nota di credito del fornitore",
    },
    reason: {
      sourceAmount: "L’IVA di questa riga non è quantità × prezzo × aliquota.",
      postedAmount:
        "In contabilità c’è un’IVA diversa da quella del documento.",
      unresolvedRate: "Questa aliquota è giusta per il paese e la data?",
      missingHistory: "Con questo documento non sono salvati dati fiscali.",
      missingLines: "Questo documento non ha righe da controllare.",
      sourceTotals: "Le righe non danno il totale del documento.",
      missingPosting: "Questo documento non è ancora registrato.",
      postingLink:
        "Verifica il collegamento tra il documento e la scrittura contabile.",
      postingPeriod:
        "La data di registrazione è fuori dal periodo contabile associato.",
      postingCurrency:
        "La valuta dell’IVA contabilizzata differisce da quella del documento.",
      reversalLink:
        "Verifica il collegamento con la scrittura contabile originale.",
      reverseCharge:
        "Conferma imponibile, aliquota, data o detraibilità per l’inversione contabile.",
      reversalAmount:
        "I movimenti IVA di storno differiscono da quelli originali.",
    },
    amount: {
      source: "Calcolato {{expected}} · Registrato {{actual}}",
      input: "IVA acquisti attesa {{expected}} · Contabilizzata {{actual}}",
      output: "IVA vendite attesa {{expected}} · Contabilizzata {{actual}}",
      review: "Atteso {{expected}} · Registrato {{actual}}",
    },
  },
  xmlValidation: {
    title: "File XML per la presentazione",
    schema: "Schema",
    worksheetOutOfPeriod:
      "Il prospetto segue il modello DPHv25, in vigore da luglio 2025. Verifica quale modulo si applica al periodo selezionato.",
  },
  lines: {
    title: "Righi della dichiarazione",
    line: "Rigo",
    meaning: "Voce",
    rate: "Aliquota",
    form: {
      deKz81: "Vendite imponibili al 19%",
      deKz86: "Vendite imponibili al 7%",
      deKz41: "Cessioni esenti di beni a imprese UE",
      deKz43: "Altre vendite esenti con diritto alla detrazione (esportazioni)",
      deKz21: "Servizi a imprese UE, non imponibili in Germania",
      deKz45: "Altre vendite tassate all'estero (clienti fuori UE, OSS)",
      deKz48: "Vendite esenti senza diritto alla detrazione",
      deKz46: "Servizi da fornitori UE (l'IVA la paghi tu)",
      deKz84: "Altri acquisti con inversione contabile",
      deKz66: "IVA detraibile sulle fatture dei fornitori",
      deKz67: "IVA detraibile sugli acquisti con inversione contabile",
      deKz83: "IVA da versare o a rimborso",
      deKz816: "IVA dell'anno prima di togliere gli acconti",
      deKz846: "Servizi da fornitori UE (l'IVA la paghi tu)",
      deKz877: "Altri acquisti con inversione contabile",
      deZeile74: "Totale IVA da inversione contabile prima degli acconti",
      eurRevenue: "Totale ricavi dell'attività",
      eurExpenses: "Totale costi dell'attività",
      eurResult: "Utile o perdita",
      atKz000: "Importo netto totale di tutte le vendite",
      atKz011: "Esportazioni esenti",
      atKz017: "Cessioni esenti di beni a imprese UE",
      atKz022: "Vendite all'aliquota ordinaria del 20%",
      atKz029: "Vendite all'aliquota ridotta del 10%",
      atKz006: "Vendite all'aliquota ridotta del 13%",
      atKz057: "IVA dovuta sugli acquisti con inversione contabile",
      atKz060: "Totale IVA detraibile",
      atKz095: "IVA da versare o a rimborso",
      outRate: "Vendite imponibili al {{rate}}%",
      outZero: "Vendite ad aliquota zero, esportazioni e vendite esenti",
      reverseCharge: "Acquisti con inversione contabile",
      outTotal: "Totale IVA sulle vendite",
      inputVat: "IVA detraibile",
      netPayable: "IVA da versare",
      netRefundable: "IVA a rimborso",
    },
    base: "Imponibile",
    amount: "Importo",
    r01: "Imponibile al 19 %",
    r02: "IVA al 19 %",
    r01a: "Imponibile al 5 %",
    r02a: "IVA al 5 %",
    r03: "Imponibile al 23 %",
    r04: "IVA al 23 %",
    r09: "Inversione contabile, imponibile al 19 % (l’imposta la versi tu)",
    r10: "IVA da inversione contabile al 19 %",
    r09a: "Imponibile con inversione contabile al 5 %",
    r10a: "IVA da inversione contabile al 5 %",
    r09b: "Imponibile con inversione contabile al 23 %",
    r10b: "IVA da inversione contabile al 23 %",
    r13: "Operazioni esenti",
    r14: "di cui cessioni intracomunitarie di beni (§ 43)",
    r15: "di cui esportazioni (§§ 46, 47)",
    r17: "IVA a debito totale",
    r18: "IVA detratta al 19 %",
    r18a: "IVA detratta al 5 %",
    r19: "IVA detratta al 23 %",
    r20: "di cui fatture nazionali al 19 %",
    r20a: "di cui fatture nazionali al 5 %",
    r21: "di cui fatture nazionali al 23 %",
    r24: "Rettifiche dell'imponibile (note di credito, § 25)",
    r25: "Rettifiche dell'IVA (note di credito, § 25)",
    r28: "Rettifica dell'IVA detratta (§ 53)",
    r32: "IVA da versare",
    r33: "Eccedenza detraibile (rimborso)",
  },
  sections: {
    title: "Prospetto di controllo",
    section: "Sezione",
    count: "Righe",
    A1: "A.1 Fatture emesse a soggetti IVA",
    A2: "A.2 Fatture emesse con inversione contabile nazionale",
    B1: "B.1 Fatture ricevute, l’imposta la versi tu",
    B2: "B.2 Fatture nazionali ricevute con detrazione",
    B31: "B.3.1 Fatture semplificate ricevute (totale)",
    C1: "C.1 Note di credito emesse",
    C2: "C.2 Note di credito ricevute",
    D1: "D.1 Corrispettivi di cassa",
    D2: "D.2 Altre cessioni (clienti senza partita IVA)",
  },
  warnings: {
    direction: {
      sales: "Fatture emesse",
      posSales: "Vendite in cassa",
      creditNotes: "Note di credito",
      purchases: "Fatture fornitori",
      reverseCharge: "Inversione contabile",
      nonDeductible: "Non detraibile",
    },
    noRate: "senza aliquota",
    rowAmounts: "{{net}} netti, {{tax}} di IVA",
    unclassifiedReverseCharge:
      "Verifica l’imponibile in EUR e il Paese del fornitore per {{count}} registrazioni con inversione contabile prima dell’invio.",
    noVatId:
      "L’azienda non ha una partita IVA valida registrata. Inseriscila prima dell’invio.",
    taxNumberState:
      "Il codice fiscale tedesco non corrisponde al Land dell'azienda, oppure manca il Land. Controlla entrambi nei dati dell'azienda, poi creiamo il file per ELSTER.",
    noTaxId:
      "L’azienda non ha un codice fiscale registrato. Inseriscilo prima di esportare.",
    customerVatIds:
      "{{count}} fatture a clienti senza partita IVA sono riportate in D.2.",
    unmappedRates:
      "{{count}} importi hanno un’aliquota senza rigo in questa dichiarazione. Mancano nelle cifre qui sotto.",
    b32Required:
      "L’IVA detratta dalle fatture semplificate ha raggiunto 3.000 EUR. Indicala per fornitore in B.3.2 prima dell’invio.",
    waitingCorrections:
      "Fatture pagate con sconto senza fattura rettificativa: {{count}}. L'IVA torna indietro quando arriva. Inseriscila nella fattura.",
    correctionsWithoutDocument:
      "Rettifiche IVA registrate senza fattura rettificativa: {{count}}. Contano in questa dichiarazione, ma il prospetto di controllo non le elenca.",
    exemptDocuments:
      "{{count}} documenti di vendita sono stati emessi senza IVA con il regime precedente. Registra l'IVA delle vendite passate nel regime IVA dell'azienda, altrimenti qui manca.",
    taxWithoutDocument:
      "Registrazioni con IVA ma senza fattura nel sistema: {{count}}. La loro imposta manca dall'importo qui sopra. Aggiungi la fattura o chiedi al commercialista come dichiararle.",
    missingRates:
      "Manca il cambio per {{count}} mesi di vendite in valuta estera. Non compaiono qui sotto. Carica prima i cambi BCE.",
  },
  actions: {
    downloadValidatedXml: "Scarica XML convalidato",
    downloadPortalXml: "Scarica il file per ELSTER",
    copyPortalXml: "Copia il file per ELSTER",
    downloadDraftXml: "Scarica bozza XML",
    copyValidatedXml: "Copia XML convalidato",
    copyDraftXml: "Copia bozza XML",
    downloadEur: "Scarica il CSV EÜR",
    openFilings: "Apri il registro degli invii",
    openPortal: "Apri {{portal}}",
    downloadXml: "Scarica XML",
    downloadCsv: "Scarica CSV",
    openCompanySettings: "Apri impostazioni azienda",
    showXml: "Mostra XML",
    hideXml: "Nascondi XML",
    copy: "Copia",
    copied: "Copiato",
    copyError: "Copia non riuscita. Seleziona il testo e copialo a mano.",
    openLedgerVat: "Apri IVA contabilizzata",
    openJournal: "Apri libro giornale",
  },
  back: "Indietro",
  loading: "Preparazione della bozza IVA…",
  pickCompany:
    "Scegli un’azienda per preparare la bozza della dichiarazione IVA.",
  empty: "Nessun documento rilevante in questo periodo.",
  errors: {
    validation: {
      title: "Richiesta non valida",
      description: "Scegli un’azienda e un mese o un trimestre valido.",
    },
    unauthorized: {
      title: "Accesso richiesto",
      description: "Accedi per preparare le dichiarazioni IVA.",
    },
    forbidden: {
      title: "Nessun accesso",
      description: "Non fai parte di questa azienda.",
    },
    notFound: {
      title: "Azienda non trovata",
      description: "L'azienda non esiste o non è attiva.",
    },
    conflict: {
      title: "Conflitto",
      description: "I dati sono cambiati durante la preparazione. Riprova.",
    },
    server: {
      title: "Dichiarazione non preparata",
      description:
        "Non è stato possibile preparare la dichiarazione IVA. Riprova.",
    },
    network: {
      title: "Errore di rete",
      description: "Controlla la connessione e riprova.",
    },
    unknown: {
      title: "Errore imprevisto",
      description: "Qualcosa è andato storto. Riprova.",
    },
    unsavedChanges: {
      title: "Modifiche non salvate",
      description: "Salva o annulla prima le modifiche.",
    },
  },
  success: {
    title: "Dichiarazione IVA preparata",
    description: "Righi e file di esportazione riflettono i documenti salvati.",
  },
};
