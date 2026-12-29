import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Progetti",
  tags: {
    projects: "Progetti",
    project: "Progetto",
    task: "Attività",
    timesheet: "Fogli ore",
    invoicing: "Fatturazione",
  },
  enums: {
    projectStatus: {
      active: "Attivo",
      onHold: "In pausa",
      done: "Concluso",
      cancelled: "Annullato",
    },
    billingMode: {
      nonBillable: "Non fatturabile",
      timeAndMaterials: "A consuntivo",
      fixedPrice: "A corpo",
    },
    taskStatus: {
      backlog: "Backlog",
      todo: "Da fare",
      inProgress: "In corso",
      review: "In revisione",
      waitingDeploy: "In attesa di rilascio",
      waitingDecision: "In attesa di decisione",
      done: "Fatto",
      cancelled: "Annullato",
    },
    activityKind: {
      created: "Creazione",
      comment: "Commento",
      status: "Cambio fase",
      updated: "Modifica",
    },
    inbox: {
      all: "Tutte le attività",
      newFromPeople: "Novità dalle persone",
      open: "Attività aperte",
    },
    taskPriority: {
      normal: "Normale",
      high: "Alta",
      urgent: "Urgente",
    },
    scope: {
      all: "Tutto il team",
      mine: "I miei",
    },
    period: {
      all: "Dall'inizio",
      thisWeek: "Questa settimana",
      lastWeek: "Settimana scorsa",
      thisMonth: "Questo mese",
    },
    billingState: {
      toInvoice: "Da fatturare",
      invoiced: "Fatturato",
      nonBillable: "Non fatturabile",
    },
    invoiceGrouping: {
      perTask: "Una riga per attività",
      perEmployee: "Una riga per dipendente",
    },
    invoiceMode: {
      hours: "Ore registrate",
      milestone: "Stato di avanzamento a corpo",
    },
  },
  fields: {
    companyId: {
      label: "Azienda",
      description: "L'azienda di riferimento.",
    },
    search: {
      label: "Cerca",
      description: "Cerca per nome, codice, cliente o descrizione.",
      placeholder: "Cerca",
    },
    scope: {
      label: "Di chi",
      description: "Le registrazioni di tutto il team, o solo le Sue.",
    },
    page: { label: "Pagina", description: "Numero di pagina." },
    pageSize: { label: "Per pagina", description: "Righe per pagina." },
    projectId: {
      label: "Progetto",
      description: "Il progetto.",
    },
    projectFilter: {
      description: "Mostra solo questo progetto.",
    },
    employeeId: {
      label: "Dipendente",
    },
    employeeFilter: {
      description: "Mostra solo questo dipendente.",
    },
    partnerFilter: {
      description: "Mostra solo i progetti di questo cliente.",
    },
    managerFilter: {
      description: "Mostra solo i progetti gestiti da questa persona.",
    },
    name: {
      label: "Nome",
      description: "Il nome del progetto.",
      placeholder: "Rifacimento del sito web",
    },
    code: {
      label: "Codice",
      description: "Riferimento breve, univoco nell'azienda.",
      placeholder: "WEB-26",
    },
    partnerId: {
      label: "Cliente",
      description: "A chi vengono fatturate le ore.",
    },
    managerEmployeeId: {
      label: "Project manager",
      description: "Il dipendente responsabile del progetto.",
    },
    billingMode: {
      label: "Fatturazione",
      description:
        "A consuntivo fattura le ore registrate alla tariffa oraria. A corpo fattura per stati di avanzamento. Non fatturabile tiene le ore a uso interno.",
    },
    hourlyRate: {
      label: "Tariffa oraria",
      description: "Prezzo di vendita all'ora, IVA esclusa.",
      placeholder: "90",
    },
    currency: {
      label: "Valuta",
      description: "Valuta della tariffa e delle fatture.",
      placeholder: "Valuta dell'azienda",
    },
    fixedPrice: {
      label: "Prezzo a corpo",
      description: "Prezzo concordato per l'intero progetto, IVA esclusa.",
      placeholder: "12000",
    },
    budgetHours: {
      label: "Budget (ore)",
      description: "Ore previste per il progetto.",
      placeholder: "120",
    },
    startDate: {
      label: "Inizio",
      description: "Primo giorno del progetto.",
    },
    endDate: {
      label: "Fine",
      description: "Ultimo giorno previsto.",
    },
    description: {
      label: "Descrizione",
      description: "Perimetro e note per il team.",
      placeholder: "Cosa è incluso e cosa no",
    },
    createDimension: {
      label: "Mostrare ricavi e costi di questo progetto nei report",
      description:
        "Apre in contabilità una dimensione analitica per il progetto, così ricavi e costi si possono analizzare per progetto.",
    },
    status: {
      label: "Stato",
      description: "A che punto è il progetto.",
    },
    statusFilter: {
      description: "Mostra solo i progetti con questo stato.",
    },
    closeStatus: {
      description:
        "Concluso se il lavoro è stato consegnato, annullato se è stato interrotto.",
    },
    title: {
      label: "Attività",
      description: "Cosa c'è da fare.",
      placeholder: "Progettare la home page",
    },
    taskId: {
      label: "Attività",
      description: "L'attività.",
    },
    taskDescription: {
      label: "Dettagli",
      description: "Tutto ciò che l'assegnatario deve sapere.",
      placeholder: "Criteri di accettazione, link, note",
    },
    parentId: {
      label: "Attività principale",
      description:
        "Rende questa attività una sotto-attività di un'altra attività del progetto.",
    },
    assigneeEmployeeId: {
      label: "Assegnatario",
      description: "Chi svolge il lavoro.",
    },
    priority: {
      label: "Priorità",
      description: "Quanto è urgente l'attività.",
    },
    deadline: {
      label: "Scadenza",
      description: "Giorno entro cui l'attività va completata.",
    },
    plannedHours: {
      label: "Ore previste",
      description: "Ore stimate per questa attività.",
      placeholder: "8",
    },
    taskStatus: {
      label: "Fase",
      description: "Colonna kanban dell'attività.",
    },
    assigneeLabel: {
      label: "Assegnata a (nome)",
      description:
        "Una persona senza scheda dipendente, oppure un agente come un assistente IA.",
      placeholder: "es. Release bot",
    },
    tags: {
      label: "Tag",
      description: "Raggruppano attività di più progetti: ERP, SEO, supporto.",
      placeholder: "Aggiungi un tag",
    },
    links: {
      label: "Link",
      description:
        'Uno per riga: un URL, un commit o un numero di ticket. Aggiunga un\'etichetta con "Etichetta | link".',
      placeholder: "https://",
    },
    agent: {
      label: "Agente",
      description:
        "Nome dell'agente IA o dello script che fa la modifica. Lasci vuoto quando agisce una persona: solo le modifiche delle persone compaiono in Novità dalle persone.",
      placeholder: "es. Release bot",
    },
    comment: {
      label: "Commento",
      description:
        "Il Markdown funziona. Chi segue l'attività lo vede nella cronologia.",
      placeholder: "Scriva un commento",
    },
    inbox: {
      label: "Mostra",
      description:
        "Attività aperte, oppure quelle che una persona ha creato, modificato o commentato dopo l'ultima risposta di un agente.",
    },
    tagFilter: {
      label: "Tag",
      description: "Solo le attività con questo tag.",
      placeholder: "ERP",
    },
    activitySince: {
      label: "Modificate dal",
      description:
        "Solo le attività create, modificate o commentate dopo questo momento.",
    },
    taskStatusFilter: {
      description: "Mostra solo le attività in questa fase.",
    },
    moveStatus: {
      description:
        "Colonna in cui spostare l'attività. Fatto registra l'ora di completamento.",
    },
    sortOrder: {
      label: "Posizione",
      description:
        "Posizione nella colonna, 0 è in cima. Se vuoto, va in fondo.",
    },
    entryId: {
      label: "Registrazione ore",
      description: "Le ore registrate.",
    },
    entryProject: {
      description: "Progetto su cui sono state lavorate le ore.",
    },
    entryTask: {
      description: "Attività su cui sono state lavorate le ore, se presente.",
    },
    entryEmployee: {
      empty: "Io",
      description:
        "Chi ha lavorato. Se vuoto, Lei. Titolari e amministratori possono registrare ore per chiunque.",
    },
    entryDate: {
      label: "Data",
      updateDescription:
        "Lascia il campo vuoto per mantenere la data registrata.",
      description: "Giorno in cui è stato svolto il lavoro. Se vuoto, oggi.",
    },
    hours: {
      label: "Ore",
      description:
        "Tempo impiegato, ad esempio 1,5 per 90 minuti. Massimo 24 al giorno.",
      placeholder: "1,5",
    },
    entryDescription: {
      label: "Lavoro svolto",
      description: "Cosa è stato fatto. Il cliente lo vede in fattura.",
      placeholder: "Wireframe della home page",
    },
    billable: {
      label: "Fatturabile",
      description: "Fatturare queste ore al cliente.",
    },
    entryRate: {
      label: "Tariffa specifica",
      description:
        "Tariffa oraria solo per queste ore. Se vuoto, si applica la tariffa del progetto.",
      placeholder: "110",
    },
    period: {
      label: "Periodo",
      description: "Mostra le ore di questo periodo.",
    },
    billingState: {
      label: "Fatturazione",
      description: "Da fatturare, già fatturate o non fatturabili.",
    },
    invoiceMode: {
      label: "Cosa fatturare",
      description:
        "Le ore registrate per i progetti a consuntivo, uno stato di avanzamento per i progetti a corpo.",
    },
    upToDate: {
      label: "Ore fino al",
      description:
        "Fattura le ore registrate fino a questo giorno compreso. Se vuoto, tutte.",
    },
    entryIds: {
      label: "Ore selezionate",
      description: "Fattura solo queste registrazioni.",
    },
    grouping: {
      label: "Righe di fattura",
      description: "Una riga per attività o una riga per dipendente.",
    },
    taxRate: {
      label: "Aliquota IVA",
      description:
        "In decimali, 0.19 per il 19 %. Se vuoto, si applica l'aliquota ordinaria del Suo paese, oppure 0 per i regimi esenti da IVA come il forfettario.",
      placeholder: "0.19",
    },
    milestoneAmount: {
      label: "Importo",
      description: "Importo di questo stato di avanzamento, IVA esclusa.",
    },
    milestoneDescription: {
      label: "Stato di avanzamento",
      description: "Cosa paga il cliente con questa fattura.",
      placeholder: "Approvazione del design",
    },
  },
  response: {
    customFilters: "Filtri dei campi personalizzati",
    custom: "Campi personalizzati",
    customFields: "Definizioni dei campi personalizzati",
    id: "ID",
    total: "Totale",
    currentPage: "Pagina",
    pageSizeApplied: "Per pagina",
    pageCount: "Pagine",
    selectedCompanyId: "Azienda",
    canWrite: "Può modificare",
    canInvoice: "Può fatturare",
    canChange: "Può cambiare",
    project: "Progetto",
    task: "Attività",
    entry: "Registrazione ore",
    invoice: "Fattura",
    dimensionId: "Centro di costo",
    hoursLogged: "Ore registrate",
    billableHours: "Ore fatturabili",
    toInvoiceHours: "Ore da fatturare",
    toInvoiceAmount: "Da fatturare",
    invoicedHours: "Ore fatturate",
    invoicedAmount: "Fatturato",
    tasksOpen: "Attività aperte",
    tasksTotal: "Attività",
    loggedHours: "Registrate",
    completedAt: "Completata il",
    profitability: "Redditività",
    revenue: "Fatturato (imponibile)",
    cost: "Costo del personale",
    margin: "Margine",
    costUnknownHours: "Ore senza costo",
    invoiceId: "Fattura",
    invoiceNumber: "N. fattura",
    invoiceStatus: "Stato fattura",
    invoiceTotal: "Totale",
    createdAt: "Creata il",
    entryCount: "Registrazioni ore",
    lineCount: "Righe di fattura",
    netAmount: "Imponibile",
    taxAmount: "IVA",
    totalHours: "Ore totali",
    periodStart: "Inizio periodo",
    activityId: "Commento",
    statusCounts: "Attività per fase",
    newFromPeople: "Novità dalle persone",
    lastActivityAt: "Ultima modifica",
    linkTarget: "Link",
    linkLabel: "Etichetta",
    createdBy: "Creata da",
    updatedAt: "Modificata",
    activityKind: "Tipo",
    fromStatus: "Da",
    toStatus: "A",
    changedFields: "Campi modificati",
    author: "Autore",
    deletedId: "Eliminato",
  },
  errors: {
    validation: {
      title: "Controlli i dati",
      description: "Alcuni campi mancano o non sono validi.",
    },
    network: {
      title: "Nessuna connessione",
      description: "Impossibile raggiungere il server. Riprovi.",
    },
    unauthorized: {
      title: "Acceda prima",
      description: "Acceda per lavorare con i progetti.",
    },
    forbidden: {
      title: "Operazione non consentita",
      description: "Il Suo ruolo in questa azienda non lo consente.",
    },
    notFound: {
      title: "Non trovato",
      description:
        "Questo elemento non esiste o appartiene a un'altra azienda.",
    },
    server: {
      title: "Errore del server",
      description: "Qualcosa non ha funzionato da parte nostra. Riprovi.",
    },
    unknown: {
      title: "Errore imprevisto",
      description: "Qualcosa è andato storto. Riprovi.",
    },
    unsavedChanges: {
      title: "Modifiche non salvate",
      description: "Salvi o annulli prima le modifiche.",
    },
    conflict: {
      title: "Al momento non è possibile",
      description:
        "L'elemento è stato modificato o è in conflitto con un altro.",
    },
    nameRequired: "Inserisca un nome.",
    titleRequired: "Inserisca un titolo.",
    invalidDates: "La data di fine è precedente alla data di inizio.",
    unknownPartner: "Scelga un contatto di questa azienda.",
    unknownEmployee: "Scelga un dipendente di questa azienda.",
    unknownProject: "Scelga un progetto di questa azienda.",
    unknownTask: "Scelga un'attività di questo progetto.",
    unknownParentTask:
      "L'attività principale deve appartenere allo stesso progetto.",
    taskCycle:
      "Un'attività non può stare sotto sé stessa o sotto una delle sue sotto-attività.",
    duplicateCode: "Il codice {{code}} è già usato da {{name}}.",
    hoursToInvoice:
      "{{hours}} ore fatturabili non sono ancora state fatturate. Le fatturi o le segni come non fatturabili prima di procedere.",
    noLinkedEmployee:
      "Il Suo account non è collegato a un dipendente. Chieda a un amministratore di collegarlo in Dipendenti, oppure scelga il dipendente.",
    employeeInactive: "{{name}} è archiviato.",
    rateManagersOnly:
      "Solo titolari, amministratori e il responsabile del progetto possono impostare una tariffa oraria sulle ore. Lascia il campo vuoto per usare la tariffa del progetto.",
    projectClosed: "{{name}} è chiuso. Lo riapra per registrare ore.",
    dayFull:
      "Il {{date}} ha già {{logged}} ore registrate. Ne restano al massimo {{left}} per la giornata.",
    entryInvoiced:
      "Queste ore sono nella fattura {{invoice}}. Annulli quella fattura per modificarle.",
    noPartner: "Imposti prima un cliente sul progetto.",
    notBillable: "Questo progetto non è fatturabile.",
    fixedPriceUseMilestone:
      "Questo è un progetto a corpo. Fatturi uno stato di avanzamento invece delle ore.",
    milestoneNeedsFixedPrice:
      "Gli stati di avanzamento valgono per i progetti a corpo. Fatturi invece le ore registrate.",
    milestoneRequired:
      "Inserisca lo stato di avanzamento e il relativo importo.",
    nothingToInvoice: "Non restano ore fatturabili da fatturare.",
    selectionNotBillable:
      "Alcune ore selezionate sono già fatturate, non fatturabili o di un altro progetto.",
    noRate: "Imposti prima una tariffa oraria sul progetto o sulle ore.",
    alreadyInvoiced:
      "Qualcun altro ha fatturato alcune di queste ore nello stesso momento. La Sua bozza è stata annullata. Ricarichi la pagina e riprovi.",
  },
  projectCreate: {
    title: "Nuovo progetto",
    titleShort: "Nuovo progetto",
    description: "Apra un progetto per un cliente e scelga come fatturarlo.",
    success: {
      title: "Progetto creato",
      description: "Aggiunga le attività e inizi a registrare le ore.",
    },
  },
  projectList: {
    title: "Progetti",
    titleShort: "Progetti",
    description:
      "Tutti i progetti con cliente, project manager, ore rispetto al budget e importi ancora da fatturare.",
    success: {
      title: "Progetti caricati",
      description: "L'elenco dei progetti è aggiornato.",
    },
  },
  projectGet: {
    title: "Progetto",
    titleShort: "Progetto",
    description:
      "Un singolo progetto: attività aperte, ore rispetto al budget, quanto resta da fatturare e, per titolari, amministratori e contabili, il margine.",
    success: {
      title: "Progetto caricato",
      description: "Il progetto è aggiornato.",
    },
  },
  projectUpdate: {
    title: "Modifica progetto",
    titleShort: "Modifica progetto",
    description: "Cambi cliente, project manager, fatturazione, budget o date.",
    success: {
      title: "Progetto salvato",
      description: "Le modifiche sono state salvate.",
    },
  },
  projectArchive: {
    title: "Chiudi progetto",
    titleShort: "Chiudi progetto",
    description:
      "Segni un progetto come concluso o annullato. Le ore ancora da fatturare vanno fatturate prima.",
    success: {
      title: "Progetto chiuso",
      description: "Non è più possibile registrarvi ore.",
    },
    widget: {
      consequence:
        "Nessuno può registrare ore su un progetto chiuso. Può riaprirlo modificandone lo stato.",
    },
  },
  projectInvoice: {
    title: "Fattura progetto",
    titleShort: "Fattura",
    description:
      "Trasformi le ore fatturabili in un'unica bozza di fattura per il cliente, oppure fatturi uno stato di avanzamento a corpo.",
    success: {
      title: "Bozza di fattura creata",
      description:
        "Controlli la bozza, poi la invii. Annullandola, le ore tornano fatturabili.",
    },
    widget: {
      hoursHint:
        "Tutte le ore fatturabili non ancora fatturate confluiscono in un'unica bozza, alla tariffa delle ore o a quella del progetto. Vengono poi segnate come fatturate.",
      milestoneHint:
        "Crea una bozza di fattura con una sola riga per lo stato di avanzamento. Le ore registrate restano invariate.",
    },
  },
  taskComment: {
    title: "Commenta l'attività",
    titleShort: "Commenta",
    description:
      "Aggiunge un commento alla cronologia dell'attività. Scegliendo una fase la sposta nello stesso passaggio.",
    success: {
      title: "Commento pubblicato",
      description: "Il commento è nella cronologia dell'attività.",
    },
  },
  taskCreate: {
    title: "Nuova attività",
    titleShort: "Nuova attività",
    description: "Aggiunga un'attività a un progetto.",
    success: {
      title: "Attività creata",
      description: "Compare sulla bacheca del progetto.",
    },
  },
  taskList: {
    title: "Attività",
    titleShort: "Attività",
    description:
      "Le attività per fase su una bacheca, su un calendario per scadenza, o solo le Sue.",
    success: {
      title: "Attività caricate",
      description: "L'elenco delle attività è aggiornato.",
    },
  },
  taskGet: {
    title: "Attività",
    titleShort: "Attività",
    description:
      "Una singola attività con assegnatario, scadenza, ore e sotto-attività.",
    success: {
      title: "Attività caricata",
      description: "L'attività è aggiornata.",
    },
  },
  taskUpdate: {
    expectedUpdatedAt:
      "Usa la data e l’ora dell’ultimo aggiornamento per rifiutare modifiche basate su una versione precedente.",
    title: "Modifica attività",
    titleShort: "Modifica attività",
    description: "Cambi titolo, assegnatario, scadenza o ore previste.",
    success: {
      title: "Attività salvata",
      description: "Le modifiche sono state salvate.",
    },
  },
  taskMove: {
    title: "Sposta attività",
    titleShort: "Sposta",
    description:
      "Sposti un'attività in un'altra fase della bacheca. Fatto registra quando è stata completata.",
    success: {
      title: "Attività spostata",
      description: "La bacheca è aggiornata.",
    },
  },
  timesheetCreate: {
    title: "Registra ore",
    titleShort: "Registra ore",
    description: "Registri le ore lavorate su un progetto.",
    success: {
      title: "Ore registrate",
      description: "Contano per il budget e la fatturazione del progetto.",
    },
  },
  timesheetList: {
    title: "Fogli ore",
    titleShort: "Fogli ore",
    description:
      "Ore registrate per progetto e dipendente: questa settimana, le Sue, o quelle ancora da fatturare.",
    success: {
      title: "Ore caricate",
      description: "Il foglio ore è aggiornato.",
    },
  },
  timesheetUpdate: {
    title: "Correggi ore",
    titleShort: "Correggi ore",
    description:
      "Corregga data, ore o descrizione. Le ore fatturate sono bloccate.",
    success: {
      title: "Ore corrette",
      description: "La modifica è stata salvata.",
    },
  },
  timesheetDelete: {
    title: "Elimina ore",
    titleShort: "Elimina ore",
    description:
      "Rimuova ore registrate per errore. Le ore fatturate sono bloccate.",
    success: {
      title: "Ore eliminate",
      description: "Non contano più per il progetto.",
    },
    widget: {
      consequence: "Le ore vengono eliminate definitivamente.",
    },
  },
  widget: {
    back: "Indietro",
    save: "Salva",
    edit: "Modifica",
    delete: "Elimina",
    move: "Sposta",
    retry: "Riprova",
    loading: "Caricamento",
    count: "{{shown}} di {{total}}",
    hours: "{{hours}} h",
    hoursOfBudget: "{{logged}} di {{budget}}",
    amountForHours: "{{amount}} per {{hours}}",
    openOfTotal: "{{open}} di {{total}}",
    hoursInEntries: "{{hours}} in {{entries}} registrazioni",
    totalHoursIn: "{{hours}} in {{entries}} registrazioni",
    loggedOn: "{{hours}} il {{date}}",
    billedOn: "Fatturato con {{invoice}}",
    costUnknown: "{{hours}} senza costo orario sul dipendente",
    movedTo: "L'attività ora è in {{status}}.",
    moveTo: "Sposta in {{status}}",
    newProject: "Nuovo progetto",
    newTask: "Nuova attività",
    logTime: "Registra ore",
    createInvoice: "Crea fattura",
    closeProject: "Chiudi progetto",
    cancelTask: "Annulla attività",
    reopen: "Riapri",
    openProject: "Apri progetto",
    openTask: "Apri attività",
    openTasks: "Vai alle attività",
    openTimesheets: "Vai ai fogli ore",
    openInvoice: "Apri fattura",
    tasks: "Attività",
    timesheets: "Fogli ore",
    subtasks: "Sotto-attività",
    noTask: "Lavoro generico",
    noInvoices: "Ancora nessuna fattura.",
    myProjects: "I miei progetti",
    myTasks: "Le mie attività",
    myTime: "Le mie ore",
    weekGrid: "Griglia settimanale",
    employeeAndProject: "Dipendente e progetto",
    sectionProject: "Progetto",
    sectionBilling: "Fatturazione",
    notInvoicedYet: "Mancano {{amount}} non ancora fatturati.",
    sectionMore: "Altri dati",
    sectionPlanning: "Pianificazione",
    sectionInvoices: "Fatture",
    sectionInvoice: "Fattura",
    sectionTask: "Attività",
    sectionTime: "Ore",
    postComment: "Pubblica commento",
    quickAdd: "Aggiungi attività",
    quickAddPlaceholder: "Nuova attività: scriva un titolo e prema Invio",
    quickAddHint:
      "Le parole con # diventano tag. L'attività finisce nel progetto e nella fase filtrati, altrimenti in Da fare.",
    addSubtask: "Aggiungi sottoattività",
    agentAuthor: "{{name}} (agente)",
    someone: "Qualcuno",
    activityComment: "{{author}} ha commentato",
    activityStatus: "{{author}} l'ha spostata da {{from}} a {{to}}",
    activityUpdated: "{{author}} ha modificato: {{fields}}",
    activityCreated: "{{author}} ha creato l'attività",
    activityLog: "Cronologia",
    noActivity: "Ancora nessuna voce.",
    commentPlaceholder:
      "Scriva un commento. Il Markdown funziona, Ctrl+Invio pubblica.",
    sectionHistory: "Cronologia",
    noValue: "Non impostato",
    emptyProjects: "Ancora nessun progetto",
    emptyProjectsHint:
      "Crei un progetto per un cliente per pianificare le attività e registrare le ore.",
    emptyTasks: "Nessuna attività qui",
    emptyTasksHint: "Ogni attività è associata a un progetto.",
    emptyTimesheets: "Nessuna ora registrata",
    emptyTimesheetsHint: "Registri ore su un progetto o cambi periodo.",
  },
};
