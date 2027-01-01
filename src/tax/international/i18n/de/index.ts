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
      cancelled: "Storniert",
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
    payeeName: "Wen hast du bezahlt oder wer hat dich bezahlt?",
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
      "Für Steuer, die dir abgezogen wurde, oder wenn dein Land für diese Einkünfte keinen gesetzlichen Satz vorsieht.",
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
    correctsRecordId: "Zu korrigierender Eintrag",
    correctsRecordIdHelp: "Der falsche Eintrag, den dieser ersetzt.",
    correctionReason: "Was war falsch?",
    correctionReasonHelp:
      "Bleibt beim Eintrag stehen, damit eine Prüfung den Grund sieht.",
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
    openCustomers: "Kunden öffnen",
    missingCountry:
      "Bei {{count}} Verkäufen fehlt das Land des Kunden. Trag es bei diesen Kunden nach, sonst kann hier Umsatzsteuer fehlen.",
    noSupplies:
      "In diesem Zeitraum keine Verkäufe an Verbraucher in anderen EU-Staaten.",
    rateMismatch:
      "Satz weicht vom Regelsatz ab. Prüfe, ob ein ermäßigter Satz gilt.",
  },
  withholdingList: {
    title: "Quellensteuer-Register",
    titleShort: "Quellensteuer",
    description:
      "Abzugsteuer auf Zahlungen ins Ausland, die du noch abführen musst, und Quellensteuer, die dir abgezogen wurde und die du anrechnen kannst.",
    success: "Register geladen",
    empty: "Noch keine Quellensteuer erfasst.",
    emptyHint:
      "Steuer, die bei Zahlungen ins Ausland einbehalten wird. Erfasse eine Zahlung und du siehst Satz, Steuer und Frist.",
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
    markOffset: "Als verrechnet markieren",
    correct: "Korrigieren",
    reverse: "Stornieren",
    reversedOn: "Storniert am {{date}}",
    counterEntry: "Gegenbuchung",
    counterEntryHelp:
      "Nimmt einen bereits erledigten Eintrag zurück. Das Finanzamt schuldet dir diesen Betrag oder verrechnet ihn.",
    openCounterEntry: "Gegenbuchung öffnen",
    originalEntry: "Ursprünglichen Eintrag öffnen",
    replacedEntry: "Ersetzten Eintrag öffnen",
    correctedEntry: "Korrigierten Eintrag öffnen",
  },
  withholdingCreate: {
    title: "Quellensteuer erfassen",
    titleShort: "Erfassen",
    description:
      "Erfasse die Zahlung. Der Satz ergibt sich aus deinen Länderregeln, einem Doppelbesteuerungsabkommen oder einer Freistellung; Steuer und Fälligkeit werden automatisch berechnet.",
    success: "Quellensteuer erfasst",
    submit: "Erfassen",
  },
  withholdingCorrect: {
    title: "Eintrag korrigieren",
    description:
      "Ändere, was falsch war, und speichere. Der alte Eintrag bleibt als storniert sichtbar. War seine Steuer schon abgeführt oder angerechnet, nimmt eine Gegenbuchung sie zurück und nur die Differenz bleibt offen.",
    submit: "Korrektur speichern",
  },
  withholdingReverse: {
    title: "Eintrag stornieren",
    titleShort: "Stornieren",
    description:
      "Ist die Steuer noch offen, gilt der Eintrag als storniert. War sie schon abgeführt oder angerechnet, bleibt der Eintrag stehen und eine Gegenbuchung nimmt den Betrag zurück. Gelöscht wird nichts.",
    success: "Eintrag storniert",
    submit: "Eintrag stornieren",
  },
  withholdingRemit: {
    title: "Als abgeführt oder angerechnet markieren",
    titleShort: "Erledigen",
    description:
      "Halte fest, wann die einbehaltene Steuer beim Finanzamt einging oder in welcher Erklärung du die dir abgezogene Steuer angerechnet hast.",
    success: "Eintrag erledigt",
    submit: "Speichern",
  },
  draft: {
    title: "Entwurf für deine Steuerberatung",
    notice:
      "Sätze und Regeln sind Entwürfe. Lass sie von deiner Steuerberatung prüfen, bevor du meldest oder zahlst.",
  },
  errors: {
    validation: {
      title: "Ungültige Eingabe",
      description: "Prüfe die Felder und versuche es noch einmal.",
    },
    unauthorized: {
      title: "Nicht angemeldet",
      description: "Melde dich an, um die Steuerregister zu nutzen.",
    },
    forbidden: {
      title: "Kein Zugriff",
      description: "Deine Rolle in diesem Unternehmen erlaubt das nicht.",
    },
    notFound: {
      title: "Nicht gefunden",
      description: "Unternehmen oder Eintrag nicht gefunden.",
    },
    conflict: {
      title: "Konflikt",
      description:
        "Die Daten wurden zwischenzeitlich geändert. Lade neu und versuche es noch einmal.",
    },
    network: {
      title: "Netzwerkfehler",
      description: "Der Server ist nicht erreichbar. Versuche es noch einmal.",
    },
    server: {
      title: "Serverfehler",
      description:
        "Bei uns ist etwas schiefgelaufen. Versuche es gleich noch einmal.",
    },
    unknown: {
      title: "Unerwarteter Fehler",
      description: "Ein unerwarteter Fehler ist aufgetreten.",
    },
    unsavedChanges: {
      title: "Ungespeicherte Änderungen",
      description:
        "Speichere oder verwirf deine Änderungen, bevor du die Seite verlässt.",
    },
    noCountry: "Hinterlege zuerst das Land des Unternehmens.",
    periodFormat:
      "Gib ein Quartal wie 2026-Q3 an, bei der Importregelung einen Monat wie 2026-10.",
    schemeNotApplicable:
      "Dieses Verfahren gilt nicht für ein Unternehmen mit Sitz in {{country}}.",
    tooMany:
      "Zu viele Belege in diesem Zeitraum. Wähle einen kürzeren Zeitraum.",
    noRate:
      "In {{country}} gibt es für diese Einkünfte keinen gesetzlichen Satz. Gib den einbehaltenen Satz ein.",
    treatyAboveStatutory:
      "Der DBA-Satz darf nicht über dem gesetzlichen Satz liegen.",
    certificateRequired:
      "Für einen DBA-Satz oder eine Freistellung brauchst du die Ansässigkeitsbescheinigung oder das Aktenzeichen des Bescheids.",
    manualRateRequired: "Gib den Satz ein, den der Zahler dir abgezogen hat.",
    notConfigured:
      "Für {{country}} sind noch keine Quellensteuerregeln hinterlegt. Gib den einbehaltenen Satz von Hand ein.",
    alreadySettled: "Dieser Eintrag ist bereits erledigt.",
    reasonRequired: "Gib an, was am alten Eintrag falsch war.",
    alreadyReversed:
      "Dieser Eintrag ist schon storniert oder selbst eine Gegenbuchung.",
  },
};
