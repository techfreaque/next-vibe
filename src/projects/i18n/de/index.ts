import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    revenue: "In Projekten abgerechnet",
    margin: "Marge der Projekte",
    cost: "Personalkosten in Projekten",
    amountToInvoice: "Projektarbeit, noch abzurechnen",
  },
  category: "Projekte",
  tags: {
    projects: "Projekte",
    project: "Projekt",
    task: "Aufgaben",
    timesheet: "Zeiterfassung",
    invoicing: "Abrechnung",
  },
  enums: {
    planClash: {
      off: "Fehlt",
      holiday: "Feiertag",
      notScheduled: "Nicht eingeteilt",
      trip: "Auf Dienstreise",
      doubleBooked: "Doppelt verplant",
    },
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
      backlog: "Vorgemerkt",
      todo: "Offen",
      inProgress: "In Arbeit",
      review: "Wird geprüft",
      waitingDeploy: "Wartet auf Übergabe",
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
      overdue: "Überfällig",
      all: "Alle Aufgaben",
      newFromPeople: "Neues vom Team",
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
  plan: {
    week: {
      title: "Wochenplan",
      description: "Wer arbeitet wo, Tag für Tag.",
      success: {
        title: "Geladen",
        description: "Der Plan ist aktuell.",
      },
    },
    add: {
      title: "Einsatz planen",
      description:
        "Eine oder mehrere Personen für einen oder mehrere Tage auf ein Projekt setzen.",
      submit: "Einplanen",
      success: {
        title: "Einsatz geplant",
        description: "Er steht im Wochenplan.",
      },
    },
    update: {
      title: "Einsatz ändern",
      description:
        "Auf einen anderen Tag, eine andere Zeit oder Person verschieben.",
      success: {
        title: "Einsatz geändert",
        description: "Der Wochenplan zeigt die neuen Angaben.",
      },
    },
    delete: {
      title: "Einsatz entfernen",
      description:
        "Nimmt diese Person an diesem Tag aus dem Einsatz. Erfasste Stunden bleiben.",
      success: {
        title: "Einsatz entfernt",
        description: "Er steht nicht mehr im Wochenplan.",
      },
    },
    copy: {
      title: "Woche kopieren",
      description:
        "Die Einsätze einer Woche Tag für Tag in eine andere übernehmen.",
      submit: "Woche kopieren",
      submitMove: "Woche verschieben",
      success: {
        title: "Woche übernommen",
        description: "Die Einsätze stehen jetzt in der anderen Woche.",
      },
    },
    fields: {
      startTime:
        "Wann der Einsatz beginnt. Leer: die letzten Zeiten dieses Projekts, sonst die übliche Arbeitszeit der Person.",
      endTime: "Wann er endet. Leer: wie beim Beginn.",
      project: "Für welches Projekt gearbeitet wird.",
      task: "Eine Aufgabe aus diesem Projekt, falls nötig.",
      person: "Wer den Einsatz übernimmt.",
      assignmentId: "Geplanter Einsatz",
      week: {
        label: "Woche",
        description: "Ein beliebiger Tag der Woche. Ohne Angabe: diese Woche.",
      },
      date: {
        label: "Tag",
        description: "Der Tag des Einsatzes.",
      },
      fromDate: {
        label: "Von",
        description: "Der erste Tag des Einsatzes.",
      },
      toDate: {
        label: "Bis",
        description:
          "Der letzte Tag. Leer: nur ein Tag. Freie Tage und Feiertage dazwischen werden ausgelassen.",
      },
      note: {
        label: "Notiz",
        description:
          "Was die Person wissen muss, etwa zu Schlüssel oder Material.",
      },
      people: {
        label: "Wer",
        description: "Wählen Sie mindestens eine Person.",
      },
      fromWeek: {
        label: "Aus Woche",
        description: "Ein beliebiger Tag der Woche, aus der übernommen wird.",
      },
      toWeek: {
        label: "In Woche",
        description: "Ein beliebiger Tag der Zielwoche.",
      },
      move: {
        label: "Verschieben statt kopieren",
        description: "Die Einsätze verschwinden aus der alten Woche.",
      },
    },
    response: {
      skipped: "Ausgelassen",
      clashCount: "Einsätze mit Konflikt",
      people: "Personen",
      assignments: "Einsätze",
      alreadyPlanned: "Schon geplant",
      copied: "Kopierte Einsätze",
    },
    widget: {
      timesHint:
        "Ohne Uhrzeiten gelten die letzten Zeiten dieses Projekts, sonst die übliche Arbeitszeit der Person.",
      nothingPlanned: "Nichts eingeplant",
      planFor: "Einsatz für {{name}} am {{day}} planen",
      jobs: "Einsätze: {{count}}",
      clashes: "Mit Konflikt: {{count}}",
      myWeek: "Meine Woche",
      team: "Alle",
      noEmployeeRecord:
        "Ihr Login ist mit keinem Mitarbeiter verknüpft, deshalb gibt es keine eigene Woche.",
      noEmployees: "Noch keine Mitarbeiter.",
      loading: "Woche wird geladen",
      projectFirst: "Wählen Sie zuerst ein Projekt.",
      alreadyPlanned: "War schon geplant: {{count}}",
      moved: "Verschoben: {{count}}",
      copied: "Kopiert: {{count}}",
      showWeek: "Diese Woche ansehen",
    },
    errors: {
      range: "Der letzte Tag liegt vor dem ersten.",
      rangeTooLong: "Höchstens {{days}} Tage auf einmal.",
      projectCancelled: "Dieses Projekt ist abgebrochen.",
      taskOfProject: "Diese Aufgabe gehört zu einem anderen Projekt.",
      employee:
        "Diese Person ist kein aktiver Mitarbeiter dieses Unternehmens.",
      alreadyPlanned: "Diese Person hat den Einsatz zu dieser Zeit bereits.",
      sameWeek: "Wählen Sie zwei verschiedene Wochen.",
    },
  },
  fields: {
    startTime: {
      label: "Beginn",
      description:
        "Wann die Arbeit begann. Mit Beginn und Ende werden die Stunden berechnet.",
    },
    endTime: {
      label: "Ende",
      description:
        "Wann die Arbeit endete. Ein Ende vor dem Beginn liegt am nächsten Tag.",
    },
    breakMinutes: {
      label: "Pause (Minuten)",
      description: "Unbezahlte Pause zwischen Beginn und Ende.",
    },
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
      description: "Einträge aller Mitarbeiter oder nur deine eigenen.",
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
      placeholder: "Schaufenster für den Winter",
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
      label: "Eingeplante Stunden",
      description: "Für das Projekt eingeplante Stunden.",
      placeholder: "120",
    },
    startDate: {
      label: "Beginn",
      description: "Erster Projekttag.",
    },
    endDate: {
      label: "Fertig bis",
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
      description: "Phase der Aufgabe in der Übersicht.",
    },
    assigneeLabel: {
      label: "Zuständig (Name)",
      description:
        "Eine Person ohne Mitarbeiterdatensatz oder ein Agent, etwa ein KI-Assistent.",
      placeholder: "z. B. Release-Bot",
    },
    tags: {
      label: "Schlagwörter",
      description: "Mit Schlagwörtern findest du ähnliche Aufgaben schneller.",
      placeholder: "Schlagwort hinzufügen",
    },
    links: {
      label: "Links",
      description:
        'Einer pro Zeile: URL, Commit oder Ticketnummer. Mit "Bezeichnung | Link" vergib eine Bezeichnung.',
      placeholder: "https://",
    },
    agent: {
      label: "Agent",
      description:
        "Name des KI-Assistenten, der die Aufgabe ändert. Lass das Feld leer, wenn du selbst änderst.",
      placeholder: "z. B. Release-Bot",
    },
    comment: {
      label: "Kommentar",
      description:
        "Alle, die die Aufgabe sehen können, sehen den Kommentar im Verlauf.",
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
        "Wähle die Person, die gearbeitet hat. Für deine eigene Zeit lass „Ich selbst“ stehen.",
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
        "Wenn du nach Aufgaben gruppierst, steht bei Einträgen ohne Aufgabe die Tätigkeit auf der Rechnung.",
      placeholder: "Preisschilder geschrieben",
    },
    billable: {
      label: "Dem Kunden berechnen",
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
    fromDate: { label: "Stunden ab" },
    upToDate: {
      label: "Stunden bis",
      description: "Einträge bis einschließlich zu diesem Datum.",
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
        "Gib den Steuersatz in Prozent ein, zum Beispiel 19 für 19 %. Lässt du das Feld leer, gilt der Standardsatz deines Unternehmens.",
      placeholder: "z. B. 19",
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
  figures: {
    title: "Projektzahlen",
    description:
      "Aufgaben, Stunden, noch abzurechnende Beträge und was jedes Projekt einbringt.",
    range: "Zeitraum",
    overdueTasks: "Überfällige Aufgaben",
    invoicedHoursAmount: "Aus Stunden abgerechnet",
    invoicedHoursHint:
      "Nettobetrag der Rechnungspositionen für erfasste Stunden, auch aus Entwürfen.",
    revenueHint:
      "Offene und bezahlte Rechnungen abzüglich Gutschriften, in der Firmenwährung.",
    marginHint:
      "Netto abgerechnet abzüglich Personalkosten, in der Firmenwährung.",
    byProject: "Projekte in Zahlen",
    hoursWithoutCost:
      "Für {{hours}} Std. sind keine Kosten hinterlegt. Sie fehlen in der Summe.",
    documentsWithoutRate:
      "Für {{count}} Belege fehlt der Wechselkurs. Sie fehlen in der Summe.",
  },
  response: {
    workingTimeNotes: "Arbeitszeit prüfen",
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
    margin: "Einnahmen abzüglich Kosten",
    costUnknownHours: "Stunden mit unbekannten Kosten",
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
    periodEnd: "Ende des Zeitraums",
    billedPeriod: "Zeitraum der enthaltenen Stunden",
    activityId: "Kommentar",
    statusCounts: "Aufgaben je Phase",
    newFromPeople: "Neues vom Team",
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
    hoursOrTimes: "Tragen Sie die Stunden ein oder Beginn und Ende.",
    breakWithoutTimes: "Eine Pause braucht Beginn und Ende.",
    startAndEnd: "Tragen Sie Beginn und Ende ein oder keines von beiden.",
    noTimeWorked:
      "Nach Abzug der Pause bleibt zwischen Beginn und Ende keine Arbeitszeit.",
    hoursDiffer:
      "Beginn, Ende und Pause ergeben {{hours}} Stunden, nicht {{given}}. Ändern Sie die Zeiten oder lassen Sie die Stunden weg.",
    timesOverlap:
      "Das überschneidet sich mit der Arbeit am {{date}} von {{start}} bis {{end}}.",
    validation: {
      title: "Eingaben prüfen",
      description: "Einige Felder fehlen oder sind ungültig.",
    },
    network: {
      title: "Keine Verbindung",
      description: "Der Server ist nicht erreichbar. Versuch es noch einmal.",
    },
    unauthorized: {
      title: "Bitte anmelden",
      description: "Melde dich an, um mit Projekten zu arbeiten.",
    },
    forbidden: {
      title: "Nicht erlaubt",
      description: "Deine Rolle in diesem Unternehmen erlaubt das nicht.",
    },
    notFound: {
      title: "Nicht gefunden",
      description:
        "Dieser Datensatz existiert nicht oder gehört zu einem anderen Unternehmen.",
    },
    server: {
      title: "Serverfehler",
      description: "Bei uns ist etwas schiefgegangen. Versuch es noch einmal.",
    },
    unknown: {
      title: "Unerwarteter Fehler",
      description: "Etwas ist schiefgegangen. Versuch es noch einmal.",
    },
    unsavedChanges: {
      title: "Ungespeicherte Änderungen",
      description: "Speichere oder verwirf zuerst deine Änderungen.",
    },
    conflict: {
      title: "Gerade nicht möglich",
      description:
        "Der Datensatz wurde geändert oder steht im Konflikt mit einem anderen.",
    },
    nameRequired: "Gib deinem Projekt einen Namen.",
    titleRequired: "Gib einen Titel ein.",
    invalidDates: "Das Enddatum liegt vor dem Beginn.",
    unknownPartner: "Wähl einen Kontakt dieses Unternehmens.",
    unknownEmployee: "Wähl einen Mitarbeiter dieses Unternehmens.",
    unknownProject: "Wähl ein Projekt dieses Unternehmens.",
    unknownTask: "Wähl eine Aufgabe dieses Projekts.",
    unknownParentTask:
      "Die übergeordnete Aufgabe muss zum selben Projekt gehören.",
    taskCycle:
      "Eine Aufgabe kann nicht unter sich selbst oder einer ihrer Unteraufgaben stehen.",
    duplicateCode: "Das Kürzel {{code}} ist bereits für {{name}} vergeben.",
    hoursToInvoice:
      "{{hours}} abrechenbare Stunden sind noch nicht abgerechnet. Rechne sie zuerst ab oder markier sie als nicht abrechenbar.",
    noLinkedEmployee:
      "Dein Benutzerkonto ist mit keinem Mitarbeitereintrag verknüpft. Wähl die Person aus, für die du Zeit erfasst, oder lass dein Benutzerkonto unter Personal verknüpfen.",
    employeeInactive: "{{name}} ist archiviert.",
    rateManagersOnly:
      "Einen eigenen Stundensatz dürfen nur Inhaber, die Verwaltung und die Projektleitung eintragen. Lass das Feld leer, dann gilt der Projektsatz.",
    projectClosed:
      "{{name}} ist abgeschlossen. Öffne das Projekt wieder, um Stunden zu erfassen.",
    dayFull:
      "Am {{date}} sind bereits {{logged}} Stunden erfasst. Es passen höchstens noch {{left}} in den Tag.",
    entryInvoiced:
      "Diese Stunden stehen auf Rechnung {{invoice}}. Storniere diese Rechnung, um sie zu ändern.",
    noPartner: "Hinterlege zuerst einen Kunden im Projekt.",
    notBillable: "Dieses Projekt wird nicht abgerechnet.",
    fixedPriceUseMilestone:
      "Das ist ein Festpreisprojekt. Rechne einen Meilenstein statt Stunden ab.",
    milestoneNeedsFixedPrice:
      "Meilensteine gibt es nur bei Festpreisprojekten. Rechne stattdessen die erfassten Stunden ab.",
    milestoneRequired: "Gib den Meilenstein und seinen Betrag ein.",
    nothingToInvoice: "Es gibt keine abrechenbaren Stunden mehr.",
    selectionNotBillable:
      "Einige ausgewählte Stunden sind bereits abgerechnet, nicht abrechenbar oder gehören zu einem anderen Projekt.",
    noRate:
      "Hinterlege zuerst einen Stundensatz im Projekt oder bei den Stunden.",
    alreadyInvoiced:
      "Jemand hat einige dieser Stunden gleichzeitig abgerechnet. Dein Entwurf wurde storniert. Lade neu und versuch es noch einmal.",
  },
  projectCreate: {
    title: "Neues Projekt",
    titleShort: "Neues Projekt",
    description:
      "Gib deinem Projekt einen Namen. Wenn du einen Termin hast, trag ihn gleich ein.",
    success: {
      title: "Projekt angelegt",
      description: "Du kannst jetzt die Aufgaben für dieses Projekt anlegen.",
    },
  },
  projectList: {
    title: "Projekte",
    titleShort: "Projekte",
    description:
      "Sieh für jedes Projekt, wer es leitet, wie viele Stunden geplant und erfasst sind und welcher Betrag noch auf eine Rechnung gehört.",
    success: {
      title: "Projekte geladen",
      description: "Die Projektliste ist aktuell.",
    },
  },
  projectGet: {
    title: "Projekt",
    titleShort: "Projekt",
    description:
      "Sieh offene Aufgaben, geplante und erfasste Stunden sowie Beträge, die noch auf eine Rechnung gehören. Mit den passenden Rechten siehst du auch die Einnahmen abzüglich der Kosten.",
    success: {
      title: "Projekt geladen",
      description: "Das Projekt ist aktuell.",
    },
  },
  projectUpdate: {
    title: "Projekt bearbeiten",
    titleShort: "Projekt bearbeiten",
    description:
      "Ändere den Kunden, die Projektleitung, Preise, geplante Stunden oder Termine.",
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
        "Auf ein abgeschlossenes Projekt kann niemand mehr Stunden erfassen. Du kannst es wieder öffnen, indem du seinen Status änderst.",
    },
  },
  projectInvoice: {
    title: "Rechnungsentwurf erstellen",
    titleShort: "Rechnungsentwurf",
    description:
      "Bereite einen Entwurf für den Kunden aus Projektstunden oder einem Festpreis-Meilenstein vor.",
    success: {
      title: "Rechnungsentwurf erstellt",
      description:
        "Dein Entwurf ist gespeichert. Öffne ihn und prüf Beträge und Positionen. Bis zur Ausstellung oder Stornierung bleiben die Stunden in diesem Entwurf.",
    },
    widget: {
      openDraft: "Entwurf öffnen",
      eligibleHours: "Abrechenbare Stunden für diesen Entwurf",
      sample:
        "Du siehst die ersten {{entries}} Einträge. Die Summe enthält alle abrechenbaren Einträge im Zeitraum.",
      previewError:
        "Die Stunden konnten nicht geladen werden. Öffne das Formular erneut.",
      invalidPeriod: "Das Enddatum muss am oder nach dem Startdatum liegen.",
      hoursHint:
        "Nur offene, abrechenbare Stunden kommen in den Entwurf. Lässt du ein Datum leer, ist der Zeitraum auf dieser Seite offen.",
      milestoneHint:
        "Erstellt einen Rechnungsentwurf mit einer Position für den Meilenstein. Die erfassten Stunden bleiben unverändert.",
    },
  },
  taskComment: {
    title: "Aufgabe kommentieren",
    titleShort: "Kommentar",
    description:
      "Schreibt einen Kommentar in den Verlauf der Aufgabe. Mit einer Phase verschiebst du die Aufgabe im selben Schritt.",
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
      description:
        "Du kannst die Aufgabe öffnen oder in der Liste die nächste anlegen.",
    },
  },
  taskList: {
    title: "Aufgaben",
    titleShort: "Aufgaben",
    description:
      "Aufgaben nach Phase in der Aufgabenübersicht, nach Fälligkeit im Kalender oder nur deine eigenen.",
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
      "Ändere die Phase der Aufgabe. Wenn du sie abschließt, wird der Zeitpunkt gespeichert.",
    success: {
      title: "Aufgabe verschoben",
      description: "Die Aufgabenübersicht ist aktualisiert.",
    },
  },
  timesheetCreate: {
    title: "Zeit erfassen",
    titleShort: "Zeit erfassen",
    description: "Für ein Projekt geleistete Stunden erfassen.",
    success: {
      title: "Stunden erfasst",
      description:
        "Die erfassten Stunden zählen für die Planung und können auf der Rechnung erscheinen.",
    },
  },
  timesheetList: {
    title: "Zeiterfassung",
    titleShort: "Zeiterfassung",
    description:
      "Erfasste Stunden nach Projekt und Mitarbeiter: diese Woche, deine eigenen oder was noch abzurechnen ist.",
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
      description: "Die gelöschten Stunden zählen nicht mehr für das Projekt.",
    },
    widget: {
      consequence: "Die Stunden werden endgültig entfernt.",
    },
  },
  workingTime: {
    breakShort:
      "{{taken}} Min. Pause. Bei mehr als {{over}} Std. Arbeit sind {{required}} Min. vorgesehen.",
    dayLong: "{{worked}} Std. Arbeit, mehr als {{max}} Std. an einem Tag.",
    restShort:
      "{{rested}} Std. Ruhezeit seit dem Vortag, weniger als {{required}} Std.",
  },
  widget: {
    timesColumn: "Uhrzeit",
    times: "{{start}}–{{end}}, {{minutes}} Min. Pause",
    overdueProjects: "Überfällige Projekte",
    projectDeadline: "Vom Projekt übernommen",
    overdueWork: "Überfällige Aufgaben",
    minutesLabel: "Minuten",
    minutesHelp:
      "Gib ein, wie viele Minuten du gearbeitet hast, zum Beispiel 45.",
    minutes: "{{minutes}} Minuten",
    useHours: "In Stunden eingeben",
    useMinutes: "In Minuten eingeben",
    finishTask: "Als erledigt markieren",
    taskFinished: "„{{title}}“ ist erledigt.",
    taskAdded:
      "„{{title}}“ angelegt. Du kannst direkt die nächste Aufgabe eingeben.",
    timeSaved:
      "Deine Zeit ist gespeichert. Du kannst zur Aufgabe oder zur Liste deiner Zeiten wechseln.",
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
    costUnknown: "Für {{hours}} fehlen die Kosten pro Stunde",
    movedTo: "Die Aufgabe steht jetzt in {{status}}.",
    moveTo: "Nach {{status}} verschieben",
    newProject: "Neues Projekt",
    newTask: "Neue Aufgabe",
    logTime: "Zeit erfassen",
    createInvoice: "Rechnungsentwurf erstellen",
    preparePeriodDraft: "Entwurf für diesen Zeitraum",
    inInvoiceDraft: "Im Rechnungsentwurf",
    includedAmount: "In Entwürfen und Rechnungen",
    includedHours: "Stunden in Entwürfen oder Rechnungen",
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
    moreTaskActions: "Weitere Aktionen",
    sectionMore: "Weitere Angaben",
    sectionPlanning: "Planung",
    sectionInvoices: "Rechnungen",
    sectionInvoice: "Rechnung",
    sectionTask: "Aufgabe",
    sectionTime: "Zeit",
    postComment: "Kommentar senden",
    quickAdd: "Aufgabe anlegen",
    quickAddPlaceholder: "Aufgabenname",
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
      "Schreib einen Kommentar. Mit Strg und Eingabe sendest du ihn.",
    sectionHistory: "Verlauf",
    noValue: "Nicht gesetzt",
    emptyProjects: "Noch keine Projekte",
    emptyProjectsHint:
      "Leg ein Projekt für einen Kunden an, um Aufgaben zu planen und Stunden zu erfassen.",
    emptyTasks: "Noch keine Aufgaben",
    emptyTasksHint:
      "Gib der ersten Aufgabe einen Namen. Einen eigenen Termin kannst du in den weiteren Angaben festlegen.",
    emptyTimesheets: "Keine Stunden erfasst",
    emptyTimesheetsHint: "Erfass Zeit auf ein Projekt oder änder den Zeitraum.",
  },
};
