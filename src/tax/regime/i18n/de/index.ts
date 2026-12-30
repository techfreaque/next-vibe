import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  errors: {
    validation: {
      title: "Validierungsfehler",
      description: "Prüfe Land, Umsatzsteuerregelung und Stichtag.",
    },
    unauthorized: {
      title: "Nicht autorisiert",
      description: "Anmeldung erforderlich",
    },
    forbidden: {
      title: "Keine Berechtigung",
      description:
        "Nur Inhaber und Administratoren des Unternehmens dürfen die Umsatzsteuerregelung ändern.",
    },
    notFound: {
      title: "Nicht gefunden",
      description: "Unternehmen nicht gefunden",
    },
    conflict: {
      title: "Stichtag bereits belegt",
      description:
        "Für diesen Stichtag ist bereits eine Umsatzsteuerregelung hinterlegt.",
    },
    server: {
      title: "Serverfehler",
      description: "Ein interner Fehler ist aufgetreten",
    },
    network: {
      title: "Netzwerkfehler",
      description: "Ein Netzwerkfehler ist aufgetreten",
    },
    unknown: {
      title: "Unbekannter Fehler",
      description: "Ein unerwarteter Fehler ist aufgetreten",
    },
    unsavedChanges: {
      title: "Ungespeicherte Änderungen",
      description: "Es gibt ungespeicherte Änderungen",
    },
  },
  reviewDescription:
    "Prüfe, welche Umsatzsteuerregelung am gewählten Tag für dieses Unternehmen gilt.",
  view: "Umsatzsteuerregelung prüfen",
  asOf: "Stichtag",
  change: "Steuerregelung ändern",
  regimes: {
    standard: "Regelbesteuerung",
    german: "Deutschland: Kleinunternehmer (§ 19 UStG)",
    austrian: "Österreich: Kleinunternehmer (§ 6 Abs. 1 Z 27 UStG)",
    slovak: "Slowakei: nicht umsatzsteuerpflichtig registriert",
    slovakSection7: "Slowakei: nach § 7 registriert (kein Umsatzsteuerzahler)",
    slovakSection7a:
      "Slowakei: nach § 7a registriert (kein Umsatzsteuerzahler)",
  },
  title: "Umsatzsteuerregelung des Unternehmens",
  description: "Lege fest, wie du Belege ab dem Stichtag besteuerst.",
  company: "Unternehmen",
  from: "Gültig ab",
  save: "Steuerregelung speichern",
  regime: "Umsatzsteuerregelung",
  saved: "Die Steuerregelung gilt ab dem gewählten Datum.",
  conflict: "Wähle einen anderen Stichtag oder prüfe die vorhandene Regelung.",
  foreign:
    "Klär mit deiner Steuerberatung, wie du Leistungen aus dem Ausland behandelst. Auch Kleinunternehmer können als Leistungsempfänger die Umsatzsteuer schulden.",
  saleConflict:
    "Die Umsatzsteuer widerspricht der Kleinunternehmerbefreiung. Prüfe die Rechnungspositionen, bevor du die Rechnung ausstellst.",
  choose: "Umsatzsteuer-Behandlung wählen",
  back: "Zurück",
  appliesOn: "Umsatzsteuer-Behandlung am {{date}}",
  invoiceText: "Hinweis auf Rechnungen",
  savedTitle: "{{regime}} gilt ab {{date}}",
  pickCompany: {
    title: "Unternehmen wählen",
    message:
      "Sieh nach, welche Umsatzsteuerregeln am Stichtag für seine Rechnungen gelten.",
  },
  hints: {
    standard:
      "Rechnungen weisen Umsatzsteuer zu den Steuersätzen des Unternehmens aus. Vorsteuer ist abziehbar.",
    german:
      "Rechnungen ohne Umsatzsteuer, mit Hinweis auf die Befreiung nach § 19 UStG.",
    austrian:
      "Rechnungen ohne Umsatzsteuer, mit Hinweis auf die österreichische Kleinunternehmerregelung.",
    slovak:
      "Rechnungen ohne Umsatzsteuer, da das Unternehmen nicht für die Umsatzsteuer registriert ist.",
    slovakSection7:
      "Inlandsrechnungen enthalten keine Umsatzsteuer. EU-Warenerwerbe über der Schwelle versteuerst du selbst mit deiner SK-USt-IdNr.",
    slovakSection7a:
      "Inlandsrechnungen enthalten keine Umsatzsteuer. Für Leistungen an EU-Unternehmen gilt Reverse Charge mit deiner SK-USt-IdNr.",
  },
  restate: {
    label: "Umsatzsteuer früherer Verkäufe buchen",
    hint: "Verkäufe, die in diesem Zeitraum ohne Umsatzsteuer abgerechnet wurden, enthalten die Steuer im Preis. Ausgestellte Rechnungen bleiben unverändert.",
    dryRun: "Nur die Auswirkung zeigen",
    dryRunHint: "Rechnet alles aus und ändert nichts.",
    title: "Frühere Verkäufe",
    previewTitle: "Vorschau: {{documents}} frühere Verkäufe",
    appliedTitle: "Umsatzsteuer für {{documents}} frühere Verkäufe gebucht",
    openTitle: "{{documents}} frühere Verkäufe sind noch ohne Umsatzsteuer",
    openHint:
      "Speichere noch einmal und schalte dabei „Umsatzsteuer früherer Verkäufe buchen“ ein.",
    unchanged: "Es wurde nichts geändert.",
    own: "{{count}} Käufe des Inhabers sind nicht enthalten.",
    documents: "Verkäufe",
    gross: "Bezahlt",
    vat: "Enthaltene USt",
    total: "Summe",
    basis: {
      home: "Inland",
      euConsumerBelowThreshold: "EU-Verbraucher unter 10.000 EUR",
      euConsumerOss: "EU-Verbraucher mit der Steuer ihres Landes (OSS)",
      euBusiness: "EU-Unternehmen (Reverse Charge)",
      outsideEu: "Außerhalb der EU",
      countryUnknown: "Land unbekannt, im Inland versteuert",
    },
    blocked: {
      noRules:
        "Für das Land des Unternehmens sind keine Umsatzsteuerregeln hinterlegt.",
      exchangeRate: "Für einen Verkauf fehlt der Wechselkurs.",
      accounts:
        "Ein Verkauf hat keine Erlösbuchung oder im Kontenplan fehlen die Erlöskonten der Regelbesteuerung.",
      periodClosed: "Ein Buchungszeitraum dieser Verkäufe ist geschlossen.",
    },
  },
};
