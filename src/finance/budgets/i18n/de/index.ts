import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    finance: "Finanzen",
    budgets: "Budgets",
    variance: "Soll-Ist-Vergleich",
    planning: "Planung",
  },
  status: {
    DRAFT: "Entwurf",
    ACTIVE: "Aktiv",
    ARCHIVED: "Archiviert",
  },
  accountType: {
    REVENUE: "Ertrag",
    EXPENSE: "Aufwand",
  },
  manageActions: {
    CREATE_BUDGET: "Budget anlegen",
    UPDATE_BUDGET: "Budget aktualisieren",
    UPSERT_LINES: "Monatszeilen speichern",
    SET_STATUS: "Status ändern",
  },
  manage: {
    title: "Jahres- & Monatsbudgets",
    titleShort: "Budgets",
    description:
      "Definieren Sie unternehmensbezogene Jahres- und Monatsbudgets je Sachkonto, optional je Kostenstelle.",
    saveTitle: "Budget speichern",
    saveTitleShort: "Budget speichern",
    saveDescription:
      "Budgets, monatliche Planzeilen und Budgetstatus erstellen oder aktualisieren.",
    success: "Budgets geladen",
    saveSuccess: "Budget gespeichert",
  },
  variance: {
    title: "Soll-Ist-Abweichungsbericht",
    titleShort: "Budgetabweichung",
    description:
      "Vergleichen Sie Planwerte mit gebuchten Hauptbuch-Istwerten und erkennen Sie Budgetüberschreitungen sowie Ertragsrückstände.",
    success: "Budgetabweichung berechnet",
  },
  fields: {
    companyId: "Unternehmen",
    budgetId: "Budget",
    action: "Aktion",
    name: "Budgetname",
    fiscalYear: "Geschäftsjahr",
    currency: "Währung",
    status: "Status",
    dimensionId: "Kostenstelle / Dimension",
    accountId: "Sachkonto",
    month: "Monat",
    budgetAmount: "Planbetrag",
    note: "Notiz",
    lines: "Budgetzeilen",
    replaceAll: "Bestehende Zeilen ersetzen",
    fromMonth: "Von Monat",
    toMonth: "Bis Monat",
    canWrite: "Bearbeitungsrecht",
    budgets: "Budgets",
    totalBudgetRevenue: "Planerträge",
    totalActualRevenue: "Isterträge",
    revenueVariance: "Ertragsabweichung",
    totalBudgetExpenses: "Planaufwendungen",
    totalActualExpenses: "Istaufwendungen",
    expenseVariance: "Aufwandsabweichung",
    budgetNetProfit: "Planergebnis",
    actualNetProfit: "Istergebnis",
    netProfitVariance: "Ergebnisabweichung",
    overBudgetCount: "Überschrittene Aufwände",
    underTargetCount: "Erträge unter Plan",
    variance: "Abweichung",
    variancePercent: "Abw. %",
    actualAmount: "Ist",
    monthlyTotals: "Monatsübersicht",
  },
  placeholders: {
    companyId: "Unternehmen auswählen",
    name: "z. B. Betriebsbudget GJ 2026",
    currency: "EUR",
    note: "Optionale Annahme oder Notiz",
    budgetId: "Budget auswählen",
  },
  widget: {
    back: "Zurück",
    selectCompany:
      "Wählen Sie ein Unternehmen aus, um Budgets zu verwalten oder zu prüfen.",
    noBudgets: "Für dieses Unternehmen wurden noch keine Budgets angelegt.",
    noLines: "Für dieses Budget wurden noch keine Monatszeilen erfasst.",
    noVarianceData:
      "Kein Budget für den Soll-Ist-Vergleich ausgewählt oder vorhanden.",
    openVariance: "Soll-Ist-Vergleich",
    openManage: "Budgets verwalten",
    openDimensions: "Kostenstellen",
    createBudgetTitle: "Neues Budget",
    createBudgetBtn: "Budget anlegen",
    activateBtn: "Aktivieren",
    archiveBtn: "Archivieren",
    allStatuses: "Alle Status",
    companyWide: "Unternehmensweit",
    budgetsSection: "Budgets ({{count}})",
    linesSection: "Monatliche Budgetzeilen ({{count}})",
    monthlySection: "Monatsübersicht ({{from}} – {{to}})",
    revenueSection: "Erträge",
    expensesSection: "Aufwendungen",
    colName: "Budget",
    colYear: "Jahr",
    colCurrency: "Währung",
    colDimension: "Bereich",
    colStatus: "Status",
    colRevenueBudget: "Ertragsziel",
    colExpenseBudget: "Aufwandsgrenze",
    colActions: "Aktionen",
    colAccount: "Konto",
    colMonth: "Monat",
    colBudget: "Plan",
    colActual: "Ist",
    colVariance: "Abweichung",
    colVariancePct: "Abw. %",
    colAlert: "Status",
    colNetBudget: "Plan-Netto",
    colNetActual: "Ist-Netto",
    overBudgetBadge: "Über Budget",
    underTargetBadge: "Unter Ziel",
    favorableBadge: "Günstig",
    unfavorableBadge: "Ungünstig",
    onTrackBadge: "Im Plan",
    totalRevenueRow: "Gesamterträge",
    totalExpensesRow: "Gesamtaufwendungen",
    netProfitRow: "Ergebnis",
    monthLabel: "Monat {{month}}",
    periodLabel: "GJ {{year}} · M{{from}}–M{{to}}",
    drillHint:
      "Klicken Sie auf ein Konto, um die gebuchten Kontobewegungen anzuzeigen.",
    downloadCsv: "CSV exportieren",
    copyCsv: "CSV kopieren",
    copiedCsv: "Kopiert",
    copyFailed: "Kopieren fehlgeschlagen",
    excludedOtherCurrencies:
      "{{count}} Buchungszeile(n) in anderen Währungen ohne Umrechnung in {{currency}} wurden ausgeschlossen.",
    alertsBannerTitle:
      "{{over}} Aufwandszeile(n) über Budget, {{under}} Ertragszeile(n) unter Ziel",
    readOnlyHint:
      "Zum Erstellen oder Bearbeiten von Budgets ist die Rolle Buchhalter erforderlich.",
  },
  validation: {
    budgetNotFound: "Budget für dieses Unternehmen nicht gefunden.",
    foreignResource: "Ressource gehört zu einem anderen Unternehmen.",
    dimensionNotFound: "Ausgewählte Kostenstelle / Dimension nicht gefunden.",
    dimensionInactive:
      "Ein Budget kann nicht auf eine inaktive Dimension beschränkt werden.",
    invalidAccount:
      "Jede Budgetzeile muss auf ein aktives bebuchbares Konto dieses Unternehmens verweisen.",
    invalidMonthRange:
      "Der Startmonat muss kleiner oder gleich dem Endmonat sein.",
    duplicateAccountMonth:
      "Jede Kombination aus Konto und Monat darf nur einmal angegeben werden.",
    missingRequiredFields:
      "Erforderliche Felder für die ausgewählte Aktion fehlen.",
    invalidCurrency: "Die Währung muss ein gültiger 3-stelliger ISO-Code sein.",
  },
  errors: {
    unauthorized: {
      title: "Anmeldung erforderlich",
      description:
        "Sie müssen angemeldet sein, um auf Budgets und Abweichungsberichte zuzugreifen.",
    },
    validation: {
      title: "Ungültige Budgetanfrage",
      description:
        "Prüfen Sie die angegebenen Felder und versuchen Sie es erneut.",
    },
    forbidden: {
      title: "Zugriff verweigert",
      description:
        "Sie haben keine Berechtigung, Budgets dieses Unternehmens anzuzeigen oder zu ändern.",
    },
    notFound: {
      title: "Nicht gefunden",
      description:
        "Das angeforderte Budget oder die Dimension wurde nicht gefunden.",
    },
    conflict: {
      title: "Konflikt",
      description:
        "Dieser Vorgang steht im Konflikt mit dem aktuellen Budgetstatus.",
    },
    server: {
      title: "Serverfehler",
      description:
        "Bei der Verarbeitung der Budgets ist ein unerwarteter Fehler aufgetreten.",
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
      description: "Sie haben ungespeicherte Budgetänderungen.",
    },
  },
};
