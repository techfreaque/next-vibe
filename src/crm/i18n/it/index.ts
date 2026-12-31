import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    lostCount: "Trattative perse",
    wonCount: "Trattative vinte",
  },
  category: "CRM",
  inquiry: {
    home: "Potenziali clienti",
    newInquiry: "Registra una richiesta",
    saveInquiry: "Salva la richiesta",
    inquirySaved: "Richiesta salvata",
    inquiryNext: "Apri la richiesta per programmare la prossima chiamata.",
    scheduleCall: "Programma una chiamata",
    tomorrow: "Domani",
    recordCall: "Annota la telefonata",
    callNote: "Di cosa avete parlato?",
    callNoteExample: "Ad esempio: vuole sapere quanto costano 20 sedie.",
    nextCall: "Prossima telefonata",
    nextCallHint: "Lascia vuoto se non serve richiamare.",
    callSaved: "Telefonata annotata",
    callDate: "Prossima telefonata il {{date}}.",
    noNextCall: "Non ci sono altre telefonate in programma.",
    todayCalls: "Da chiamare oggi",
    allInquiries: "Tutte le richieste",
    allActivities: "Tutte le attività",
    filters: "Filtra il riepilogo",
    possibleSalesHint:
      "Somma degli importi stimati di tutte le richieste aperte.",
    likelySalesHint:
      "Ogni importo pesa in base alla probabilità che venga accettato.",
    openInquiries: "Richieste aperte",
  },
  tags: {
    crm: "CRM",
    pipeline: "Pipeline",
    opportunity: "Opportunità",
    activity: "Attività",
    stage: "Fase",
    report: "Report",
  },
  enums: {
    opportunityStatus: {
      open: "Aperta",
      won: "Vinta",
      lost: "Persa",
    },
    activityKind: {
      call: "Telefonata",
      email: "Email",
      meeting: "Incontro",
      todo: "Da fare",
    },
    activityDue: {
      overdue: "Scaduta",
      today: "In scadenza oggi",
      week: "In scadenza questa settimana",
    },
  },
  stages: {
    new: "Nuova",
    qualified: "Qualificata",
    proposal: "Preventivo inviato",
    negotiation: "Trattativa",
    won: "Vinta",
  },
  errors: {
    validation: {
      title: "Controlla i dati inseriti",
      description: "Alcuni valori mancano o sono fuori dai limiti.",
    },
    unauthorized: {
      title: "Accesso richiesto",
      description: "Accedi per lavorare sulla pipeline.",
    },
    forbidden: {
      title: "Accesso negato",
      description: "Il tuo ruolo in questa azienda non ti consente di farlo.",
    },
    notFound: {
      title: "Opportunità non trovata",
      description: "L'opportunità non esiste o appartiene a un'altra azienda.",
    },
    conflict: {
      title: "Al momento non è possibile",
      description:
        "La scheda è stata modificata nel frattempo. Ricaricala e riprova.",
    },
    server: {
      title: "Errore del server",
      description: "Impossibile salvare la modifica. Riprova.",
    },
    unknown: {
      title: "Errore imprevisto",
      description: "Qualcosa è andato storto. Riprova.",
    },
    network: {
      title: "Nessuna connessione",
      description: "Controlla la connessione e riprova.",
    },
    unsavedChanges: {
      title: "Modifiche non salvate",
      description: "Prima salva o scarta le modifiche.",
    },
    noCompany: "Prima crei un'azienda o ne entri a far parte.",
    stageNotFound: "La fase non esiste o appartiene a un'altra azienda.",
    activityNotFound: "L'attività non esiste o appartiene a un'altra azienda.",
    stageInUse:
      "In questa fase ci sono ancora opportunità aperte. Prima le sposti in un'altra fase.",
    lastStage: "La pipeline deve avere almeno una fase attiva.",
    reorderMismatch: "Indichi ogni fase attiva una sola volta.",
    stageNameRequired: "Dia un nome alla fase.",
    invalidReference:
      "Fase, commerciale o contatto non appartengono a questa azienda.",
    lostReasonRequired: "Indichi perché l'opportunità è stata persa.",
    notOpen: "Per spostare un'opportunità chiusa, riaprila prima.",
    alreadyOpen: "L'opportunità è già aperta.",
    alreadyWon: "L'opportunità è già vinta.",
    alreadyLost: "L'opportunità è già segnata come persa.",
    quoteExists: "Questa opportunità ha già un preventivo.",
    quoteNeedsCustomer:
      "Per fare un preventivo ti serve un cliente. Inserisci prima un'azienda, un referente o un indirizzo email.",
    alreadyDone: "Questa attività è già completata.",
    invalidPeriod:
      "La data di inizio deve essere uguale o precedente alla data di fine.",
  },
  fields: {
    companyId: {
      label: "Azienda",
      description: "L'azienda di cui gestisce la pipeline.",
      placeholder: "Scegli un'azienda",
    },
    search: {
      label: "Cerca",
      description: "Trattativa, cliente o importo",
      placeholder: "Trattativa, cliente o importo",
    },
    activitySearch: {
      description: "Cerca un’attività per oggetto, trattativa o nota.",
      placeholder: "Attività, trattativa o nota",
    },
    stageId: {
      first: "Prima fase",
      label: "Fase",
      description: "Fase della pipeline.",
      placeholder: "Scegli una fase",
    },
    status: {
      label: "Stato",
      description: "Aperta, vinta o persa.",
      placeholder: "Qualsiasi stato",
    },
    mine: {
      label: "Solo le mie",
      description: "Solo ves lo que tienes asignado.",
    },
    ownerUserId: {
      self: "Io",
      unassigned: "Nessuno",
      label: "Commerciale",
      description:
        "Chi segue questa opportunità. Deve essere un membro dell'azienda.",
      placeholder: "Scegli un commerciale",
    },
    page: {
      label: "Pagina",
      description: "Numero di pagina.",
    },
    pageSize: {
      label: "Per pagina",
      description: "Righe per pagina.",
    },
    opportunityId: {
      label: "Opportunità",
      description: "L'opportunità in questione.",
      placeholder: "Scegli un'opportunità",
    },
    title: {
      label: "Opportunità",
      description: "Cosa vuoi vendere, ad es. «20 sedie da ufficio».",
      placeholder: "20 sedie da ufficio per Rossi S.r.l.",
    },
    partnerId: {
      label: "Cliente",
      description:
        "Contatto esistente. Lasci vuoto per un nuovo potenziale cliente.",
      placeholder: "Scegli un contatto",
    },
    contactName: {
      label: "Referente",
      description: "La persona con cui parla.",
      placeholder: "Giulia Bianchi",
    },
    companyName: {
      label: "Azienda cliente",
      description: "Ragione sociale del potenziale cliente.",
      placeholder: "Rossi S.r.l.",
    },
    email: {
      label: "Email",
      description: "Email del referente.",
      placeholder: "giulia@example.com",
    },
    phone: {
      label: "Telefono",
      description: "Numero di telefono del referente.",
      placeholder: "+39 02 1234567",
    },
    expectedRevenue: {
      description: "Importo netto che prevede di fatturare.",
      placeholder: "4800",
    },
    currency: {
      label: "Valuta",
      description: "Valuta del ricavo previsto.",
      placeholder: "Valuta dell'azienda",
    },
    probability: {
      label: "Probabilità (%)",
      description:
        "Probabilità di chiudere, da 0 a 100. Se vuota vale quella della fase.",
      placeholder: "25",
    },
    expectedCloseDate: {
      label: "Chiusura prevista",
      description: "Quando prevede la decisione.",
      placeholder: "Scegli una data",
    },
    source: {
      label: "Provenienza",
      description: "Da dove arriva il contatto, ad es. fiera o sito web.",
      placeholder: "Sito web",
    },
    tags: {
      label: "Tag",
      description: "Etichette brevi per ordinare e ritrovare le opportunità.",
      placeholder: "Aggiungi un tag",
    },
    description: {
      label: "Note",
      description: "Note interne sulla trattativa.",
      placeholder: "Consegna necessaria entro marzo.",
    },
    lostReason: {
      label: "Motivo della perdita",
      description: "Perché il cliente ha detto no.",
      placeholder: "Prezzo troppo alto",
    },
    name: {
      label: "Nome della fase",
      description: "Appare come colonna nella pipeline.",
      placeholder: "Demo fissata",
    },
    stageProbability: {
      label: "Probabilità (%)",
      description:
        "Probabilità assegnata alle opportunità che entrano in questa fase.",
      placeholder: "40",
    },
    isWonStage: {
      label: "Fase di vittoria",
      description: "Un'opportunità spostata qui risulta vinta.",
    },
    isFolded: {
      label: "Compressa",
      description: "Mostra la colonna compressa nel kanban.",
    },
    stageIds: {
      label: "Ordine delle fasi",
      description: "Gli ID di tutte le fasi attive nel nuovo ordine.",
    },
    activityId: {
      label: "Attività",
      description: "L'attività in questione.",
      placeholder: "Scegli un'attività",
    },
    kind: {
      label: "Tipo",
      description: "Telefonata, email, incontro o cosa da fare.",
      placeholder: "Scegli un tipo",
    },
    summary: {
      label: "Oggetto",
      description: "Cosa bisogna fare.",
      placeholder: "Chiamare per il preventivo",
    },
    note: {
      label: "Nota",
      description: "Dettagli per chi se ne occupa.",
      placeholder: "Chiedere la data di consegna.",
    },
    dueDate: {
      label: "Scadenza",
      description: "Entro quando va fatto.",
      placeholder: "Scegli una data",
    },
    assignedUserId: {
      self: "Assegna a me",
      unassigned: "Non assegnata",
      label: "Assegnata a",
      description:
        "Chi si occupa dell'attività. Se lasci il campo vuoto, te ne occupi tu.",
      placeholder: "Scegli una persona dell'azienda",
    },
    due: {
      label: "Scadenza",
      description: "Scadute, in scadenza oggi o questa settimana.",
      placeholder: "Qualsiasi data",
    },
    includeDone: {
      label: "Includi completate",
      description: "Mostra anche le attività completate.",
    },
    from: {
      label: "Dal",
      description: "Primo giorno del periodo per le trattative vinte e perse.",
      placeholder: "Scegli una data",
    },
    to: {
      label: "Al",
      description: "Ultimo giorno del periodo per le trattative vinte e perse.",
      placeholder: "Scegli una data",
    },
  },
  response: {
    platform: "Clienti dal sito",
    id: "ID",
    canWrite: "Modificabile",
    total: "Totale",
    title: "Opportunità",
    customer: "Cliente",
    stageName: "Fase",
    status: "Stato",
    expectedRevenue: "Valore stimato dell’ordine",
    weightedRevenue: "Previsione (valore × probabilità di chiusura)",
    currency: "Valuta",
    probability: "Probabilità (%)",
    expectedCloseDate: "Chiusura prevista",
    ownerName: "Commerciale",
    nextActivityDate: "Prossima attività",
    nextActivityOverdue: "Scaduta",
    estimateId: "Preventivo",
    revenueTotals: "Totale dei valori stimati",
    weightedTotals: "Previsione in base alla probabilità di chiusura",
    stageCounts: "Opportunità per fase",
    stageTotals: "Importi stimati per fase",
    stages: "Fasi",
    stage: "Fase",
    name: "Nome",
    sequence: "Ordine",
    isWonStage: "Fase di vittoria",
    isFolded: "Compressa",
    openCount: "Opportunità aperte",
    opportunity: "Opportunità",
    activity: "Attività",
    activities: "Attività",
    kind: "Tipo",
    summary: "Oggetto",
    note: "Nota",
    dueDate: "Scadenza",
    assignedName: "Assegnata a",
    doneAt: "Completata il",
    opportunityTitle: "Opportunità",
    contactName: "Referente",
    companyName: "Azienda cliente",
    email: "Email",
    phone: "Telefono",
    source: "Provenienza",
    tags: "Tag",
    description: "Note",
    lostReason: "Motivo della perdita",
    wonAt: "Vinta il",
    lostAt: "Persa il",
    createdAt: "Creata il",
    estimateNumber: "Numero preventivo",
    estimateStatus: "Stato del preventivo",
    estimateTotal: "Totale preventivo",
    partnerCreated: "Contatto creato",
    count: "Numero",
    wonCount: "Vinte",
    lostCount: "Perse",
    winRate: "Tasso di conversione (%)",
    avgDaysToWin: "Giorni medi alla chiusura",
    wonRevenue: "Ricavo acquisito",
    byStage: "Pipeline aperta per fase",
    byOwner: "Trattative per venditore",
    periodFrom: "Dal",
    periodTo: "Al",
  },
  stageList: {
    title: "Fasi della pipeline",
    titleShort: "Fasi",
    description:
      "Le colonne della pipeline con il loro ordine e la probabilità di chiusura.",
    success: {
      title: "Fasi caricate",
      description: "Le fasi della pipeline sono aggiornate.",
    },
    widget: {
      empty: "Ancora nessuna fase.",
      add: "Aggiungi fase",
      reorder: "Cambia ordine",
      edit: "Modifica",
      archive: "Archivia",
      wonBadge: "Fase di vittoria",
      foldedBadge: "Compressa",
      openCount: "{{count}} aperte",
      moveUp: "Sposta su",
      moveDown: "Sposta giù",
    },
  },
  stageCreate: {
    title: "Aggiungi fase",
    titleShort: "Aggiungi fase",
    description: "Aggiungi una colonna alla pipeline.",
    success: {
      title: "Fase aggiunta",
      description: "La fase ora compare nella pipeline.",
    },
  },
  stageUpdate: {
    title: "Modifica fase",
    titleShort: "Modifica fase",
    description: "Rinomini una fase o ne cambi la probabilità.",
    success: {
      title: "Fase salvata",
      description: "Le modifiche sono state salvate.",
    },
  },
  stageReorder: {
    title: "Riordina le fasi",
    titleShort: "Riordina",
    description: "Stabilisca l'ordine delle colonne della pipeline.",
    success: {
      title: "Ordine salvato",
      description: "La pipeline mostra le fasi nel nuovo ordine.",
    },
  },
  stageArchive: {
    title: "Archivia fase",
    titleShort: "Archivia",
    description:
      "Tolga una fase dalla pipeline. È possibile solo se non contiene opportunità aperte.",
    success: {
      title: "Fase archiviata",
      description: "La fase non compare più nella pipeline.",
    },
    widget: {
      consequence:
        "La colonna sparisce dalla pipeline. Le opportunità vinte e perse conservano il loro storico.",
    },
  },
  opportunityCreate: {
    title: "Nuova opportunità",
    titleShort: "Nuova",
    description: "Aggiungi una trattativa alla pipeline.",
    success: {
      title: "Opportunità creata",
      description: "Ora compare nella pipeline.",
    },
  },
  opportunityList: {
    title: "Pipeline",
    titleShort: "Pipeline",
    description:
      "Le trattative aperte per fase, con ricavo previsto, ricavo ponderato e prossima attività.",
    success: {
      title: "Pipeline caricata",
      description: "La pipeline è aggiornata.",
    },
    widget: {
      presetMine: "La mia pipeline",
      presetWon: "Vinte",
      presetLost: "Perse",
      empty: "Ancora nessuna opportunità.",
      emptyHint: "Aggiungi la tua prima trattativa alla pipeline.",
      noCompany: "Crei un'azienda o ne entri a far parte per usare il CRM.",
      noActivity: "Nessuna attività pianificata",
      kanban: "Kanban",
      list: "Elenco",
    },
  },
  opportunityGet: {
    title: "Opportunità",
    titleShort: "Opportunità",
    description:
      "Una trattativa con fase, cliente, ricavo, attività e preventivo.",
    success: {
      title: "Opportunità caricata",
      description: "L'opportunità è aggiornata.",
    },
    widget: {
      nextQuote:
        "Manda un preventivo al cliente. Contatto e titolo sono già inseriti.",
      nextSend: "Il cliente non ha ancora il preventivo.",
      nextAnswer: "Il cliente ha il preventivo. Ha accettato?",
      select: "Apri",
      edit: "Modifica",
      markWon: "Segna come vinta",
      markLost: "Segna come persa",
      reopen: "Riapri",
      createQuote: "Nuovo preventivo",
      openQuote: "Apri preventivo",
      scheduleActivity: "Pianifica attività",
      markDone: "Fatto",
      deal: "Trattativa",
      customer: "Cliente",
      quote: "Preventivo",
      activities: "Attività",
      noActivities: "Niente in programma. Pianifichi il prossimo passo.",
      noValue: "Non indicato",
      overdue: "Scaduta",
      moveFailed: "Non è stato possibile cambiare fase.",
    },
  },
  opportunityUpdate: {
    title: "Modifica opportunità",
    titleShort: "Modifica",
    description: "Modifichi la trattativa, il cliente o il ricavo.",
    success: {
      title: "Opportunità salvata",
      description: "Le modifiche sono state salvate.",
    },
  },
  opportunityMove: {
    title: "Sposta in un'altra fase",
    titleShort: "Sposta",
    description:
      "Sposta un'opportunità in un'altra fase. Si usa la probabilità della fase, a meno che tu non ne imposti un'altra.",
    success: {
      title: "Fase cambiata",
      description: "L'opportunità è passata alla nuova fase.",
    },
  },
  opportunityWon: {
    title: "Segna come vinta",
    titleShort: "Vinta",
    description: "Chiudi la trattativa come vinta.",
    success: {
      title: "Trattativa vinta",
      description: "L'opportunità risulta vinta.",
    },
    widget: {
      consequence:
        "L'opportunità passa alla fase di vittoria con probabilità del 100 %.",
    },
  },
  opportunityLost: {
    title: "Segna come persa",
    titleShort: "Persa",
    description: "Chiudi la trattativa come persa e indica il motivo.",
    success: {
      title: "Segnata come persa",
      description: "L'opportunità è chiusa come persa.",
    },
    widget: {
      consequence:
        "L'opportunità esce dalla pipeline aperta. Potrà riaprirla in seguito.",
    },
  },
  opportunityReopen: {
    title: "Riapri",
    titleShort: "Riapri",
    description: "Riporti un'opportunità vinta o persa nella pipeline aperta.",
    success: {
      title: "Riaperta",
      description: "L'opportunità è di nuovo aperta.",
    },
    widget: {
      consequence:
        "L'opportunità torna aperta nella sua fase. Se era vinta, torna all'ultima fase prima della vittoria.",
    },
  },
  opportunityQuote: {
    title: "Nuovo preventivo",
    titleShort: "Preventivo",
    description:
      "Crei una bozza di preventivo per questa opportunità. Se manca un contatto collegato, viene creato dai dati del cliente.",
    success: {
      title: "Preventivo creato",
      description: "Una bozza di preventivo è collegata all'opportunità.",
    },
    widget: {
      consequence:
        "Crea una bozza di preventivo per il cliente. Apri il preventivo per aggiungere le righe e inviarlo.",
    },
  },
  activityCreate: {
    title: "Pianifica attività",
    titleShort: "Pianifica",
    description: "Programma il prossimo passo per un'opportunità.",
    success: {
      title: "Attività pianificata",
      description: "Compare nell'opportunità e tra le tue attività.",
    },
  },
  activityList: {
    title: "Attività",
    titleShort: "Attività",
    description:
      "Telefonate, email, incontri e cose da fare in tutta la pipeline.",
    success: {
      title: "Attività caricate",
      description: "Le tue attività sono aggiornate.",
    },
    widget: {
      presetOverdue: "Le mie scadute",
      presetToday: "Oggi",
      presetWeek: "Questa settimana",
      empty: "Nessuna attività corrisponde.",
      markDone: "Fatto",
    },
  },
  activityDone: {
    title: "Segna attività come fatta",
    titleShort: "Fatto",
    description: "Registri che l'attività è stata svolta.",
    success: {
      title: "Attività completata",
      description: "Passa allo storico dell'opportunità.",
    },
  },
  activityUpdate: {
    title: "Modifica attività",
    titleShort: "Modifica",
    description: "Cambi tipo, oggetto, scadenza o assegnatario.",
    success: {
      title: "Attività salvata",
      description: "Le modifiche sono state salvate.",
    },
  },
  pipelineReport: {
    figures: "Indicatori della pipeline",
    period: "Periodo del report",
    allSalespeople: "Tutti i commerciali",
    title: "Analisi della pipeline",
    titleShort: "Analisi",
    description:
      "Pipeline aperta per fase, trattative vinte e perse nel periodo, tasso di conversione e giorni alla chiusura, per commerciale.",
    success: {
      title: "Analisi caricata",
      description: "I dati sono calcolati a partire dalle tue opportunità.",
    },
    widget: {
      platformTitle: "Clienti dal sito",
      platformHint:
        "Calcolato dai pagamenti reali: ogni account che nel periodo ha avviato un pagamento, pagato per la prima volta o rinunciato.",
      platformStarted: "Pagamenti avviati",
      platformNewCustomers: "Nuovi clienti paganti",
      platformOpen: "In attesa di pagamento",
      platformAbandoned: "Pagamenti abbandonati",
      platformRevenue: "Vendite dal sito",
      openPipeline: "Pipeline aperta",
      closed: "Chiuse nel periodo",
      noOwner: "Non assegnata",
      empty: "Ancora nessuna opportunità.",
      days: "{{days}} giorni",
    },
  },
  widget: {
    sectionMore: "Altri dati",
    back: "Indietro",
    cancel: "Annulla",
    save: "Salva",
    create: "Crea",
    confirm: "Conferma",
    openOpportunity: "Apri opportunità",
    openPipeline: "Apri pipeline",
    noValue: "Non indicato",
  },
};
