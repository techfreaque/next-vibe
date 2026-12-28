import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  yes: "Ja",
  no: "Nein",
  tags: {
    accounting: "Buchhaltung",
    nonprofit: "Gemeinnützig",
    statements: "Abschlüsse",
  },
  enums: {
    sphere: {
      main: "Haupttätigkeit",
      business: "Unternehmerische Tätigkeit",
      ideal: "Ideeller Bereich",
      assetManagement: "Vermögensverwaltung",
      purposeOperation: "Zweckbetrieb",
      commercial: "Wirtschaftlicher Geschäftsbetrieb",
      statutoryUnpaid: "Satzungsgemäße Tätigkeit, unentgeltlich",
      statutoryPaid: "Satzungsgemäße Tätigkeit, entgeltlich",
      mission: "Tätigkeit für den Satzungszweck",
      trading: "Handelstätigkeit",
    },
    control: {
      notMarked:
        "Das Unternehmen ist noch nicht als gemeinnützig markiert. Markieren Sie es in den Einstellungen für Gemeinnützigkeit.",
      sphereWithoutDimension:
        "{{sphere}} hat keine Dimension. Alle Buchungen dieses Bereichs landen derzeit in der Haupttätigkeit.",
      taxableProfit:
        "{{sphere}} weist einen Gewinn von {{amount}} aus. Dieser Teil ist in der Regel ertragsteuerpflichtig.",
      thresholdExceeded:
        "Die Einnahmen in {{sphere}} liegen über der jährlichen Grenze von {{amount}}. Klären Sie die steuerlichen Folgen mit Ihrem Steuerberater.",
      notBalanced:
        "Aktiva entsprechen nicht Verbindlichkeiten plus Eigenkapital (Differenz {{amount}}). Prüfen Sie die Buchhaltung, bevor Sie diese Abschlüsse verwenden.",
      noCountryProfile:
        "Für das Land des Unternehmens gibt es noch keine Regeln. Die Abschlüsse nutzen eine allgemeine Aufteilung in Satzungszweck und Handelstätigkeit.",
    },
  },
  statements: {
    title: "Abschluss für gemeinnützige Organisationen",
    titleShort: "Gemeinnütziger Abschluss",
    description:
      "Einnahmen und Ausgaben getrennt nach Tätigkeitsbereich sowie Vermögen und Schulden zum Periodenende, aus Ihrer Buchhaltung erstellt für Verein, Stiftung oder andere gemeinnützige Organisation.",
    submit: "Abschluss erstellen",
    success: "Abschluss erstellt",
    draftNote:
      "Entwurf aus Ihrer Buchhaltung zur Prüfung durch einen Steuerberater. Nicht testiert und nicht zur Abgabe geeignet.",
    genericProfile: "Keine Länderregeln hinterlegt",
    bySphereTitle: "Ergebnis nach Tätigkeitsbereich",
    incomeTitle: "Einnahmen und Ausgaben",
    noMovements: "Keine Ertrags- oder Aufwandsbuchungen in diesem Zeitraum.",
    assetsTitle: "Vermögen und Schulden",
  },
  settings: {
    title: "Einstellungen für Gemeinnützigkeit",
    titleShort: "Gemeinnützigkeit",
    description:
      "Markieren Sie das Unternehmen als gemeinnützig und legen Sie fest, welche Kostenstelle oder welches Projekt jeden Tätigkeitsbereich kennzeichnet.",
    submit: "Speichern",
    success: "Einstellungen gespeichert",
    untagged: "Alle Buchungen ohne Bereichsdimension",
    howItWorks:
      "Versehen Sie Buchungen mit der Dimension ihres Bereichs. Buchungen ohne Kennzeichnung zählen zur Haupttätigkeit. Um eine Zuordnung zu löschen, wählen Sie den Bereich und lassen die Dimension leer.",
  },
  fields: {
    currencyPlaceholder: "Unternehmenswährung",
    companyId: "Unternehmen",
    from: "Von",
    fromHelp: "Leer: 1. Januar dieses Jahres.",
    to: "Bis",
    currency: "Währung",
    currencyHelp: "Leer lassen für die Unternehmenswährung.",
    reportCompanyName: "Unternehmen",
    reportCurrency: "Währung",
    country: "Länderregeln",
    draft: "Entwurf",
    legalBasis: "Rechtsgrundlage",
    isNonprofit: "Gemeinnützige Organisation",
    isNonprofitHelp:
      "Verein, Stiftung, karitative oder andere Organisation, die keine Gewinne ausschüttet.",
    sphereDimensions: "Bereiche und ihre Dimensionen",
    spheres: "Bereiche",
    incomeAccounts: "Einnahmen und Ausgaben",
    totalRevenue: "Einnahmen",
    totalExpenses: "Ausgaben",
    totalResult: "Ergebnis",
    assets: "Vermögen",
    liabilities: "Schulden",
    totalAssets: "Summe Vermögen",
    totalLiabilities: "Summe Schulden",
    netAssets: "Eigenkapital",
    isBalanced: "Ausgeglichen",
    controls: "Prüfungen",
    sphere: "Tätigkeitsbereich",
    sphereHelp:
      "Es gelten nur die Bereiche des Landes, in dem das Unternehmen sitzt.",
    dimensionId: "Kostenstelle oder Projekt",
    dimensionHelp:
      "Wählen Sie einen Namen aus. Lassen Sie das Feld leer, um die Zuordnung zu entfernen.",
    taxable: "In der Regel steuerpflichtig",
    code: "Konto-Nr.",
    name: "Konto",
    total: "Summe",
    income: "Einnahmen",
    kind: "Seite",
    amount: "Betrag",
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
    invalidRange: "Das Enddatum liegt vor dem Startdatum.",
    sphereNotInProfile:
      "Diesen Bereich gibt es in den Regeln des Landes des Unternehmens nicht.",
  },
};
