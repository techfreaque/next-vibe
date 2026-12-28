import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    accounting: "Buchhaltung",
    reports: "Berichte",
    costs: "Kosten",
  },
  enums: {
    costBehavior: {
      variable: "Variable Kosten",
      fixed: "Fixkosten",
      excluded: "Nicht berücksichtigt",
    },
    costClass: {
      direct: "Einzelkosten",
      indirect: "Gemeinkosten",
    },
    choice: {
      automatic: "Automatisch (nach Kontoart)",
    },
    role: {
      revenue: "Umsatz",
    },
    status: {
      reached: "Gewinnschwelle erreicht",
      notReached: "Unter der Gewinnschwelle",
      noContribution: "Variable Kosten fressen den ganzen Umsatz auf",
      noRevenue: "Kein Umsatz in diesem Zeitraum",
    },
  },
  report: {
    title: "Gewinnschwelle und Deckungsbeitrag",
    titleShort: "Gewinnschwelle",
    description:
      "Ab welchem Umsatz Ihre Fixkosten gedeckt sind, was jeder Verkauf beiträgt und wie weit Sie darüber oder darunter liegen.",
    submit: "Berechnen",
    success: "Gewinnschwelle berechnet",
    suggestedNote:
      "{{count}} Konten laufen auf automatischer Einstufung. Prüfen Sie diese, damit die Zahlen zu Ihren tatsächlichen Kosten passen.",
    noMovements: "Keine Erlös- oder Aufwandsbuchungen in diesem Zeitraum.",
    accountsTitle: "Konten in diesem Zeitraum",
    automatic: "automatisch",
  },
  classify: {
    title: "Kostenkonto einstufen",
    titleShort: "Kosten einstufen",
    description:
      "Legen Sie fest, ob ein Konto variable Kosten, Fixkosten oder nicht berücksichtigt ist, und ob es Einzel- oder Gemeinkosten sind.",
    submit: "Einstufung speichern",
    success: "Einstufung gespeichert",
    revenueRule:
      "Erlöskonten werden nur gezählt oder ausgelassen und haben keine Kostenart.",
  },
  fields: {
    currencyPlaceholder: "Unternehmenswährung",
    moreOptions: "Weitere Optionen",
    companyId: "Firma",
    from: "Von",
    to: "Bis",
    currency: "Währung",
    currencyHelp: "Leer lassen für die Firmenwährung.",
    dimensionId: "Kostenstelle oder Projekt",
    dimensionHelp:
      "Nur Buchungen dieser Dimension, gewichtet nach ihrem Anteil.",
    unitsSold: "Verkaufte Einheiten",
    unitsSoldHelp:
      "Optional. Ergänzt Umsatz, variable Kosten und Deckungsbeitrag je Einheit sowie die Gewinnschwelle in Stück.",
    accountId: "Konto",
    costBehavior: "Kostenverhalten",
    costBehaviorHelp:
      "Variable Kosten wachsen mit dem Umsatz (Ware, Versand, Zahlungsgebühren). Fixkosten bleiben (Miete, Gehälter, Software). Nicht berücksichtigt: gehört nicht zum Betrieb, etwa die Ertragsteuer.",
    costClass: "Kostenart",
    costClassHelp:
      "Einzelkosten gehören zu einem Produkt oder Auftrag. Gemeinkosten halten den Betrieb am Laufen.",
    reportCompanyName: "Firma",
    reportCurrency: "Währung",
    fromResponse: "Von",
    toResponse: "Bis",
    revenue: "Umsatz",
    variableCosts: "Variable Kosten",
    contributionMargin: "Deckungsbeitrag",
    contributionMarginPercent: "Deckungsbeitragsquote",
    fixedCosts: "Fixkosten",
    operatingResult: "Betriebsergebnis",
    breakEvenRevenue: "Umsatz an der Gewinnschwelle",
    marginOfSafety: "Sicherheitsabstand",
    marginOfSafetyPercent: "Sicherheitsabstand in % vom Umsatz",
    status: "Status",
    directCosts: "Einzelkosten",
    indirectCosts: "Gemeinkosten",
    excludedNet: "Nicht berücksichtigt (netto)",
    unclassifiedAccounts: "Konten auf Automatik",
    perUnit: "Je Einheit",
    revenuePerUnit: "Umsatz je Einheit",
    variableCostPerUnit: "Variable Kosten je Einheit",
    contributionPerUnit: "Deckungsbeitrag je Einheit",
    breakEvenUnits: "Gewinnschwelle in Stück",
    accounts: "Konten",
    code: "Nummer",
    name: "Konto",
    role: "Behandelt als",
    amount: "Betrag",
    account: "Konto",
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
      description: "Melden Sie sich an, um die Buchhaltung zu nutzen.",
    },
    forbidden: {
      title: "Kein Zugriff",
      description: "Ihre Rolle in dieser Firma erlaubt das nicht.",
    },
    notFound: {
      title: "Nicht gefunden",
      description: "Firma, Konto oder Dimension gibt es hier nicht.",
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
        "Buchungen in mehreren Währungen ohne Wert in Firmenwährung. Wählen Sie eine Währung.",
    },
    invalidRange: "Das Enddatum liegt vor dem Startdatum.",
    selectCompany: "Wählen Sie eine Firma.",
  },
};
