import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    revenue: "Fatturato sui progetti",
    margin: "Margine sui progetti",
    cost: "Costo del personale sui progetti",
    amountToInvoice: "Lavoro di progetto da fatturare",
  },
  category: "Progetti",
  tags: {
    projects: "Progetti",
    project: "Progetto",
    task: "Attività",
    timesheet: "Fogli ore",
    invoicing: "Fatturazione",
  },
  enums: {
    planClash: {
      off: "Assente",
      holiday: "Festivo",
      notScheduled: "Non in turno",
      trip: "In trasferta",
      doubleBooked: "Prenotato due volte",
    },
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
      backlog: "Più avanti",
      todo: "Da fare",
      inProgress: "In corso",
      review: "Da controllare",
      waitingDeploy: "Da consegnare",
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
      overdue: "In ritardo",
      all: "Tutte le attività",
      newFromPeople: "Novità dal team",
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
  plan: {
    week: {
      title: "Piano settimanale",
      description: "Chi lavora dove, giorno per giorno.",
      success: {
        title: "Caricato",
        description: "Il piano è aggiornato.",
      },
    },
    add: {
      title: "Pianifica intervento",
      description:
        "Assegna una o più persone a un progetto, per uno o più giorni.",
      submit: "Pianifica",
      success: {
        title: "Intervento pianificato",
        description: "È nel piano settimanale.",
      },
    },
    update: {
      title: "Modifica intervento",
      description: "Lo sposti a un altro giorno, orario o persona.",
      success: {
        title: "Intervento modificato",
        description: "Il piano settimanale mostra i nuovi dati.",
      },
    },
    delete: {
      title: "Rimuovi intervento",
      description:
        "Toglie questa persona dall’intervento in quel giorno. Le ore registrate restano.",
      success: {
        title: "Intervento rimosso",
        description: "Non è più nel piano settimanale.",
      },
    },
    copy: {
      title: "Copia settimana",
      description:
        "Riporti gli interventi di una settimana in un’altra, giorno per giorno.",
      submit: "Copia settimana",
      submitMove: "Sposta settimana",
      success: {
        title: "Settimana pronta",
        description: "Gli interventi sono nell’altra settimana.",
      },
    },
    fields: {
      startTime:
        "Quando inizia il lavoro. Vuoto: gli ultimi orari di questo progetto, altrimenti quelli abituali della persona.",
      endTime: "Quando finisce. Vuoto: come per l’inizio.",
      project: "Il progetto del lavoro.",
      task: "Un’attività di quel progetto, se serve.",
      person: "Chi esegue l’intervento.",
      assignmentId: "Intervento pianificato",
      week: {
        label: "Settimana",
        description:
          "Un giorno qualsiasi della settimana. Senza scelta: questa.",
      },
      date: {
        label: "Giorno",
        description: "Il giorno dell’intervento.",
      },
      fromDate: {
        label: "Dal",
        description: "Il primo giorno del lavoro.",
      },
      toDate: {
        label: "Al",
        description:
          "L’ultimo giorno. Vuoto: un solo giorno. I giorni non lavorativi e festivi in mezzo vengono saltati.",
      },
      note: {
        label: "Nota",
        description:
          "Cosa deve sapere la persona, per esempio su chiave o materiale.",
      },
      people: {
        label: "Chi",
        description: "Scelga almeno una persona.",
      },
      fromWeek: {
        label: "Dalla settimana",
        description: "Un giorno qualsiasi della settimana di partenza.",
      },
      toWeek: {
        label: "Alla settimana",
        description: "Un giorno qualsiasi della settimana di arrivo.",
      },
      move: {
        label: "Sposta invece di copiare",
        description: "Gli interventi lasciano la vecchia settimana.",
      },
    },
    response: {
      skipped: "Giorni saltati",
      clashCount: "Interventi con conflitto",
      people: "Persone",
      assignments: "Interventi",
      alreadyPlanned: "Già pianificati",
      copied: "Interventi copiati",
    },
    widget: {
      timesHint:
        "Senza orari valgono gli ultimi di questo progetto, altrimenti quelli abituali della persona.",
      nothingPlanned: "Nulla è stato pianificato",
      planFor: "Pianifica un intervento per {{name}} il {{day}}",
      jobs: "Interventi: {{count}}",
      clashes: "Con conflitto: {{count}}",
      myWeek: "La mia settimana",
      team: "Tutti",
      noEmployeeRecord:
        "Il suo accesso non è collegato a un dipendente, quindi non ha una settimana propria.",
      noEmployees: "Ancora nessun dipendente.",
      loading: "Caricamento della settimana",
      projectFirst: "Scelga prima un progetto.",
      alreadyPlanned: "Erano già pianificati: {{count}}",
      moved: "Spostati: {{count}}",
      copied: "Copiati: {{count}}",
      showWeek: "Mostra quella settimana",
    },
    errors: {
      range: "L’ultimo giorno precede il primo.",
      rangeTooLong: "Al massimo {{days}} giorni alla volta.",
      projectCancelled: "Questo progetto è annullato.",
      taskOfProject: "Quell’attività è di un altro progetto.",
      employee: "Quella persona non è un dipendente attivo di questa azienda.",
      alreadyPlanned: "Quella persona ha già quell’intervento a quell’ora.",
      sameWeek: "Scelga due settimane diverse.",
    },
  },
  fields: {
    startTime: {
      label: "Inizio",
      description:
        "Quando è iniziato il lavoro. Con inizio e fine le ore si calcolano da sole.",
    },
    endTime: {
      label: "Fine",
      description:
        "Quando è finito il lavoro. Una fine prima dell'inizio è il giorno dopo.",
    },
    breakMinutes: {
      label: "Pausa (minuti)",
      description: "Pausa non retribuita tra inizio e fine.",
    },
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
      description:
        "Puoi vedere le registrazioni di tutto il team o solo le tue.",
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
        'Inserisci un URL, un commit o un numero di ticket per riga. Per aggiungere un nome, usa "Etichetta | link".',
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
        "Chi ha lavorato. Se lasci il campo vuoto, le ore vengono registrate a tuo nome. Titolari e amministratori possono registrare le ore per chiunque.",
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
      description:
        "Se raggruppi per attività, la descrizione delle registrazioni senza attività assegnata compare in fattura.",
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
    fromDate: { label: "Ore a partire dal" },
    upToDate: {
      label: "Ore fino al",
      description: "Include le registrazioni fino a questa data compresa.",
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
        "Inserisci l’aliquota in percentuale, ad esempio 19 per il 19%. Se lasci il campo vuoto, si applica l’aliquota predefinita dell’azienda.",
      placeholder: "es. 19",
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
  figures: {
    title: "Cifre dei progetti",
    description:
      "Attività, ore, importi da fatturare e quanto rende ogni progetto.",
    range: "Periodo",
    overdueTasks: "Attività in ritardo",
    invoicedHoursAmount: "Fatturato dalle ore",
    invoicedHoursHint:
      "Imponibile delle righe di fattura per le ore registrate, bozze comprese.",
    revenueHint:
      "Fatture aperte e pagate meno le note di credito, nella valuta dell'azienda.",
    marginHint:
      "Imponibile fatturato meno il costo del personale, nella valuta dell'azienda.",
    byProject: "Progetti in cifre",
    hoursWithoutCost:
      "{{hours}} ore non hanno un costo noto e non sono incluse.",
    documentsWithoutRate:
      "Documenti senza tasso di cambio, non inclusi: {{count}}.",
  },
  response: {
    workingTimeNotes: "Controlla l'orario di lavoro",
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
    periodEnd: "Fine del periodo",
    billedPeriod: "Periodo fatturato",
    activityId: "Commento",
    statusCounts: "Attività per fase",
    newFromPeople: "Novità dal team",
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
    hoursOrTimes: "Inserisci le ore, oppure inizio e fine.",
    breakWithoutTimes: "Una pausa richiede inizio e fine.",
    startAndEnd: "Inserisci sia inizio sia fine, o nessuno dei due.",
    noTimeWorked: "Tolta la pausa non resta tempo lavorato.",
    hoursDiffer:
      "Inizio, fine e pausa fanno {{hours}} ore, non {{given}}. Cambia gli orari o lascia vuote le ore.",
    timesOverlap:
      "Si sovrappone al lavoro del {{date}} dalle {{start}} alle {{end}}.",
    validation: {
      title: "Controlla i dati",
      description: "Alcuni campi mancano o non sono validi.",
    },
    network: {
      title: "Nessuna connessione",
      description: "Il server non è raggiungibile. Riprova.",
    },
    unauthorized: {
      title: "Accedi prima",
      description: "Accedi per lavorare sui progetti.",
    },
    forbidden: {
      title: "Operazione non consentita",
      description: "Il tuo ruolo in questa azienda non consente questa azione.",
    },
    notFound: {
      title: "Non trovato",
      description:
        "Questo elemento non esiste o appartiene a un'altra azienda.",
    },
    server: {
      title: "Errore del server",
      description: "C’è stato un problema da parte nostra. Riprova.",
    },
    unknown: {
      title: "Errore imprevisto",
      description: "Qualcosa è andato storto. Riprova.",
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
    nameRequired: "Dai un nome al progetto.",
    titleRequired: "Inserisci un titolo.",
    invalidDates: "La data di fine è precedente alla data di inizio.",
    unknownPartner: "Scegli un contatto di questa azienda.",
    unknownEmployee: "Scegli una persona di questa azienda.",
    unknownProject: "Scegli un progetto di questa azienda.",
    unknownTask: "Scegli un’attività di questo progetto.",
    unknownParentTask:
      "L'attività principale deve appartenere allo stesso progetto.",
    taskCycle:
      "Un'attività non può stare sotto sé stessa o sotto una delle sue sotto-attività.",
    duplicateCode: "Il codice {{code}} è già usato da {{name}}.",
    hoursToInvoice:
      "Restano {{hours}} ore da fatturare. Fatturale o segnale come non fatturabili prima di continuare.",
    noLinkedEmployee:
      "Il tuo account non è collegato a un dipendente. Chiedi a un amministratore di collegarlo nella sezione Dipendenti, oppure scegli il dipendente.",
    employeeInactive: "{{name}} è archiviato.",
    rateManagersOnly:
      "Solo titolari, amministratori e il responsabile del progetto possono impostare una tariffa oraria sulle ore. Lascia il campo vuoto per usare la tariffa del progetto.",
    projectClosed: "{{name}} è chiuso. Lo riapra per registrare ore.",
    dayFull:
      "Il {{date}} ha già {{logged}} ore registrate. Ne restano al massimo {{left}} per la giornata.",
    entryInvoiced:
      "Queste ore sono nella fattura {{invoice}}. Annulla la fattura per poterle modificare.",
    noPartner: "Assegna prima un cliente al progetto.",
    notBillable: "Questo progetto non è fatturabile.",
    fixedPriceUseMilestone:
      "Questo è un progetto a corpo. Fattura uno stato di avanzamento al posto delle ore.",
    milestoneNeedsFixedPrice:
      "Gli stati di avanzamento valgono per i progetti a corpo. In questo caso, fattura le ore registrate.",
    milestoneRequired: "Inserisci lo stato di avanzamento e il suo importo.",
    nothingToInvoice: "Non restano ore fatturabili da fatturare.",
    selectionNotBillable:
      "Alcune ore selezionate sono già fatturate, non fatturabili o di un altro progetto.",
    noRate:
      "Imposta prima una tariffa oraria per il progetto o per le ore registrate.",
    alreadyInvoiced:
      "Qualcun altro ha fatturato alcune di queste ore nello stesso momento. La tua bozza è stata annullata. Ricarica la pagina e riprova.",
  },
  projectCreate: {
    title: "Nuovo progetto",
    titleShort: "Nuovo progetto",
    description:
      "Dai un nome al progetto e inserisci la data di fine se la conosci.",
    success: {
      title: "Progetto creato",
      description: "Ora puoi aggiungere attività a questo progetto.",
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
    description:
      "Cambia il cliente, il responsabile del progetto, la fatturazione, il budget o le date.",
    success: {
      title: "Progetto salvato",
      description: "Le modifiche sono state salvate.",
    },
  },
  projectArchive: {
    title: "Chiudi progetto",
    titleShort: "Chiudi progetto",
    description:
      "Segna il progetto come concluso o annullato. Prima fattura le ore ancora in sospeso.",
    success: {
      title: "Progetto chiuso",
      description: "Non è più possibile registrarvi ore.",
    },
    widget: {
      consequence:
        "Finché il progetto è chiuso, nessuno può registrare ore. Per riaprirlo, cambia il suo stato.",
    },
  },
  projectInvoice: {
    title: "Crea bozza di fattura",
    titleShort: "Bozza di fattura",
    description:
      "Prepara una bozza per il cliente a partire dalle ore del progetto o da un traguardo a prezzo fisso.",
    success: {
      title: "Bozza di fattura creata",
      description:
        "La bozza è salvata. Aprila per controllare importi e voci. Le ore restano nella bozza fino all’emissione o all’annullamento.",
    },
    widget: {
      openDraft: "Apri bozza",
      eligibleHours: "Ore da includere in questa bozza",
      sample:
        "Sono visibili le prime {{entries}} registrazioni. Il totale comprende tutte le ore fatturabili del periodo.",
      previewError:
        "Impossibile caricare le ore. Riapri il modulo per riprovare.",
      invalidPeriod:
        "La data di fine deve coincidere con quella di inizio o essere successiva.",
      hoursHint:
        "La bozza include solo le ore ancora da fatturare. Lascia vuota una data per rimuovere quel limite.",
      milestoneHint:
        "Crea una bozza di fattura con una sola riga per lo stato di avanzamento. Le ore registrate restano invariate.",
    },
  },
  taskComment: {
    title: "Commenta l'attività",
    titleShort: "Commenta",
    description:
      "Aggiungi un commento alla cronologia dell’attività. Se scegli un’altra fase, l’attività si sposta nello stesso passaggio.",
    success: {
      title: "Commento pubblicato",
      description: "Il commento è nella cronologia dell'attività.",
    },
  },
  taskCreate: {
    title: "Nuova attività",
    titleShort: "Nuova attività",
    description: "Aggiungi un’attività a un progetto.",
    success: {
      title: "Attività creata",
      description: "Apri l’attività salvata o aggiungine un’altra dall’elenco.",
    },
  },
  taskList: {
    title: "Attività",
    titleShort: "Attività",
    description:
      "Guarda le attività per fase sulla bacheca, per scadenza sul calendario, oppure filtra solo le tue.",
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
    description:
      "Cambia il titolo, la persona assegnata, la scadenza o le ore previste.",
    success: {
      title: "Attività salvata",
      description: "Le modifiche sono state salvate.",
    },
  },
  taskMove: {
    title: "Sposta attività",
    titleShort: "Sposta",
    description:
      "Sposta un’attività in un’altra fase della bacheca. Quando la segni come completata, viene registrata la data di chiusura.",
    success: {
      title: "Attività spostata",
      description: "La bacheca è aggiornata.",
    },
  },
  timesheetCreate: {
    title: "Registra ore",
    titleShort: "Registra ore",
    description: "Registra le ore lavorate su un progetto.",
    success: {
      title: "Ore registrate",
      description: "Contano per il budget e la fatturazione del progetto.",
    },
  },
  timesheetList: {
    title: "Fogli ore",
    titleShort: "Fogli ore",
    description:
      "Consulta le ore per progetto e dipendente. Filtra quelle di questa settimana, le tue o quelle da fatturare.",
    success: {
      title: "Ore caricate",
      description: "Il foglio ore è aggiornato.",
    },
  },
  timesheetUpdate: {
    title: "Correggi ore",
    titleShort: "Correggi ore",
    description:
      "Correggi la data, le ore o la descrizione. Le ore fatturate sono bloccate.",
    success: {
      title: "Ore corrette",
      description: "La modifica è stata salvata.",
    },
  },
  timesheetDelete: {
    title: "Elimina ore",
    titleShort: "Elimina ore",
    description:
      "Elimina le ore registrate per errore. Le ore fatturate sono bloccate.",
    success: {
      title: "Ore eliminate",
      description: "Non contano più per il progetto.",
    },
    widget: {
      consequence: "Le ore vengono eliminate definitivamente.",
    },
  },
  workingTime: {
    breakShort:
      "{{taken}} min di pausa. Oltre {{over}} h di lavoro ne servono {{required}}.",
    dayLong: "{{worked}} h di lavoro, più di {{max}} h in un giorno.",
    restShort:
      "{{rested}} h di riposo dal giorno prima, meno di {{required}} h.",
  },
  widget: {
    timesColumn: "Orario",
    times: "{{start}}–{{end}}, {{minutes}} min di pausa",
    overdueProjects: "Progetti in ritardo",
    projectDeadline: "Ripresa dal progetto",
    overdueWork: "Attività in ritardo",
    minutesLabel: "Minuti",
    minutesHelp: "Indica quanti minuti hai lavorato, per esempio 45.",
    minutes: "{{minutes}} min",
    useHours: "Inserisci in ore",
    useMinutes: "Inserisci in minuti",
    finishTask: "Segna come completata",
    taskFinished: "Hai completato «{{title}}».",
    taskAdded: "«{{title}}» aggiunta. Puoi inserire la prossima attività.",
    timeSaved:
      "Il tempo è stato salvato. Puoi tornare all’attività o consultare le ore registrate.",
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
    createInvoice: "Crea bozza di fattura",
    preparePeriodDraft: "Bozza per questo periodo",
    inInvoiceDraft: "Nella bozza di fattura",
    includedAmount: "In bozze e fatture",
    includedHours: "Ore in bozze o fatture",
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
    moreTaskActions: "Altre azioni",
    sectionMore: "Altri dati",
    sectionPlanning: "Pianificazione",
    sectionInvoices: "Fatture",
    sectionInvoice: "Fattura",
    sectionTask: "Attività",
    sectionTime: "Ore",
    postComment: "Pubblica commento",
    quickAdd: "Aggiungi attività",
    quickAddPlaceholder: "Nome attività",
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
    emptyTasksHint:
      "Dai un nome alla prima attività. Puoi scegliere una scadenza diversa nei dettagli aggiuntivi.",
    emptyTimesheets: "Nessuna ora registrata",
    emptyTimesheetsHint: "Registra le ore su un progetto o cambia periodo.",
  },
};
