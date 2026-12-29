import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Mitarbeiter",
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
      mine: "Meine Anträge",
      toApprove: "Zu genehmigen",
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
        "Wählen Sie die üblichen Arbeitstage. Wenn Sie alle abwählen, zählen nur einzeln eingetragene Schichten.",
    },
    extraWorkDays: {
      label: "Zusätzliche Schichten",
      description:
        "Tragen Sie die Arbeitstage ein, die vom regulären Wochenplan abweichen.",
    },
    daysOff: {
      label: "Geplante freie Tage",
      description: "Tragen Sie freie Tage ein, auch arbeitsfreie Feiertage.",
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
      description: "Aktive, archivierte oder alle Einträge anzeigen.",
    },
    page: { label: "Seite", description: "Seitenzahl, beginnend bei 1." },
    pageSize: {
      label: "Pro Seite",
      description: "Zeilen pro Seite (höchstens 200).",
    },
    name: {
      label: "Name",
      description:
        "Vollständiger Name wie im Vertrag und auf der Lohnabrechnung.",
      placeholder: "Anna Weber",
    },
    employeeNumber: {
      label: "Personalnummer",
      description: "Ihre interne Personalnummer. Pro Firma eindeutig.",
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
      label: "Beschäftigungsart",
      description: "Vollzeit, Teilzeit, freie Mitarbeit oder Praktikum.",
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
      description: "Wählen Sie das Land, in dem die Person arbeitet.",
      placeholder: "Land auswählen",
    },
    loginEmail: {
      label: "Login",
      description:
        "E-Mail eines Firmenmitglieds. Mit Login beantragt die Person ihre Abwesenheiten selbst.",
      placeholder: "name@example.com",
    },
    iban: {
      label: "IBAN",
      description: "Bankkonto für die Erstattung von Auslagen.",
      placeholder: "DE89 3704 0044 0532 0130 00",
    },
    hourlyCost: {
      label: "Kosten pro Stunde",
      description:
        "Stundensatz in der Firmenwährung, mit dem Zeiterfassungen bewertet werden.",
      placeholder: "32.50",
    },
    notes: {
      label: "Vertrauliche Notizen",
      description: "Nur für Inhaber, Admins und Buchhaltung sichtbar.",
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
        "Legt in der Buchhaltung eine passende Kostenstelle an, auf die Sie Kosten und Auslagen buchen können.",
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
      label: "Mit Anspruch",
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
      label: "Abwesenheitsart",
      description: "Urlaub, Krankheit oder eine andere Art.",
    },
    typeFilter: {
      description: "Nur diese Art.",
    },
    year: {
      label: "Jahr",
      description: "Kalenderjahr, für das der Anspruch gilt.",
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
        "Tage oder Stunden, in der Einheit der Art. Ein negativer Wert korrigiert eine frühere Zuteilung.",
    },
    note: {
      label: "Notiz",
      description: "Der Grund, z. B. Übertrag aus dem Vorjahr.",
      placeholder: "Übertrag aus dem Vorjahr",
    },
    requestEmployee: {
      description: "Wer abwesend ist. Ohne Adminrechte: Sie selbst.",
    },
    requestStart: { description: "Erster freier Tag." },
    requestEnd: {
      description:
        "Letzter freier Tag. Bei einem einzelnen freien Tag leer lassen.",
    },
    hours: {
      label: "Stunden",
      description: "Freie Stunden, für Arten, die in Stunden zählen.",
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
      description: "Alle Anträge, Ihre eigenen oder die, die auf Sie warten.",
    },
    decisionNote: {
      label: "Nachricht an den Mitarbeiter",
      description: "Der Mitarbeiter sieht sie zusammen mit der Entscheidung.",
      placeholder: "Schöne Erholung",
    },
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
    hasLogin: "Hat Login",
    employee: "Mitarbeiter",
    department: "Abteilung",
    type: "Abwesenheitsart",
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
    remaining: "Resturlaub",
    canSubmit: "Darf einreichen",
    canDecide: "Darf entscheiden",
    canCancel: "Darf stornieren",
  },
  errors: {
    workCalendarOverlap:
      "Ein Datum kann nicht gleichzeitig eine Schicht und ein freier Tag sein. Entfernen Sie es aus einer der Listen.",
    validation: {
      title: "Eingaben prüfen",
      description: "Einige Felder fehlen oder sind ungültig.",
    },
    network: {
      title: "Keine Verbindung",
      description: "Der Server ist nicht erreichbar. Versuchen Sie es erneut.",
    },
    unauthorized: {
      title: "Bitte anmelden",
      description: "Melden Sie sich an, um Mitarbeiter zu verwalten.",
    },
    forbidden: {
      title: "Keine Berechtigung",
      description: "Ihre Rolle in dieser Firma erlaubt das nicht.",
    },
    notFound: {
      title: "Nicht gefunden",
      description:
        "Diesen Eintrag gibt es nicht oder er gehört zu einer anderen Firma.",
    },
    server: {
      title: "Serverfehler",
      description: "Bei uns ist etwas schiefgelaufen. Versuchen Sie es erneut.",
    },
    unknown: {
      title: "Unerwarteter Fehler",
      description: "Etwas ist schiefgelaufen. Versuchen Sie es erneut.",
    },
    unsavedChanges: {
      title: "Ungespeicherte Änderungen",
      description: "Speichern oder verwerfen Sie zuerst Ihre Änderungen.",
    },
    conflict: {
      title: "Gerade nicht möglich",
      description:
        "Der Eintrag wurde geändert oder kollidiert mit einem anderen.",
    },
    nameRequired: "Geben Sie einen Namen ein.",
    invalidIban: "{{value}} ist keine gültige IBAN.",
    invalidDates: "Das Enddatum liegt vor dem Startdatum.",
    unknownDepartment: "Wählen Sie eine Abteilung dieser Firma.",
    unknownManager: "Wählen Sie einen Mitarbeiter dieser Firma.",
    unknownType: "Wählen Sie eine Abwesenheitsart dieser Firma.",
    managerCycle:
      "Niemand kann sich selbst unterstellt sein oder jemandem, der ihm unterstellt ist.",
    departmentCycle:
      "Eine Abteilung kann nicht in sich selbst oder in einer ihrer Unterabteilungen liegen.",
    duplicateNumber: "Die Personalnummer {{number}} hat bereits {{name}}.",
    duplicateCode: "Das Kürzel {{code}} ist bereits vergeben.",
    notAMember:
      "{{email}} ist kein Mitglied dieser Firma. Laden Sie die Person zuerst ein und verknüpfen Sie dann den Login.",
    loginLinked: "Dieser Login gehört bereits zu {{name}}.",
    managesOthers:
      "{{name}} ist noch Vorgesetzte(r) von {{names}}. Weisen Sie diesen zuerst eine neue Führungskraft zu.",
    departmentInUse:
      "{{name}} hat noch {{employees}} aktive Mitarbeiter und {{children}} aktive Unterabteilungen. Verschieben Sie diese zuerst.",
    employeeInactive: "Dieser Mitarbeiter ist archiviert.",
    hoursExceedSpan:
      "{{hours}} Stunden passen nicht in {{days}} Tage. Trage höchstens 24 Stunden pro Tag ein.",
    crossYear:
      "Teilen Sie den Urlaub am Jahresende: ein Antrag bis 31. Dezember {{year}}, einer ab 1. Januar. Jedes Jahr wird mit seinem eigenen Kontingent verrechnet.",
    unitInUse:
      "Diese Abwesenheitsart hat schon Kontingente oder Anträge. Die Einheit bleibt fest: legen Sie dafür eine neue Art an.",
    typeInactive: "Diese Abwesenheitsart ist archiviert.",
    hoursRequired: "Geben Sie die Stunden an: Diese Art zählt in Stunden.",
    noWorkingDays:
      "In diesem Zeitraum hat die Person keine geplanten Arbeitstage.",
    zeroAmount: "Geben Sie einen Wert ungleich 0 ein.",
    overlap: "{{name}} ist vom {{start}} bis {{end}} bereits abwesend.",
    overBalance:
      "Für {{type}} {{year}} sind nur noch {{remaining}} übrig. Dieser Antrag braucht {{amount}}.",
    notSelfService:
      "Sie können nur Ihre eigenen Abwesenheiten beantragen und ändern. Admins verwalten die aller Mitarbeiter.",
    selfApproval:
      "Ihre eigenen Abwesenheiten können Sie nicht genehmigen oder ablehnen.",
    notApprover:
      "Über diesen Antrag entscheiden nur die oder der Vorgesetzte oder ein Admin der Firma.",
    wrongStatus:
      "Status des Antrags: {{status}}. Dieser Schritt ist jetzt nicht möglich.",
  },
  employeeCreate: {
    title: "Neuer Mitarbeiter",
    titleShort: "Neuer Mitarbeiter",
    description:
      "Erfassen Sie eine Person, die für die Firma arbeitet. Ein Login ist optional.",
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
      "Stelle, Abteilung, Vorgesetzte(n), Login oder vertrauliche Daten ändern.",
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
    description:
      "Legen Sie eine Abteilung an, auf Wunsch innerhalb einer anderen.",
    success: {
      title: "Abteilung angelegt",
      description: "Sie können ihr jetzt Mitarbeiter zuordnen.",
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
    title: "Neue Abwesenheitsart",
    titleShort: "Neue Art",
    description:
      "Legen Sie eine Abwesenheitsart an, z. B. Weiterbildung oder Elternzeit.",
    success: {
      title: "Abwesenheitsart angelegt",
      description: "Mitarbeiter können sie ab sofort beantragen.",
    },
  },
  typeList: {
    title: "Abwesenheitsarten",
    titleShort: "Abwesenheitsarten",
    description:
      "Welche Abwesenheiten Ihre Firma anbietet und nach welchen Regeln.",
    success: {
      title: "Abwesenheitsarten geladen",
      description: "Die Liste ist aktuell.",
    },
  },
  typeUpdate: {
    title: "Abwesenheitsart bearbeiten",
    titleShort: "Bearbeiten",
    description: "Art umbenennen, Regeln ändern oder archivieren.",
    success: {
      title: "Abwesenheitsart gespeichert",
      description: "Die Änderungen gelten für neue Anträge.",
    },
  },
  allocationCreate: {
    title: "Anspruch zuteilen",
    titleShort: "Zuteilen",
    description:
      "Teilen Sie einem Mitarbeiter Tage oder Stunden einer Art für ein Jahr zu.",
    success: {
      title: "Anspruch zugeteilt",
      description: "Er ist jetzt im Saldo enthalten.",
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
    title: "Abwesenheit beantragen",
    titleShort: "Abwesenheit beantragen",
    description:
      "Wählen Sie Art und Zeitraum. Eingereicht wird im nächsten Schritt.",
    success: {
      title: "Entwurf gespeichert",
      description:
        "Reichen Sie ihn ein, damit er bei der oder dem Vorgesetzten landet.",
    },
  },
  requestList: {
    title: "Abwesenheiten",
    titleShort: "Abwesenheiten",
    description: "Anträge nach Status und im Kalender.",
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
      consequence:
        "Die Tage gelten als genommen und werden vom Saldo abgezogen.",
    },
  },
  requestRefuse: {
    title: "Antrag ablehnen",
    titleShort: "Ablehnen",
    description: "Den Antrag mit kurzer Begründung ablehnen.",
    success: {
      title: "Antrag abgelehnt",
      description: "Die Tage werden dem Saldo wieder gutgeschrieben.",
    },
    widget: {
      consequence:
        "Der Mitarbeiter sieht Ihre Nachricht. Die Tage werden dem Saldo wieder gutgeschrieben.",
    },
  },
  requestCancel: {
    title: "Antrag stornieren",
    titleShort: "Stornieren",
    description: "Einen Antrag zurückziehen, auch wenn er schon genehmigt ist.",
    success: {
      title: "Antrag storniert",
      description: "Die Tage werden dem Saldo wieder gutgeschrieben.",
    },
    widget: {
      consequence:
        "Beantragte oder genehmigte Tage werden dem Saldo wieder gutgeschrieben.",
    },
  },
  balance: {
    title: "Urlaubskonten",
    titleShort: "Urlaubskonten",
    description:
      "Pro Mitarbeiter und Art: Anspruch, genommen, beantragt und Rest für das Jahr.",
    success: {
      title: "Urlaubskonten geladen",
      description: "Die Salden sind aktuell.",
    },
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
    newEmployee: "Neuer Mitarbeiter",
    newDepartment: "Neue Abteilung",
    newType: "Neue Art",
    newAllocation: "Zuteilen",
    newRequest: "Abwesenheit beantragen",
    openEmployee: "Mitarbeiter öffnen",
    allDepartments: "Alle Abteilungen",
    allTypes: "Alle Arten",
    allRequests: "Alle Anträge",
    requestTimeOff: "Abwesenheit beantragen",
    sectionIdentity: "Person",
    sectionWorkCalendar: "Arbeitsplan",
    addCalendarDate: "Datum hinzufügen für {{label}}",
    removeCalendarDate: "{{date}} entfernen",
    datedShiftsOnly: "Nur eingetragene Schichten",
    sectionWork: "Arbeit",
    sectionPrivate: "Vertraulich",
    sectionMore: "Weitere Angaben",
    sectionPay: "Bankverbindung, Kosten und Notizen (vertraulich)",
    sectionTimeOff: "Abwesenheiten {{year}}",
    noLogin: "Kein Login",
    remainingOf: "{{remaining}} von {{allocated}} übrig",
    unlimited: "Kein Limit",
    headcount: "{{count}} Personen",
    period: "Zeitraum",
    holidaysHint:
      "Bei Urlaub in Tagen gilt der Arbeitsplan der Person. Tragen Sie arbeitsfreie Feiertage als geplante freie Tage ein.",
    balanceLeft:
      "{{type}}: {{remaining}} übrig, {{pending}} warten auf Genehmigung.",
    balanceUnlimited: "{{type}}: kein Limit.",
    balanceLine:
      "{{remaining}} übrig · {{taken}} genommen · {{pending}} beantragt",
    balanceSubtitle: "Urlaubskonten {{year}}",
    noCompany: "Sie sind noch kein Mitglied einer Firma.",
    emptyEmployees: "Noch keine Mitarbeiter",
    emptyEmployeesHint:
      "Erfassen Sie die Personen, die für Sie arbeiten, mit oder ohne Login.",
    emptyDepartments: "Noch keine Abteilungen",
    emptyDepartmentsHint:
      "Legen Sie Abteilungen an, um Mitarbeiter und Kosten zu gruppieren.",
    emptyTypes: "Keine Abwesenheitsarten",
    emptyAllocations: "Noch keine Ansprüche",
    emptyAllocationsHint:
      "Legen Sie fest, wie viel freie Zeit eine Person im Jahr nehmen kann.",
    emptyRequests: "Keine Abwesenheitsanträge",
    nothingToApprove: "Nichts wartet auf Ihre Genehmigung",
    emptyBalances: "Keine Urlaubskonten vorhanden",
  },
};
