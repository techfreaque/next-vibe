import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    kind: {
      customer: "Contratto cliente",
      vendor: "Contratto fornitore",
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
      open: "Aperta",
      done: "Completata",
      invoiced: "Fatturata",
      cancelled: "Annullata",
    },
    milestoneAction: {
      complete: "Segna come completata",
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
      noticePassed: "Termine di disdetta superato",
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
    search: "Cerca contratti",
    companyId: "Azienda",
    kind: "Tipo",
    status: "Stato",
    needsAction: "Solo contratti su cui decidere",
    needsActionHint:
      "Termine di disdetta entro il periodo di promemoria o già superato.",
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
    reminderDays: "Avvisami (giorni prima del termine)",
    reminderDaysHint:
      "Titolari e amministratori ricevono una notifica questo numero di giorni prima del termine per la disdetta.",
    autoRenew: "Rinnovo tacito",
    autoRenewHint:
      "Senza disdetta il contratto si rinnova per un altro periodo.",
    renewalMonths: "Durata del rinnovo (mesi)",
    currency: "Valuta",
    currencyHint: "Tre lettere, es. EUR. Vuoto = valuta dell'azienda.",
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
    milestones: "Milestone",
    milestoneTitle: "Milestone",
    dueDate: "Scadenza",
    amount: "Importo",
    amountHint: "Importo netto fatturato al raggiungimento della milestone.",
    documents: "Fatture attive e passive",
    revisions: "Cronologia",
    expiry: "Scadenza",
    version: "Versione",
    owner: "Responsabile",
    action: "Azione",
    newEndDate: "Nuova data di scadenza",
    newEndDateHint: "Vuoto = scadenza attuale più la durata del rinnovo.",
    effectiveDate: "Termina il",
    effectiveDateHint: "Vuoto = oggi.",
    note: "Nota",
    noteHint: "Il motivo. Obbligatorio in caso di disdetta.",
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
    show: "Mostra",
    new: "Nuovo contratto",
    open: "Apri",
    empty: "Ancora nessun contratto",
    emptyMessage:
      "Aggiungi il primo contratto e ti avvisiamo prima del termine di disdetta.",
    active: "Contratti in vigore",
    actNow: "Da decidere",
    openEnded: "A tempo indeterminato",
    daysLeft: "{{days}} giorni",
  },
  create: {
    title: "Nuovo contratto",
    titleShort: "Nuovo contratto",
    description:
      "Indica con chi è, quanto dura e cosa è stato concordato. Resta una bozza finché un titolare o un amministratore non lo firma.",
    success: "Bozza di contratto creata",
    submit: "Salva bozza",
    next: "Aprilo per firmarlo e attivarlo.",
    who: "Con chi e per cosa",
    term: "Durata e disdetta",
    money: "Valore e condizioni",
    addPrice: "Aggiungi prezzo",
    addMilestone: "Aggiungi milestone",
    remove: "Rimuovi",
  },
  detail: {
    title: "Contratto",
    titleShort: "Contratto",
    description:
      "Condizioni, prezzi concordati, milestone, fatture collegate e quanto ha reso il contratto.",
    success: "Contratto caricato",
    signed: "Firmato",
    renewsEvery: "Ogni {{months}} mesi",
    noRenewal: "No",
    autoRenewWarning:
      "Se non invii la disdetta entro quella data, si rinnova per un altro periodo.",
    endWarning: "Decidi prima della scadenza se rinnovarlo.",
    noPrices: "Nessun prezzo concordato",
    noPricesHint:
      "Aggiungi i prezzi da Modifica condizioni per far controllare le fatture.",
    noMilestones: "Nessuna milestone",
    noMilestonesHint:
      "Aggiungi consegne o rate di pagamento per tenerle sotto controllo.",
    noDocuments: "Nessuna fattura collegata",
    noDocumentsHint:
      "Collega le fatture attive e passive del contratto per vederne l'utile.",
    overdue: "in ritardo",
    linkBill: "Collega fattura fornitore",
    total: "Totale",
    event: "Cosa è successo",
    by: "Da",
  },
  status: {
    title: "Firma, rinnova o disdici",
    titleShort: "Stato del contratto",
    description:
      "La firma attiva il contratto. Il rinnovo sposta in avanti la scadenza. La disdetta lo chiude con un motivo.",
    success: "Contratto aggiornato",
    submit: "Applica",
  },
  terms: {
    title: "Modifica condizioni",
    titleShort: "Modifica condizioni",
    description:
      "Modifica date, preavviso, valore o prezzi. Per un contratto firmato nasce una nuova versione e la precedente resta in cronologia.",
    success: "Condizioni salvate",
    submit: "Salva condizioni",
    pricesHint:
      "L'elenco sostituisce tutti i prezzi concordati. Rimuovi una riga per eliminare quel prezzo.",
    noteHint: "Cosa è cambiato e perché, es. adeguamento ISTAT.",
  },
  milestoneAdd: {
    title: "Aggiungi milestone",
    titleShort: "Aggiungi milestone",
    description:
      "Una consegna o una rata di pagamento, con importo facoltativo.",
    success: "Milestone aggiunta",
    submit: "Aggiungi milestone",
  },
  milestone: {
    title: "Aggiorna milestone",
    titleShort: "Milestone",
    description:
      "Segnala come completata, fatturala, annullala o riaprila. La fatturazione crea una bozza di fattura per il cliente.",
    actionHint:
      "Crea fattura funziona sui contratti cliente con un importo. Sui contratti fornitore collega invece la fattura del fornitore.",
    success: "Milestone aggiornata",
    submit: "Applica",
    invoiceNumber: "Bozza di fattura",
    invoiceNext: "Controllala in Fatturazione e inviala.",
  },
  documents: {
    title: "Collega una fattura",
    titleShort: "Collega fattura",
    description:
      "I documenti collegati entrano nei ricavi e nei costi del contratto e vengono confrontati con i suoi prezzi.",
    success: "Collegamenti aggiornati",
    submit: "Salva",
    invoiceHint: "Una fattura emessa al cliente di questo contratto.",
    billHint:
      "Una fattura fornitore. Su un contratto cliente conta come costo diretto.",
    milestoneHint: "Facoltativo: la milestone che questo documento fattura.",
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
      "Anche il controllo in Contabilità le elenca, così ognuna può essere verificata e chiusa con una nota.",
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
      "Avvisa i responsabili prima dei termini di disdetta, rinnova i contratti con rinnovo tacito e chiude quelli scaduti. Gira ogni mattina.",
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
      "Nessun contratto ha raggiunto una data di promemoria, rinnovo o scadenza.",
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
      "La nuova scadenza deve essere successiva a quella attuale e non nel passato.",
    alreadyEnded: "Questo contratto è già concluso.",
    reasonRequired: "Scrivi perché il contratto termina.",
    vendorMilestoneBill:
      "Le milestone del fornitore le fattura il fornitore. Collega invece la sua fattura.",
    invoiceNeedsActive: "Firma il contratto prima di fatturare le milestone.",
    milestoneNeedsAmount:
      "Inserisci un importo per la milestone prima di fatturarla.",
    currencyNotInvoiceable: "Non si possono emettere fatture in questa valuta.",
    milestoneNotOpen: "Questa milestone è già fatturata o annullata.",
    milestoneInvoiced:
      "Questa milestone è fatturata. Prima rimuovi il collegamento alla fattura.",
    pickOneDocument: "Scegli una fattura attiva oppure una fattura fornitore.",
    invoiceOnVendorContract:
      "Le fatture attive vanno sui contratti cliente. Qui collega una fattura fornitore.",
    documentNotFound: "Questo documento non appartiene all'azienda.",
    otherPartner: "Questo documento riguarda un altro cliente o fornitore.",
    linkedElsewhere: "Questo documento è già collegato a un altro contratto.",
  },
};
