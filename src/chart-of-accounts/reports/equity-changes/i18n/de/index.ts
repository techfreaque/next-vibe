import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Eigenkapitalspiegel",
  titleShort: "Eigenkapital",
  description:
    "Spaltenweise Eigenkapitalüberleitung von Anfangsbestand, Jahresergebnis, Kapitaleinlagen, Ausschüttungen, Rücklagen und Endbestand aus gebuchten Hauptbuchbewegungen.",
  companyId: {
    label: "Unternehmen",
    description: "Unternehmen, für das der Eigenkapitalspiegel erstellt wird",
    placeholder: "Unternehmen auswählen",
  },
  from: {
    label: "Von Datum",
    description: "Erster Tag des Berichtszeitraums",
    placeholder: "JJJJ-MM-TT",
  },
  to: {
    label: "Bis Datum",
    description: "Letzter Tag des Berichtszeitraums",
    placeholder: "JJJJ-MM-TT",
  },
  currency: {
    label: "Währung",
    placeholder: "Automatisch",
  },
  response: {
    company: "Unternehmen",
    currency: "Währung",
    from: "Von Datum",
    to: "Bis Datum",
    rowKey: "Bewegung",
    shareCapital: "Gezeichnetes Kapital",
    reserves: "Rücklagen & sonstiges Eigenkapital",
    retainedEarnings: "Gewinnrücklagen / Ergebnisvortrag",
    currentPeriodResult: "Laufendes Periodenergebnis",
    total: "Eigenkapital gesamt",
    accountId: "Konto-ID",
    code: "Kontonummer",
    name: "Konto",
    subtype: "Untertyp",
    column: "Eigenkapitalkomponente",
    openingBalance: "Anfangsbestand",
    additions: "Zugänge",
    reductions: "Abgänge",
    transfers: "Umbuchungen / Anpassungen",
    periodChange: "Periodenveränderung",
    closingBalance: "Endbestand",
    openingEquity: "Eigenkapital Anfangsbestand",
    closingEquity: "Eigenkapital Endbestand",
    computedClosingEquity: "Berechnetes End-Eigenkapital",
    netChangeInEquity: "Eigenkapitalveränderung",
    netIncome: "Periodenergebnis",
    totalRevenue: "Erträge gesamt",
    totalExpenses: "Aufwendungen gesamt",
    capitalMovements: "Kapitalbewegungen (netto)",
    capitalContributions: "Kapitaleinlagen",
    capitalReductions: "Kapitalherabsetzungen",
    dividendsDistributions: "Dividenden & Ausschüttungen",
    retainedEarningsMovements: "Bewegungen im Ergebnisvortrag",
    reserveMovements: "Rücklagenbewegungen",
    priorPeriodAndReserveAdjustments:
      "Periodenfremde Anpassungen & Rücklagenzuführungen",
    difference: "Abstimmungsdifferenz",
    reconciles: "Abgestimmt",
    matrix: "Eigenkapitalüberleitung",
    accounts: "Aufgliederung der Eigenkapitalkonten",
  },
  widget: {
    selectCompany:
      "Wählen Sie ein Unternehmen aus, um den Eigenkapitalspiegel anzuzeigen.",
    back: "Zurück",
    switchReport: "Bericht wechseln",
    navBalanceSheet: "Bilanz",
    navProfitLoss: "Gewinn- und Verlustrechnung",
    navCashFlow: "Kapitalflussrechnung",
    navStatementNotes: "Anhang & Ergebnisverwendung",
    navPostingReview: "Buchungsprüfung",
    periodRange: "{{from}} bis {{to}}",
    reconciled: "Mit Bilanz abgestimmt",
    discrepancy: "Differenz: {{amount}}",
    discrepancyDetail:
      "Das berechnete End-Eigenkapital weicht um {{amount}} vom Hauptbuch-Eigenkapital ab. Prüfen Sie die Buchungen in der Buchungsprüfung.",
    matrixSection: "Eigenkapitalentwicklung",
    accountsSection: "Aufgliederung der gebuchten Eigenkapitalkonten",
    noAccounts: "Keine gebuchten Eigenkapitalkonten im gewählten Zeitraum.",
    drillHint:
      "Klicken Sie auf eine Kontenzeile, um das Hauptbuchkonto für diesen Zeitraum zu öffnen.",
    colMovement: "Bewegung",
    colShareCapital: "Stammkapital",
    colReserves: "Rücklagen",
    colRetainedEarnings: "Ergebnisvortrag",
    colCurrentResult: "Laufendes Ergebnis",
    colTotal: "Eigenkapital gesamt",
    colAccount: "Konto",
    colComponent: "Komponente",
    colOpening: "Anfang",
    colAdditions: "Zugänge",
    colReductions: "Abgänge",
    colTransfers: "Umbuchungen",
    colClosing: "Ende",
    rowOpeningBalance: "Anfangsbestand",
    rowNetIncome: "Periodenergebnis",
    rowCapitalContributions: "Kapitaleinlagen / (-herabsetzungen)",
    rowDividendsDistributions: "Dividenden & Ausschüttungen",
    rowPriorPeriodAndReserves:
      "Periodenfremde Anpassungen, Rücklagen & Umbuchungen",
    rowClosingBalance: "Endbestand",
    noticeTitle: "Buchhalterischer Managementbericht",
    noticeBody:
      "Eigenkapitalspiegel auf Basis gebuchter Hauptbuchbewegungen zur Prüfung durch Buchhaltung und Geschäftsführung. Kein zertifizierter gesetzlicher Abschluss.",
    downloadCsv: "CSV herunterladen",
    copyCsv: "CSV kopieren",
    copiedCsv: "CSV kopiert",
    copyFailed: "CSV konnte nicht kopiert werden. Bitte erneut versuchen.",
  },
  tags: {
    ledger: "Hauptbuch",
    reports: "Berichte",
    equityChanges: "Eigenkapitalspiegel",
  },
  errors: {
    unauthorized: {
      title: "Nicht autorisiert",
      description:
        "Zur Anzeige des Eigenkapitalspiegels ist eine Anmeldung erforderlich.",
    },
    validation: {
      title: "Ungültige Parameter",
      description: "Prüfen Sie Unternehmen, Zeitraum und Währungsfilter.",
    },
    forbidden: {
      title: "Zugriff verweigert",
      description:
        "Sie haben keine Berechtigung, Berichte dieses Unternehmens anzuzeigen.",
    },
    server: {
      title: "Eigenkapitalspiegel konnte nicht berechnet werden",
      description:
        "Bei der Berechnung des Eigenkapitalspiegels ist ein unerwarteter Fehler aufgetreten.",
    },
    unknown: {
      title: "Unbekannter Fehler",
      description: "Ein unbekannter Fehler ist aufgetreten.",
    },
    conflict: {
      title: "Gemischte Währungen im Hauptbuch",
      description:
        "Buchungen umfassen mehrere Währungen ohne vollständige Umrechnung in die Funktionswährung. Wählen Sie eine Währung aus.",
    },
    network: {
      title: "Netzwerkfehler",
      description: "Server nicht erreichbar. Prüfen Sie Ihre Verbindung.",
    },
    notFound: {
      title: "Unternehmen nicht gefunden",
      description: "Das angeforderte Unternehmen wurde nicht gefunden.",
    },
    unsavedChanges: {
      title: "Ungespeicherte Änderungen",
      description: "Es liegen ungespeicherte Änderungen vor.",
    },
  },
  success: {
    title: "Eigenkapitalspiegel bereit",
    description:
      "Eigenkapitalspiegel aus gebuchten Hauptbuchbewegungen berechnet.",
  },
};
