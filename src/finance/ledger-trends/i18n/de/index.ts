import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    accounting: "Buchhaltung",
    reports: "Berichte",
    planning: "Planung",
    forecast: "Prognose",
  },
  enums: {
    direction: {
      up: "Steigend",
      down: "Fallend",
      flat: "Stabil",
    },
    method: {
      linear: "Trendlinie",
      seasonal: "Trendlinie mit Saisonverlauf",
      average: "Durchschnitt der letzten Monate",
    },
  },
  trend: {
    title: "Umsatz- und Aufwandsentwicklung",
    titleShort: "Entwicklung",
    description:
      "Monat für Monat aus Ihrer Buchhaltung: wohin sich Umsatz, Aufwand und Ergebnis bewegen, im Vergleich zum Vormonat und Vorjahr, und welche Konten sich am stärksten verändert haben.",
    submit: "Entwicklung anzeigen",
    success: "Entwicklung berechnet",
    partialMonth:
      "Der letzte Monat läuft noch. Seine Werte steigen bis zum Monatsende weiter.",
    summaryTitle: "Richtung",
    perMonth: "Monat",
    monthsTitle: "Monat für Monat",
    noData: "Keine Umsatz- oder Aufwandsbuchungen in diesen Monaten.",
    moversTitle: "Größte Veränderungen: letzte 3 Monate gegenüber den 3 davor",
    noMovers:
      "Zu wenige Monate für einen Vergleich, oder es hat sich nichts verändert.",
  },
  forecast: {
    title: "Umsatz- und Aufwandsprognose",
    titleShort: "Prognose",
    description:
      "Schätzt Umsatz, Aufwand und Ergebnis der kommenden Monate aus Ihren gebuchten Monaten und wiederkehrenden Rechnungen, mit Schwankungsbreite und einer Prüfung, wie gut die Methode die Vergangenheit getroffen hat.",
    submit: "Prognose berechnen",
    success: "Prognose berechnet",
    draftNote:
      "Statistische Hochrechnung aus gebuchten Monaten. Kein Budget und keine Zusage: Planen Sie damit und vergleichen Sie später mit den Istwerten.",
    insufficientHistory:
      "Erst {{count}} Monate mit Buchungen. Bis es mindestens 6 sind, nutzt die Prognose den Durchschnitt der letzten Monate.",
    contractedNote:
      "In {{count}} Monaten liegen bereits geplante wiederkehrende Rechnungen über dem Trend, daher bestimmen sie dort den Umsatz.",
    dimensionNote:
      "Nach einer Dimension gefiltert: Wiederkehrende Rechnungen fließen nicht in diese Prognose ein.",
    monthsTitle: "Prognose nach Monaten",
  },
  fields: {
    currencyPlaceholder: "Unternehmenswährung",
    moreOptions: "Weitere Optionen",
    companyId: "Unternehmen",
    endMonth: "Letzter Monat",
    endMonthHelp:
      "Ein beliebiger Tag im letzten anzuzeigenden Monat. Leer: aktueller Monat.",
    months: "Anzahl Monate",
    monthsHelp: "3 bis 36. Standard 12.",
    currency: "Währung",
    currencyHelp: "Leer lassen für die Unternehmenswährung.",
    dimensionId: "Kostenstelle oder Projekt",
    dimensionHelp:
      "Nur Buchungen dieser Dimension, gewichtet nach ihrem Anteil.",
    historyMonths: "Monate Vergangenheit",
    historyMonthsHelp:
      "6 bis 60, bis zum letzten abgeschlossenen Monat. Standard 24. Für Saisonverlauf sind 24 nötig.",
    horizonMonths: "Monate voraus",
    horizonMonthsHelp: "1 bis 24. Standard 6.",
    reportCompanyName: "Unternehmen",
    reportCurrency: "Währung",
    fromMonth: "Von",
    toMonth: "Bis",
    partialLastMonth: "Letzter Monat läuft noch",
    revenue: "Umsatz",
    expenses: "Aufwand",
    result: "Ergebnis",
    monthRows: "Monate",
    movers: "Größte Veränderungen",
    metric: "Kennzahl",
    direction: "Richtung",
    slopePerMonth: "Veränderung pro Monat",
    average: "Monatsdurchschnitt",
    lastMonth: "Letzter Monat",
    monthOverMonth: "ggü. Vormonat",
    yearOverYear: "ggü. Vorjahr",
    month: "Monat",
    movingAverage: "3-Monats-Durchschnitt",
    margin: "Marge",
    code: "Konto-Nr.",
    name: "Konto",
    kind: "Art",
    prior: "3 Monate davor",
    recent: "Letzte 3 Monate",
    change: "Veränderung",
    historyFrom: "Vergangenheit ab",
    historyTo: "Vergangenheit bis",
    bookedHistoryMonths: "Monate mit Buchungen",
    revenueMethod: "Methode Umsatz",
    expensesMethod: "Methode Aufwand",
    revenueBacktestErrorPercent: "Abweichung im Rückblick Umsatz",
    expensesBacktestErrorPercent: "Abweichung im Rückblick Aufwand",
    historyAverageRevenue: "Bisheriger Durchschnittsumsatz",
    historyAverageExpenses: "Bisheriger Durchschnittsaufwand",
    totalRevenue: "Prognostizierter Umsatz",
    totalExpenses: "Prognostizierter Aufwand",
    totalResult: "Prognostiziertes Ergebnis",
    contractedFloorMonths: "Monate mit Umsatz aus wiederkehrenden Rechnungen",
    contractedIncluded: "Wiederkehrende Rechnungen berücksichtigt",
    forecastMonths: "Prognosemonate",
    backtest:
      "Durchschnittliche Abweichung in den letzten 3 bekannten Monaten (Umsatz / Aufwand)",
    range: "Wahrscheinliche Spanne (80 %)",
    contractedRevenue: "Bereits geplant",
  },
  errors: {
    validation: {
      title: "Eingabe prüfen",
      description: "Einige Werte fehlen oder sind ungültig.",
    },
    network: {
      title: "Verbindungsproblem",
      description:
        "Die Anfrage hat den Server nicht erreicht. Bitte erneut versuchen.",
    },
    unauthorized: {
      title: "Anmeldung erforderlich",
      description:
        "Melden Sie sich an, um die Buchhaltungswerkzeuge zu nutzen.",
    },
    forbidden: {
      title: "Kein Zugriff",
      description: "Ihre Rolle in diesem Unternehmen erlaubt das nicht.",
    },
    notFound: {
      title: "Nicht gefunden",
      description: "Das Unternehmen oder die Dimension gibt es hier nicht.",
    },
    server: {
      title: "Serverfehler",
      description:
        "Die Berechnung ist fehlgeschlagen. Bitte später erneut versuchen.",
    },
    unknown: {
      title: "Unerwarteter Fehler",
      description: "Etwas ist schiefgelaufen. Bitte erneut versuchen.",
    },
    unsavedChanges: {
      title: "Ungespeicherte Änderungen",
      description: "Speichern oder verwerfen Sie zuerst Ihre Änderungen.",
    },
    conflict: {
      title: "Gemischte Währungen",
      description:
        "Buchungen in mehreren Währungen ohne Wert in Unternehmenswährung. Wählen Sie eine Währung.",
    },
    selectCompany: "Wählen Sie ein Unternehmen.",
  },
};
