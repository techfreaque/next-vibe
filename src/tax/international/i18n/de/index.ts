import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    tax: "Steuern",
    vat: "Umsatzsteuer",
    oss: "OSS",
    withholding: "Quellensteuer",
  },
  enums: {
    scheme: {
      union: "Unionsregelung (OSS)",
      nonUnion: "Nicht-Unionsregelung (OSS)",
      import: "Importregelung (IOSS)",
    },
    incomeType: {
      dividends: "Dividenden",
      interest: "Zinsen",
      royalties: "Lizenzgebühren",
      services: "Leistungen von Nichtansässigen",
      other: "Sonstige Einkünfte",
    },
    direction: {
      withheld: "Wir haben Steuer einbehalten",
      suffered: "Uns wurde Steuer abgezogen",
    },
    basis: {
      statutory: "Gesetzlicher Steuersatz",
      treaty: "DBA-Satz",
      exempt: "Steuerfrei",
      manual: "Manuell erfasster Satz",
    },
    status: {
      open: "Offen",
      remitted: "An das Finanzamt abgeführt",
      credited: "In unserer Steuererklärung angerechnet",
    },
    exclusion: {
      domestic: "Inlandsumsatz",
      b2b: "Unternehmerkunde mit USt-IdNr.",
      outsideScheme: "Fällt nicht unter dieses Verfahren",
      notTaxed: "Ohne Umsatzsteuer",
      noCountry: "Land des Kunden fehlt",
    },
  },
  fields: {
    companyId: "Unternehmen",
    scheme: "Verfahren",
    period: "Zeitraum",
    periodHelp: "Quartal, z. B. 2026-Q3. Importregelung: Monat, z. B. 2026-10.",
    country: "Mitgliedstaat",
    rate: "Steuersatz",
    standardRate: "Dortiger Regelsatz",
    documents: "Belege",
    net: "Bemessungsgrundlage",
    vat: "Umsatzsteuer",
    rows: "Umsätze",
    corrections: "Berichtigungen früherer Zeiträume",
    correctedPeriod: "Berichtigt",
    excluded: "Nicht enthalten",
    threshold: "EU-Lieferschwelle",
    thresholdExceeded: "Über der Schwelle von 10.000 EUR",
    csv: "Export (CSV)",
    legalBasis: "Rechtsgrundlage",
    totalVat: "Zu zahlende Umsatzsteuer",
    direction: "Art",
    counterparty: "Zahlungsempfänger oder Zahler",
    payeeName: "Wen haben Sie bezahlt oder wer hat Sie bezahlt?",
    counterpartyCountry: "Ansässigkeitsstaat",
    counterpartyCountryHelp:
      "Wo die andere Seite steuerlich ansässig ist, zum Beispiel US oder CZ.",
    incomeType: "Einkunftsart",
    paymentDate: "Zahlungsdatum",
    currency: "Währung",
    gross: "Bruttobetrag",
    treatyRatePercent: "DBA-Satz (%)",
    treatyRateHelp:
      "Nur mit gültiger Ansässigkeitsbescheinigung des Zahlungsempfängers.",
    exempt: "Steuerfrei (EU-Richtlinie oder Freistellungsbescheid)",
    nonCooperative: "Empfänger in einem nicht kooperativen Steuergebiet",
    manualRatePercent: "Einbehaltener Satz (%)",
    manualRateHelp:
      "Für Steuer, die bei Ihnen einbehalten wurde, oder wenn Ihr Land für diese Einkünfte keinen gesetzlichen Satz vorsieht.",
    certificateRef: "Bescheinigung oder Aktenzeichen des Bescheids",
    sourceDocumentId: "Eingangs- oder Ausgangsrechnung",
    basis: "Grundlage",
    appliedRate: "Satz",
    withheld: "Einbehaltene Steuer",
    netPaid: "Ausgezahlt",
    dueDate: "Fällig",
    status: "Status",
    settledOn: "Bezahlt oder angerechnet am",
    settlementRef: "Zahlungs- oder Erklärungsreferenz",
    year: "Jahr",
    records: "Einträge",
    toRemit: "Noch an das Finanzamt abzuführen",
    remitted: "An das Finanzamt abgeführt",
    creditable: "Anrechenbare Quellensteuer",
    profileId: "Länderregeln",
  },
  oss: {
    title: "OSS- und IOSS-Erklärung",
    titleShort: "OSS / IOSS",
    description:
      "Umsatzsteuer auf Verkäufe an Verbraucher in anderen EU-Staaten, nach Land und Steuersatz, mit Berichtigungen früherer Zeiträume und CSV für die Meldung.",
    success: "OSS-Werte berechnet",
    currentPeriod: "Aktueller Zeitraum",
    missingCountry:
      "Bei {{count}} Verkäufen fehlt das Land des Kunden. Tragen Sie es bei diesen Kunden nach, sonst kann hier Umsatzsteuer fehlen.",
    noSupplies:
      "In diesem Zeitraum keine Verkäufe an Verbraucher in anderen EU-Staaten.",
    rateMismatch:
      "Satz weicht vom Regelsatz ab. Prüfen Sie, ob ein ermäßigter Satz gilt.",
  },
  withholdingList: {
    title: "Quellensteuer-Register",
    titleShort: "Quellensteuer",
    description:
      "Abzugsteuer auf Zahlungen ins Ausland, die Sie noch abführen müssen, und bei Ihnen einbehaltene Quellensteuer, die Sie anrechnen können.",
    success: "Register geladen",
    empty: "Noch keine Quellensteuer erfasst.",
    emptyHint:
      "Steuer, die bei Zahlungen ins Ausland einbehalten wird. Erfassen Sie eine Zahlung und sehen Sie Satz, Steuer und Frist.",
    add: "Zahlung erfassen",
  },
  withholdingGet: {
    title: "Quellensteuer-Eintrag",
    titleShort: "Eintrag",
    description:
      "Eine Zahlung mit der einbehaltenen Steuer, der Frist und ob sie erledigt ist.",
    success: "Eintrag geladen",
    markPaid: "Als bezahlt markieren",
    markCredited: "Als angerechnet markieren",
  },
  withholdingCreate: {
    title: "Quellensteuer erfassen",
    titleShort: "Erfassen",
    description:
      "Erfassen Sie die Zahlung. Der Satz ergibt sich aus Ihren Länderregeln, einem Doppelbesteuerungsabkommen oder einer Freistellung; Steuer und Fälligkeit werden automatisch berechnet.",
    success: "Quellensteuer erfasst",
    submit: "Erfassen",
  },
  withholdingRemit: {
    title: "Als abgeführt oder angerechnet markieren",
    titleShort: "Erledigen",
    description:
      "Halten Sie fest, wann die einbehaltene Steuer beim Finanzamt einging oder in welcher Erklärung Sie die bei Ihnen einbehaltene Steuer angerechnet haben.",
    success: "Eintrag erledigt",
    submit: "Speichern",
  },
  draft: {
    title: "Entwurf für Ihre Steuerberatung",
    notice:
      "Sätze und Regeln sind Entwürfe. Lassen Sie sie von Ihrer Steuerberatung prüfen, bevor Sie melden oder zahlen.",
  },
  errors: {
    validation: {
      title: "Ungültige Eingabe",
      description: "Prüfen Sie die Felder und versuchen Sie es erneut.",
    },
    unauthorized: {
      title: "Nicht angemeldet",
      description: "Melden Sie sich an, um die Steuerregister zu nutzen.",
    },
    forbidden: {
      title: "Kein Zugriff",
      description: "Ihre Rolle in diesem Unternehmen erlaubt das nicht.",
    },
    notFound: {
      title: "Nicht gefunden",
      description: "Unternehmen oder Eintrag nicht gefunden.",
    },
    conflict: {
      title: "Konflikt",
      description:
        "Die Daten wurden zwischenzeitlich geändert. Laden Sie neu und versuchen Sie es erneut.",
    },
    network: {
      title: "Netzwerkfehler",
      description: "Der Server ist nicht erreichbar. Versuchen Sie es erneut.",
    },
    server: {
      title: "Serverfehler",
      description:
        "Bei uns ist etwas schiefgelaufen. Versuchen Sie es gleich noch einmal.",
    },
    unknown: {
      title: "Unerwarteter Fehler",
      description: "Ein unerwarteter Fehler ist aufgetreten.",
    },
    unsavedChanges: {
      title: "Ungespeicherte Änderungen",
      description:
        "Speichern oder verwerfen Sie Ihre Änderungen, bevor Sie die Seite verlassen.",
    },
    noCountry: "Hinterlegen Sie zuerst das Land des Unternehmens.",
    periodFormat:
      "Geben Sie ein Quartal wie 2026-Q3 an, bei der Importregelung einen Monat wie 2026-10.",
    schemeNotApplicable:
      "Dieses Verfahren gilt nicht für ein Unternehmen mit Sitz in {{country}}.",
    tooMany:
      "Zu viele Belege in diesem Zeitraum. Wählen Sie einen kürzeren Zeitraum.",
    noRate:
      "In {{country}} gibt es für diese Einkünfte keinen gesetzlichen Satz. Geben Sie den einbehaltenen Satz ein.",
    treatyAboveStatutory:
      "Der DBA-Satz darf nicht über dem gesetzlichen Satz liegen.",
    certificateRequired:
      "Für einen DBA-Satz oder eine Freistellung brauchen Sie die Ansässigkeitsbescheinigung oder das Aktenzeichen des Bescheids.",
    manualRateRequired:
      "Geben Sie den Satz ein, den der Zahler bei Ihnen einbehalten hat.",
    notConfigured:
      "Für {{country}} sind noch keine Quellensteuerregeln hinterlegt. Geben Sie den einbehaltenen Satz manuell ein.",
    alreadySettled: "Dieser Eintrag ist bereits erledigt.",
  },
};
