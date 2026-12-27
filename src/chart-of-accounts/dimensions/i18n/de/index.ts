import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    accounting: "Buchhaltung",
    dimensions: "Dimensionen",
    costCentres: "Kostenstellen",
    reports: "Berichte",
  },
  dimensionType: {
    COST_CENTRE: "Kostenstelle",
    PROJECT: "Projekt",
    DEPARTMENT: "Abteilung",
  },
  assignedBy: {
    MANUAL: "Manuell",
    RULE: "Automatische Regel",
  },
  manageActions: {
    CREATE_DIMENSION: "Dimension anlegen",
    UPDATE_DIMENSION: "Dimension aktualisieren",
    DEACTIVATE_DIMENSION: "Dimension deaktivieren",
    CREATE_RULE: "Regel anlegen",
    UPDATE_RULE: "Regel aktualisieren",
    DELETE_RULE: "Regel löschen",
  },
  allocateModes: {
    ALLOCATE: "Zeile zuordnen",
    AUTO_ASSIGN: "Automatisch zuordnen",
  },
  manage: {
    title: "Buchungsdimensionen & Kostenstellen",
    titleShort: "Dimensionen",
    description:
      "Verwalten Sie Kostenstellen, Projekte, Abteilungen und Regeln zur automatischen Zuordnung von Buchungszeilen.",
    saveTitle: "Dimension oder Regel speichern",
    saveTitleShort: "Dimension speichern",
    saveDescription:
      "Buchungsdimensionen und automatische Zuordnungsregeln erstellen, ändern oder deaktivieren.",
    success: "Dimensionen geladen",
    saveSuccess: "Änderung gespeichert",
  },
  allocate: {
    title: "Buchungszeilen auf Dimensionen aufteilen",
    titleShort: "Dimensionen zuordnen",
    description:
      "Teilen Sie Buchungszeilen centgenau auf Kostenstellen, Projekte oder Abteilungen auf oder wenden Sie Regeln automatisch an.",
    success: "Dimensionszuordnungen gespeichert",
  },
  report: {
    title: "Kostenstellen- & Dimensions-GuV",
    titleShort: "Dimensions-GuV",
    description:
      "Erträge, Aufwendungen und Ergebnis nach Kostenstelle, Projekt oder Abteilung, abgestimmt auf die Unternehmens-GuV.",
    success: "Dimensions-GuV berechnet",
  },
  fields: {
    companyId: "Unternehmen",
    dimensionType: "Dimensionstyp",
    includeInactive: "Inaktive einschließen",
    action: "Aktion",
    dimensionId: "Dimension",
    ruleId: "Regel",
    code: "Code",
    name: "Bezeichnung",
    description: "Beschreibung",
    isActive: "Aktiv",
    accountId: "Sachkonto",
    keywordPattern: "Lieferanten-/Textmuster",
    priority: "Priorität",
    mode: "Modus",
    journalEntryLineId: "Buchungszeile",
    journalEntryId: "Buchungssatz",
    includeDrafts: "Entwürfe einschließen",
    allocations: "Zuordnungen",
    amount: "Betrag",
    percentage: "Anteil (%)",
    from: "Von Datum",
    to: "Bis Datum",
    currency: "Währung",
    canWrite: "Bearbeitungsrecht",
    dimensions: "Dimensionen",
    rules: "Zuordnungsregeln",
    allocatedCount: "Zugeordnete Zeilen",
    skippedCount: "Übersprungene Zeilen",
    totalRevenue: "Gesamterträge",
    totalExpenses: "Gesamtaufwendungen",
    netProfit: "Jahresüberschuss",
    reconciles: "Mit GuV abgestimmt",
    unallocated: "Nicht zugeordnet",
  },
  placeholders: {
    companyId: "Unternehmen auswählen",
    code: "z. B. KST-100",
    name: "z. B. Entwicklung",
    description: "Optionale Beschreibung",
    keywordPattern: "z. B. Cloud-Hosting",
    currency: "EUR",
    from: "JJJJ-MM-TT",
    to: "JJJJ-MM-TT",
  },
  widget: {
    back: "Zurück",
    selectCompany:
      "Wählen Sie ein Unternehmen aus, um Buchungsdimensionen anzuzeigen.",
    noDimensions: "Noch keine Buchungsdimensionen angelegt.",
    noRules: "Noch keine automatischen Zuordnungsregeln konfiguriert.",
    noMovements: "Keine gebuchten GuV-Bewegungen in diesem Zeitraum gefunden.",
    active: "Aktiv",
    inactive: "Inaktiv",
    allTypes: "Alle Typen",
    openReport: "Dimensions-GuV",
    openAllocate: "Zeilen zuordnen",
    openManage: "Dimensionen verwalten",
    openProfitLoss: "Gewinn- und Verlustrechnung",
    newDimension: "Neue Dimension",
    newRule: "Neue Zuordnungsregel",
    createDimensionBtn: "Dimension anlegen",
    deactivateBtn: "Deaktivieren",
    createRuleBtn: "Regel hinzufügen",
    deleteRuleBtn: "Löschen",
    runAutoAssignBtn: "Automatisch zuordnen",
    saveAllocationBtn: "Zuordnung speichern",
    splitHint:
      "Verwenden Sie durchgehend Beträge oder Prozentanteile. Die Summe muss der gesamten Buchungszeile entsprechen.",
    addSplitRow: "Aufteilung hinzufügen",
    removeRow: "Entfernen",
    dimensionsSection: "Dimensionen ({{count}})",
    rulesSection: "Zuordnungsregeln ({{count}})",
    colCode: "Code",
    colName: "Bezeichnung",
    colType: "Typ",
    colStatus: "Status",
    colAllocations: "Zuordnungen",
    colActions: "Aktionen",
    colAccount: "Konto",
    colKeyword: "Stichwortmuster",
    colPriority: "Priorität",
    colRevenue: "Erträge",
    colExpenses: "Aufwendungen",
    colNetResult: "Ergebnis",
    colShare: "Anteil",
    anyAccount: "Beliebiges Konto",
    anyKeyword: "Beliebiger Text",
    unallocatedBucket: "Nicht zugeordnet",
    companyTotal: "Unternehmens-GuV Gesamt",
    reconciled: "Mit GuV abgestimmt",
    discrepancy: "Abstimmungsdifferenz",
    periodRange: "{{from}} – {{to}}",
    drillHint:
      "Klicken Sie auf ein Konto, um die zugrunde liegenden Kontobewegungen zu prüfen.",
    downloadCsv: "CSV exportieren",
    copyCsv: "CSV kopieren",
    copiedCsv: "Kopiert",
    copyFailed: "Kopieren fehlgeschlagen",
    allocatedSummary:
      "{{count}} Zeile(n) zugeordnet ({{skipped}} übersprungen).",
    dimensionCount: "Aktive Dimensionen",
    ruleCount: "Aktive Regeln",
    readOnlyHint:
      "Für Änderungen an Dimensionen oder Zuordnungen ist die Rolle Buchhalter erforderlich.",
  },
  validation: {
    duplicateCode: "Eine Dimension mit diesem Typ und Code existiert bereits.",
    dimensionNotFound: "Dimension für dieses Unternehmen nicht gefunden.",
    dimensionInactive:
      "Zuordnung zu einer inaktiven Dimension ist nicht möglich.",
    ruleNotFound: "Zuordnungsregel für dieses Unternehmen nicht gefunden.",
    ruleMatcherRequired:
      "Geben Sie mindestens ein Sachkonto oder ein nicht leeres Stichwortmuster an.",
    invalidAccount:
      "Das Konto muss ein aktives bebuchbares Konto dieses Unternehmens sein.",
    lineNotFound: "Buchungszeile nicht gefunden.",
    foreignResource: "Ressource gehört zu einem anderen Unternehmen.",
    allocationsEmpty: "Mindestens eine Dimensionszuordnung ist erforderlich.",
    duplicateDimension:
      "Jede Dimension darf pro Buchungszeile nur einmal angegeben werden.",
    invalidAmount:
      "Zuordnungsbeträge müssen positiv sein und höchstens 4 Nachkommastellen haben.",
    invalidPercentage:
      "Prozentanteile müssen zwischen 0 und 100 liegen (max. 4 Nachkommastellen).",
    mixedInputMode:
      "Geben Sie Beträge für alle Zeilen, Prozentsätze für alle Zeilen oder beides an.",
    amountMismatch:
      "Die Summe der Zuordnungsbeträge muss exakt dem Zeilenbetrag entsprechen.",
    percentageMismatch: "Die Prozentanteile müssen exakt 100 % ergeben.",
    amountPercentageInconsistent:
      "Zuordnungsbeträge müssen mit den angegebenen Prozentanteilen übereinstimmen.",
    invalidDateRange: "Das Enddatum muss am oder nach dem Startdatum liegen.",
    mixedCurrency:
      "Gemischte Währungen ohne Hauswährungsumrechnung können nicht kombiniert werden.",
    missingRequiredFields:
      "Erforderliche Felder für die ausgewählte Aktion fehlen.",
  },
  errors: {
    unauthorized: {
      title: "Anmeldung erforderlich",
      description:
        "Sie müssen angemeldet sein, um auf Buchungsdimensionen zuzugreifen.",
    },
    validation: {
      title: "Ungültige Dimensionsanfrage",
      description:
        "Prüfen Sie die angegebenen Felder und versuchen Sie es erneut.",
    },
    forbidden: {
      title: "Zugriff verweigert",
      description:
        "Sie haben keine Berechtigung, Dimensionen dieses Unternehmens anzuzeigen oder zu bearbeiten.",
    },
    notFound: {
      title: "Nicht gefunden",
      description:
        "Die angeforderte Dimension, Regel oder Buchungszeile wurde nicht gefunden.",
    },
    conflict: {
      title: "Konflikt",
      description:
        "Dieser Vorgang steht im Konflikt mit bestehenden Codes, Status oder Währungen.",
    },
    server: {
      title: "Serverfehler",
      description:
        "Bei der Verarbeitung der Dimensionen ist ein unerwarteter Fehler aufgetreten.",
    },
    network: {
      title: "Netzwerkfehler",
      description:
        "Der Server konnte nicht erreicht werden. Bitte versuchen Sie es erneut.",
    },
    unknown: {
      title: "Unerwarteter Fehler",
      description: "Ein unerwarteter Fehler ist aufgetreten.",
    },
    unsavedChanges: {
      title: "Ungespeicherte Änderungen",
      description: "Sie haben ungespeicherte Änderungen an Dimensionen.",
    },
  },
};
