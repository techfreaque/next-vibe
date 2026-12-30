import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { compliance: "Compliance", tax: "Steuern" },
  enums: {
    vatTreatment: {
      domestic: "Inlandsumsatz mit Umsatzsteuer",
      reverseChargeDomestic: "Inländisches Reverse-Charge-Verfahren",
      euServices: "Dienstleistung an EU-Unternehmen (Reverse Charge)",
      euGoods: "Innergemeinschaftliche Lieferung (steuerfrei)",
      euTriangular:
        "Innergemeinschaftliches Dreiecksgeschäft (mittlerer Unternehmer)",
      export: "Ausfuhr in Drittländer (steuerfrei)",
      servicesOutsideEu:
        "Dienstleistung an Kunden außerhalb der EU (hier nicht steuerbar)",
      euOss:
        "Verkauf an EU-Verbraucher mit der Umsatzsteuer ihres Landes (OSS)",
      exempt: "Steuerfreier Umsatz",
    },
    severity: {
      error: "Blockiert die Ausstellung",
      warning: "Prüfen",
      info: "Hinweis",
    },
  },
  issues: {
    issuerAddressMissing:
      "Ergänze Straße, Ort und Postleitzahl des Unternehmens. Rechnungen müssen die vollständige Anschrift enthalten.",
    issuerRegistrationMissing:
      "Ergänze die Handelsregisternummer (IČO). Sie gehört auf jede Rechnung.",
    issuerRegistrationInvalid:
      "Die Registernummer (IČO) ist ungültig. Sie hat 8 Ziffern inklusive Prüfziffer.",
    issuerTaxIdMissing:
      "Ergänze die Steuernummer (DIČ). Sie gehört auf jede Rechnung.",
    issuerTaxIdInvalid:
      "Die Steuernummer (DIČ) ist ungültig. Sie hat 10 Ziffern.",
    issuerVatIdMissing:
      "Ergänze die USt-IdNr. (IČ DPH). Umsatzsteuerpflichtige Unternehmen müssen sie auf Rechnungen angeben.",
    issuerVatIdInvalid:
      "Die USt-IdNr. (IČ DPH) ist ungültig. Sie besteht aus SK und 10 Ziffern.",
    customerVatIdMissing:
      "Ergänze die USt-IdNr. des Kunden in der Rechnungsadresse. Reverse Charge und EU-Umsätze setzen sie voraus.",
    customerVatIdInvalid: "Die USt-IdNr. des Kunden ist ungültig.",
    customerNotForeignEu:
      "EU-Umsätze erfordern eine USt-IdNr. des Kunden aus einem anderen EU-Land.",
    customerNotDomestic:
      "Für inländisches Reverse Charge brauchst du eine USt-IdNr. des Kunden aus deinem Land.",
    treatmentNotAllowed:
      "Diese steuerliche Behandlung passt nicht zur Umsatzsteuerregelung des Unternehmens. Wähle eine andere Behandlung oder passe die Regelung an.",
    treatmentRequiresZeroRate:
      "Reverse Charge und steuerfreie Umsätze enthalten keine Umsatzsteuer. Setze alle Positionen auf 0 %.",
    rateNotValidOnDate:
      "Der Umsatzsteuersatz von {{rate}} % gilt am {{date}} nicht. Wähle einen Satz, der am Leistungsdatum gilt.",
    zeroRateWithoutReason:
      "Eine Position hat bei einem Inlandsumsatz 0 % Umsatzsteuer. Wähle die passende Steuerbefreiung oder Reverse Charge.",
    issueDeadlinePassed:
      "{{days}} Tage nach der Leistung ausgestellt. Die gesetzliche Frist beträgt {{limit}} Tage.",
    regimeNotElected:
      "Es ist keine Umsatzsteuerregelung hinterlegt. Bis du eine wählst, behandelt das ERP das Unternehmen als umsatzsteuerpflichtig.",
    chartTemplateMismatch:
      "Der Kontenrahmen stammt nicht aus der Vorlage für dieses Land.",
    taxRatesMissing:
      "Für dieses Land fehlen Steuersätze. Lege sie an, damit du sie auf Belegen verwenden kannst.",
    taxRatesOutdated:
      "Einige aktive Steuersätze gelten heute nicht mehr. Deaktiviere sie oder setze ein Enddatum.",
    fiscalProviderMissing:
      "Bar- und Kartenumsätze erfordern eine zertifizierte eKasa-Registrierkasse. Kassenumsätze bleiben gesperrt, bis eine angebunden ist.",
    eInvoicingUpcoming:
      "Strukturierte E-Rechnungen sind ab {{date}} Pflicht. Der Peppol-UBL-Export ist bereit.",
    vatThresholdNear:
      "Der Umsatz in diesem Kalenderjahr beträgt {{turnover}}. Ab {{threshold}} ist die Registrierung zur Umsatzsteuer Pflicht.",
    vatThresholdExceeded:
      "Der Umsatz in diesem Kalenderjahr beträgt {{turnover}} und liegt über der Umsatzgrenze von {{threshold}}. Melde das Unternehmen zur Umsatzsteuer an.",
  },
  review: {
    title: "Länderspezifische Compliance-Prüfung",
    titleShort: "Compliance-Prüfung",
    description:
      "Prüfe die Unternehmensdaten, die Umsatzsteuerregelung, die Steuersätze und was bei der Einrichtung für dieses Land noch fehlt.",
    company: {
      label: "Unternehmen",
      description: "Das zu prüfende Unternehmen",
    },
    disclaimer:
      "Wir stellen Werkzeuge bereit und bieten keine Steuerberatung an. Lass deine Meldungen von deiner Steuerberatung prüfen.",
    country: "Länderregeln",
    regime: "Umsatzsteuerregelung",
    findings: "Befunde",
    findingCode: "Befund",
    findingSeverity: "Schweregrad",
    allClear:
      "Für die konfigurierten Länderprüfungen wurden keine Einrichtungslücken gefunden.",
    countries: {
      SK: "Slowakei",
      DE: "Deutschland",
      AT: "Österreich",
      XX: "Allgemein (keine Länderregeln)",
    },
    facts: {
      title: "Was das ERP vorbereitet",
      vatReturn: "UStVA-Entwurf und Export",
      statements: "Jahresabschluss-Entwurf im Länderschema",
      fiscal: "Fiskalbelege",
      eInvoicing: "E-Rechnungspflicht ab",
      yes: "Verfügbar",
      no: "Für dieses Land nicht verfügbar",
      notRequired: "Nicht erforderlich",
      required: "Erforderlich, über eine zertifizierte eKasa-Registrierkasse",
    },
    actions: {
      company: "Unternehmensdaten bearbeiten",
      regime: "Umsatzsteuerregelung wählen",
      rates: "Steuersätze prüfen",
      chart: "Kontenrahmen einrichten",
      vatReturn: "Umsatzsteuererklärung öffnen",
      fiscal: "Kassen-Fiskalisierung öffnen",
    },
    pickCompany: "Wähle ein Unternehmen für die Prüfung.",
    back: "Zurück",
    loading: "Einrichtungsprüfung läuft…",
    errors: {
      validation: {
        title: "Ungültige Anfrage",
        description: "Wähle ein Unternehmen, dem du angehörst.",
      },
      unauthorized: {
        title: "Anmeldung erforderlich",
        description: "Melde dich an, um die Steuereinstellungen zu prüfen.",
      },
      forbidden: {
        title: "Kein Zugriff",
        description: "Du bist kein Mitglied dieses Unternehmens.",
      },
      notFound: {
        title: "Unternehmen nicht gefunden",
        description: "Das Unternehmen existiert nicht oder ist inaktiv.",
      },
      conflict: {
        title: "Konflikt",
        description:
          "Die Unternehmensdaten wurden während der Prüfung geändert. Versuch es erneut.",
      },
      server: {
        title: "Prüfung fehlgeschlagen",
        description:
          "Die Prüfung konnte nicht abgeschlossen werden. Versuch es erneut.",
      },
      network: {
        title: "Netzwerkfehler",
        description: "Prüfe deine Verbindung und versuch es erneut.",
      },
      unknown: {
        title: "Unerwarteter Fehler",
        description: "Etwas ist schiefgelaufen. Versuch es erneut.",
      },
      unsavedChanges: {
        title: "Ungespeicherte Änderungen",
        description: "Speichere oder verwirf zuerst deine Änderungen.",
      },
    },
    success: {
      title: "Compliance geprüft",
      description:
        "Die Befunde zeigen den aktuellen Stand der Unternehmensdaten.",
    },
  },
};
