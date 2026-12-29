import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    accounting: "Buchhaltung",
    dimensions: "Kostenstellen",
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
    CREATE_DIMENSION: "Kostenstelle anlegen",
    UPDATE_DIMENSION: "Kostenstelle ändern",
    DEACTIVATE_DIMENSION: "Kostenstelle stilllegen",
    CREATE_RULE: "Regel anlegen",
    UPDATE_RULE: "Regel ändern",
    DELETE_RULE: "Regel löschen",
  },
  allocateModes: {
    ALLOCATE: "Eine Buchung",
    AUTO_ASSIGN: "Alle Buchungen, auf die meine Regeln passen",
  },
  manage: {
    title: "Kostenstellen und Abteilungen",
    titleShort: "Kostenstellen",
    description:
      "Sieh, was deine Abteilungen, Filialen und Projekte einbringen und kosten. Regeln ordnen neue Buchungen automatisch zu.",
    saveTitle: "Kostenstelle",
    saveTitleShort: "Speichern",
    saveDescription:
      "Eine Kostenstelle sammelt Einnahmen und Kosten eines Teils deines Betriebs.",
    success: "Dimensionen geladen",
    saveSuccess: "Gespeichert",
    ruleDescription:
      "Passende Buchungen landen auf dieser Kostenstelle. Gib ein Konto, ein Stichwort oder beides an.",
  },
  allocate: {
    title: "Buchungen Kostenstellen zuordnen",
    titleShort: "Kostenstellen zuordnen",
    description:
      "Teile eine Buchung auf oder lass deine Regeln die Buchungen eines ganzen Zeitraums zuordnen.",
    success: "Zugeordnet",
  },
  report: {
    title: "Gewinn je Kostenstelle",
    titleShort: "Gewinn je Kostenstelle",
    description:
      "Was jede Kostenstelle eingebracht und gekostet hat und was übrig bleibt, abgeglichen mit deiner GuV.",
    success: "Dimensions-GuV berechnet",
  },
  fields: {
    companyId: "Unternehmen",
    dimensionType: "Art",
    includeInactive: "Inaktive einschließen",
    action: "Aktion",
    dimensionId: "Kostenstelle",
    ruleId: "Regel",
    code: "Kürzel",
    name: "Bezeichnung",
    description: "Beschreibung",
    isActive: "Wird verwendet",
    accountId: "Gebucht auf Konto",
    keywordPattern: "Wort im Text oder Lieferantennamen",
    priority: "Reihenfolge (kleinste Zahl zuerst)",
    mode: "Was zuordnen",
    journalEntryLineId: "Welche Zeile",
    journalEntryId: "Buchung",
    includeDrafts: "Auch Buchungen im Entwurf",
    allocations: "Geht an",
    amount: "Betrag",
    percentage: "Anteil (%)",
    from: "Von Datum",
    to: "Bis Datum",
    currency: "Währung",
    canWrite: "Bearbeitungsrecht",
    dimensions: "Kostenstellen",
    rules: "Regeln",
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
    selectCompany: "Wähle ein Unternehmen, um seine Kostenstellen zu sehen.",
    noDimensions: "Noch keine Kostenstellen",
    noRules:
      "Du hast noch keine Regeln. Bis dahin ordnest du Buchungen selbst zu.",
    noMovements: "Keine gebuchten GuV-Bewegungen in diesem Zeitraum gefunden.",
    active: "Aktiv",
    inactive: "Stillgelegt",
    allTypes: "Alle Arten",
    openReport: "Gewinn je Kostenstelle",
    openAllocate: "Buchungen zuordnen",
    openManage: "Kostenstellen",
    openProfitLoss: "Gewinn- und Verlustrechnung",
    newDimension: "Neue Kostenstelle",
    newRule: "Neue Regel",
    deactivateBtn: "Stilllegen",
    deleteRuleBtn: "Löschen",
    runAutoAssignBtn: "Nach meinen Regeln zuordnen",
    saveAllocationBtn: "Zuordnen",
    splitHint:
      "Trag pro Zeile einen Anteil oder einen Betrag ein. Zusammen müssen sie die Buchungszeile abdecken.",
    addSplitRow: "Mit weiterer Kostenstelle teilen",
    removeRow: "Entfernen",
    dimensionsSection: "Kostenstellen",
    rulesSection: "Regeln für die Zuordnung",
    colCode: "Kürzel",
    colName: "Bezeichnung",
    colEntry: "Eintrag",
    colType: "Art",
    colStatus: "Status",
    colAllocations: "Buchungen",
    colAccount: "Konto",
    colKeyword: "Enthält das Wort",
    colPriority: "Reihenfolge",
    colRevenue: "Erträge",
    colExpenses: "Aufwendungen",
    colNetResult: "Was übrig bleibt",
    colShare: "Anteil",
    anyAccount: "Beliebiges Konto",
    anyKeyword: "Beliebiger Text",
    unallocatedBucket: "Nicht zugeordnet",
    companyTotal: "Ganze Firma",
    reconciled: "Stimmt mit deiner GuV überein",
    discrepancy: "Weicht von deiner GuV ab",
    periodRange: "{{from}} – {{to}}",
    drillHint: "Öffne ein Konto, um die einzelnen Buchungen zu prüfen.",
    downloadCsv: "CSV exportieren",
    copyCsv: "CSV kopieren",
    copiedCsv: "Kopiert",
    copyFailed: "Kopieren fehlgeschlagen",
    allocatedSummary: "{{count}} zugeordnet, {{skipped}} unverändert.",
    dimensionCount: "Aktive Kostenstellen",
    ruleCount: "Regeln",
    readOnlyHint: "Nur Personen mit der Rolle Buchhaltung können das ändern.",
    noDimensionsHint:
      "Lege für jeden Bereich, den du einzeln betrachten willst, eine Kostenstelle an, etwa für Laden, Werkstatt oder Onlineshop.",
    editBtn: "Ändern",
    reactivateBtn: "Wieder verwenden",
  },
  validation: {
    duplicateCode: "Eine Dimension mit diesem Typ und Code existiert bereits.",
    dimensionNotFound: "Dimension für dieses Unternehmen nicht gefunden.",
    dimensionInactive:
      "Zuordnung zu einer inaktiven Dimension ist nicht möglich.",
    ruleNotFound: "Zuordnungsregel für dieses Unternehmen nicht gefunden.",
    ruleMatcherRequired: "Gib mindestens ein Sachkonto oder ein Stichwort an.",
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
    mixedInputMode: "Gib für alle Zeilen Beträge, Prozentsätze oder beides an.",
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
      description: "Melde dich an, um auf die Kostenstellen zuzugreifen.",
    },
    validation: {
      title: "Ungültige Dimensionsanfrage",
      description: "Prüfe deine Eingaben und versuch es erneut.",
    },
    forbidden: {
      title: "Zugriff verweigert",
      description:
        "Du hast keinen Zugriff auf die Kostenstellen dieses Unternehmens.",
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
      description: "Der Server ist nicht erreichbar. Versuch es erneut.",
    },
    unknown: {
      title: "Unerwarteter Fehler",
      description: "Ein unerwarteter Fehler ist aufgetreten.",
    },
    unsavedChanges: {
      title: "Ungespeicherte Änderungen",
      description:
        "Du hast Änderungen an Kostenstellen, die noch nicht gespeichert sind.",
    },
  },
};
