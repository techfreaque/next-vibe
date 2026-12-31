import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    financeThresholds: "Soglie degli avvisi finanziari",
  },
  supplierBankGap: {
    message:
      "Le ricevute pagate di {{supplier}} da riconciliare sono {{count}}. La più vecchia è del {{since}}.",
    action: "Controlla il collegamento bancario e i movimenti da approvare.",
  },
  alertMail: {
    review: "Controlla saldi e soglie in Finanze.",
    evidence: "Dati diagnostici",
    balance: "Saldo",
    threshold: "Soglia",
    elapsed: "Ore trascorse",
    runway: "Ore residue stimate",
    spend: "Spesa",
    cost: "Costo del fornitore",
    charged: "Incassato dai clienti",
    billed: "Crediti addebitati",
    count: "Pagamenti non completati",
    rate: "Tasso",
    average: "Media giornaliera recente",
    disputes: "Contestazioni",
    refunds: "Rimborsi",
    cancellations: "Disdette",
    cap: "Limite di spesa",
    margin: "Margine netto",
    ownerUsageIncluded: "Di cui utilizzo del proprietario",
    marginCause: "Motivo del mancato raggiungimento dell’obiettivo",
    marginCauses: {
      shownPrice: "Costo superiore al prezzo mostrato",
      paidPrice: "Il prezzo a pagamento non copre il margine obiettivo",
      ledgerMargin: "Utilizzo contabilizzato sotto il margine obiettivo",
      absorbed: "Richieste non riuscite o non addebitate",
      unsettled: "Addebiti del fornitore assenti dal registro",
      unexplained: "Addebiti del portafoglio senza riscontro",
    },
    host: "Host",
    listedCost: "Costo a listino",
    billedCost: "Costo addebitato",
    listPriceSubject:
      "Host che addebitano più del nostro prezzo di listino: {{count}}",
    marginSubject:
      "{{count}} voci sotto il margine netto obiettivo del {{target}}",
    window: "Periodo (UTC)",
    provider: "Fornitore",
    model: "Modello",
    absorbed: "Costo assorbito",
    verify:
      "Prima di cambiare i prezzi, controlla rimborsi, ricariche ed errori addebitati dal fornitore.",
    reconciliation: "Riconciliazione del saldo",
    atCost: "Addebitato al costo",
    ledger: "Costo contabilizzato",
    wallet: "Addebiti sul saldo",
    unexplained: "Differenza senza spiegazione",
    attempts: "Tentativi",
    unavailable: "Impossibile leggere il saldo del fornitore.",
    exhausted:
      "Il fornitore rifiuta le richieste perché la sua quota è esaurita.",
    topUp:
      "Controlla il saldo e il limite della chiave API. Se serve, ricarica il saldo o alza il limite.",
  },
  dailyDigest: {
    unverified: "Ricavi del mese non confermati (in attesa di {{sources}}).",
    net: "Ricavi netti del mese: {{amount}}",
    awaiting: "{{provider}}: in attesa di {{source}}, non conteggiato",
    fallback:
      "{{provider}}: dati di riserva dal registro interno, che può omettere pagamenti. L’API richiede {{key}}.",
    cost: "Costi dei fornitori nel mese: {{amount}}",
    zeroCost:
      "Costi dei fornitori nel mese: {{amount}}. La spesa non è ancora stata misurata.",
    fees: "Commissioni di elaborazione nel mese: {{amount}}",
    refunds:
      "Rimborsi del mese: {{customer}} ai clienti, {{protective}} cautelativi",
    margin:
      "Il margine AI è calcolato sui consumi ed è visibile nel grafico finanziario.",
    spend: "Spesa dei fornitori in 24 ore: {{amount}}",
    missingSpend:
      "Spesa dei fornitori in 24 ore non ancora misurata. Servono due letture del saldo per fornitore.",
    balance: "{{provider}}: restano {{amount}}",
    flat: "{{provider}}: tariffa fissa di {{amount}} al mese inclusa nei costi. Restano {{credits}} crediti del piano.",
    calls:
      "{{provider}}: API non disponibile. Stima basata su {{count}} chiamate fatturate nel registro di utilizzo.",
    native: "{{provider}}: restano {{count}} {{unit}}",
    noBalance: "{{provider}}: saldo non disponibile ({{reason}})",
    neverRun: "mai eseguito",
    cap: "Limite gratuito di oggi: {{used}} / {{limit}} crediti ({{percent}})",
    liability:
      "Passività per crediti: {{credits}} crediti, pari a {{amount}}, in {{holders}} portafogli utenti",
    pool: "Riserva gratuita: restano {{credits}} crediti entro il limite",
    active:
      "Attività in 24 ore: {{users}} utenti con accesso effettuato, {{wallets}} portafogli e {{credits}} crediti spesi",
    noBreaches: "Nessuna soglia superata in 24 ore",
    breaches: "Soglie superate in 24 ore: {{count}}",
    critical: "CRITICO",
    warning: "AVVISO",
    credentials: "credenziali API",
    ledger: "registro pagamenti Whop",
  },
  profit: {
    periodInvalid:
      "Scegli una data di fine uguale o successiva alla data di inizio.",
    periodFrom: "Dal",
    periodTo: "Al",
    run: "Mostra il rendiconto",
    back: "Indietro",
    openFullPl: "Conto economico completo",
    loading: "Caricamento del risultato mensile…",
    selectCompany: "Scegli un’azienda per consultare il risultato mensile.",
    unallocatedRevenue:
      "Ricavi contabilizzati senza attribuzione ai modelli: {{amount}}",
    estimatedCosts: "Costi stimati dei modelli: {{amount}}",
    usageValue:
      "Utilizzo a pagamento valutato ai prezzi di acquisto noti: {{amount}}",
    estimatedMargin: "Margine di utilizzo stimato: {{amount}}",
    marginUnknown:
      "Margine non disponibile. Mancano dati sul finanziamento o sul valore dell’utilizzo.",
    missingPrice:
      "Prezzo di acquisto non confermato per {{credits}} crediti consumati.",
    title: "Conto economico mensile",
    description:
      "Esamina ricavi, costi e risultato netto contabilizzati per mese.",
    revenue: "Ricavi netti",
    expenses: "Costi",
    net: "Utile o perdita netta",
    empty: "In questo mese non sono stati registrati ricavi né costi.",
    areas: "Fonti dei costi",
    signedExpenseAreas:
      "Gli storni e gli altri accrediti riducono i costi. Un totale negativo indica che gli accrediti hanno superato gli addebiti del mese.",
    openLedger: "Vedi le scritture",
    noAccounts: "Nessun movimento.",
    estimatesHint:
      "Stime d’uso in USD per un massimo di {{limit}} modelli dei prestatori associati. Sono esclusi abbonamenti fissi e costi privi di dati d’uso.",
    estimatesEmpty:
      "Non sono disponibili stime dei costi dei modelli per questa selezione.",
    unknownModel: "Modello non identificato",
    paid: "Crediti acquistati: {{amount}}",
    free: "Quota gratuita: {{amount}}",
    gifted: "Crediti in omaggio: {{amount}}",
    unknownFunding: "Finanziamento sconosciuto: {{amount}}",
    missing: "Mancano dati di costo esatti per {{credits}} crediti consumati.",
  },
  suppliers: {
    bankTransaction: "Operazione bancaria",
    bankLoading: "Caricamento dell’operazione bancaria…",
    bankUnavailable: "L’operazione bancaria verificata non è disponibile.",
    previewBankLink: "Verifica il collegamento",
    linkToBankBill: "Collega il documento",
    bankDraftBill: "Fattura da movimento bancario (facoltativa)",
    sponsorshipSource: "Sponsorizzazione del creator",
    confirmSeparateBankBill:
      "Conferma che la spesa è distinta dalle bozze bancarie",
    possibleBankDuplicate:
      "Una fattura derivata dalla banca ha dati simili. Selezionala per collegare il documento o conferma che si tratta di una spesa distinta.",
    monthlyReview: "Anteprima mensile delle fonti",
    monthlyReviewHint:
      "Controlla le letture salvate e i pagamenti anticipati confermati per il mese. Gli intervalli incompleti possono lasciare lacune.",
    counterTotal: "Utilizzo da contatore (USD): {{amount}}",
    estimatedTotal: "Utilizzo stimato (USD): {{amount}}",
    unclassifiedTotal: "Utilizzo con base sconosciuta (USD): {{amount}}",
    readingCoverage:
      "{{readings}} letture, di cui {{missing}} senza costi di intervallo.",
    receiptTotal:
      "Pagamenti anticipati confermati: {{amount}} in {{count}} documenti, di cui {{posted}} contabilizzati.",
    noReceipts:
      "Nessuna ricevuta di pagamento anticipato confermata per questo mese.",
    ledgerPrepaid: "Saldo prepagato contabilizzato",
    estimates: "Costi stimati dei modelli",
    estimatesHint:
      "Le {{limit}} stime d’uso più elevate per i prestatori associati. Sono esclusi gli abbonamenti fissi e i costi privi di dati d’uso.",
    month: "Mese (AAAA-MM)",
    monthly: "Costi mensili contabilizzati",
    noMonthly: "Nessun costo registrato per questo mese.",
    area: {
      referral: "Commissioni di affiliazione",
      provider: "Prestatori",
      processor: "Elaborazione dei pagamenti",
      sponsorship: "Sponsorizzazioni",
      supplier: "Altri giustificativi fornitori",
      unallocated: "Senza attribuzione",
    },
    spendBasis: {
      counter: "Contatore del prestatore",
      "balance-delta": "Stima dalla variazione del saldo",
      "usage-estimate": "Stima dall’utilizzo interno",
    },
    title: "Giustificativi fornitori",
    description:
      "Verifica i saldi dei prestatori e i giustificativi dei fornitori.",
    record: "Registra un giustificativo",
    recordDescription:
      "Controlla il documento prima di creare una fattura fornitore o una registrazione contabile.",
    company: "Società",
    vendor: "Fornitore",
    chooseSupplier: "Scegli un fornitore",
    operation: "Operazione",
    provider: "Prestatore",
    reference: "Riferimento del documento",
    invoiceReference: "Numero della fattura fornitore",
    servicePeriodStart: "Inizio del periodo di servizio (AAAA-MM-GG)",
    servicePeriodEnd: "Fine del periodo di servizio (AAAA-MM-GG)",
    date: "Data contabile (AAAA-MM-GG)",
    gross: "Importo lordo",
    tax: "Imposta confermata",
    currency: "Valuta (EUR, USD o PLN)",
    memo: "Descrizione",
    preview: "Solo anteprima",
    debit: "Conto in Dare",
    credit: "Conto in Avere",
    result: "Esito",
    balances: "Saldi dei prestatori",
    observed: "Saldo rilevato",
    interval: "Ultimo costo per intervallo, base non verificata",
    unavailable: "Non disponibile",
    recent: "Giustificativi recenti",
    noBindings: "Nessun prestatore è associato alla società.",
    noEvidence: "Non è stato registrato alcun giustificativo fornitore.",
    loading: "Caricamento dei giustificativi fornitori…",
    selectCompany:
      "Scegli un’azienda per consultare i giustificativi fornitori.",
    run: "Mostra i giustificativi fornitori",
    previewEvidence: "Visualizza anteprima del giustificativo",
    invalidReasons: {
      referralPayout: "Questa richiesta di pagamento non esiste.",
      vendor: "Scegli un fornitore.",
      payoutRecipient:
        "L'e-mail del fornitore deve coincidere con l'e-mail verificata del beneficiario.",
      binding: "Scegli un fornitore attivo e un servizio da collegare.",
      reference: "Inserisci il riferimento del documento.",
      providerNotBound:
        "Questo servizio non è collegato al fornitore in questa società.",
      servicePeriod:
        "Inserisci inizio e fine del periodo di servizio, prima l'inizio.",
      fields: "Inserisci data, valuta, importo, descrizione e conti.",
      vendorInactive: "Questo fornitore è inattivo.",
      currency: "Usa la valuta aziendale per una registrazione diretta.",
      period: "Nessun periodo contabile aperto copre questa data.",
      accounts:
        "Questi conti non vanno bene: dare su costo o risconto attivo, avere su banca, cassa o risconto attivo.",
      prepaidBalance:
        "Il conto risconti non copre questo importo a questa data.",
      billLine: "Importo e imposta non formano una riga di fattura valida.",
      bankDraft:
        "Una bozza bancaria richiede una riga di fattura e un riferimento fattura.",
      posting:
        "Impossibile registrare la scrittura. Controlla conti e periodo.",
    },
    conflict: "Questo riferimento è già associato a un altro giustificativo.",
    taxHint: "Inserisci 0 se il giustificativo conferma l’assenza di imposte.",
    referralHint:
      "Seleziona il fornitore con l’indirizzo email verificato del beneficiario. Inserisci importo lordo, valuta e imposta dal documento della commissione. La richiesta di pagamento riporta soltanto i crediti.",
    evidenceHint:
      "Usa la ricevuta o l’estratto originale. Il solo saldo del prestatore non basta.",
    openBill: "Apri fattura fornitore",
    openJournal: "Apri registrazione contabile",
    banked:
      "Saldi e costi rilevati servono alla verifica. I costi storici possono essere stimati.",
    kind: {
      processorFee: "Usa la commissione di pagamento verificata",
      fundBill: "Fattura per importo prepagato",
      bind: "Associa un prestatore",
      bill: "Fattura fornitore",
      fund: "Ricarica il saldo prepagato",
      consume: "Usa il saldo prepagato",
      paid: "Registra un costo pagato",
      sponsorship: "Usa un documento di sponsorizzazione",
      referral: "Prepara il documento di commissione",
    },
    outcome: {
      linked: "Documento del fornitore collegato",
      preview: "Anteprima convalidata",
      bound: "Prestatore associato",
      bill: "Bozza della fattura fornitore creata",
      posted: "Scrittura contabilizzata",
      replayed: "Già registrato",
      review:
        "Verifica necessaria. La fonte da sola non documenta il regolamento nella valuta della società né l’imposta.",
    },
  },
  openRouterReconciliation: {
    window: "{{from}} – {{to}} UTC",
    modelDay: "{{day}} · {{model}}",
    title: "Riconciliazione della fatturazione OpenRouter",
    failed: "Impossibile riconciliare l’attività.",
    empty: "Nessuna attività o costo registrato in questo periodo UTC.",
    row: "OpenRouter {{provider}} USD · registro {{ledger}} USD · differenza {{delta}} USD · {{requests}} richieste",
    gap: "Differenza di fatturazione OpenRouter per {{model}} il {{day}} UTC. OpenRouter {{provider}} USD, registro {{ledger}} USD, differenza {{delta}} USD.",
  },
  openUncensoredReconciliation: {
    window: "OpenUncensored del {{day}} (UTC). {{outcome}}",
    balanceGap: "Manca una rilevazione del saldo a mezzanotte UTC.",
    invalidBalance:
      "Non è stato possibile convalidare una rilevazione del saldo a mezzanotte UTC.",
    credentialChanged: "La chiave API è cambiata tra le due rilevazioni.",
    fundingUnresolved:
      "Per questo intervallo mancano conferme su ricariche e rettifiche del saldo.",
    missingAttempts:
      "I dati sui costi dei tentativi mancano o sono incompleti.",
    partialComparison:
      "Il portafoglio ha addebitato {{actual}}. I tentativi registrati sono costati {{recorded}} ({{drift}}). Mancano alcuni costi per verificare la soglia del 5%.",
    withinLimit:
      "Dal saldo sono stati scalati {{actual}}. I tentativi registrati sono costati {{recorded}}. Lo scostamento del {{drift}} rientra nella soglia del 5%.",
    drift:
      "Dal saldo sono stati scalati {{actual}}. I tentativi registrati sono costati {{recorded}}. Lo scostamento del {{drift}} supera la soglia del 5% in valore assoluto.",
    zeroSpend:
      "Nessun addebito sul saldo. I tentativi risultano costati {{recorded}}.",
    readFailed: "Non è stato possibile leggere i dati per la riconciliazione.",
  },
  spendAlert: {
    coveredWithinRounding:
      "Il nostro utilizzo registrato copre l’addebito entro gli arrotondamenti delle ricevute.",
    timingWithinRounding:
      "L’utilizzo registrato e gli addebiti in corso coprono l’importo entro gli arrotondamenti delle ricevute.",
    checkKeyActivity:
      "Controlla nella dashboard del fornitore l’utilizzo di questa chiave nello stesso intervallo e confrontalo con il registro locale.",
    checkWalletActivity:
      "Controlla i movimenti del portafoglio del fornitore nello stesso intervallo e confrontali con il registro locale.",
    debitWindow: "Intervallo del confronto: {{window}}.",
    ledgerEstimate:
      "Costo stimato dal nostro registro di utilizzo: {{amount}}.",
    titleUnexplained: "Spesa del fornitore senza riscontro",
    titleUnverified: "Spesa del fornitore da verificare",
    titleTiming: "Spesa del fornitore con addebiti in corso",
    titleExplained: "Spesa del fornitore dovuta al nostro utilizzo",
    remaining:
      "Il registro locale non giustifica {{amount}} di questo addebito.",
    ledgerUnavailable:
      "Il registro locale non era disponibile. Restano da verificare {{amount}}.",
    timingOnly:
      "L’utilizzo registrato e gli addebiti in corso giustificano l’importo.",
    ourUsage: "Il nostro utilizzo registrato giustifica l’addebito.",
    breakdown:
      "Giustificato dal nostro utilizzo: {{explained}}. Senza riscontro: {{unexplained}}. In corso o fatturato in ritardo: {{timing}}.",
    modelDayBilling:
      "Il fornitore fattura per modello e per giorno UTC. Il portafoglio mostra l’addebito complessivo.",
    sharedKey:
      "Gli ambienti di sviluppo e produzione condividono questa chiave. Il registro riguarda solo questo ambiente.",
    walletScope:
      "Il confronto usa il portafoglio del fornitore e il registro locale. Anche altre chiavi o altri ambienti possono usare lo stesso portafoglio.",
    keyScope:
      "Il confronto usa il contatore della chiave monitorata e il registro di questo ambiente.",
    receiptsExplained:
      "Le ricevute del fornitore spiegano il picco di utilizzo di {{provider}}.",
    receiptCost:
      "Le ricevute del fornitore ammontano a {{cost}} per questo periodo.",
    explained: "Il registro spiega il picco di utilizzo su {{provider}}.",
    unexplained: "Chiave API potenzialmente compromessa su {{provider}}.",
    ledgerAboveProvider:
      "{{provider}} ha addebitato {{spend}}. Il costo registrato è più alto.",
    underRecorded: "Il registro sottostima i costi di {{provider}}.",
    estimateGap:
      "Il fornitore riporta costi superiori di {{gap}} rispetto al registro, che include {{estimated}} di costi stimati.",
    cap: "Spesi {{spend}} in {{hours}} ore ({{rate}}/ora, tetto di {{cap}}/ora).",
    drain:
      "La spesa di {{rate}}/ora è pari a {{ratio}} volte la media recente di {{baseline}}/ora su {{coveredHours}} ore rilevate (soglia: {{limit}} volte).",
    dailyCap:
      "Il {{day}} (UTC) gli addebiti sul portafoglio sono stati di {{spend}}, con un limite giornaliero di {{cap}}.",
    dailyDrain:
      "Il {{day}} (UTC) gli addebiti sul portafoglio sono stati di {{spend}}, pari a {{ratio}} volte la media giornaliera di {{baseline}} calcolata su {{days}} giorni (soglia di {{limit}} volte).",
    ledgerCost:
      "Il registro riporta costi del fornitore pari a {{cost}} in questo periodo.",
    absorbedCost:
      "Di questi, {{cost}} sono tentativi fatturati dal fornitore e non addebitati a nessun utente (a nostro carico).",
    topWallets: "Portafogli con il maggior consumo di crediti: {{wallets}}.",
  },
  category: "Finanza",
  documents: {
    status: "Stato",
    activeFilters: "{{label}} attivi",
    loadFailed: "Impossibile caricare i documenti",
    loadFailedHint: "Ricarica l'elenco.",
    scopeDenied: "Non puoi accedere ai documenti selezionati.",
    retry: "Riprova",
    openAction: "Apri",
    pickAction: "Seleziona",
    pageSingle: "Pagina {{page}} di {{pages}} · {{total}} risultato",
    clearCompany: "Rimuovi filtro azienda",
    clearCustomer: "Rimuovi filtro cliente",
    pageTotals: "Totali · {{currency}}",
    pageDocumentCount: "Documenti in questa pagina: {{count}}",
    search: "Cerca documenti",
    matches: "Documenti trovati ({{count}})",
    emptyTitle: "Nessun documento corrisponde a questi filtri",
    emptyHint: "Modifica la ricerca o i filtri e riprova.",
    allCompanies: "Tutte le aziende a cui hai accesso",
    chooseCompany: "Seleziona un’azienda",
    allCustomers: "Tutti i clienti",
    chooseCustomer: "Seleziona il cliente",
    apply: "Applica filtri",
    clear: "Cancella filtri",
    page: "Pagina {{page}} di {{pages}} · {{total}} risultati",
    previous: "Pagina precedente",
    next: "Pagina successiva",
    select: "Seleziona {{reference}}",
    open: "Apri {{reference}}",
    noReference: "Nessun riferimento",
    invoices: "Fatture clienti",
    bills: "Fatture fornitori",
    estimates: "Preventivi di vendita",
    heading: "Documenti commerciali",
  },
  tags: {
    finance: "finanza",
    vibeSense: "vibe-sense",
  },
  enums: {
    source: {
      stripe: "Stripe",
      nowpayments: "NOWPayments",
      whop: "Whop",
      openrouter: "OpenRouter",
      nanoGpt: "NanoGPT",
      venice: "Venice",
      uncensoredAi: "uncensored.ai",
      gab: "Gab AI",
      freedomGpt: "FreedomGPT",
      modelsLab: "ModelsLab",
      aimlApi: "AI/ML API",
      edenAi: "Eden AI",
      mojeek: "Mojeek",
      yep: "Yep",
      brave: "Brave Search",
      kagi: "Kagi",
      openUncensored: "OpenUncensored",
    },
    provider: {
      all: "Tutti i fornitori",
    },
    eventKind: {
      charge: "Incasso",
      refund: "Rimborso",
      protectiveRefund: "Rimborso preventivo",
      dispute: "Contestazione",
      cancellation: "Cancellazione",
      payout: "Liquidazione",
      fee: "Commissione di pagamento",
    },
    runStatus: {
      ok: "OK",
      skipped: "Saltato",
      failed: "Non riuscito",
    },
    alertType: {
      lowBalance: "Basso saldo prepagato",
      negativeMargin: "Margine negativo",
      thinMargin: "Margine basso",
      balanceDrain: "Consumo del saldo",
      spendSpike: "Picco di spesa",
      refundSpike: "Picco di rimborsi",
      disputeSpike: "Picco di contestazioni",
      cancellationSpike:
        "Aumento delle cessazioni degli abbonamenti a pagamento",
      supplierBankGap: "Ricevute fornitori senza addebito bancario",
      billingGap: "Scostamento di fatturazione",
      checkoutStall: "Pagamenti non completati",
    },
    severity: {
      warning: "Avvertenza",
      critical: "Critica",
    },
    threshold: {
      openrouterAutoTopUpFloorUsd:
        "Soglia di avviso per la ricarica automatica di OpenRouter (USD)",
      openrouterAutoTopUpGraceHours:
        "Tempo di attesa per la ricarica automatica di OpenRouter (ore)",
      uncensoredAiLowBalanceUsd:
        "Saldo minimo delle chiavi API di uncensored.ai (USD)",
      freedomGptLowBalanceCredits:
        "Soglia minima del saldo FreedomGPT (crediti)",
      gabLowBalanceCredits: "Soglia minima del saldo Gab AI (crediti)",
      nanoGptAutoTopUpFloorUsd:
        "Soglia di avviso per la ricarica automatica di NanoGPT (USD)",
      nanoGptAutoTopUpGraceHours:
        "Tempo di attesa per la ricarica automatica di NanoGPT (ore)",
      veniceAutoTopUpFloorUsd:
        "Soglia di avviso per la ricarica automatica di Venice (USD)",
      modelsLabLowBalanceUsd: "Soglia saldo ModelsLab (USD, ricarica manuale)",
      aimlApiAutoTopUpFloorUsd:
        "Soglia di allarme ricarica automatica AI/ML API (USD)",
      aimlApiAutoTopUpGraceHours:
        "Tolleranza ricarica automatica AI/ML API (ore)",
      edenAiLowBalanceUsd: "Soglia saldo Eden AI (USD)",
      mojeekLowBalanceUsd: "Soglia saldo Mojeek (USD)",
      yepLowBalanceUsd: "Soglia saldo Yep (USD)",
      braveLowBalanceUsd: "Soglia saldo Brave Search (USD)",
      kagiLowBalanceUsd: "Soglia saldo Kagi (USD)",
      openUncensoredLowBalanceUsd: "Soglia saldo OpenUncensored (USD)",
      veniceAutoTopUpGraceHours:
        "Tempo di attesa per la ricarica automatica di Venice (ore)",
      marginFloorPct: "Margine minimo (%)",
      drainMultiplier: "Soglia di consumo in multipli della media recente",
      hourlySpendCapUsd: "Limite di spesa oraria per fornitore ($/h)",
      minSpikeUsd: "Spesa minima per rilevare un picco ($)",
      refundRatePct: "Limite di tasso di rimborso (% delle spese)",
      disputeCountDaily: "Contestazioni al giorno",
      cancellationMultiplier:
        "Soglia di cancellazioni in multipli della media recente",
      cancellationMin: "Numero minimo di cancellazioni per rilevare un picco",
      billingGapPct:
        "Scostamento massimo di fatturazione oltre l’importo registrato (%)",
      alertDedupHours: "Intervallo minimo tra avvisi ripetuti (ore)",
      minRevenueUsd: "Ricavi giornalieri minimi per valutare il margine ($)",
      minCostUsd: "Costo giornaliero minimo per valutare il margine ($)",
    },
    scope: {
      all: "Tutto",
      balances: "Solo saldi dei fornitori",
      revenue: "Solo ricavi",
    },
    costCoverage: {
      complete: "Costo completo",
      partial: "Costo parziale",
      none: "Costo sconosciuto",
    },
    metric: {
      stripeRevenue: "Ricavi lordi da Stripe ($)",
      nowpaymentsRevenue: "Ricavi lordi da NOWPayments ($)",
      netRevenue: "Entrate nette ($)",
      refunds: "Rimborsi clienti ($)",
      customerRefundRate: "Quota dei pagamenti rimborsati ai clienti",
      protectiveRefunds: "Rimborsi preventivi ($)",
      upstreamCost: "Spesa dei fornitori rilevata dai saldi ($)",
      internalBilled: "Fatturato agli utenti ($)",
      grossMarginUsd: "Margine lordo ($)",
      grossMarginPct: "Margine lordo (%)",
      providerSpend: "Spese del fornitore ($)",
      providerBalance: "Saldo residuo del fornitore ($)",
      providerBalanceNative:
        "Saldo del fornitore rimanente (crediti del fornitore)",
      providerCost: "Costo del fornitore dai nostri registri ($)",
      costTotal: "Costo fornitori totale ($)",
      costPaid: "Costo fornitori dell’uso a pagamento ($)",
      costFree: "Costo fornitori dell’uso gratuito ($)",
      consumedList: "Crediti consumati a prezzo di listino ($)",
      earned: "Ricavi da crediti acquistati e utilizzati ($)",
      freeList: "Crediti gratuiti consumati a prezzo di listino ($)",
      aiMarginUsd: "Margine IA: ricavi meno costi dei fornitori ($)",
      aiMarginPct: "Margine IA (% dei ricavi)",
      paidMarginUsd: "Margine dell’uso a pagamento ($)",
      paidMarginPct: "Margine dell’uso a pagamento (%)",
      alerts: "Avvisi generati",
    },
  },
  marginGuard: {
    title: "Controllo margine fornitori",
    titleShort: "Controllo margine",
    description:
      "Verifica giornaliera dell'ultimo giorno UTC chiuso: spesa del wallet di ogni fornitore rispetto al nostro registro più i tentativi a nostro carico, e costo registrato di ogni modello rispetto ai crediti addebitati. Avvisa hi@ e thea@ quando qualcosa scende sotto il 30% di margine netto.",
    taskName: "Controllo margine fornitori",
    taskDescription:
      "Ogni giorno: segnala ogni fornitore e modello sotto il 30% di margine netto nell'ultimo giorno UTC chiuso.",
    fields: {
      dryRun: {
        label: "Prova",
        description: "Calcola e mostra, senza inviare email",
      },
    },
    response: {
      windowFrom: "Inizio periodo (UTC)",
      windowTo: "Fine periodo (UTC)",
      providersChecked: "Fornitori verificati",
      modelsChecked: "Modelli verificati",
      belowTarget: "Sotto il 30% netto o sopra il prezzo di listino",
      reconcile: "Quadratura del wallet e costi a nostro carico",
      alertsSent: "Avvisi inviati",
    },
    success: {
      title: "Verifica margine completata",
      description:
        "Fornitori e modelli verificati rispetto all'obiettivo del 30% netto",
    },
  },
  ingest: {
    runway: {
      autoTopUpDue:
        "Il saldo è sotto la soglia di {{amount}} per la ricarica automatica. Verifica se la ricarica è stata accreditata.",
      autoTopUpFailed:
        "L’ultima ricarica automatica non è riuscita. Controlla il metodo di pagamento per le ricariche avviate sotto {{amount}}.",
      balance:
        "Con una spesa di {{rate}} all’ora, il saldo di {{balance}} su {{provider}} durerà circa {{hours}} ore.",
      assigned:
        "Con una spesa di {{rate}} all’ora, il saldo di {{balance}} assegnato alle chiavi API attive su {{provider}} durerà circa {{hours}} ore.",
      unverified:
        "Non è stato possibile verificare il saldo attuale. Controlla il saldo e l’utilizzo recente presso il fornitore.",
      assign:
        "Assegna alla chiave API attiva i {{amount}} disponibili nel portafoglio dell’account.",
      topUp:
        "Ricarica il saldo o individua le richieste che generano la spesa.",
    },
    title: "Sincronizzazione finanziaria",
    titleShort: "Sincronizzazione",
    description:
      "Consulta in sola lettura i ricavi di Stripe, Whop e NOWPayments e i saldi dei fornitori. Calcola il margine giornaliero e genera avvisi senza spostare denaro.",
    task: {
      balancesName: "Sincronizzazione dei saldi dei fornitori",
      revenueName: "Sincronizzazione dei ricavi",
      balances:
        "Ogni 15 minuti rileva i saldi dei fornitori e le spese, segnalando cali anomali e picchi di consumo.",
      revenue:
        "Ogni giorno acquisisce i ricavi da Stripe, Whop e NOWPayments, calcola il margine e segnala rimborsi, contestazioni e margini bassi.",
    },
    fields: {
      scope: {
        label: "Ambito",
        description: "Scegli quali dati acquisire",
      },
      dryRun: {
        label: "Simulazione",
        description:
          "Consulta i dati e calcola i risultati senza salvare né inviare dati",
      },
      windowDays: {
        label: "Periodo dei ricavi (giorni)",
        description:
          "Quanti giorni di ricavi vuoi acquisire di nuovo. Il valore predefinito è 3.",
      },
      backfillFrom: {
        label: "Ricalcola dal (YYYY-MM-DD)",
        description:
          "Ricalcola i ricavi e i riepiloghi giornalieri da questa data UTC alla data finale. La simulazione mostra un’anteprima. Lascia vuoto per un’importazione normale.",
      },
      backfillTo: {
        label: "Ricalcola fino al (YYYY-MM-DD)",
        description:
          "Ultimo giorno da ricalcolare, in UTC. Se lasci il campo vuoto, viene usata la data di oggi.",
      },
    },
    response: {
      dryRun: "Simulazione",
      ranAt: "Data e ora di esecuzione",
      sources: "Fonti",
      days: "Incassi e spese per i fornitori per giorno",
      alertsRaised: "Avvisi generati",
      alertsSuppressed: "Avvisi duplicati omessi",
      alerts: "Avvisi",
    },
    widget: {
      hint: "Consulta solo i nostri conti. Se una fonte è priva di API, la salta e ne registra il motivo.",
      submit: "Avvia sincronizzazione",
      submitting: "Esecuzione in corso...",
      result: "Esito della sincronizzazione",
      resultDry: "Simulazione (nessun dato salvato o inviato)",
      events: "{{count}} righe",
      margin: "Incassi e spesa fornitori al giorno (non è un margine)",
      dayLine: "incassato {{cash}} · spesa fornitori {{cost}}",
      costUnknown: "costo sconosciuto",
      alerts: "Avvisi generati: {{raised}} · omessi: {{suppressed}}",
    },
  },
  status: {
    title: "Finanza",
    titleShort: "Costi e margine",
    description:
      "Confronta i ricavi con i costi dei fornitori. Consulta saldi, margini, avvisi e soglie.",
    response: {
      lastIngestAt: "Ultimo tentativo di sincronizzazione",
      lastSuccessfulIngestAt: "Ultima sincronizzazione riuscita",
      asOf: "Data e ora della verifica",
      sources: "Fonti",
      week: "Ultimi 7 giorni",
      days: "Margine IA e incassi per giorno",
      alerts: "Avvisi recenti",
      thresholds: "Soglie",
      quotaRoutes: "Percorsi soggetti alla quota del piano",
    },
    widget: {
      back: "Indietro",
      title: "Finanza",
      refresh: "Aggiorna",
      runIngest: "Avvia sincronizzazione",
      loading: "Caricamento in corso...",
      lastIngest: "Ultimo tentativo di sincronizzazione: {{when}}",
      lastSuccessful: "Ultima sincronizzazione riuscita: {{when}}",
      snapshot: "Ultimo saldo rilevato: {{when}}",
      stale: "Rilevazione non aggiornata",
      noBalance: "Nessun saldo riportato",
      noSources: "Nessuna fonte finanziaria ha segnalato i dati.",
      never: "mai",
      neverRun: "Mai eseguita.",
      margin: {
        title: "Margine IA (ultimi 7 giorni)",
        earned: "Ricavi da crediti acquistati e utilizzati",
        cost: "Costo fornitori",
        margin: "Margine IA",
        pct: "Margine IA %",
        paidPct: "Margine dell’uso a pagamento %",
        basis:
          "I ricavi si calcolano sui crediti a pagamento utilizzati, al prezzo d’acquisto. I costi dei fornitori coprono tutto l’utilizzo, compresi {{free}} di crediti gratuiti a prezzo di listino.",
        cash: "Incassi netti: {{net}}, commissioni di pagamento {{fees}}. Flusso di cassa, mai sottratto dal costo fornitori.",
        cashDay: "incassato {{net}}",
        empty: "Nessun uso negli ultimi 7 giorni.",
        missingPct: "Nessun ricavo",
      },
      quota: {
        title: "Ritmo della quota del piano",
        usage:
          "{{provider}}: {{used}} crediti su {{plan}} usati questo mese. Limite di ritmo {{pace}}, riserva {{reserve}}.",
        open: "Aperta: le rotte dei modelli di punta usano i crediti del piano",
        pace: "In pausa: in anticipo sul ritmo mensile, si riapre col passare del mese",
        exhausted: "Chiusa: resta solo la riserva",
        stale: "Chiusa: la lettura del piano è obsoleta",
        noReading: "Chiusa: ancora nessuna lettura del piano",
        other: "Chiusa",
        burn: "Consumo di fine mese: il limite di ritmo sale fino alla riserva",
        resets: "I crediti scadono {{when}}",
      },
      providers: {
        title: "Saldi dei fornitori",
        lastSpend: "Spesa dall’ultima rilevazione: {{amount}}",
        lastSpendEstimate: "Spesa stimata dall'ultima lettura: {{amount}}",
        previousDaySpend: "Addebiti API del giorno {{day}} (UTC): {{amount}}",
        lastNativeSpend:
          "Addebiti API fino all’ultima ora completa: {{amount}}",
        noSpend: "Nessuna spesa misurata ancora",
      },
      revenue: {
        title: "Fonti delle entrate",
        fallback: "Dati sostitutivi: registri interni",
      },
      alerts: {
        title: "Avvisi recenti",
        empty: "Nessun avviso registrato",
      },
      thresholds: {
        title: "Soglie",
        hint: "Si applicano i valori predefiniti finché non li modifichi. Lo stesso avviso può ripetersi al massimo una volta per intervallo.",
        custom: "Personalizzato",
        default: "Predefinito",
        edit: "Modifica",
      },
    },
  },
  thresholds: {
    title: "Imposta soglia di avviso",
    titleShort: "Imposta soglia",
    description:
      "Modifica la soglia di un avviso. Se disattivi il valore personalizzato, si applica quello predefinito.",
    fields: {
      key: { label: "Soglia", description: "Scegli il limite da modificare" },
      value: { label: "Valore", description: "Il nuovo limite" },
      enabled: {
        label: "Usa questo valore",
        description: "Se lo disattivi, si applica il valore predefinito",
      },
      note: {
        label: "Nota",
        description: "Perché questo limite",
        placeholder:
          "Per esempio, sono previsti rimborsi nella settimana del lancio",
      },
    },
    response: { key: "Soglia salvata" },
    widget: {
      back: "Indietro",
      hint: "Le modifiche si applicano alla prossima sincronizzazione.",
    },
  },
  series: {
    title: "Serie storiche finanziarie",
    titleShort: "Finanza",
    description:
      "Segui nel tempo i ricavi per gestore di pagamenti, i ricavi netti, i costi dei fornitori, il margine, i saldi e gli avvisi.",
    fields: {
      resolution: {
        label: "Risoluzione",
        description: "Durata di ciascun intervallo",
      },
      range: {
        label: "Periodo",
        description: "Intervallo di tempo da consultare",
      },
      lookback: {
        label: "Dati precedenti",
        description:
          "Intervalli di dati prima del periodo selezionato, usati per il calcolo",
      },
      metric: {
        label: "Indicatore",
        description: "Scegli la serie da rappresentare",
      },
      provider: {
        label: "Fornitore",
        description: "Filtra spesa e saldo per fornitore",
      },
      costProvider: {
        label: "Fornitore a cui attribuire il costo",
        description:
          "ID del fornitore API per il costo, ad es. openrouter, nano-gpt o unattributed",
      },
      result: {
        label: "Serie",
        description: "Serie storica dei dati finanziari",
      },
      meta: { label: "Meta", description: "metadati di esecuzione" },
    },
  },
  errors: {
    validation: {
      title: "Dati non validi",
      description: "Controlla i campi evidenziati",
    },
    unauthorized: {
      title: "Accesso non effettuato",
      description: "Accedi come amministratore",
    },
    forbidden: {
      title: "Solo per amministratori",
      description:
        "Per usare gli strumenti finanziari servono i permessi di amministratore",
    },
    notFound: {
      title: "Account o sessione non trovati",
      description: "Questa voce non esiste",
    },
    conflict: {
      title: "Conflitto",
      description: "La voce è stata modificata. Ricaricala e riprova.",
    },
    server: {
      title: "Errore del server",
      description: "Non è possibile completare la richiesta",
    },
    network: {
      title: "Errore di rete",
      description: "Richiesta non ha raggiunto il server",
    },
    unknown: {
      title: "Errore sconosciuto",
      description: "Si è verificato un errore imprevisto",
    },
    unsavedChanges: {
      title: "Modifiche non salvate",
      description: "Salvare o scartare le modifiche prima",
    },
    invalidThreshold: "Una soglia richiede un numero non negativo",
    ingestFailed: "Sincronizzazione finanziaria non riuscita: {{error}}",
    backfill: {
      invalidRange:
        "Inserisci una data di inizio valida, uguale o precedente alla data di fine (YYYY-MM-DD).",
      tooWide: "Puoi ricalcolare al massimo {{max}} giorni per volta.",
    },
  },
  success: {
    title: "Fatto",
    description: "Salvataggio",
  },
};
