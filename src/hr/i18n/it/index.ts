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
      partTime: "Part-time",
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
  },
  defaultTypes: {
    paidLeave: "Ferie",
    sickLeave: "Malattia",
    unpaidLeave: "Aspettativa non retribuita",
  },
  fields: {
    workWeek: {
      label: "Giorni di lavoro abituali",
      description:
        "Seleziona i giorni in cui la persona lavora di solito. Se li deselezioni tutti, contano solo i turni con una data.",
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
    page: { label: "Pagina", description: "Numero di pagina, a partire da 1." },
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
      description: "L'indirizzo a cui i colleghi contattano questa persona.",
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
      label: "Tipo di rapporto",
      description:
        "Tempo pieno, part-time, collaboratore esterno o tirocinante.",
    },
    employmentTypeFilter: {
      description: "Solo questo tipo di rapporto.",
    },
    weeklyHours: {
      label: "Ore settimanali",
      description: "Orario di lavoro settimanale previsto dal contratto.",
      placeholder: "40",
    },
    startDate: { label: "Data di inizio" },
    endDate: { label: "Data di fine" },
    employeeStartDate: { description: "Primo giorno di lavoro." },
    employeeEndDate: { description: "Ultimo giorno di lavoro, se noto." },
    archiveEndDate: {
      description: "Ultimo giorno di lavoro. Se vuoto: oggi.",
    },
    country: {
      label: "Paese di lavoro",
      description: "Scegli il paese in cui lavora la persona.",
      placeholder: "Scegli un paese",
    },
    loginEmail: {
      label: "Accesso",
      description:
        "E-mail di un membro dell'azienda. Con un accesso la persona può richiedere da sé le proprie assenze.",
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
        "Costo di un'ora nella valuta dell'azienda, usato per valorizzare i fogli ore.",
      placeholder: "32.50",
    },
    notes: {
      label: "Note riservate",
      description: "Visibili solo a titolari, amministratori e contabili.",
      placeholder: "Dettagli del contratto, accordi",
    },
    isActive: { label: "Attivo" },
    code: { label: "Codice" },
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
      label: "Costi per reparto",
      description:
        "Crea in contabilità un centro di costo corrispondente, su cui imputare costi e spese.",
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
      description: "I tipi archiviati non si possono più richiedere.",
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
        "Il responsabile approva ogni richiesta. Se disattivato, le richieste inviate vengono approvate subito.",
    },
    requiresAllocation: {
      label: "Richiede assegnazione",
      description:
        "I dipendenti possono usare solo quanto assegnato per l'anno. Se disattivato: nessun limite, ad esempio per la malattia.",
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
      description: "Anno solare a cui si riferisce l'assegnazione.",
    },
    yearFilter: {
      description: "Solo questo anno solare.",
    },
    balanceYear: {
      description: "Anno solare. Se vuoto: l'anno in corso.",
    },
    amount: { label: "Quantità" },
    allocationAmount: {
      description:
        "Giorni o ore, nell'unità del tipo. Un valore negativo corregge un'assegnazione precedente.",
    },
    note: {
      label: "Nota",
      description: "Il motivo, ad esempio residuo dell'anno precedente.",
      placeholder: "Residuo dell'anno precedente",
    },
    requestEmployee: {
      description:
        "Chi si assenta. Senza i permessi di amministrazione, puoi scegliere solo te.",
    },
    requestStart: { description: "Primo giorno di assenza." },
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
  response: {
    id: "ID",
    total: "Totale",
    currentPage: "Pagina",
    pageSizeApplied: "Per pagina",
    pageCount: "Pagine",
    selectedCompanyId: "Azienda",
    canWrite: "Può modificare",
    canSeePrivate: "Vede i dati riservati",
    hasLogin: "Ha un accesso",
    employee: "Dipendente",
    department: "Reparto",
    type: "Tipo di assenza",
    allocation: "Assegnazione",
    request: "Richiesta di assenza",
    path: "Reparto",
    depth: "Livello",
    employeeCount: "Organico",
    dimensionId: "Centro di costo",
    directReports: "Collaboratori diretti",
    daysTakenThisYear: "Giorni di assenza usati quest'anno",
    allocated: "Assegnati",
    taken: "Usati",
    pending: "In attesa",
    remaining: "Residui",
    canSubmit: "Può inviare",
    canDecide: "Può decidere",
    canCancel: "Può annullare",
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
      "Un reparto non può stare dentro sé stesso o dentro uno dei suoi sottoreparti.",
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
      "{{hours}} ore non stanno in {{days}} giorni. Inserisci al massimo 24 ore al giorno.",
    crossYear:
      "Dividi il congedo in due richieste: una fino al 31 dicembre {{year}} e una dal 1° gennaio. I giorni vengono scalati dal saldo dell’anno a cui appartengono.",
    unitInUse:
      "Ci sono già assegnazioni o richieste per questo tipo. Per usare un’altra unità, crea un nuovo tipo.",
    typeInactive: "Questo tipo di assenza è archiviato.",
    hoursRequired: "Indica le ore. Questo tipo di assenza si misura in ore.",
    noWorkingDays:
      "La persona non ha giorni di lavoro programmati in questo periodo.",
    zeroAmount: "Inserisci una quantità diversa da 0.",
    overlap: "{{name}} è già assente dal {{start}} al {{end}}.",
    overBalance:
      "Per {{type}} {{year}} restano solo {{remaining}}. Questa richiesta ne usa {{amount}}.",
    notSelfService:
      "Puoi richiedere e modificare solo le tue assenze. Gli amministratori le gestiscono per tutti.",
    selfApproval: "Non puoi approvare o rifiutare le tue richieste di assenza.",
    notApprover:
      "Solo il responsabile del dipendente o un amministratore dell'azienda può decidere su questa richiesta.",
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
      description: "Il dipendente è in anagrafica.",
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
        "Il dipendente esce dall'anagrafica attiva e non può più richiedere assenze. Richieste e assegnazioni passate restano.",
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
    title: "Assegna ferie e permessi",
    titleShort: "Assegna",
    description:
      "Assegna a un dipendente giorni o ore per un tipo di assenza e un anno.",
    success: {
      title: "Assegnazione registrata",
      description: "Il saldo ora ne tiene conto.",
    },
  },
  allocationList: {
    title: "Assegnazioni",
    titleShort: "Assegnazioni",
    description: "Quanto è stato assegnato a ogni dipendente, per tipo e anno.",
    success: {
      title: "Assegnazioni caricate",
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
    description: "Richieste per stato e sul calendario.",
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
        "Ora decide il responsabile. I tipi senza approvazione vengono approvati subito.",
    },
    widget: {
      consequence:
        "I giorni risultano in attesa e riducono il residuo finché il responsabile non decide.",
    },
  },
  requestApprove: {
    title: "Approva richiesta",
    titleShort: "Approva",
    description: "Approva l’assenza.",
    success: {
      title: "Richiesta approvata",
      description: "I giorni risultano usati.",
    },
    widget: {
      consequence: "I giorni risultano usati e vengono scalati dal saldo.",
    },
  },
  requestRefuse: {
    title: "Rifiuta richiesta",
    titleShort: "Rifiuta",
    description: "Rifiuta la richiesta e spiega brevemente il motivo.",
    success: {
      title: "Richiesta rifiutata",
      description: "I giorni tornano nel saldo.",
    },
    widget: {
      consequence:
        "Il dipendente vede la tua nota. I giorni tornano nel saldo.",
    },
  },
  requestCancel: {
    title: "Annulla richiesta",
    titleShort: "Annulla",
    description: "Ritira una richiesta, anche se è già stata approvata.",
    success: {
      title: "Richiesta annullata",
      description: "I giorni tornano nel saldo.",
    },
    widget: {
      consequence: "I giorni in attesa o approvati tornano nel saldo.",
    },
  },
  balance: {
    title: "Ferie residue",
    titleShort: "Residui",
    description:
      "Per dipendente e tipo: assegnati, usati, in attesa e residui nell'anno.",
    success: {
      title: "Residui caricati",
      description: "I residui sono aggiornati.",
    },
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
    newAllocation: "Assegna",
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
    datedShiftsOnly: "Solo turni con una data",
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
      "Le assenze in giorni seguono l’orario di lavoro della persona. Inserisci le festività non lavorate fra i giorni di riposo programmati.",
    balanceLeft:
      "{{type}}: {{remaining}} residui, {{pending}} in attesa di approvazione.",
    balanceUnlimited: "{{type}}: nessun limite.",
    balanceLine:
      "{{remaining}} residui · {{taken}} usati · {{pending}} in attesa",
    balanceSubtitle: "Residui {{year}}",
    noCompany: "Non fa ancora parte di nessuna azienda.",
    emptyEmployees: "Nessun dipendente",
    emptyEmployeesHint:
      "Aggiungi chi lavora per te. Decidi tu se dare accesso.",
    emptyDepartments: "Nessun reparto",
    emptyDepartmentsHint:
      "Crei dei reparti per raggruppare dipendenti e costi.",
    emptyTypes: "Nessun tipo di assenza",
    emptyAllocations: "Nessuna assegnazione",
    emptyAllocationsHint: "Imposta il monte ferie annuale della persona.",
    emptyRequests: "Nessuna richiesta di assenza",
    nothingToApprove: "Non hai richieste da approvare",
    emptyBalances: "Nessun residuo da mostrare",
  },
};
