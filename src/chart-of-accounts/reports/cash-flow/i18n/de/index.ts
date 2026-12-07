import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Kapitalflussrechnung",
  titleShort: "Cashflow",
  description:
    "Kapitalflussrechnung nach der indirekten Methode zur Überleitung von Anfangs- und Endbestand der Zahlungsmittel aus gebuchten Hauptbuchbewegungen.",
  companyId: {
    label: "Unternehmen",
    description: "Unternehmen, für das die Kapitalflussrechnung erstellt wird",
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
    accountId: "Konto-ID",
    code: "Kontonummer",
    name: "Konto",
    subtype: "Untertyp",
    amount: "Zahlungswirkung",
    openingBalance: "Anfangsbestand",
    closingBalance: "Endbestand",
    openingCash: "Anfangsbestand Zahlungsmittel",
    closingCash: "Endbestand Zahlungsmittel",
    netChangeInCash: "Zahlungswirksame Veränderung",
    netIncome: "Periodenergebnis (Gewinn / Verlust)",
    totalRevenue: "Gesamterlöse",
    totalExpenses: "Gesamtaufwendungen",
    operatingNonCash: "Zahlungsunwirksame Anpassungen",
    totalNonCashAdjustments: "Summe zahlungsunwirksamer Anpassungen",
    operatingWorkingCapital:
      "Veränderungen des Umlaufvermögens & kurzfr. Verbindlichkeiten",
    totalWorkingCapitalChanges: "Summe Working-Capital-Veränderungen",
    operatingCashFlow: "Cashflow aus laufender Geschäftstätigkeit",
    investing: "Investitionstätigkeit",
    investingCashFlow: "Cashflow aus Investitionstätigkeit",
    financing: "Finanzierungstätigkeit",
    financingCashFlow: "Cashflow aus Finanzierungstätigkeit",
    unclassified: "Nicht zugeordnete Bilanzbewegungen",
    unclassifiedCashFlow: "Summe nicht zugeordneter Bewegungen",
    cashSummary: "Aufgliederung der Zahlungsmittel",
    computedClosingCash: "Berechneter Endbestand",
    difference: "Abstimmungsdifferenz",
    reconciles: "Abgestimmt",
  },
  widget: {
    selectCompany:
      "Wählen Sie ein Unternehmen, um die Kapitalflussrechnung anzuzeigen.",
    back: "Zurück",
    switchReport: "Bericht wechseln",
    navProfitLoss: "Gewinn- und Verlustrechnung",
    navBalanceSheet: "Bilanz",
    navTrialBalance: "Summen- und Saldenliste",
    navPostingReview: "Buchungsprüfung",
    periodRange: "{{from}} bis {{to}}",
    reconciled: "Abgestimmt",
    reconciledDetail:
      "Anfangsbestand zuzüglich operativer, Investitions- und Finanzierungs-Cashflows entspricht exakt dem Endbestand.",
    discrepancy: "Abweichung: {{amount}}",
    discrepancyDetail:
      "Der berechnete Endbestand weicht um {{amount}} vom Hauptbuch-Endbestand ab. Prüfen Sie die Buchungen in der Buchungsprüfung.",
    operatingSection: "Laufende Geschäftstätigkeit (indirekte Methode)",
    nonCashSubheading: "Zahlungsunwirksame Anpassungen (Abschreibungen)",
    workingCapitalSubheading: "Veränderungen im Working Capital",
    investingSection: "Investitionstätigkeit",
    financingSection: "Finanzierungstätigkeit",
    unclassifiedSection: "Nicht zugeordnete Bilanzbewegungen",
    unclassifiedHint:
      "{{count}} Bilanzkonto/-konten verwenden einen allgemeinen Untertyp und werden hier ausgewiesen, damit die Abstimmung vollständig bleibt.",
    cashSummarySection:
      "Überleitung Zahlungsmittel & Zahlungsmitteläquivalente",
    noMovements: "Keine Bewegungen in diesem Abschnitt im gewählten Zeitraum.",
    noCashAccounts: "Keine Kassen- oder Bankbestände im gewählten Zeitraum.",
    colAccount: "Konto",
    colSubtype: "Untertyp",
    colOpening: "Anfang",
    colClosing: "Ende",
    colCashEffect: "Cash-Effekt",
    colPeriodChange: "Veränderung",
    drillHint:
      "Klicken Sie auf eine Kontozeile, um das Kontoblatt für diesen Zeitraum zu öffnen.",
    managementNoticeTitle: "Betriebswirtschaftlicher Bericht",
    managementNoticeBody:
      "Indirekte Kapitalflussrechnung aus gebuchten Hauptbuchbelegen zur internen Auswertung. Kein testierter gesetzlicher Abschluss.",
    downloadCsv: "CSV herunterladen",
    copyCsv: "CSV kopieren",
    copiedCsv: "CSV kopiert",
    copyFailed: "CSV konnte nicht kopiert werden. Bitte erneut versuchen.",
    sectionCol: "Abschnitt",
    summarySection: "Zahlungsmittelüberleitung",
  },
  tags: {
    ledger: "Hauptbuch",
    reports: "Berichte",
    cashFlow: "Cashflow",
  },
  errors: {
    unauthorized: {
      title: "Nicht autorisiert",
      description:
        "Anmeldung erforderlich, um die Kapitalflussrechnung anzuzeigen.",
    },
    validation: {
      title: "Ungültige Parameter",
      description:
        "Prüfen Sie das gewählte Unternehmen, den Zeitraum und den Währungsfilter.",
    },
    forbidden: {
      title: "Zugriff verweigert",
      description:
        "Sie haben keine Berechtigung, die Berichte dieses Unternehmens anzuzeigen.",
    },
    server: {
      title: "Kapitalflussrechnung konnte nicht berechnet werden",
      description:
        "Bei der Berechnung der Kapitalflussrechnung ist ein unerwarteter Fehler aufgetreten.",
    },
    unknown: {
      title: "Unbekannter Fehler",
      description: "Ein unbekannter Fehler ist aufgetreten.",
    },
    conflict: {
      title: "Gemischte Währungen im Hauptbuch",
      description:
        "Buchungen umfassen mehrere Währungen ohne vollständige Umrechnung in die Hauswährung. Wählen Sie einen konkreten Währungsfilter.",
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
    title: "Kapitalflussrechnung bereit",
    description:
      "Kapitalflussrechnung aus gebuchten Hauptbuchbewegungen berechnet.",
  },
};
