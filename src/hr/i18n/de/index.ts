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
    teamDay: {
      there: "Da",
      away: "Fehlt",
      trip: "Auf Dienstreise",
      requested: "Urlaub beantragt",
      holiday: "Feiertag",
      free: "Frei",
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
    page: {
      label: "Seite",
      description: "Seitenzahl, beginnend bei 1.",
    },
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
    startDate: {
      label: "Beginn",
    },
    endDate: {
      label: "Ende",
    },
    employeeStartDate: {
      description: "Erster Arbeitstag.",
    },
    employeeEndDate: {
      description: "Letzter Arbeitstag, falls bekannt.",
    },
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
    isActive: {
      label: "Aktiv",
    },
    code: {
      label: "Kürzel",
    },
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
      label: "Braucht einen Anspruch",
      description:
        "Jede Person kann nur ihren Anspruch für das Jahr nehmen. Aus: kein Limit, z. B. bei Krankheit.",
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
      description: "Das Kalenderjahr, für das der Anspruch gilt.",
    },
    yearFilter: {
      description: "Nur dieses Kalenderjahr.",
    },
    balanceYear: {
      description: "Kalenderjahr. Leer bedeutet das laufende Jahr.",
    },
    amount: {
      label: "Umfang",
    },
    allocationAmount: {
      description:
        "Zahl der Tage oder Stunden. Mit einem Minus korrigierst du einen früheren Eintrag.",
    },
    note: {
      label: "Notiz",
      description: "Der Grund, z. B. Übertrag aus dem Vorjahr.",
      placeholder: "Übertrag aus dem Vorjahr",
    },
    requestEmployee: {
      description: "Wähl die Person, die frei hat.",
    },
    requestStart: {
      description: "Erster freier Tag.",
    },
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
      label: "Nachricht zur Entscheidung",
      description: "Die Person sieht sie zusammen mit der Entscheidung.",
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
    allocation: "Anspruch",
    request: "Abwesenheitsantrag",
    path: "Abteilung",
    depth: "Ebene",
    employeeCount: "Mitarbeiterzahl",
    dimensionId: "Kostenstelle",
    directReports: "Direkt unterstellt",
    daysTakenThisYear: "Genehmigte Tage dieses Jahr",
    allocated: "Anspruch",
    taken: "Genehmigt",
    pending: "Beantragt",
    remaining: "Übrig",
    carriedIn: "Aus dem Vorjahr übertragen",
    carriedOut: "Ins nächste Jahr übertragen",
    lastYearLeft: "Übrig aus dem Vorjahr",
    canSubmit: "Darf einreichen",
    canDecide: "Darf entscheiden",
    canCancel: "Darf stornieren",
    why: "So kommt das zustande",
    left: "Was übrig ist",
    allowanceEntered: "Anspruch eingetragen",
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
      "Für diese Art gibt es schon Ansprüche oder Anträge, deshalb bleibt die Einheit fest. Leg stattdessen eine neue Art an.",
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
        "Die Person verschwindet aus der Mitarbeiterliste und kann keine freien Tage mehr beantragen. Frühere Anträge und Ansprüche bleiben erhalten.",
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
    title: "Urlaubsanspruch eintragen",
    titleShort: "Anspruch eintragen",
    description:
      "Wie viele Tage oder Stunden die Person in einem Jahr frei nehmen kann.",
    carry: {
      done: "Von {{year}} nach {{next}} übertragen: {{amount}}",
      from: "Jahr, aus dem die Tage kommen",
      title: "Resturlaub aus {{year}} übertragen",
      help: "Die Tage wandern von {{year}} nach {{next}}. Nichts zählt doppelt.",
      note: "Übertrag von {{year}} nach {{next}}",
    },
    success: {
      title: "Anspruch eingetragen",
      description: "Die Tage können jetzt genommen werden.",
    },
  },
  allocationList: {
    title: "Urlaubsanspruch pro Jahr",
    titleShort: "Ansprüche",
    description:
      "Wie viele Tage oder Stunden jede Person im Jahr bekommt. Was davon noch übrig ist, steht unter Resturlaub.",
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
      description: "Die Tage gehen vom Anspruch ab.",
    },
    widget: {
      approvedFor: "Der Antrag von {{name}} ist genehmigt.",
      leftAfter: "Danach noch übrig",
      alsoAway: "In dieser Zeit fehlt auch",
      nobodyAway: "Niemand",
      consequence:
        "Die Abwesenheit steht dann fest. Die Tage gehen vom Anspruch ab.",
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
    plusLastYear: "{{left}} + {{amount}} aus {{year}}",
    search: "Such nach einem Namen",
    grants: "Anspruch ansehen",
    title: "Resturlaub",
    titleShort: "Resturlaub",
    description:
      "Wie viel Urlaub jede Person noch hat und wie das zustande kommt.",
    success: {
      title: "Geladen",
      description: "Die Übersicht ist aktuell.",
    },
    why: {
      allowance: "{{amount}} Anspruch",
      carriedIn: "{{amount}} aus {{year}} übertragen",
      carriedOut: "{{amount}} nach {{year}} übertragen",
      approved: "{{amount}} genehmigt ({{dates}})",
      waiting: "{{amount}} beantragt ({{dates}})",
      more: "{{count}} weitere",
      noAllowance: "Für {{year}} ist noch kein Anspruch eingetragen.",
      lastYear: "{{amount}} aus {{year}} übrig, noch nicht übertragen",
      nothing: "Nichts eingetragen.",
    },
    takeOver: "Resturlaub {{year}} übertragen ({{amount}})",
    left: "{{type}} {{year}}: {{remaining}} übrig",
    sentence: "{{type}} {{year}}: jetzt {{remaining}} übrig ({{why}}).",
    after: "Danach: {{amount}}.",
    requests: "Abwesenheiten ansehen",
    leftIn: "Übrig {{year}}",
    approvedIn: "Genehmigte Tage {{year}}",
    notEntered: "Nicht eingetragen",
  },
  workflow: {
    upcoming: "Nächste Abwesenheiten",
    nextWeek: "Nächste Woche",
    recordTimeOff: "Freie Tage eintragen",
    recordNow:
      "Die Tage werden entweder direkt eingetragen oder zur Genehmigung weitergegeben.",
    recorded: "Freie Tage eingetragen",
    recordedMessage:
      "Die Abwesenheit ist genehmigt. Du musst nichts weiter tun.",
    submitted: "Zur Genehmigung eingereicht",
    submittedMessage:
      "Die Abwesenheit steht fest, sobald der Antrag genehmigt ist.",
    allowanceAdded: "Der Anspruch für {{year}} ist um {{amount}} gestiegen.",
    grantAndRecord: "Anspruch um {{amount}} erhöhen und freie Tage eintragen",
    grantDays: "Anspruch eintragen",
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
    newAllocation: "Anspruch eintragen",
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
      "Es zählen nur die Arbeitstage der Person. Feiertage kosten keinen Urlaub.",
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
    emptyBalances: "Noch keine Mitarbeiter",
  },
  holidays: {
    counted: "Das kostet {{amount}}.",
    free: "{{days}}: Feiertage, die kosten nichts.",
    regionUnknown:
      "Feiertage deines Bundeslands zählen erst, wenn es in der Firmenadresse steht.",
    national:
      "Bekannt sind nur landesweite Feiertage. Trag regionale als freie Tage im Arbeitsplan ein.",
    missing:
      "Für dieses Land gibt es keinen Feiertagskalender. Trag Feiertage als freie Tage im Arbeitsplan ein.",
  },
  team: {
    title: "Wer ist da?",
    description: "Wähl einen Tag und sieh, wer da ist und wer fehlt.",
    success: {
      title: "Geladen",
      description: "Die Woche ist aktuell.",
    },
    summary: "{{day}}: {{parts}}",
    thereOf: "{{there}} von {{total}} da",
    awayCount: "{{count}} abwesend",
    tripCount: "{{count}} auf Dienstreise",
    askedCount: "{{count}} beantragt, noch nicht entschieden",
    asked: "Beantragt, noch nicht entschieden ({{count}})",
    decide: "Anträge entscheiden",
    holiday: "{{day}} ist ein Feiertag",
    nobodyWorks: "{{day}}: Niemand ist eingeplant",
    day: {
      label: "Tag",
      description: "Der Tag, den du wissen willst. Ohne Angabe: heute.",
    },
    week: "Die ganze Woche",
    previousWeek: "Vorige Woche",
    nextWeek: "Nächste Woche",
    today: "Heute",
    away: "Abwesend ({{count}})",
    there: "Da ({{count}})",
    off: "Arbeiten an dem Tag nicht ({{count}})",
    trip: "Auf Dienstreise ({{count}})",
    awayUntil: "{{type}} bis {{date}}",
    tripUntil: "Dienstreise, Ziel {{place}}, bis {{date}}",
    askedUntil: "{{type}} bis {{date}} beantragt",
    allThere: "{{day}}: Alle sind da ({{total}})",
  },
};
