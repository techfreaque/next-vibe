import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Projekte",
  tags: {
    projects: "Projekte",
    project: "Projekt",
    task: "Aufgaben",
    timesheet: "Zeiterfassung",
    invoicing: "Abrechnung",
  },
  enums: {
    projectStatus: {
      active: "Aktiv",
      onHold: "Pausiert",
      done: "Abgeschlossen",
      cancelled: "Abgebrochen",
    },
    billingMode: {
      nonBillable: "Nicht abrechenbar",
      timeAndMaterials: "Nach Aufwand",
      fixedPrice: "Festpreis",
    },
    taskStatus: {
      backlog: "Backlog",
      todo: "Offen",
      inProgress: "In Arbeit",
      review: "In Prüfung",
      waitingDeploy: "Wartet auf Deployment",
      waitingDecision: "Wartet auf Entscheidung",
      done: "Erledigt",
      cancelled: "Abgebrochen",
    },
    activityKind: {
      created: "Angelegt",
      comment: "Kommentar",
      status: "Phasenwechsel",
      updated: "Änderung",
    },
    inbox: {
      all: "Alle Aufgaben",
      newFromPeople: "Neu von Menschen",
      open: "Offene Aufgaben",
    },
    taskPriority: {
      normal: "Normal",
      high: "Hoch",
      urgent: "Dringend",
    },
    scope: {
      all: "Alle",
      mine: "Meine",
    },
    period: {
      all: "Gesamter Zeitraum",
      thisWeek: "Diese Woche",
      lastWeek: "Letzte Woche",
      thisMonth: "Dieser Monat",
    },
    billingState: {
      toInvoice: "Abzurechnen",
      invoiced: "Abgerechnet",
      nonBillable: "Nicht abrechenbar",
    },
    invoiceGrouping: {
      perTask: "Eine Position je Aufgabe",
      perEmployee: "Eine Position je Mitarbeiter",
    },
    invoiceMode: {
      hours: "Erfasste Stunden",
      milestone: "Festpreis-Meilenstein",
    },
  },
  fields: {
    companyId: {
      label: "Unternehmen",
      description: "Das Unternehmen, zu dem der Datensatz gehört.",
    },
    search: {
      label: "Suche",
      description: "Nach Name, Kürzel, Kunde oder Beschreibung suchen.",
      placeholder: "Suchen",
    },
    scope: {
      label: "Von wem",
      description: "Einträge aller Mitarbeiter oder nur Ihre eigenen.",
    },
    page: { label: "Seite", description: "Seitennummer." },
    pageSize: { label: "Pro Seite", description: "Zeilen pro Seite." },
    projectId: {
      label: "Projekt",
      description: "Das Projekt.",
    },
    projectFilter: {
      description: "Nur dieses Projekt anzeigen.",
    },
    employeeId: {
      label: "Mitarbeiter",
    },
    employeeFilter: {
      description: "Nur diesen Mitarbeiter anzeigen.",
    },
    partnerFilter: {
      description: "Nur Projekte dieses Kunden anzeigen.",
    },
    managerFilter: {
      description: "Nur Projekte anzeigen, die diese Person leitet.",
    },
    name: {
      label: "Name",
      description: "Bezeichnung des Projekts.",
      placeholder: "Relaunch der Website",
    },
    code: {
      label: "Kürzel",
      description: "Kurze Projektnummer, eindeutig im Unternehmen.",
      placeholder: "WEB-26",
    },
    partnerId: {
      label: "Kunde",
      description: "An wen die Stunden abgerechnet werden.",
    },
    managerEmployeeId: {
      label: "Projektleiter",
      description: "Der Mitarbeiter, der das Projekt verantwortet.",
    },
    billingMode: {
      label: "Abrechnung",
      description:
        "Nach Aufwand rechnet die erfassten Stunden zum Stundensatz ab. Festpreis rechnet Meilensteine ab. Nicht abrechenbar hält die Zeit intern.",
    },
    hourlyRate: {
      label: "Stundensatz",
      description: "Verkaufspreis pro Stunde, netto.",
      placeholder: "90",
    },
    currency: {
      label: "Währung",
      description: "Währung des Stundensatzes und der Rechnungen.",
      placeholder: "Unternehmenswährung",
    },
    fixedPrice: {
      label: "Festpreis",
      description: "Vereinbarter Preis für das gesamte Projekt, netto.",
      placeholder: "12000",
    },
    budgetHours: {
      label: "Budget (Stunden)",
      description: "Für das Projekt eingeplante Stunden.",
      placeholder: "120",
    },
    startDate: {
      label: "Beginn",
      description: "Erster Projekttag.",
    },
    endDate: {
      label: "Ende",
      description: "Geplanter letzter Tag.",
    },
    description: {
      label: "Beschreibung",
      description: "Leistungsumfang und Hinweise für das Team.",
      placeholder: "Was zum Umfang gehört und was nicht",
    },
    createDimension: {
      label: "Erlöse und Kosten je Projekt auswerten",
      description:
        "Legt in der Buchhaltung einen passenden Kostenträger an, damit Erlöse und Kosten je Projekt ausgewertet werden können.",
    },
    status: {
      label: "Status",
      description: "Wo das Projekt gerade steht.",
    },
    statusFilter: {
      description: "Nur Projekte mit diesem Status anzeigen.",
    },
    closeStatus: {
      description:
        "Abgeschlossen, wenn die Leistung erbracht ist, abgebrochen, wenn die Arbeit eingestellt wurde.",
    },
    title: {
      label: "Aufgabe",
      description: "Was zu tun ist.",
      placeholder: "Startseite gestalten",
    },
    taskId: {
      label: "Aufgabe",
      description: "Die Aufgabe.",
    },
    taskDescription: {
      label: "Details",
      description: "Alles, was die zuständige Person wissen muss.",
      placeholder: "Abnahmekriterien, Links, Notizen",
    },
    parentId: {
      label: "Übergeordnete Aufgabe",
      description:
        "Macht diese Aufgabe zur Unteraufgabe einer anderen Aufgabe im Projekt.",
    },
    assigneeEmployeeId: {
      label: "Zuständig",
      description: "Wer die Arbeit erledigt.",
    },
    priority: {
      label: "Priorität",
      description: "Wie dringend die Aufgabe ist.",
    },
    deadline: {
      label: "Fällig am",
      description: "Tag, bis zu dem die Aufgabe erledigt sein muss.",
    },
    plannedHours: {
      label: "Geplante Stunden",
      description: "Stunden, die für diese Aufgabe vorgesehen sind.",
      placeholder: "8",
    },
    taskStatus: {
      label: "Phase",
      description: "Spalte der Aufgabe im Kanban-Board.",
    },
    assigneeLabel: {
      label: "Zuständig (Name)",
      description:
        "Eine Person ohne Mitarbeiterdatensatz oder ein Agent, etwa ein KI-Assistent.",
      placeholder: "z. B. Release-Bot",
    },
    tags: {
      label: "Schlagwörter",
      description: "Bündelt Aufgaben über Projekte hinweg: ERP, SEO, Support.",
      placeholder: "Schlagwort hinzufügen",
    },
    links: {
      label: "Links",
      description:
        'Einer pro Zeile: URL, Commit oder Ticketnummer. Mit "Bezeichnung | Link" vergeben Sie eine Bezeichnung.',
      placeholder: "https://",
    },
    agent: {
      label: "Agent",
      description:
        "Name des KI-Agenten oder Skripts, der die Änderung macht. Leer lassen, wenn ein Mensch handelt: Nur Änderungen von Menschen erscheinen unter Neu von Menschen.",
      placeholder: "z. B. Release-Bot",
    },
    comment: {
      label: "Kommentar",
      description:
        "Markdown funktioniert. Alle an der Aufgabe sehen ihn im Verlauf.",
      placeholder: "Kommentar schreiben",
    },
    inbox: {
      label: "Anzeigen",
      description:
        "Offene Aufgaben oder Aufgaben, die ein Mensch seit der letzten Agenten-Antwort angelegt, geändert oder kommentiert hat.",
    },
    tagFilter: {
      label: "Schlagwort",
      description: "Nur Aufgaben mit diesem Schlagwort.",
      placeholder: "ERP",
    },
    activitySince: {
      label: "Geändert seit",
      description:
        "Nur Aufgaben, die nach diesem Zeitpunkt angelegt, geändert oder kommentiert wurden.",
    },
    taskStatusFilter: {
      description: "Nur Aufgaben in dieser Phase anzeigen.",
    },
    moveStatus: {
      description:
        "Spalte, in die die Aufgabe wandert. Bei Erledigt wird der Abschlusszeitpunkt gespeichert.",
    },
    sortOrder: {
      label: "Position",
      description:
        "Position in der Spalte, 0 ist ganz oben. Leer setzt sie ans Ende.",
    },
    entryId: {
      label: "Zeiteintrag",
      description: "Die erfassten Stunden.",
    },
    entryProject: {
      description: "Projekt, für das die Stunden angefallen sind.",
    },
    entryTask: {
      description:
        "Aufgabe, für die die Stunden angefallen sind, falls vorhanden.",
    },
    entryEmployee: {
      empty: "Ich selbst",
      description:
        "Wer gearbeitet hat. Leer bedeutet Sie selbst. Inhaber und Administratoren können für alle erfassen.",
    },
    entryDate: {
      label: "Datum",
      updateDescription: "Leer lassen, um das bisherige Datum beizubehalten.",
      description: "Tag, an dem gearbeitet wurde. Leer bedeutet heute.",
    },
    hours: {
      label: "Stunden",
      description:
        "Aufgewendete Zeit, z. B. 1,5 für 90 Minuten. Höchstens 24 pro Tag.",
      placeholder: "1,5",
    },
    entryDescription: {
      label: "Tätigkeit",
      description:
        "Was erledigt wurde. Der Kunde sieht diesen Text auf der Rechnung.",
      placeholder: "Wireframes für die Startseite",
    },
    billable: {
      label: "Abrechenbar",
      description: "Diese Stunden dem Kunden in Rechnung stellen.",
    },
    entryRate: {
      label: "Abweichender Stundensatz",
      description:
        "Stundensatz nur für diese Stunden. Leer übernimmt den Satz des Projekts.",
      placeholder: "110",
    },
    period: {
      label: "Zeitraum",
      description: "Stunden aus diesem Zeitraum anzeigen.",
    },
    billingState: {
      label: "Abrechnung",
      description: "Abzurechnen, bereits abgerechnet oder nicht abrechenbar.",
    },
    invoiceMode: {
      label: "Was abgerechnet wird",
      description:
        "Erfasste Stunden bei Projekten nach Aufwand, ein Meilenstein bei Festpreisprojekten.",
    },
    upToDate: {
      label: "Stunden bis",
      description:
        "Stunden abrechnen, die bis einschließlich diesem Tag erfasst wurden. Leer bedeutet alle.",
    },
    entryIds: {
      label: "Ausgewählte Stunden",
      description: "Nur diese Zeiteinträge abrechnen.",
    },
    grouping: {
      label: "Rechnungspositionen",
      description: "Eine Position je Aufgabe oder je Mitarbeiter.",
    },
    taxRate: {
      label: "USt-Satz",
      description:
        "Als Dezimalwert, 0.19 für 19 %. Leer verwendet den Regelsteuersatz Ihres Landes oder 0 bei Kleinunternehmern.",
      placeholder: "0.19",
    },
    milestoneAmount: {
      label: "Betrag",
      description: "Betrag dieses Meilensteins, netto.",
    },
    milestoneDescription: {
      label: "Meilenstein",
      description: "Wofür der Kunde mit dieser Rechnung zahlt.",
      placeholder: "Design abgenommen",
    },
  },
  response: {
    customFilters: "Filter für eigene Felder",
    custom: "Eigene Felder",
    customFields: "Definitionen eigener Felder",
    id: "ID",
    total: "Gesamt",
    currentPage: "Seite",
    pageSizeApplied: "Pro Seite",
    pageCount: "Seiten",
    selectedCompanyId: "Unternehmen",
    canWrite: "Darf bearbeiten",
    canInvoice: "Darf abrechnen",
    canChange: "Darf ändern",
    project: "Projekt",
    task: "Aufgabe",
    entry: "Zeiteintrag",
    invoice: "Rechnung",
    dimensionId: "Kostenträger",
    hoursLogged: "Erfasste Stunden",
    billableHours: "Abrechenbare Stunden",
    toInvoiceHours: "Abzurechnende Stunden",
    toInvoiceAmount: "Abzurechnen",
    invoicedHours: "Abgerechnete Stunden",
    invoicedAmount: "Abgerechnet",
    tasksOpen: "Offene Aufgaben",
    tasksTotal: "Aufgaben",
    loggedHours: "Erfasst",
    completedAt: "Erledigt am",
    profitability: "Rentabilität",
    revenue: "Abgerechnet (netto)",
    cost: "Personalkosten",
    margin: "Deckungsbeitrag",
    costUnknownHours: "Stunden ohne Kostensatz",
    invoiceId: "Rechnung",
    invoiceNumber: "Rechnungsnr.",
    invoiceStatus: "Rechnungsstatus",
    invoiceTotal: "Gesamt",
    createdAt: "Erstellt",
    entryCount: "Zeiteinträge",
    lineCount: "Rechnungspositionen",
    netAmount: "Netto",
    taxAmount: "USt",
    totalHours: "Stunden gesamt",
    periodStart: "Beginn des Zeitraums",
    activityId: "Kommentar",
    statusCounts: "Aufgaben je Phase",
    newFromPeople: "Neu von Menschen",
    lastActivityAt: "Letzte Änderung",
    linkTarget: "Link",
    linkLabel: "Bezeichnung",
    createdBy: "Angelegt von",
    updatedAt: "Geändert",
    activityKind: "Art",
    fromStatus: "Von",
    toStatus: "Nach",
    changedFields: "Geänderte Felder",
    author: "Verfasser",
    deletedId: "Gelöscht",
  },
  errors: {
    validation: {
      title: "Eingaben prüfen",
      description: "Einige Felder fehlen oder sind ungültig.",
    },
    network: {
      title: "Keine Verbindung",
      description:
        "Der Server ist nicht erreichbar. Versuchen Sie es noch einmal.",
    },
    unauthorized: {
      title: "Bitte anmelden",
      description: "Melden Sie sich an, um mit Projekten zu arbeiten.",
    },
    forbidden: {
      title: "Nicht erlaubt",
      description: "Ihre Rolle in diesem Unternehmen erlaubt das nicht.",
    },
    notFound: {
      title: "Nicht gefunden",
      description:
        "Dieser Datensatz existiert nicht oder gehört zu einem anderen Unternehmen.",
    },
    server: {
      title: "Serverfehler",
      description:
        "Bei uns ist etwas schiefgegangen. Versuchen Sie es noch einmal.",
    },
    unknown: {
      title: "Unerwarteter Fehler",
      description: "Etwas ist schiefgegangen. Versuchen Sie es noch einmal.",
    },
    unsavedChanges: {
      title: "Ungespeicherte Änderungen",
      description: "Speichern oder verwerfen Sie zuerst Ihre Änderungen.",
    },
    conflict: {
      title: "Gerade nicht möglich",
      description:
        "Der Datensatz wurde geändert oder steht im Konflikt mit einem anderen.",
    },
    nameRequired: "Geben Sie einen Namen ein.",
    titleRequired: "Geben Sie einen Titel ein.",
    invalidDates: "Das Enddatum liegt vor dem Beginn.",
    unknownPartner: "Wählen Sie einen Kontakt dieses Unternehmens.",
    unknownEmployee: "Wählen Sie einen Mitarbeiter dieses Unternehmens.",
    unknownProject: "Wählen Sie ein Projekt dieses Unternehmens.",
    unknownTask: "Wählen Sie eine Aufgabe dieses Projekts.",
    unknownParentTask:
      "Die übergeordnete Aufgabe muss zum selben Projekt gehören.",
    taskCycle:
      "Eine Aufgabe kann nicht unter sich selbst oder einer ihrer Unteraufgaben stehen.",
    duplicateCode: "Das Kürzel {{code}} ist bereits für {{name}} vergeben.",
    hoursToInvoice:
      "{{hours}} abrechenbare Stunden sind noch nicht abgerechnet. Rechnen Sie sie zuerst ab oder markieren Sie sie als nicht abrechenbar.",
    noLinkedEmployee:
      "Ihr Login ist mit keinem Mitarbeiter verknüpft. Bitten Sie einen Administrator, ihn unter Mitarbeiter zu verknüpfen, oder wählen Sie den Mitarbeiter aus.",
    employeeInactive: "{{name}} ist archiviert.",
    rateManagersOnly:
      "Einen eigenen Stundensatz dürfen nur Inhaber, Admins und die Projektleitung eintragen. Lassen Sie das Feld leer, dann gilt der Projektsatz.",
    projectClosed:
      "{{name}} ist abgeschlossen. Öffnen Sie das Projekt wieder, um Stunden zu erfassen.",
    dayFull:
      "Am {{date}} sind bereits {{logged}} Stunden erfasst. Es passen höchstens noch {{left}} in den Tag.",
    entryInvoiced:
      "Diese Stunden stehen auf Rechnung {{invoice}}. Stornieren Sie diese Rechnung, um sie zu ändern.",
    noPartner: "Hinterlegen Sie zuerst einen Kunden im Projekt.",
    notBillable: "Dieses Projekt wird nicht abgerechnet.",
    fixedPriceUseMilestone:
      "Das ist ein Festpreisprojekt. Rechnen Sie einen Meilenstein statt Stunden ab.",
    milestoneNeedsFixedPrice:
      "Meilensteine gibt es nur bei Festpreisprojekten. Rechnen Sie stattdessen die erfassten Stunden ab.",
    milestoneRequired: "Geben Sie den Meilenstein und seinen Betrag ein.",
    nothingToInvoice: "Es gibt keine abrechenbaren Stunden mehr.",
    selectionNotBillable:
      "Einige ausgewählte Stunden sind bereits abgerechnet, nicht abrechenbar oder gehören zu einem anderen Projekt.",
    noRate:
      "Hinterlegen Sie zuerst einen Stundensatz im Projekt oder bei den Stunden.",
    alreadyInvoiced:
      "Jemand hat einige dieser Stunden gleichzeitig abgerechnet. Ihr Entwurf wurde storniert. Laden Sie neu und versuchen Sie es noch einmal.",
  },
  projectCreate: {
    title: "Neues Projekt",
    titleShort: "Neues Projekt",
    description:
      "Legen Sie ein Projekt für einen Kunden an und bestimmen Sie die Abrechnungsart.",
    success: {
      title: "Projekt angelegt",
      description: "Fügen Sie Aufgaben hinzu und erfassen Sie Stunden.",
    },
  },
  projectList: {
    title: "Projekte",
    titleShort: "Projekte",
    description:
      "Alle Projekte mit Kunde, Projektleiter, Stunden im Vergleich zum Budget und offenem Abrechnungsbetrag.",
    success: {
      title: "Projekte geladen",
      description: "Die Projektliste ist aktuell.",
    },
  },
  projectGet: {
    title: "Projekt",
    titleShort: "Projekt",
    description:
      "Ein Projekt im Überblick: offene Aufgaben, Stunden im Vergleich zum Budget, noch abzurechnender Betrag und für Inhaber, Administratoren und Buchhalter der Deckungsbeitrag.",
    success: {
      title: "Projekt geladen",
      description: "Das Projekt ist aktuell.",
    },
  },
  projectUpdate: {
    title: "Projekt bearbeiten",
    titleShort: "Projekt bearbeiten",
    description:
      "Kunde, Projektleiter, Abrechnung, Budget oder Termine ändern.",
    success: {
      title: "Projekt gespeichert",
      description: "Die Änderungen sind gespeichert.",
    },
  },
  projectArchive: {
    title: "Projekt abschließen",
    titleShort: "Projekt abschließen",
    description:
      "Ein Projekt als abgeschlossen oder abgebrochen markieren. Offene abrechenbare Stunden müssen vorher abgerechnet sein.",
    success: {
      title: "Projekt abgeschlossen",
      description:
        "Auf dieses Projekt können keine Stunden mehr erfasst werden.",
    },
    widget: {
      consequence:
        "Auf ein abgeschlossenes Projekt kann niemand mehr Stunden erfassen. Sie können es wieder öffnen, indem Sie seinen Status ändern.",
    },
  },
  projectInvoice: {
    title: "Projekt abrechnen",
    titleShort: "Abrechnen",
    description:
      "Abrechenbare Stunden in einen Rechnungsentwurf für den Kunden übernehmen oder einen Festpreis-Meilenstein abrechnen.",
    success: {
      title: "Rechnungsentwurf erstellt",
      description:
        "Prüfen Sie den Entwurf und versenden Sie ihn dann. Wird er storniert, sind die Stunden wieder abrechenbar.",
    },
    widget: {
      hoursHint:
        "Alle noch nicht abgerechneten abrechenbaren Stunden kommen auf einen Entwurf, zum Satz der Stunden oder zum Projektsatz. Danach gelten sie als abgerechnet.",
      milestoneHint:
        "Erstellt einen Rechnungsentwurf mit einer Position für den Meilenstein. Die erfassten Stunden bleiben unverändert.",
    },
  },
  taskComment: {
    title: "Aufgabe kommentieren",
    titleShort: "Kommentar",
    description:
      "Schreibt einen Kommentar in den Verlauf der Aufgabe. Mit einer Phase verschieben Sie die Aufgabe im selben Schritt.",
    success: {
      title: "Kommentar gespeichert",
      description: "Der Kommentar steht im Verlauf der Aufgabe.",
    },
  },
  taskCreate: {
    title: "Neue Aufgabe",
    titleShort: "Neue Aufgabe",
    description: "Einem Projekt eine Aufgabe hinzufügen.",
    success: {
      title: "Aufgabe angelegt",
      description: "Sie erscheint auf dem Board des Projekts.",
    },
  },
  taskList: {
    title: "Aufgaben",
    titleShort: "Aufgaben",
    description:
      "Aufgaben nach Phase auf dem Board, nach Fälligkeit im Kalender oder nur Ihre eigenen.",
    success: {
      title: "Aufgaben geladen",
      description: "Die Aufgabenliste ist aktuell.",
    },
  },
  taskGet: {
    title: "Aufgabe",
    titleShort: "Aufgabe",
    description:
      "Eine Aufgabe mit zuständiger Person, Fälligkeit, Stunden und Unteraufgaben.",
    success: {
      title: "Aufgabe geladen",
      description: "Die Aufgabe ist aktuell.",
    },
  },
  taskUpdate: {
    expectedUpdatedAt:
      "Zeitstempel der letzten Änderung, damit Änderungen auf Basis einer älteren Version abgelehnt werden.",
    title: "Aufgabe bearbeiten",
    titleShort: "Aufgabe bearbeiten",
    description:
      "Titel, zuständige Person, Fälligkeit oder geplante Stunden ändern.",
    success: {
      title: "Aufgabe gespeichert",
      description: "Die Änderungen sind gespeichert.",
    },
  },
  taskMove: {
    title: "Aufgabe verschieben",
    titleShort: "Verschieben",
    description:
      "Eine Aufgabe in eine andere Phase auf dem Board verschieben. Bei Erledigt wird der Abschlusszeitpunkt gespeichert.",
    success: {
      title: "Aufgabe verschoben",
      description: "Das Board ist aktualisiert.",
    },
  },
  timesheetCreate: {
    title: "Zeit erfassen",
    titleShort: "Zeit erfassen",
    description: "Für ein Projekt geleistete Stunden erfassen.",
    success: {
      title: "Stunden erfasst",
      description: "Sie zählen auf Budget und Abrechnung des Projekts.",
    },
  },
  timesheetList: {
    title: "Zeiterfassung",
    titleShort: "Zeiterfassung",
    description:
      "Erfasste Stunden nach Projekt und Mitarbeiter: diese Woche, Ihre eigenen oder was noch abzurechnen ist.",
    success: {
      title: "Stunden geladen",
      description: "Die Zeiterfassung ist aktuell.",
    },
  },
  timesheetUpdate: {
    title: "Stunden korrigieren",
    titleShort: "Stunden korrigieren",
    description:
      "Datum, Stunden oder Tätigkeit korrigieren. Abgerechnete Stunden sind gesperrt.",
    success: {
      title: "Stunden korrigiert",
      description: "Die Änderung ist gespeichert.",
    },
  },
  timesheetDelete: {
    title: "Stunden löschen",
    titleShort: "Stunden löschen",
    description:
      "Versehentlich erfasste Stunden entfernen. Abgerechnete Stunden sind gesperrt.",
    success: {
      title: "Stunden gelöscht",
      description: "Sie zählen nicht mehr für das Projekt.",
    },
    widget: {
      consequence: "Die Stunden werden endgültig entfernt.",
    },
  },
  widget: {
    back: "Zurück",
    save: "Speichern",
    edit: "Bearbeiten",
    delete: "Löschen",
    move: "Verschieben",
    retry: "Erneut versuchen",
    loading: "Wird geladen",
    count: "{{shown}} von {{total}}",
    hours: "{{hours}} Std.",
    hoursOfBudget: "{{logged}} von {{budget}}",
    amountForHours: "{{amount}} für {{hours}}",
    openOfTotal: "{{open}} von {{total}}",
    hoursInEntries: "{{hours}} in {{entries}} Einträgen",
    totalHoursIn: "{{hours}} in {{entries}} Einträgen",
    loggedOn: "{{hours}} am {{date}}",
    billedOn: "Abgerechnet mit {{invoice}}",
    costUnknown: "{{hours}} ohne Stundenkostensatz beim Mitarbeiter",
    movedTo: "Die Aufgabe steht jetzt in {{status}}.",
    moveTo: "Nach {{status}} verschieben",
    newProject: "Neues Projekt",
    newTask: "Neue Aufgabe",
    logTime: "Zeit erfassen",
    createInvoice: "Rechnung erstellen",
    closeProject: "Projekt abschließen",
    cancelTask: "Aufgabe abbrechen",
    reopen: "Wieder öffnen",
    openProject: "Projekt öffnen",
    openTask: "Aufgabe öffnen",
    openTasks: "Aufgaben öffnen",
    openTimesheets: "Zeiterfassung öffnen",
    openInvoice: "Rechnung öffnen",
    tasks: "Aufgaben",
    timesheets: "Zeiterfassung",
    subtasks: "Unteraufgaben",
    noTask: "Allgemeine Tätigkeit",
    noInvoices: "Noch keine Rechnungen.",
    myProjects: "Meine Projekte",
    myTasks: "Meine Aufgaben",
    myTime: "Meine Zeiten",
    weekGrid: "Wochenansicht",
    employeeAndProject: "Mitarbeiter und Projekt",
    sectionProject: "Projekt",
    sectionBilling: "Abrechnung",
    notInvoicedYet: "{{amount}} sind noch nicht abgerechnet und fehlen hier.",
    sectionMore: "Weitere Angaben",
    sectionPlanning: "Planung",
    sectionInvoices: "Rechnungen",
    sectionInvoice: "Rechnung",
    sectionTask: "Aufgabe",
    sectionTime: "Zeit",
    postComment: "Kommentar senden",
    quickAdd: "Aufgabe anlegen",
    quickAddPlaceholder: "Neue Aufgabe: Titel tippen, Enter drücken",
    quickAddHint:
      "Wörter mit # werden Schlagwörter. Die Aufgabe landet im gefilterten Projekt und in der gefilterten Phase, sonst unter Offen.",
    addSubtask: "Teilaufgabe anlegen",
    agentAuthor: "{{name}} (Agent)",
    someone: "Jemand",
    activityComment: "{{author}} hat kommentiert",
    activityStatus: "{{author}} hat sie von {{from}} nach {{to}} verschoben",
    activityUpdated: "{{author}} hat {{fields}} geändert",
    activityCreated: "{{author}} hat die Aufgabe angelegt",
    activityLog: "Verlauf",
    noActivity: "Noch keine Einträge.",
    commentPlaceholder:
      "Kommentar schreiben. Markdown funktioniert, Strg+Enter sendet.",
    sectionHistory: "Verlauf",
    noValue: "Nicht gesetzt",
    emptyProjects: "Noch keine Projekte",
    emptyProjectsHint:
      "Legen Sie ein Projekt für einen Kunden an, um Aufgaben zu planen und Stunden zu erfassen.",
    emptyTasks: "Keine Aufgaben",
    emptyTasksHint: "Aufgaben gehören zu einem Projekt.",
    emptyTimesheets: "Keine Stunden erfasst",
    emptyTimesheetsHint:
      "Erfassen Sie Zeit auf ein Projekt oder ändern Sie den Zeitraum.",
  },
};
