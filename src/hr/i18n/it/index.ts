import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Dipendenti",
  tags: {
    hr: "Risorse umane",
    employee: "Dipendenti",
    department: "Reparti",
    timeOff: "Assenze",
  },
  enums: {
    workWeekday: {
      monday: "Lunedì",
      tuesday: "Martedì",
      wednesday: "Mercoledì",
      thursday: "Giovedì",
      friday: "Venerdì",
      saturday: "Sabato",
      sunday: "Domenica",
    },
    employmentType: {
      fullTime: "Tempo pieno",
      partTime: "Tempo parziale",
      contractor: "Collaboratore esterno",
      intern: "Tirocinante",
    },
    timeOffUnit: {
      days: "Giorni",
      hours: "Ore",
    },
    timeOffStatus: {
      draft: "Bozza",
      submitted: "In attesa di approvazione",
      approved: "Approvata",
      refused: "Rifiutata",
      cancelled: "Annullata",
    },
    statusFilter: {
      active: "Attivi",
      archived: "Archiviati",
      all: "Tutti",
    },
    requestScope: {
      all: "Tutte le richieste",
      mine: "Le mie richieste",
      toApprove: "Da approvare",
    },
    teamDay: {
      there: "C'è",
      away: "Assente",
      trip: "In trasferta",
      requested: "Assenza richiesta",
      holiday: "Festivo",
      free: "Riposo",
    },
  },
  defaultTypes: {
    paidLeave: "Ferie",
    sickLeave: "Malattia",
    unpaidLeave: "Congedo non retribuito",
  },
  fields: {
    workWeek: {
      label: "Giorni di lavoro abituali",
      description:
        "Seleziona i giorni di lavoro abituali. Se non ne selezioni nessuno, contano solo i turni che aggiungi per date specifiche.",
    },
    extraWorkDays: {
      label: "Turni aggiuntivi",
      description: "Aggiungi le date di lavoro fuori dall’orario settimanale.",
    },
    daysOff: {
      label: "Giorni di riposo programmati",
      description:
        "Aggiungi i giorni di riposo, comprese le festività in cui la persona non lavora.",
    },
    companyId: {
      label: "Azienda",
      description: "L'azienda a cui appartiene questa scheda.",
    },
    search: {
      label: "Cerca",
      description: "Nome, matricola, mansione o e-mail.",
      placeholder: "Cerca",
    },
    statusFilter: {
      label: "Stato",
      description: "Mostra le schede attive, archiviate o tutte.",
    },
    page: {
      label: "Pagina",
      description: "Numero di pagina, a partire da 1.",
    },
    pageSize: {
      label: "Per pagina",
      description: "Righe per pagina (massimo 200).",
    },
    name: {
      label: "Nome",
      description: "Nome completo come compare su contratto e busta paga.",
      placeholder: "Anna Weber",
    },
    employeeNumber: {
      label: "Matricola",
      description:
        "Il numero di matricola del dipendente. Deve essere univoco nell’azienda.",
      placeholder: "E-0001",
    },
    jobTitle: {
      label: "Mansione",
      description:
        "Il ruolo della persona, ad esempio responsabile di magazzino.",
      placeholder: "Responsabile di magazzino",
    },
    workEmail: {
      label: "E-mail di lavoro",
      description:
        "Indirizzo a cui il personale può contattare questa persona.",
      placeholder: "name@example.com",
    },
    workPhone: {
      label: "Telefono di lavoro",
      description: "Numero diretto o cellulare aziendale.",
      placeholder: "+49 30 1234567",
    },
    departmentId: {
      label: "Reparto",
      description: "Il reparto in cui lavora questa persona.",
    },
    departmentFilter: {
      description: "Solo le persone di questo reparto.",
    },
    managerId: {
      label: "Responsabile",
      description:
        "Il superiore diretto di questa persona. Approva le sue assenze.",
    },
    employmentType: {
      label: "Tipo di rapporto di lavoro",
      description:
        "Tempo pieno, tempo parziale, collaborazione esterna o tirocinio.",
    },
    employmentTypeFilter: {
      description: "Solo questo tipo di rapporto.",
    },
    weeklyHours: {
      label: "Ore settimanali",
      description: "Orario di lavoro settimanale previsto dal contratto.",
      placeholder: "40",
    },
    startDate: {
      label: "Data di inizio",
    },
    endDate: {
      label: "Data di fine",
    },
    employeeStartDate: {
      description: "Primo giorno di lavoro.",
    },
    employeeEndDate: {
      description: "Ultimo giorno di lavoro, se noto.",
    },
    archiveEndDate: {
      description:
        "Ultimo giorno di lavoro. Se lasci il campo vuoto, si usa la data di oggi.",
    },
    country: {
      label: "Paese di lavoro",
      description: "Scegli il paese in cui lavora la persona.",
      placeholder: "Scegli un paese",
    },
    loginEmail: {
      label: "Accesso",
      description:
        "Seleziona l'e-mail di un membro dell'azienda per permettergli di richiedere ferie e permessi in autonomia.",
      placeholder: "name@example.com",
    },
    iban: {
      label: "IBAN",
      description: "Conto bancario per i rimborsi spese.",
      placeholder: "DE89 3704 0044 0532 0130 00",
    },
    hourlyCost: {
      label: "Costo orario",
      description:
        "Costo di un'ora di lavoro nella valuta aziendale. Serve a calcolare il costo delle ore registrate.",
      placeholder: "32.50",
    },
    notes: {
      label: "Note riservate",
      description: "Visibili solo a titolari, amministratori e contabili.",
      placeholder: "Dettagli del contratto, accordi",
    },
    isActive: {
      label: "Attivo",
    },
    code: {
      label: "Codice",
    },
    departmentName: {
      description: "Nome del reparto, ad esempio Magazzino.",
      placeholder: "Magazzino",
    },
    departmentCode: {
      description:
        "Codice breve per i report. Univoco all'interno dell'azienda.",
      placeholder: "WH",
    },
    parentId: {
      label: "Reparto superiore",
      description: "Il reparto di cui fa parte questo.",
    },
    managerEmployeeId: {
      label: "Capo reparto",
      description: "Il dipendente che guida questo reparto.",
    },
    createDimension: {
      label: "Imputa i costi al reparto",
      description:
        "Crea un centro di costo in contabilità a cui imputare i costi e le spese del reparto.",
    },
    typeName: {
      description:
        "Nome mostrato ai dipendenti, ad esempio Giorni di formazione.",
      placeholder: "Giorni di formazione",
    },
    typeCode: {
      description: "Codice stabile per le esportazioni, ad esempio TRAINING.",
      placeholder: "TRAINING",
    },
    typeActive: {
      description:
        "Se archivi questo tipo di assenza, i dipendenti non potranno più richiederlo.",
    },
    unit: {
      label: "Unità",
      description: "Conteggiato in giorni o in ore.",
    },
    isPaid: {
      label: "Retribuita",
      description:
        "Il dipendente mantiene la retribuzione durante questa assenza.",
    },
    requiresApproval: {
      label: "Richiede approvazione",
      description:
        "Il responsabile approva ogni richiesta. Se disattivi questa opzione, le richieste vengono approvate appena inviate.",
    },
    requiresAllocation: {
      label: "Limita ai giorni spettanti",
      description:
        "Ognuno può usare solo i giorni spettanti dell'anno. Disattivato: nessun limite, ad esempio per malattia.",
    },
    sortOrder: {
      label: "Ordine",
      description: "I numeri più bassi vengono prima.",
    },
    employeeId: {
      label: "Dipendente",
      description: "Il dipendente.",
    },
    employeeFilter: {
      description: "Solo questo dipendente.",
    },
    typeId: {
      label: "Tipo di assenza",
      description: "Ferie, malattia o un altro tipo.",
    },
    typeFilter: {
      description: "Solo questo tipo.",
    },
    year: {
      label: "Anno",
      description: "L'anno solare a cui si riferiscono i giorni.",
    },
    yearFilter: {
      description: "Solo questo anno solare.",
    },
    balanceYear: {
      description: "Anno solare. Se vuoto: l'anno in corso.",
    },
    amount: {
      label: "Quantità",
    },
    allocationAmount: {
      description:
        "Numero di giorni o ore. Un valore negativo corregge un inserimento precedente.",
    },
    note: {
      label: "Nota",
      description: "Il motivo, ad esempio residuo dell'anno precedente.",
      placeholder: "Residuo dell'anno precedente",
    },
    requestEmployee: {
      description:
        "Scegli chi deve assentarsi. Senza permessi di amministrazione puoi selezionare solo il tuo nominativo.",
    },
    requestStart: {
      description: "Primo giorno di assenza.",
    },
    requestEnd: {
      description: "Ultimo giorno di assenza. Lascia vuoto per un solo giorno.",
    },
    hours: {
      label: "Ore",
      description: "Ore di assenza, per i tipi conteggiati in ore.",
    },
    reason: {
      label: "Motivo",
      description: "Facoltativo. Visibile a chi approva.",
      placeholder: "Ferie estive",
    },
    requestId: {
      label: "Richiesta di assenza",
      description: "La richiesta da modificare.",
    },
    requestStatus: {
      label: "Stato",
      description: "Bozza, in attesa, approvata, rifiutata o annullata.",
    },
    scope: {
      label: "Mostra",
      description:
        "Tutte le richieste, le tue o quelle che aspettano una tua decisione.",
    },
    decisionNote: {
      label: "Nota per il dipendente",
      description: "Mostrata al dipendente insieme alla decisione.",
      placeholder: "Buone ferie",
    },
  },
  figures: {
    title: "Cifre del personale",
    description:
      "Persone per reparto e tipo, chi è assente oggi e quali richieste attendono una decisione.",
    range: "Periodo",
    peopleByDepartment: "Persone per reparto",
    peopleByType: "Persone per tipo di contratto",
    absentToday: "Assenti oggi",
    absentTodayHint: "Persone con un'assenza approvata per oggi.",
    absentTodayList: "Chi è assente oggi",
    requestsToApprove: "Assenze da approvare",
    noDepartment: "Senza reparto",
    ownTeamOnly: "Solo tu e le persone che gestisci.",
  },
  response: {
    id: "ID",
    total: "Totale",
    currentPage: "Pagina",
    pageSizeApplied: "Per pagina",
    pageCount: "Pagine",
    selectedCompanyId: "Azienda",
    canWrite: "Può modificare",
    canSeePrivate: "Vede i dati riservati",
    hasLogin: "Accesso attivo",
    employee: "Dipendente",
    department: "Reparto",
    type: "Tipo di assenza",
    allocation: "Giorni spettanti",
    request: "Richiesta di assenza",
    path: "Reparto",
    depth: "Livello",
    employeeCount: "Organico",
    dimensionId: "Centro di costo",
    directReports: "Collaboratori diretti",
    daysTakenThisYear: "Giorni approvati quest'anno",
    allocated: "Spettanti",
    taken: "Approvati",
    pending: "In attesa",
    remaining: "Restano",
    carriedIn: "Riportato dall'anno precedente",
    carriedOut: "Riportato all'anno successivo",
    lastYearLeft: "Restano dall'anno precedente",
    canSubmit: "Può inviare",
    canDecide: "Può decidere",
    canCancel: "Può annullare",
    why: "Da dove viene",
    left: "Cosa resta",
    allowanceEntered: "Giorni spettanti inseriti",
  },
  errors: {
    workCalendarOverlap:
      "Una data non può essere sia un turno sia un giorno di riposo. Rimuovila da uno degli elenchi.",
    validation: {
      title: "Controlla i dati",
      description: "Alcuni campi mancano o non sono validi.",
    },
    network: {
      title: "Nessuna connessione",
      description: "Il server non è raggiungibile. Riprova.",
    },
    unauthorized: {
      title: "Accesso richiesto",
      description: "Accedi per gestire il personale.",
    },
    forbidden: {
      title: "Operazione non consentita",
      description: "Il tuo ruolo in questa azienda non consente questa azione.",
    },
    notFound: {
      title: "Non trovato",
      description: "Questa scheda non esiste o appartiene a un'altra azienda.",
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
      description: "Prima salva o scarta le modifiche.",
    },
    conflict: {
      title: "Al momento non è possibile",
      description: "La scheda è cambiata o è in conflitto con un'altra.",
    },
    nameRequired: "Inserisci un nome.",
    invalidIban: "{{value}} non è un IBAN valido.",
    invalidDates: "La data di fine è precedente alla data di inizio.",
    unknownDepartment: "Scegli un reparto di questa azienda.",
    unknownManager: "Scegli una persona di questa azienda.",
    unknownType: "Scegli un tipo di assenza di questa azienda.",
    managerCycle:
      "Nessuno può essere responsabile di sé stesso o dipendere da un proprio collaboratore.",
    departmentCycle:
      "Un reparto non può dipendere da sé stesso né da uno dei propri sottoreparti.",
    duplicateNumber: "La matricola {{number}} è già assegnata a {{name}}.",
    duplicateCode: "Il codice {{code}} è già in uso.",
    notAMember:
      "{{email}} non fa parte di questa azienda. Invita prima la persona, poi collega il suo accesso.",
    loginLinked: "Questo accesso è già collegato a {{name}}.",
    managesOthers:
      "{{name}} è ancora responsabile di {{names}}. Assegna prima un altro responsabile.",
    departmentInUse:
      "{{name}} ha ancora {{employees}} dipendenti attivi e {{children}} sottoreparti attivi. Spostali prima di procedere.",
    employeeInactive: "Questo dipendente è archiviato.",
    hoursExceedSpan:
      "Hai indicato {{hours}} ore per {{days}} giorni. Il massimo è di 24 ore al giorno.",
    crossYear:
      "Dividi il congedo in due richieste: una fino al 31 dicembre {{year}} e una dal 1° gennaio. I giorni vengono scalati dal saldo dell’anno a cui appartengono.",
    unitInUse:
      "Questo tipo ha già giorni spettanti o richieste, quindi l'unità non può cambiare. Crea un nuovo tipo.",
    typeInactive: "Questo tipo di assenza è archiviato.",
    hoursRequired: "Indica le ore. Questo tipo di assenza si misura in ore.",
    noWorkingDays:
      "La persona non ha giorni di lavoro programmati in questo periodo.",
    zeroAmount: "Inserisci una quantità diversa da 0.",
    overlap: "{{name}} è già assente dal {{start}} al {{end}}.",
    overBalance:
      "La richiesta è di {{amount}}. Per {{type}} nel {{year}} restano {{remaining}}.",
    notSelfService:
      "Puoi richiedere e modificare solo le tue assenze. Gli amministratori le gestiscono per tutti.",
    selfApproval: "Non puoi approvare o rifiutare le tue richieste di assenza.",
    notApprover:
      "Solo il responsabile diretto o un amministratore dell'azienda può approvare o rifiutare questa richiesta.",
    wrongStatus:
      "Questa richiesta è nello stato {{status}}. Ora questo passaggio non è possibile.",
  },
  employeeCreate: {
    title: "Nuovo dipendente",
    titleShort: "Nuovo dipendente",
    description:
      "Aggiungi una persona che lavora per l’azienda. L’accesso è facoltativo.",
    success: {
      title: "Dipendente aggiunto",
      description: "Trovi il dipendente nell'anagrafica del personale.",
    },
  },
  employeeList: {
    title: "Dipendenti",
    titleShort: "Dipendenti",
    description: "Tutte le persone che lavorano per l'azienda, per reparto.",
    success: {
      title: "Dipendenti caricati",
      description: "L'anagrafica dipendenti è aggiornata.",
    },
  },
  employeeGet: {
    title: "Dipendente",
    titleShort: "Dipendente",
    description:
      "Un dipendente con reparto, responsabile, collaboratori diretti e ferie residue dell'anno.",
    success: {
      title: "Dipendente caricato",
      description: "La scheda del dipendente è aggiornata.",
    },
  },
  employeeUpdate: {
    title: "Modifica dipendente",
    titleShort: "Modifica",
    description:
      "Modifica mansione, reparto, responsabile, accesso o dati riservati.",
    success: {
      title: "Dipendente salvato",
      description: "Le modifiche sono salvate.",
    },
  },
  employeeArchive: {
    title: "Archivia dipendente",
    titleShort: "Archivia",
    description:
      "Archivia chi ha lasciato l’azienda. Lo storico resta disponibile.",
    success: {
      title: "Dipendente archiviato",
      description: "Non compare più nell'anagrafica attiva.",
    },
    widget: {
      consequence:
        "La persona esce dall'elenco dei dipendenti e non può più chiedere assenze. Richieste e giorni passati restano.",
    },
  },
  departmentCreate: {
    title: "Nuovo reparto",
    titleShort: "Nuovo reparto",
    description: "Aggiungi un reparto, anche all’interno di un altro.",
    success: {
      title: "Reparto aggiunto",
      description: "Ora puoi assegnare dipendenti al reparto.",
    },
  },
  departmentList: {
    title: "Reparti",
    titleShort: "Reparti",
    description: "Come è organizzata l'azienda, con capi reparto e organico.",
    success: {
      title: "Reparti caricati",
      description: "La struttura dei reparti è aggiornata.",
    },
  },
  departmentUpdate: {
    title: "Modifica reparto",
    titleShort: "Modifica",
    description:
      "Rinomina o sposta un reparto, oppure cambia chi ne è responsabile.",
    success: {
      title: "Reparto salvato",
      description: "Le modifiche sono salvate.",
    },
  },
  departmentArchive: {
    title: "Archivia reparto",
    titleShort: "Archivia",
    description: "Archivia un reparto in cui non lavora più nessuno.",
    success: {
      title: "Reparto archiviato",
      description: "Non compare più nella struttura attiva.",
    },
    widget: {
      consequence:
        "Possibile solo se non vi restano dipendenti attivi né sottoreparti attivi.",
    },
  },
  typeCreate: {
    title: "Nuovo tipo di assenza",
    titleShort: "Nuovo tipo",
    description:
      "Aggiungi un tipo di assenza, per esempio giorni di formazione o congedo parentale.",
    success: {
      title: "Tipo di assenza aggiunto",
      description: "Ora i dipendenti possono richiederlo.",
    },
  },
  typeList: {
    title: "Tipi di assenza",
    titleShort: "Tipi di assenza",
    description:
      "I tipi di assenza previsti dalla tua azienda e le loro regole.",
    success: {
      title: "Tipi di assenza caricati",
      description: "L'elenco è aggiornato.",
    },
  },
  typeUpdate: {
    title: "Modifica tipo di assenza",
    titleShort: "Modifica",
    description:
      "Rinomina un tipo di assenza, cambiane le regole o archivialo.",
    success: {
      title: "Tipo di assenza salvato",
      description: "Le modifiche valgono per le nuove richieste.",
    },
  },
  allocationCreate: {
    title: "Inserisci i giorni spettanti",
    titleShort: "Inserisci giorni",
    description: "Quanti giorni o ore la persona può usare in un anno.",
    carry: {
      done: "Riportato dal {{year}} al {{next}}: {{amount}}",
      from: "Anno da cui vengono i giorni",
      title: "Riporta le ferie del {{year}}",
      help: "I giorni escono dal {{year}} e valgono nel {{next}}. Niente conta due volte.",
      note: "Riporto dal {{year}} al {{next}}",
    },
    success: {
      title: "Giorni inseriti",
      description: "I giorni si possono già usare.",
    },
  },
  allocationList: {
    title: "Giorni spettanti per anno",
    titleShort: "Giorni spettanti",
    description:
      "I giorni o le ore che spettano a ogni persona in un anno. Quanti ne restano è in Ferie residue.",
    success: {
      title: "Giorni caricati",
      description: "L'elenco è aggiornato.",
    },
  },
  requestCreate: {
    title: "Richiedi un'assenza",
    titleShort: "Richiedi un'assenza",
    description:
      "Scegli il tipo di assenza e le date. Potrai inviare la richiesta al passaggio successivo.",
    success: {
      title: "Bozza salvata",
      description: "Invia la richiesta al responsabile.",
    },
  },
  requestList: {
    title: "Assenze",
    titleShort: "Assenze",
    description: "Filtra le richieste per stato o consultale nel calendario.",
    success: {
      title: "Assenze caricate",
      description: "L'elenco è aggiornato.",
    },
  },
  requestSubmit: {
    title: "Invia richiesta",
    titleShort: "Invia",
    description: "Invia la bozza al responsabile.",
    success: {
      title: "Richiesta inviata",
      description:
        "La richiesta passa al responsabile. Se non serve la sua approvazione, viene approvata subito.",
    },
    widget: {
      consequence:
        "I giorni o le ore richiesti vengono scalati dal saldo disponibile in attesa della decisione.",
    },
  },
  requestApprove: {
    title: "Approva richiesta",
    titleShort: "Approva",
    description: "Approva l’assenza.",
    success: {
      title: "Richiesta approvata",
      description: "I giorni vengono scalati da quelli spettanti.",
    },
    widget: {
      approvedFor: "Richiesta di {{name}} approvata.",
      leftAfter: "Restano poi",
      alsoAway: "Assenti negli stessi giorni",
      nobodyAway: "Nessuno",
      consequence:
        "L'assenza è confermata e i giorni vengono scalati da quelli spettanti.",
    },
  },
  requestRefuse: {
    title: "Rifiuta richiesta",
    titleShort: "Rifiuta",
    description: "Rifiuta la richiesta e spiega brevemente il motivo.",
    success: {
      title: "Richiesta rifiutata",
      description: "I giorni o le ore tornano disponibili.",
    },
    widget: {
      consequence:
        "Il dipendente vede la tua nota. I giorni o le ore tornano disponibili.",
    },
  },
  requestCancel: {
    title: "Annulla richiesta",
    titleShort: "Annulla",
    description: "Ritira una richiesta, anche se è già stata approvata.",
    success: {
      title: "Richiesta annullata",
      description: "I giorni o le ore tornano disponibili.",
    },
    widget: {
      consequence:
        "I giorni o le ore in attesa o già approvati tornano disponibili.",
    },
  },
  balance: {
    plusLastYear: "{{left}} + {{amount}} del {{year}}",
    search: "Cerca per nome",
    grants: "Vedi i giorni spettanti",
    title: "Ferie residue",
    titleShort: "Ferie residue",
    description: "Quanti giorni restano a ogni persona e da dove vengono.",
    success: {
      title: "Caricato",
      description: "I saldi sono aggiornati.",
    },
    why: {
      allowance: "{{amount}} spettanti",
      carriedIn: "{{amount}} riportati dal {{year}}",
      carriedOut: "{{amount}} riportati al {{year}}",
      approved: "{{amount}} approvati ({{dates}})",
      waiting: "{{amount}} in attesa ({{dates}})",
      more: "altri {{count}}",
      noAllowance: "Per il {{year}} non ci sono ancora giorni spettanti.",
      lastYear: "restano {{amount}} del {{year}}, non ancora riportati",
      nothing: "Nessuna voce.",
    },
    takeOver: "Riporta {{amount}} di ferie {{year}}",
    left: "{{type}} {{year}}: restano {{remaining}}",
    sentence: "{{type}} {{year}}: ora restano {{remaining}} ({{why}}).",
    after: "Dopo questa assenza: {{amount}}.",
    requests: "Vedi le assenze",
    leftIn: "Restano nel {{year}}",
    approvedIn: "Giorni approvati nel {{year}}",
    notEntered: "Non inserito",
  },
  workflow: {
    upcoming: "Prossime assenze",
    nextWeek: "Prossima settimana",
    recordTimeOff: "Registra assenza",
    recordNow:
      "L’assenza verrà registrata o, se necessario, inviata per l’approvazione.",
    recorded: "Assenza registrata",
    recordedMessage: "Le date sono confermate. Non serve fare altro.",
    submitted: "Inviata per approvazione",
    submittedMessage:
      "Le date saranno confermate dopo l’approvazione della richiesta.",
    allowanceAdded:
      "I giorni spettanti del {{year}} sono aumentati di {{amount}}.",
    grantAndRecord: "Aggiungi {{amount}} e registra l'assenza",
    grantDays: "Inserisci giorni",
    employeeReady:
      "{{name}} è nell’elenco del personale. Ora puoi registrare i suoi giorni di assenza.",
    saveEmployee: "Salva dipendente",
  },
  widget: {
    back: "Indietro",
    save: "Salva",
    saveDraft: "Salva bozza",
    edit: "Modifica",
    archive: "Archivia",
    submit: "Invia",
    approve: "Approva",
    refuse: "Rifiuta",
    cancelRequest: "Annulla richiesta",
    retry: "Riprova",
    loading: "Caricamento",
    yes: "Sì",
    no: "No",
    active: "Attivo",
    archived: "Archiviato",
    count: "{{shown}} di {{total}}",
    newEmployee: "Nuovo dipendente",
    newDepartment: "Nuovo reparto",
    newType: "Nuovo tipo",
    newAllocation: "Inserisci giorni",
    newRequest: "Richiedi assenza",
    openEmployee: "Apri scheda",
    allDepartments: "Tutti i reparti",
    allTypes: "Tutti i tipi",
    allRequests: "Tutte le richieste",
    requestTimeOff: "Richiedi assenza",
    sectionIdentity: "Persona",
    sectionWorkCalendar: "Orario di lavoro",
    addCalendarDate: "Aggiungi data a {{label}}",
    removeCalendarDate: "Rimuovi il {{date}}",
    datedShiftsOnly: "Solo turni con data specifica",
    sectionWork: "Lavoro",
    sectionPrivate: "Riservato",
    sectionMore: "Altri dati",
    sectionPay: "Conto bancario, costo e note (riservato)",
    sectionTimeOff: "Assenze {{year}}",
    noLogin: "Nessun accesso",
    remainingOf: "{{remaining}} residui su {{allocated}}",
    unlimited: "Nessun limite",
    headcount: "{{count}} persone",
    period: "Periodo",
    holidaysHint:
      "Contano solo i giorni in cui la persona lavora. I festivi non consumano ferie.",
    noCompany: "Non fa ancora parte di nessuna azienda.",
    emptyEmployees: "Nessun dipendente",
    emptyEmployeesHint:
      "Aggiungi chi lavora per te. Decidi tu se dare accesso.",
    emptyDepartments: "Nessun reparto",
    emptyDepartmentsHint:
      "Crea i reparti per raggruppare il personale e i relativi costi.",
    emptyTypes: "Nessun tipo di assenza",
    emptyAllocations: "Nessun giorno inserito",
    emptyAllocationsHint:
      "Assegna i giorni o le ore di ferie e permesso che ogni persona può usare durante l'anno.",
    emptyRequests: "Nessuna richiesta di assenza",
    nothingToApprove: "Non hai richieste da approvare",
    emptyBalances: "Nessun dipendente",
  },
  holidays: {
    counted: "Si scalano {{amount}}.",
    free: "{{days}}: festivi, non contano.",
    regionUnknown:
      "I festivi della tua regione contano solo se è indicata nell'indirizzo dell'azienda.",
    national:
      "Conosciamo solo i festivi nazionali. Inserisci quelli locali come giorni liberi nell'orario di lavoro.",
    missing:
      "Per questo paese non c'è un calendario dei festivi. Inseriscili come giorni liberi nell'orario di lavoro.",
  },
  team: {
    title: "Chi c'è?",
    description: "Scegli un giorno e guarda chi c'è e chi manca.",
    success: {
      title: "Caricato",
      description: "La settimana è aggiornata.",
    },
    summary: "{{day}}: {{parts}}",
    thereOf: "presenti {{there}} su {{total}}",
    awayCount: "assenti {{count}}",
    tripCount: "in trasferta {{count}}",
    askedCount: "richieste da decidere: {{count}}",
    asked: "Richiesto, da decidere ({{count}})",
    decide: "Decidi le richieste",
    holiday: "{{day}} è festivo",
    nobodyWorks: "{{day}}: nessuno in turno",
    day: {
      label: "Giorno",
      description: "Il giorno da controllare. Vuoto: oggi.",
    },
    week: "Tutta la settimana",
    previousWeek: "Settimana precedente",
    nextWeek: "Settimana successiva",
    today: "Oggi",
    away: "Assenti ({{count}})",
    there: "Presenti ({{count}})",
    off: "Non lavorano quel giorno ({{count}})",
    trip: "In trasferta ({{count}})",
    awayUntil: "{{type}} fino al {{date}}",
    tripUntil: "Trasferta: {{place}}, fino al {{date}}",
    askedUntil: "Richiesta: {{type}} fino al {{date}}",
    allThere: "{{day}}: ci sono tutti ({{total}})",
  },
};
