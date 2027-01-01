import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Personal",
  tags: {
    hr: "Personal",
    employee: "Mitarbeiter",
    department: "Abteilungen",
    timeOff: "Abwesenheiten",
  },
  enums: {
    workWeekday: {
      monday: "Montag",
      tuesday: "Dienstag",
      wednesday: "Mittwoch",
      thursday: "Donnerstag",
      friday: "Freitag",
      saturday: "Samstag",
      sunday: "Sonntag",
    },
    employmentType: {
      fullTime: "Vollzeit",
      partTime: "Teilzeit",
      contractor: "Freie Mitarbeit",
      intern: "Praktikum",
    },
    timeOffUnit: {
      days: "Tage",
      hours: "Stunden",
    },
    timeOffStatus: {
      draft: "Entwurf",
      submitted: "Wartet auf Genehmigung",
      approved: "Genehmigt",
      refused: "Abgelehnt",
      cancelled: "Storniert",
    },
    statusFilter: {
      active: "Aktiv",
      archived: "Archiviert",
      all: "Alle",
    },
    requestScope: {
      all: "Alle Anträge",
      mine: "Meine",
      toApprove: "Offen",
    },
  },
  defaultTypes: {
    paidLeave: "Urlaub",
    sickLeave: "Krankheit",
    unpaidLeave: "Unbezahlter Urlaub",
  },
  fields: {
    workWeek: {
      label: "Reguläre Arbeitstage",
      description:
        "Wähl die üblichen Arbeitstage. Wenn du alle abwählst, zählen nur einzeln eingetragene Schichten.",
    },
    extraWorkDays: {
      label: "Zusätzliche Schichten",
      description:
        "Trag die Arbeitstage ein, die vom regulären Wochenplan abweichen.",
    },
    daysOff: {
      label: "Geplante freie Tage",
      description: "Trag freie Tage ein, auch arbeitsfreie Feiertage.",
    },
    companyId: {
      label: "Firma",
      description: "Die Firma, zu der dieser Eintrag gehört.",
    },
    search: {
      label: "Suche",
      description: "Name, Personalnummer, Stellenbezeichnung oder E-Mail.",
      placeholder: "Suchen",
    },
    statusFilter: {
      label: "Status",
      description: "Zeig aktive, archivierte oder alle Einträge.",
    },
    page: { label: "Seite", description: "Seitenzahl, beginnend bei 1." },
    pageSize: {
      label: "Pro Seite",
      description: "Zeilen pro Seite (höchstens 200).",
    },
    name: {
      label: "Name",
      description: "Vor- und Nachname.",
      placeholder: "Anna Weber",
    },
    employeeNumber: {
      label: "Personalnummer",
      description: "Deine interne Personalnummer. Pro Firma eindeutig.",
      placeholder: "E-0001",
    },
    jobTitle: {
      label: "Stellenbezeichnung",
      description: "Was die Person macht, z. B. Lagerleitung.",
      placeholder: "Lagerleitung",
    },
    workEmail: {
      label: "Geschäftliche E-Mail",
      description: "Unter dieser Adresse erreichen Kollegen die Person.",
      placeholder: "name@example.com",
    },
    workPhone: {
      label: "Geschäftliche Telefonnummer",
      description: "Durchwahl oder Diensthandy.",
      placeholder: "+49 30 1234567",
    },
    departmentId: {
      label: "Abteilung",
      description: "Die Abteilung, in der die Person arbeitet.",
    },
    departmentFilter: {
      description: "Nur Personen aus dieser Abteilung.",
    },
    managerId: {
      label: "Vorgesetzte(r)",
      description:
        "An wen die Person berichtet. Die oder der Vorgesetzte genehmigt ihre Abwesenheiten.",
    },
    employmentType: {
      label: "Art der Beschäftigung",
      description: "Wähl, was im Vertrag steht.",
    },
    employmentTypeFilter: {
      description: "Nur diese Beschäftigungsart.",
    },
    weeklyHours: {
      label: "Wochenstunden",
      description: "Vertraglich vereinbarte Arbeitszeit pro Woche.",
      placeholder: "40",
    },
    startDate: { label: "Beginn" },
    endDate: { label: "Ende" },
    employeeStartDate: { description: "Erster Arbeitstag." },
    employeeEndDate: { description: "Letzter Arbeitstag, falls bekannt." },
    archiveEndDate: {
      description: "Letzter Arbeitstag. Leer bedeutet heute.",
    },
    country: {
      label: "Arbeitsland",
      description: "Wähl das Land, in dem die Person arbeitet.",
      placeholder: "Land auswählen",
    },
    loginEmail: {
      label: "E-Mail zur Anmeldung",
      description:
        "E-Mail eines Firmenmitglieds. Damit kann die Person selbst freie Tage beantragen.",
      placeholder: "name@example.com",
    },
    iban: {
      label: "Bankverbindung (IBAN)",
      description: "Kontoverbindung für die Rückzahlung von Auslagen.",
      placeholder: "Kontoverbindung eintragen",
    },
    hourlyCost: {
      label: "Kosten pro Stunde",
      description:
        "Stundensatz in der Firmenwährung, mit dem Zeiterfassungen bewertet werden.",
      placeholder: "32.50",
    },
    notes: {
      label: "Vertrauliche Notizen",
      description:
        "Sichtbar für die Firmenleitung, die Personalverwaltung und die Buchhaltung.",
      placeholder: "Vertragsdetails, Vereinbarungen",
    },
    isActive: { label: "Aktiv" },
    code: { label: "Kürzel" },
    departmentName: {
      description: "Name der Abteilung, z. B. Lager.",
      placeholder: "Lager",
    },
    departmentCode: {
      description: "Kurzes Kürzel für Auswertungen. Pro Firma eindeutig.",
      placeholder: "LAG",
    },
    parentId: {
      label: "Übergeordnete Abteilung",
      description: "Die Abteilung, zu der diese gehört.",
    },
    managerEmployeeId: {
      label: "Abteilungsleitung",
      description: "Der Mitarbeiter, der diese Abteilung leitet.",
    },
    createDimension: {
      label: "Kosten pro Abteilung auswerten",
      description:
        "Legt in der Buchhaltung eine passende Kostenstelle an, auf die du Kosten und Auslagen buchen kannst.",
    },
    typeName: {
      description: "Name, den Mitarbeiter sehen, z. B. Weiterbildung.",
      placeholder: "Weiterbildung",
    },
    typeCode: {
      description: "Festes Kürzel für Exporte, z. B. TRAINING.",
      placeholder: "TRAINING",
    },
    typeActive: {
      description: "Archivierte Arten können nicht mehr beantragt werden.",
    },
    unit: {
      label: "Einheit",
      description: "Gezählt in Tagen oder in Stunden.",
    },
    isPaid: {
      label: "Bezahlt",
      description:
        "Der Mitarbeiter erhält während der Abwesenheit sein Gehalt weiter.",
    },
    requiresApproval: {
      label: "Genehmigungspflichtig",
      description:
        "Die oder der Vorgesetzte genehmigt jeden Antrag. Aus: Eingereichte Anträge gelten sofort als genehmigt.",
    },
    requiresAllocation: {
      label: "Braucht zugeteilte Tage",
      description:
        "Mitarbeiter nehmen nur, was ihnen für das Jahr zusteht. Aus: kein Limit, z. B. bei Krankheit.",
    },
    sortOrder: {
      label: "Reihenfolge",
      description: "Kleinere Zahlen stehen weiter oben.",
    },
    employeeId: {
      label: "Mitarbeiter",
      description: "Der Mitarbeiter.",
    },
    employeeFilter: {
      description: "Nur dieser Mitarbeiter.",
    },
    typeId: {
      label: "Grund der Abwesenheit",
      description: "Urlaub, Krankheit oder eine andere Art.",
    },
    typeFilter: {
      description: "Nur diese Art.",
    },
    year: {
      label: "Jahr",
      description: "Das Jahr, in dem die Person die freien Tage nehmen kann.",
    },
    yearFilter: {
      description: "Nur dieses Kalenderjahr.",
    },
    balanceYear: {
      description: "Kalenderjahr. Leer bedeutet das laufende Jahr.",
    },
    amount: { label: "Umfang" },
    allocationAmount: {
      description:
        "Gib die Zahl der Tage oder Stunden ein. Mit einem Minus korrigierst du eine frühere Zuteilung.",
    },
    note: {
      label: "Notiz",
      description: "Der Grund, z. B. Übertrag aus dem Vorjahr.",
      placeholder: "Übertrag aus dem Vorjahr",
    },
    requestEmployee: {
      description: "Wähl die Person, die frei hat.",
    },
    requestStart: { description: "Erster freier Tag." },
    requestEnd: {
      description:
        "Letzter freier Tag. Bei einem einzelnen freien Tag leer lassen.",
    },
    hours: {
      label: "Stunden",
      description: "Wie viele Stunden die Person frei hat.",
    },
    reason: {
      label: "Grund",
      description: "Optional. Sieht nur, wer genehmigt.",
      placeholder: "Sommerurlaub",
    },
    requestId: {
      label: "Abwesenheitsantrag",
      description: "Der Antrag, der geändert wird.",
    },
    requestStatus: {
      label: "Status",
      description: "Entwurf, wartend, genehmigt, abgelehnt oder storniert.",
    },
    scope: {
      label: "Anzeigen",
      description: "Alle Anträge, deine eigenen oder die, die auf dich warten.",
    },
    decisionNote: {
      label: "Nachricht an den Mitarbeiter",
      description: "Der Mitarbeiter sieht sie zusammen mit der Entscheidung.",
      placeholder: "Schöne Erholung",
    },
  },
  figures: {
    title: "Personalzahlen",
    description:
      "Personen pro Abteilung und Art, wer heute fehlt und welche Anträge auf eine Entscheidung warten.",
    range: "Zeitraum",
    peopleByDepartment: "Personen nach Abteilung",
    peopleByType: "Personen nach Beschäftigungsart",
    absentToday: "Heute abwesend",
    absentTodayHint: "Personen mit genehmigter Abwesenheit am heutigen Tag.",
    absentTodayList: "Wer heute abwesend ist",
    requestsToApprove: "Abwesenheiten zu genehmigen",
    noDepartment: "Ohne Abteilung",
    ownTeamOnly: "Nur du und die Personen, die du führst.",
  },
  response: {
    id: "ID",
    total: "Gesamt",
    currentPage: "Seite",
    pageSizeApplied: "Pro Seite",
    pageCount: "Seiten",
    selectedCompanyId: "Firma",
    canWrite: "Darf bearbeiten",
    canSeePrivate: "Sieht vertrauliche Daten",
    hasLogin: "Kann sich anmelden",
    employee: "Mitarbeiter",
    department: "Abteilung",
    type: "Grund der Abwesenheit",
    allocation: "Urlaubsanspruch",
    request: "Abwesenheitsantrag",
    path: "Abteilung",
    depth: "Ebene",
    employeeCount: "Mitarbeiterzahl",
    dimensionId: "Kostenstelle",
    directReports: "Direkt unterstellt",
    daysTakenThisYear: "Genommene Tage dieses Jahr",
    allocated: "Anspruch",
    taken: "Genommen",
    pending: "Beantragt",
    remaining: "Übrig",
    canSubmit: "Darf einreichen",
    canDecide: "Darf entscheiden",
    canCancel: "Darf stornieren",
  },
  errors: {
    workCalendarOverlap:
      "Ein Datum kann nicht gleichzeitig eine Schicht und ein freier Tag sein. Entferne es aus einer der Listen.",
    validation: {
      title: "Eingaben prüfen",
      description: "Einige Felder fehlen oder sind ungültig.",
    },
    network: {
      title: "Keine Verbindung",
      description: "Der Server ist nicht erreichbar. Versuch es erneut.",
    },
    unauthorized: {
      title: "Bitte anmelden",
      description: "Melde dich an, um Mitarbeiter zu verwalten.",
    },
    forbidden: {
      title: "Keine Berechtigung",
      description: "Deine Rolle in dieser Firma erlaubt das nicht.",
    },
    notFound: {
      title: "Nicht gefunden",
      description:
        "Diesen Eintrag gibt es nicht oder er gehört zu einer anderen Firma.",
    },
    server: {
      title: "Serverfehler",
      description: "Bei uns ist etwas schiefgelaufen. Versuch es erneut.",
    },
    unknown: {
      title: "Unerwarteter Fehler",
      description: "Etwas ist schiefgelaufen. Versuch es erneut.",
    },
    unsavedChanges: {
      title: "Ungespeicherte Änderungen",
      description: "Speichere oder verwirf zuerst deine Änderungen.",
    },
    conflict: {
      title: "Gerade nicht möglich",
      description:
        "Der Eintrag wurde geändert oder kollidiert mit einem anderen.",
    },
    nameRequired: "Gib einen Namen ein.",
    invalidIban: "{{value}} ist keine gültige IBAN.",
    invalidDates: "Wähl den letzten freien Tag am oder nach dem ersten.",
    unknownDepartment: "Wähl eine Abteilung dieser Firma.",
    unknownManager: "Wähl einen Mitarbeiter dieser Firma.",
    unknownType: "Wähl einen Abwesenheitsgrund dieser Firma.",
    managerCycle:
      "Niemand kann sich selbst unterstellt sein oder jemandem, der ihm unterstellt ist.",
    departmentCycle:
      "Eine Abteilung kann nicht in sich selbst oder in einer ihrer Unterabteilungen liegen.",
    duplicateNumber: "Die Personalnummer {{number}} hat bereits {{name}}.",
    duplicateCode: "Das Kürzel {{code}} ist bereits vergeben.",
    notAMember:
      "{{email}} ist kein Mitglied dieser Firma. Lade die Person zuerst ein und trage dann die E-Mail zur Anmeldung ein.",
    loginLinked: "Diese E-Mail zur Anmeldung gehört bereits zu {{name}}.",
    managesOthers:
      "{{name}} ist noch Vorgesetzte(r) von {{names}}. Weis diesen zuerst eine neue Führungskraft zu.",
    departmentInUse:
      "{{name}} hat noch {{employees}} aktive Mitarbeiter und {{children}} aktive Unterabteilungen. Verschieb diese zuerst.",
    employeeInactive: "Dieser Mitarbeiter ist archiviert.",
    hoursExceedSpan:
      "{{hours}} Stunden passen nicht in {{days}} Tage. Trage höchstens 24 Stunden pro Tag ein.",
    crossYear:
      "Teil den Urlaub am Jahresende: ein Antrag bis 31. Dezember {{year}}, einer ab 1. Januar. Die Urlaubstage werden für jedes Jahr getrennt gezählt.",
    unitInUse:
      "Dieser Abwesenheitsgrund hat schon Kontingente oder Anträge. Die Einheit bleibt fest: leg dafür eine neue Art an.",
    typeInactive: "Dieser Abwesenheitsgrund ist archiviert.",
    hoursRequired: "Gib die Stunden an: Diese Art zählt in Stunden.",
    noWorkingDays:
      "Wähl einen Zeitraum, in dem die Person mindestens einen Arbeitstag hat.",
    zeroAmount: "Gib eine Zahl größer oder kleiner als null ein.",
    overlap: "{{name}} ist vom {{start}} bis {{end}} bereits abwesend.",
    overBalance:
      "Für {{type}} sind {{year}} noch {{remaining}} verfügbar. Du willst {{amount}} eintragen.",
    notSelfService:
      "Du kannst nur deine eigenen Abwesenheiten beantragen und ändern. Die Personalverwaltung kann sie für alle Mitarbeiter eintragen.",
    selfApproval:
      "Deine eigenen Abwesenheiten kannst du nicht genehmigen oder ablehnen.",
    notApprover:
      "Über diesen Antrag entscheiden nur die oder der Vorgesetzte oder jemand, der das Personal verwaltet.",
    wrongStatus:
      "Status des Antrags: {{status}}. Dieser Schritt ist jetzt nicht möglich.",
  },
  employeeCreate: {
    title: "Mitarbeiter anlegen",
    titleShort: "Mitarbeiter anlegen",
    description:
      "Trag den Namen, den ersten Arbeitstag und die Wochenstunden ein.",
    success: {
      title: "Mitarbeiter angelegt",
      description: "Der Mitarbeiter steht im Verzeichnis.",
    },
  },
  employeeList: {
    title: "Mitarbeiter",
    titleShort: "Mitarbeiter",
    description: "Alle, die für die Firma arbeiten, nach Abteilung.",
    success: {
      title: "Mitarbeiter geladen",
      description: "Das Mitarbeiterverzeichnis ist aktuell.",
    },
  },
  employeeGet: {
    title: "Mitarbeiter",
    titleShort: "Mitarbeiter",
    description:
      "Ein Mitarbeiter mit Abteilung, Vorgesetzten, direkt Unterstellten und Resturlaub für dieses Jahr.",
    success: {
      title: "Mitarbeiter geladen",
      description: "Die Personalakte ist aktuell.",
    },
  },
  employeeUpdate: {
    title: "Mitarbeiter bearbeiten",
    titleShort: "Bearbeiten",
    description:
      "Hier kannst du Angaben zur Arbeit, zur Anmeldung und vertrauliche Daten ändern.",
    success: {
      title: "Mitarbeiter gespeichert",
      description: "Die Änderungen sind gespeichert.",
    },
  },
  employeeArchive: {
    title: "Mitarbeiter archivieren",
    titleShort: "Archivieren",
    description:
      "Für Personen, die ausgeschieden sind. Ihre Historie bleibt erhalten.",
    success: {
      title: "Mitarbeiter archiviert",
      description: "Die Person erscheint nicht mehr im aktiven Verzeichnis.",
    },
    widget: {
      consequence:
        "Der Mitarbeiter verschwindet aus dem aktiven Verzeichnis und kann keine Abwesenheiten mehr beantragen. Frühere Anträge und Ansprüche bleiben erhalten.",
    },
  },
  departmentCreate: {
    title: "Neue Abteilung",
    titleShort: "Neue Abteilung",
    description: "Leg eine Abteilung an, auf Wunsch innerhalb einer anderen.",
    success: {
      title: "Abteilung angelegt",
      description: "Du kannst ihr jetzt Mitarbeiter zuordnen.",
    },
  },
  departmentList: {
    title: "Abteilungen",
    titleShort: "Abteilungen",
    description:
      "Wie die Firma aufgebaut ist, mit Leitung und Mitarbeiterzahl.",
    success: {
      title: "Abteilungen geladen",
      description: "Die Abteilungsstruktur ist aktuell.",
    },
  },
  departmentUpdate: {
    title: "Abteilung bearbeiten",
    titleShort: "Bearbeiten",
    description: "Abteilung umbenennen, verschieben oder die Leitung ändern.",
    success: {
      title: "Abteilung gespeichert",
      description: "Die Änderungen sind gespeichert.",
    },
  },
  departmentArchive: {
    title: "Abteilung archivieren",
    titleShort: "Archivieren",
    description: "Eine Abteilung schließen, in der niemand mehr arbeitet.",
    success: {
      title: "Abteilung archiviert",
      description: "Sie erscheint nicht mehr in der aktiven Struktur.",
    },
    widget: {
      consequence:
        "Nur möglich, wenn kein aktiver Mitarbeiter und keine aktive Unterabteilung mehr darin ist.",
    },
  },
  typeCreate: {
    title: "Neue Grund der Abwesenheit",
    titleShort: "Neue Art",
    description:
      "Leg einen Abwesenheitsgrund an, z. B. Weiterbildung oder Elternzeit.",
    success: {
      title: "Grund der Abwesenheit angelegt",
      description: "Mitarbeiter können diesen Grund jetzt auswählen.",
    },
  },
  typeList: {
    title: "Abwesenheitsgründe",
    titleShort: "Abwesenheitsgründe",
    description:
      "Welche Abwesenheiten deine Firma anbietet und nach welchen Regeln.",
    success: {
      title: "Abwesenheitsgründe geladen",
      description: "Die Liste ist aktuell.",
    },
  },
  typeUpdate: {
    title: "Grund der Abwesenheit bearbeiten",
    titleShort: "Bearbeiten",
    description: "Art umbenennen, Regeln ändern oder archivieren.",
    success: {
      title: "Grund der Abwesenheit gespeichert",
      description: "Die Änderungen gelten für neue Anträge.",
    },
  },
  allocationCreate: {
    title: "Urlaubstage zuteilen",
    titleShort: "Urlaubstage zuteilen",
    description:
      "Leg fest, wie viele Tage oder Stunden die Person in diesem Jahr frei nehmen kann.",
    success: {
      title: "Freie Zeit zugeteilt",
      description: "Die Person kann die zugeteilte Zeit jetzt beantragen.",
    },
  },
  allocationList: {
    title: "Urlaubsansprüche",
    titleShort: "Ansprüche",
    description:
      "Wie viel freie Zeit jeder Mitarbeiter bekommt, nach Art und Jahr.",
    success: {
      title: "Ansprüche geladen",
      description: "Die Liste ist aktuell.",
    },
  },
  requestCreate: {
    title: "Freie Tage eintragen",
    titleShort: "Freie Tage eintragen",
    description: "Trag ein, wann die Person frei hat und warum.",
    success: {
      title: "Entwurf gespeichert",
      description:
        "Reich ihn ein, damit er bei der oder dem Vorgesetzten landet.",
    },
  },
  requestList: {
    title: "Abwesenheiten",
    titleShort: "Abwesenheiten",
    description: "Sieh nach, wer frei hat, und entscheide über offene Anträge.",
    success: {
      title: "Abwesenheiten geladen",
      description: "Die Liste ist aktuell.",
    },
  },
  requestSubmit: {
    title: "Antrag einreichen",
    titleShort: "Einreichen",
    description: "Den Entwurf an die oder den Vorgesetzten senden.",
    success: {
      title: "Antrag eingereicht",
      description:
        "Jetzt entscheidet die oder der Vorgesetzte. Arten ohne Genehmigungspflicht sind sofort genehmigt.",
    },
    widget: {
      consequence:
        "Die Tage gelten als beantragt und mindern den Resturlaub, bis entschieden ist.",
    },
  },
  requestApprove: {
    title: "Antrag genehmigen",
    titleShort: "Genehmigen",
    description: "Die Abwesenheit gewähren.",
    success: {
      title: "Antrag genehmigt",
      description: "Die Tage gelten als genommen.",
    },
    widget: {
      consequence: "Die Abwesenheit steht fest. Die Tage zählen als genommen.",
    },
  },
  requestRefuse: {
    title: "Antrag ablehnen",
    titleShort: "Ablehnen",
    description: "Den Antrag mit kurzer Begründung ablehnen.",
    success: {
      title: "Antrag abgelehnt",
      description: "Die Tage stehen wieder zur Verfügung.",
    },
    widget: {
      consequence:
        "Die Person sieht deine Nachricht und kann die Tage erneut beantragen.",
    },
  },
  requestCancel: {
    title: "Antrag stornieren",
    titleShort: "Stornieren",
    description: "Einen Antrag zurückziehen, auch wenn er schon genehmigt ist.",
    success: {
      title: "Antrag storniert",
      description: "Die Tage stehen wieder zur Verfügung.",
    },
    widget: {
      consequence:
        "Die beantragten oder genehmigten Tage stehen wieder zur Verfügung.",
    },
  },
  balance: {
    search: "Such nach einem Namen",
    grants: "Zuteilungen ansehen",
    approvedRequests: "Genehmigte Abwesenheiten ansehen",
    calculation: "Übrig = zugeteilt − genehmigt − beantragt.",
    title: "Übrige Urlaubstage",
    titleShort: "Übrige Urlaubstage",
    description:
      "Sieh pro Person und Abwesenheitsart, wie viel zugeteilt, genehmigt, beantragt und noch übrig ist.",
    success: {
      title: "Urlaubskonten geladen",
      description: "Die Übersicht ist aktuell.",
    },
  },
  workflow: {
    notAway: "Nicht abwesend: {{present}} von {{total}}",
    cover: "Wer ist abwesend?",
    coverDate: "Datum der Abwesenheit",
    upcoming: "Nächste bestätigte Abwesenheiten",
    nextWeek: "Nächste Woche",
    weekLink: "Wer fehlt nächste Woche?",
    weekRange: "{{start}} bis {{end}}. Genehmigte Abwesenheiten.",
    recordTimeOff: "Freie Tage eintragen",
    recordNow:
      "Die Tage werden entweder direkt eingetragen oder zur Genehmigung weitergegeben.",
    recorded: "Freie Tage eingetragen",
    recordedMessage:
      "Die Abwesenheit ist genehmigt. Du musst nichts weiter tun.",
    submitted: "Zur Genehmigung eingereicht",
    submittedMessage:
      "Die Abwesenheit steht fest, sobald der Antrag genehmigt ist.",
    allowanceAdded: "Du hast dafür {{amount}} für {{year}} zugeteilt.",
    grantAndRecord: "{{amount}} zuteilen und freie Tage eintragen",
    grantDays: "Urlaubstage zuteilen",
    noAllowance: "Für diese Art sind {{year}} keine freien Tage verfügbar.",
    employeeReady:
      "{{name}} steht in deiner Mitarbeiterliste. Du kannst jetzt freie Tage für die Person eintragen.",
    saveEmployee: "Mitarbeiter speichern",
  },
  widget: {
    back: "Zurück",
    save: "Speichern",
    saveDraft: "Entwurf speichern",
    edit: "Bearbeiten",
    archive: "Archivieren",
    submit: "Einreichen",
    approve: "Genehmigen",
    refuse: "Ablehnen",
    cancelRequest: "Antrag stornieren",
    retry: "Erneut versuchen",
    loading: "Wird geladen",
    yes: "Ja",
    no: "Nein",
    active: "Aktiv",
    archived: "Archiviert",
    count: "{{shown}} von {{total}}",
    newEmployee: "Mitarbeiter anlegen",
    newDepartment: "Neue Abteilung",
    newType: "Neue Art",
    newAllocation: "Zuteilen",
    newRequest: "Freie Tage eintragen",
    openEmployee: "Mitarbeiter öffnen",
    allDepartments: "Alle Abteilungen",
    allTypes: "Alle Arten",
    allRequests: "Alle Anträge",
    requestTimeOff: "Freie Tage eintragen",
    sectionIdentity: "Person",
    sectionWorkCalendar: "Arbeitsplan",
    addCalendarDate: "Datum hinzufügen für {{label}}",
    removeCalendarDate: "{{date}} entfernen",
    datedShiftsOnly: "Nur eingetragene Schichten",
    sectionWork: "Arbeit",
    sectionPrivate: "Vertraulich",
    sectionMore: "Weitere Angaben",
    sectionPay: "Bankverbindung, Kosten und Notizen (vertraulich)",
    sectionTimeOff: "Freie Tage {{year}}",
    noLogin: "Keine Anmeldung eingerichtet",
    remainingOf: "{{remaining}} von {{allocated}} übrig",
    unlimited: "Kein Limit",
    headcount: "{{count}} Personen",
    period: "Zeitraum",
    holidaysHint:
      "Bei Urlaub in Tagen gilt der Arbeitsplan der Person. Trag arbeitsfreie Feiertage als geplante freie Tage ein.",
    balanceLeft:
      "{{type}}: {{remaining}} übrig, {{pending}} warten auf Genehmigung.",
    balanceUnlimited: "{{type}}: kein Limit.",
    balanceLine:
      "{{remaining}} übrig · {{taken}} genommen · {{pending}} beantragt",
    balanceSubtitle: "Übrige Urlaubstage {{year}}",
    noCompany: "Du bist noch kein Mitglied einer Firma.",
    emptyEmployees: "Noch keine Mitarbeiter",
    emptyEmployeesHint:
      "Erfass die Personen, die für dich arbeiten, auf Wunsch mit Zugang zur App.",
    emptyDepartments: "Noch keine Abteilungen",
    emptyDepartmentsHint:
      "Leg Abteilungen an, um Mitarbeiter und Kosten zu gruppieren.",
    emptyTypes: "Keine Abwesenheitsgründe vorhanden",
    emptyAllocations: "Noch keine Ansprüche",
    emptyAllocationsHint:
      "Leg fest, wie viel freie Zeit eine Person im Jahr nehmen kann.",
    emptyRequests: "Keine Abwesenheitsanträge",
    nothingToApprove: "Nichts wartet auf deine Genehmigung",
    emptyBalances: "Keine Urlaubskonten vorhanden",
  },
};
