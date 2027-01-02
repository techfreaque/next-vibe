import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    profitabilityContracts: "Utile per contratto",
    profitabilityMargin: "Margine sui contratti",
    profitabilityCost: "Costo dei contratti",
    profitabilityRevenue: "Ricavi da contratti",
    priceCheckDifferences: "Fatture diverse dal contratto",
    priceCheckAudit: "Stato dei prezzi di contratto",
  },
  figures: {
    title: "Dati dei contratti",
    monthlyOutgoingCosts: "Costi mensili dei fornitori",
    monthlyScope:
      "I totali riguardano tutta la tua azienda. La ricerca e i filtri non li modificano.",
    description:
      "Impegni mensili verso i fornitori nella valuta di ogni contratto. I contratti attivi e le bozze sono separati. I contratti conclusi sono esclusi.",
    active: "Contratti attivi",
    draft: "Bozze di contratto",
    activeMissing: "Attivi senza importo",
    draftMissing: "Bozze senza importo",
    range: "Periodo",
  },
  enums: {
    kind: {
      customer: "Contratto con un cliente",
      vendor: "Contratto con un fornitore",
    },
    status: {
      draft: "Bozza",
      active: "In vigore",
      expired: "Scaduto",
      terminated: "Disdetto",
    },
    action: {
      activate: "Firma e attiva",
      renew: "Rinnova",
      terminate: "Disdici",
    },
    milestoneStatus: {
      open: "Aperto",
      done: "Raggiunto",
      invoiced: "Fatturato",
      cancelled: "Annullato",
    },
    milestoneAction: {
      complete: "Segna come raggiunto",
      invoice: "Crea fattura",
      cancel: "Annulla",
      reopen: "Riapri",
    },
    documentType: {
      invoice: "Fattura",
      bill: "Fattura fornitore",
    },
    documentState: {
      draft: "Bozza",
      open: "Aperta",
      paid: "Pagata",
      disputed: "Contestata",
      cancelled: "Annullata",
    },
    expiry: {
      openEnded: "A tempo indeterminato",
      running: "In corso",
      actNow: "Decidi ora",
      noticePassed: "Termine per la disdetta scaduto",
      ended: "Concluso",
    },
    deviation: {
      above: "Sopra il prezzo contrattuale",
      below: "Sotto il prezzo contrattuale",
      notInContract: "Non previsto dal contratto",
    },
  },
  tags: {
    contracts: "contratti",
  },
  revisions: {
    created: "Bozza di contratto creata",
    activated: "Firmato e attivato",
    termsChanged: "Condizioni o prezzi modificati",
    renewed: "Rinnovato",
    autoRenewed: "Rinnovato tacitamente",
    expired: "Scaduto",
    terminated: "Disdetto",
  },
  fields: {
    monthlyAmount: "Importo mensile",
    search: "Cerca contratti",
    companyId: "Azienda",
    kind: "Tipo",
    status: "Stato",
    needsAction: "Solo contratti da esaminare",
    needsActionHint: "Il termine per la disdetta è vicino o è già scaduto.",
    contracts: "Contratti",
    contractNumber: "Numero",
    title: "Titolo",
    titlePlaceholder: "es. Hosting e assistenza 2027",
    partner: "Cliente o fornitore",
    partnerHint: "Il contatto con cui è stipulato il contratto.",
    project: "Progetto",
    projectHint:
      "Facoltativo. Ore, costi e fatture del progetto rientrano in questo contratto.",
    startDate: "Data di inizio",
    endDate: "Data di scadenza",
    endDateHint: "Lascia vuoto per un contratto a tempo indeterminato.",
    openEnded: "A tempo indeterminato",
    datePlaceholder: "YYYY-MM-DD",
    noticeDays: "Preavviso di disdetta (giorni)",
    noticeDaysHint:
      "Quanti giorni prima della scadenza va inviata al più tardi la disdetta.",
    noticeDeadline: "Termine per la disdetta",
    reminderDays: "Avvisami (giorni prima del termine per la disdetta)",
    reminderDaysHint:
      "I titolari e gli amministratori riceveranno l'avviso con questo anticipo.",
    autoRenew: "Rinnovo tacito",
    autoRenewHint:
      "Senza disdetta il contratto si rinnova per un altro periodo.",
    renewalMonths: "Durata del rinnovo (mesi)",
    currency: "Valuta",
    currencyHint: "Lascia vuoto per usare la valuta dell'azienda.",
    totalValue: "Valore del contratto",
    totalValueHint:
      "Importo totale concordato per l'intera durata, se previsto.",
    tolerance: "Tolleranza sui prezzi (%)",
    toleranceHint:
      "I prezzi in fattura che restano entro questo margine dal prezzo concordato non vengono segnalati.",
    terms: "Condizioni",
    termsHint:
      "Clausole principali: oggetto, livelli di servizio, termini di pagamento.",
    prices: "Prezzi concordati",
    item: "Voce",
    unit: "Unità",
    unitPrice: "Prezzo unitario",
    product: "Prodotto",
    milestones: "Traguardi",
    milestoneTitle: "Traguardo",
    dueDate: "Scadenza",
    amount: "Importo",
    amountHint: "Importo netto da fatturare al raggiungimento del traguardo.",
    documents: "Fatture attive e passive",
    revisions: "Cronologia",
    expiry: "Scadenza",
    version: "Versione",
    owner: "Responsabile",
    action: "Azione",
    newEndDate: "Nuova data di scadenza",
    newEndDateHint:
      "Lascia vuoto per aggiungere il periodo di rinnovo alla scadenza attuale.",
    effectiveDate: "Termina il",
    effectiveDateHint: "Senza data il contratto termina oggi.",
    note: "Nota",
    noteHint: "Indica il motivo se vuoi disdire il contratto.",
    taxRate: "Aliquota IVA (%)",
    taxRateHint: "Vuoto = aliquota ordinaria del tuo paese.",
    invoice: "Fattura",
    bill: "Fattura fornitore",
    from: "Dal",
    to: "Al",
  },
  list: {
    title: "Contratti",
    titleShort: "Contratti",
    description:
      "Tutti i contratti con clienti e fornitori, con scadenza, termine di disdetta e valore.",
    success: "Contratti caricati",
    new: "Nuovo contratto",
    open: "Apri",
    empty: "Ancora nessun contratto",
    emptyMessage:
      "Aggiungi il primo contratto e ti avvisiamo prima del termine di disdetta.",
    active: "Contratti in vigore",
    actNow: "Da esaminare",
    noticeBy: "Disdetta entro il {{date}}",
    openEnded: "A tempo indeterminato",
    customers: "Con clienti",
    suppliers: "Con fornitori",
  },
  create: {
    moreDetails: "Altri dati del contratto",
    draftSaved: "Contratto salvato come bozza",
    openContract: "Apri il contratto",
    noDeadline:
      "Senza una data di fine non c’è un ultimo giorno per dare disdetta.",
    savedAmount: "Importo mensile: {{amount}}.",
    savedDeadline: "Dai disdetta entro il {{date}}.",
    title: "Nuovo contratto",
    titleShort: "Nuovo contratto",
    description:
      "Indica la controparte, la durata del contratto e le condizioni concordate. Il contratto resta in bozza finché non lo firma un titolare o un amministratore.",
    success: "Bozza di contratto creata",
    submit: "Salva bozza",
    next: "Aprilo per firmarlo e attivarlo.",
    who: "Parti e oggetto del contratto",
    term: "Durata e disdetta",
    money: "Valore e condizioni",
    addPrice: "Aggiungi prezzo",
    addMilestone: "Aggiungi traguardo",
    remove: "Rimuovi",
  },
  detail: {
    title: "Contratto",
    titleShort: "Contratto",
    description:
      "Consulta condizioni, prezzi concordati, traguardi, fatture collegate e redditività del contratto.",
    success: "Contratto caricato",
    signed: "Firmato",
    renewsEvery: "Ogni {{months}} mesi",
    noRenewal: "No",
    autoRenewWarning:
      "Se non invii la disdetta entro quella data, si rinnova per un altro periodo.",
    endWarning: "Decidi prima della scadenza se rinnovarlo.",
    noPricesHint:
      "Inserisci i prezzi concordati in «Modifica condizioni» per verificare che corrispondano a quelli in fattura.",
    noMilestonesHint:
      "Aggiungi le consegne e le rate di pagamento che vuoi seguire.",
    noDocumentsHint:
      "Collega le fatture attive e passive del contratto per vederne l'utile.",
    overdue: "scaduto",
    linkBill: "Collega fattura fornitore",
    total: "Totale",
    customer: "Cliente",
    supplier: "Fornitore",
    result: "Risultato",
  },
  status: {
    monthly: "{{amount}} al mese",
    cancelUntil:
      "Disdetta possibile fino al {{deadline}}, termina il {{date}}.",
    endsOn: "Termina il {{date}}.",
    title: "Firma, rinnova o disdici",
    terminated: "«{{title}}» è disdetto e termina il {{date}}.",
    renewed: "«{{title}}» ora vale fino al {{date}}.",
    activated: "«{{title}}» è firmato e attivo.",
    titleShort: "Stato del contratto",
    description:
      "Firma il contratto per attivarlo, rinnova per prorogarne la scadenza o indica il motivo della disdetta.",
    success: "Contratto aggiornato",
    submit: "Applica",
  },
  terms: {
    title: "Modifica condizioni",
    titleShort: "Modifica condizioni",
    description:
      "Modifica date, preavviso, valore o prezzi. Se il contratto è già firmato, si crea una nuova versione e la precedente resta nella cronologia.",
    success: "Condizioni salvate",
    submit: "Salva condizioni",
    pricesHint:
      "L'elenco sostituisce tutti i prezzi concordati. Rimuovi una riga per eliminare quel prezzo.",
    noteHint: "Cosa è cambiato e perché, es. adeguamento ISTAT.",
  },
  milestoneAdd: {
    title: "Aggiungi traguardo",
    titleShort: "Aggiungi traguardo",
    description:
      "Una consegna o una rata di pagamento, con importo facoltativo.",
    success: "Traguardo aggiunto",
    submit: "Aggiungi traguardo",
  },
  milestone: {
    title: "Aggiorna traguardo",
    titleShort: "Traguardo",
    description:
      "Segna il traguardo come raggiunto, fatturalo, annullalo o riaprilo. Quando lo fatturi, si crea una bozza per il cliente.",
    actionHint:
      "Se hai indicato un importo e il contratto è con un cliente, puoi creare una fattura. Se è con un fornitore, collega la sua fattura.",
    success: "Traguardo aggiornato",
    submit: "Applica",
    invoiceNumber: "Bozza di fattura",
    invoiceNext: "Controlla la bozza in Fatturazione e inviala.",
  },
  documents: {
    title: "Collega una fattura",
    titleShort: "Collega fattura",
    description:
      "I documenti collegati concorrono al calcolo di ricavi e costi e alla verifica dei prezzi concordati.",
    success: "Collegamenti aggiornati",
    submit: "Salva",
    invoiceHint: "Una fattura emessa al cliente di questo contratto.",
    billHint:
      "Su un contratto con un cliente, la fattura fornitore è un costo diretto.",
    milestoneHint:
      "Se la fattura si riferisce a un traguardo, selezionalo qui.",
    unlink: "Rimuovi collegamento",
    linkedCount: "Documenti collegati",
  },
  profitability: {
    title: "Redditività dei contratti",
    titleShort: "Redditività",
    description:
      "Ricavi, costi e margine per contratto nella valuta dell'azienda. I ricavi sono le fatture aperte e pagate meno le note di credito; i costi sono le fatture fornitore collegate più le ore registrate sul progetto collegato.",
    success: "Redditività calcolata",
    revenue: "Ricavi",
    cost: "Costi",
    billCost: "Fatture fornitore",
    labourCost: "Ore",
    margin: "Margine",
    marginRate: "Margine %",
    remaining: "Valore ancora da fatturare",
    emptyMessage: "Nessun contratto corrisponde al filtro.",
    incomplete: "Mancano alcuni dati",
    incompleteDetail:
      "{{documents}} documenti in valuta estera non hanno un cambio registrato e {{hours}} ore non hanno un costo orario. Sono esclusi dal calcolo.",
  },
  priceCheck: {
    title: "Controllo prezzi contrattuali",
    titleShort: "Controllo prezzi",
    description:
      "Righe di fattura con un prezzo diverso da quello del contratto. Controlla i documenti collegati e gli altri documenti della controparte nel periodo di validità del contratto.",
    success: "Prezzi controllati",
    overpaid: "Fornitori sopra il prezzo contrattuale",
    underbilled: "Clienti sotto il prezzo contrattuale",
    differences: "Differenze di prezzo",
    empty: "Nessuna differenza di prezzo",
    emptyMessage: "Ogni riga controllata corrisponde al prezzo concordato.",
    auditHint:
      "Puoi controllare questi scostamenti anche in Contabilità e chiuderli uno alla volta con una nota.",
    document: "Documento",
    date: "Data",
    deviation: "Differenza",
    agreed: "Concordato",
    billed: "Fatturato",
    ratio: "Scostamento",
    impact: "Impatto",
    notLinked: "non collegato",
  },
  expiry: {
    title: "Scadenze dei contratti",
    titleShort: "Scadenze",
    description:
      "Ogni mattina il sistema invia ai responsabili i promemoria per le disdette, proroga i contratti a rinnovo tacito e chiude quelli scaduti.",
    taskDescription:
      "Ogni giorno: promemoria prima dei termini di disdetta, rinnovo o scadenza dei contratti.",
    success: "Controllo scadenze completato",
    submit: "Esegui ora",
    companyHint: "Vuoto = tutte le aziende.",
    asOf: "Alla data",
    asOfHint: "Vuoto = oggi.",
    dryRun: "Simulazione",
    dryRunHint: "Mostra cosa succederebbe senza modificare nulla.",
    checked: "Contratti controllati",
    reminded: "Promemoria",
    renewed: "Rinnovati",
    expired: "Scaduti",
    notifications: "Notifiche inviate",
    steps: "Risultato",
    nothing: "Nessuna scadenza",
    nothingHint:
      "Nessun contratto richiede promemoria, rinnovo o chiusura alla data selezionata.",
    outcome: {
      remind: "Promemoria inviato",
      renew: "Rinnovato",
      expire: "Scaduto",
    },
  },
  errors: {
    validation: {
      title: "Controlla i dati",
      description: "Alcuni valori mancano o non sono validi.",
    },
    network: {
      title: "Errore di rete",
      description: "Server non raggiungibile. Riprova.",
    },
    unauthorized: {
      title: "Accesso richiesto",
      description: "Accedi per lavorare sui contratti.",
    },
    forbidden: {
      title: "Accesso negato",
      description: "Il tuo ruolo in questa azienda non lo consente.",
    },
    notFound: {
      title: "Non trovato",
      description:
        "Questo contratto non esiste o appartiene a un'altra azienda.",
    },
    server: {
      title: "Errore del server",
      description: "Qualcosa è andato storto da parte nostra. Riprova.",
    },
    unknown: {
      title: "Errore imprevisto",
      description: "È successo qualcosa di imprevisto. Riprova.",
    },
    unsavedChanges: {
      title: "Modifiche non salvate",
      description: "Prima salva o annulla le modifiche.",
    },
    conflict: {
      title: "Non è possibile ora",
      description:
        "Nel frattempo il contratto è stato modificato. Ricarica e riprova.",
    },
    endBeforeStart: "La data di scadenza è precedente alla data di inizio.",
    renewalNeedsEnd:
      "Il rinnovo tacito richiede una data di scadenza e una durata del rinnovo in mesi.",
    partnerNotFound: "Questo contatto non appartiene all'azienda.",
    projectNotFound: "Questo progetto non appartiene all'azienda.",
    signRole:
      "Solo titolari e amministratori possono firmare, rinnovare, disdire o modificare condizioni già firmate.",
    onlyDraftActivates: "Si può firmare solo una bozza.",
    endPassed: "La scadenza è già passata. Prima modifica le condizioni.",
    onlyRunningRenews:
      "Si possono rinnovare solo contratti in vigore o scaduti.",
    openEndedRenew: "Un contratto a tempo indeterminato non va rinnovato.",
    newEndTooEarly:
      "Scegli una nuova scadenza successiva a quella attuale e che non sia già trascorsa.",
    alreadyEnded: "Questo contratto è già concluso.",
    reasonRequired: "Scrivi perché il contratto termina.",
    vendorMilestoneBill:
      "Collega la fattura fornitore relativa a questo traguardo.",
    invoiceNeedsActive: "Firma il contratto prima di fatturare i traguardi.",
    milestoneNeedsAmount: "Indica l'importo del traguardo prima di fatturarlo.",
    currencyNotInvoiceable: "Non si possono emettere fatture in questa valuta.",
    milestoneNotOpen: "Questo traguardo è già fatturato o annullato.",
    milestoneInvoiced:
      "Questo traguardo è già fatturato. Scollega prima la fattura.",
    pickOneDocument: "Scegli una fattura attiva oppure una fattura fornitore.",
    invoiceOnVendorContract:
      "Per questo contratto, collega una fattura fornitore. Le fatture attive si collegano ai contratti con i clienti.",
    documentNotFound: "Questo documento non appartiene all'azienda.",
    otherPartner: "Questo documento riguarda un altro cliente o fornitore.",
    linkedElsewhere: "Questo documento è già collegato a un altro contratto.",
  },
};
