import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    periodKind: {
      year: "Jahre",
      quarter: "Quartale",
      month: "Monate",
    },
    direction: {
      improving: "Verbessert sich",
      worsening: "Verschlechtert sich",
      stable: "Stabil",
      unknown: "Zu wenig Verlauf",
    },
  },
  tags: {
    ratios: "Kennzahlen",
    reports: "Berichte",
  },
  ratios: {
    currentRatio: "Liquidität 3. Grades",
    quickRatio: "Liquidität 2. Grades",
    cashRatio: "Liquidität 1. Grades",
    grossMargin: "Rohertragsmarge",
    operatingMargin: "EBIT-Marge",
    netMargin: "Umsatzrendite",
    roa: "Gesamtkapitalrendite",
    roe: "Eigenkapitalrendite",
    debtRatio: "Fremdkapitalquote",
    equityRatio: "Eigenkapitalquote",
    debtToEquity: "Verschuldungsgrad",
    interestCoverage: "Zinsdeckungsgrad",
    assetTurnover: "Kapitalumschlag",
    dso: "Forderungslaufzeit in Tagen (DSO)",
    dpo: "Lieferantenziel in Tagen (DPO)",
    dio: "Lagerdauer in Tagen (DIO)",
  },
  amounts: {
    revenue: "Umsatz",
    netProfit: "Jahresüberschuss",
    totalAssets: "Bilanzsumme",
    totalEquity: "Eigenkapital",
    cash: "Kasse und Bank",
  },
  history: {
    title: "Kennzahlenverlauf",
    titleShort: "Kennzahlenverlauf",
    description:
      "Ihre wichtigsten Kennzahlen pro Jahr, Quartal oder Monat nebeneinander: Veränderung zur Vorperiode, Durchschnitt und Richtung. Gespeicherte Perioden zeigen, was damals berichtet wurde.",
    success: "Kennzahlenverlauf geladen",
    show: "Vergleichen",
    saveSnapshot: "Abgeschlossene Perioden speichern",
    toDate: "(bis heute)",
    savedValue: "gespeichert: {{value}}",
    empty: "Keine Buchungen in diesen Perioden",
    emptyMessage: "Wählen Sie mehr Perioden oder einen längeren Periodentyp.",
    formulaTitle: "Formelversion {{version}}",
    disclaimer:
      "Die Kennzahlen stammen direkt aus den gebuchten Konten, mit denselben Formeln wie die Finanzanalyse. Es sind Steuerungszahlen, kein geprüfter Abschluss.",
    errors: {
      mixedCurrencies:
        "Die Buchhaltung mischt Währungen ohne Beträge in Unternehmenswährung. Die Kennzahlen lassen sich deshalb nicht vergleichen.",
    },
  },
  snapshot: {
    title: "Kennzahlen speichern",
    titleShort: "Speichern",
    description:
      "Friert die Kennzahlen jeder abgeschlossenen Periode mit der verwendeten Formelversion ein. Spätere Buchungen in diese Perioden erscheinen dann als Abweichung.",
    success: "Kennzahlen gespeichert",
    submit: "Speichern",
    result: "Gespeichert: {{saved}}. Bereits vorher gespeichert: {{kept}}.",
    errors: {
      nothingComplete:
        "Noch keine abgeschlossene Periode mit Buchungen, die sich speichern lässt.",
    },
  },
  fields: {
    companyId: "Unternehmen",
    periodKind: "Vergleichen nach",
    periods: "Perioden",
    periodsHint:
      "Wie viele Perioden angezeigt werden, die laufende eingeschlossen (2 bis 12).",
    currency: "Währung",
    formulaVersion: "Formelversion",
    columns: "Perioden",
    ratios: "Kennzahlen",
    amounts: "Basiswerte",
    ratio: "Kennzahl",
    amount: "Wert",
    change: "Veränderung zur Vorperiode",
    average: "Durchschnitt",
    trend: "Richtung",
    overwrite: "Gespeicherte Werte ersetzen",
    overwriteHint:
      "Überschreibt früher gespeicherte Werte mit den aktuellen Zahlen.",
    saved: "Gespeichert",
    kept: "Beibehalten",
  },
  errors: {
    validation: {
      title: "Eingaben prüfen",
      description: "Einige Felder fehlen oder sind ungültig.",
    },
    network: {
      title: "Netzwerkfehler",
      description: "Der Server ist nicht erreichbar. Bitte erneut versuchen.",
    },
    unauthorized: {
      title: "Anmeldung erforderlich",
      description: "Melden Sie sich an, um fortzufahren.",
    },
    forbidden: {
      title: "Kein Zugriff",
      description:
        "Um Kennzahlen zu speichern, brauchen Sie in diesem Unternehmen Buchhalter-, Admin- oder Inhaberrechte.",
    },
    notFound: {
      title: "Nicht gefunden",
      description: "Dieses Unternehmen gibt es nicht.",
    },
    server: {
      title: "Etwas ist schiefgelaufen",
      description:
        "Die Kennzahlen konnten nicht berechnet werden. Bitte erneut versuchen.",
    },
    unknown: {
      title: "Unerwarteter Fehler",
      description: "Etwas Unerwartetes ist passiert. Bitte erneut versuchen.",
    },
    unsavedChanges: {
      title: "Ungespeicherte Änderungen",
      description: "Sie haben Änderungen, die noch nicht gespeichert sind.",
    },
    conflict: {
      title: "Gerade nicht möglich",
      description:
        "Die Daten haben sich geändert. Neu laden und erneut versuchen.",
    },
  },
};
