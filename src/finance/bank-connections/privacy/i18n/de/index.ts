import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  decisionHelp:
    "Entscheide beim Kontoumsatz, ob er geschäftlich oder privat ist.",
  openInbox: "Geschäftlich oder privat zuordnen",
  title: "Privatsphäre bei Bankkonten",
  description:
    "Prüfe die Umsätze gemischt genutzter Konten, bevor du sie in die Buchhaltung übernimmst.",
  connection: "Bankverbindung",
  empty: "Für diese Verbindung gibt es keine offenen Prüfungen.",
  selectConnection:
    "Wähle eine Bankverbindung, um ihre Einstellungen zu öffnen.",
  policy: "Datenschutzeinstellungen",
  policyDescription:
    "Lege fest, welche Kontoumsätze in die Buchhaltung gelangen.",
  mode: "Kontomodus",
  retention: "Aufbewahrung in Tagen",
  rules: "Regeln",
  rulesUsed: "{{count}} von {{max}} Regeln belegt",
  rulesSearch: "Regeln durchsuchen",
  rulesPrevious: "Zurück",
  rulesNext: "Weiter",
  rulesPage: "Seite {{page}} von {{pages}}",
  suggestions: "Vorgeschlagene Lieferanten",
  reviewThrough: "Umsätze prüfen bis",
  inbox: "Offene Prüfungen",
  decision: "Entscheidung über die Buchung",
  decisionDescription:
    "Übernimm den Umsatz als geschäftlich oder markiere ihn als privat, um die Einzelheiten zu löschen.",
  operation: "Regelaktion",
  ruleField: "Prüffeld",
  ruleMatch: "Vergleich",
  literal: "Suchtext",
  outcome: "Ergebnis",
  ruleSupplier: "Lieferant für die Summen (optional)",
  chooseSupplier: "Lieferant auswählen",
  clearSupplier: "Lieferant entfernen",
  identity: "Kennung der Bewegung",
  always: "Diese Entscheidung immer auf genau diesen Zahlungspartner anwenden",
  apply: "Anwenden",
  saved: "Gespeichert",
  ruleSaved: "Regel gespeichert",
  ruleFailed:
    "Die Entscheidung wurde gespeichert. Die Regel konnte nicht gespeichert werden.",
  addSuggestion: "Als Geschäftsregel hinzufügen",
  editPolicy: "Datenschutz bearbeiten",
  editRule: "Regel hinzufügen oder ändern",
  approving: "Geschäftliche Übernahme ausstehend",
  privateAction: "Privat",
  businessAction: "Geschäftlich",
  expires: "Läuft am {{date}} ab",
  businessExplanation:
    "Im Geschäftskontomodus gelangen neue Bewegungen ohne Regel direkt in die Buchhaltung.",
  privateExplanation:
    "Im Privatkonto-Modus entsteht kein geschäftlicher Banksaldo: Freigegebene Betriebsbewegungen werden direkt als Privateinlage oder Privatentnahme gebucht.",
  modes: {
    mixed: "Gemischtes Konto",
    business: "Reines Geschäftskonto",
    private: "Privatkonto (Einlage/Entnahme)",
  },
  outcomes: {
    business: "Geschäftlich",
    private: "Privat",
  },
  ruleFields: {
    counterparty: "Zahlungspartner",
    iban: "IBAN",
    description: "Beschreibung",
  },
  matches: {
    equals: "Genau gleich",
    contains: "Enthält",
    startsWith: "Beginnt mit",
  },
  operations: {
    policy: "Einstellungen ändern",
    set: "Regel hinzufügen oder ersetzen",
    remove: "Regel entfernen",
  },
  errors: {
    rulesFull:
      "Diese Bankverbindung hat schon {{max}} Regeln. Lösche eine Regel, die du nicht mehr brauchst, bevor du eine neue anlegst.",
    forbidden: "Diese Bankverbindung gehört dir nicht.",
    invalid: "Prüfe deine Eingaben und versuch es erneut.",
    conflict: "Die Bewegung wurde geändert oder der Beleg ist abgelaufen.",
    unavailable: "Der Datenschutzvorgang konnte nicht abgeschlossen werden.",
    import: "Die freigegebene Bewegung konnte nicht übernommen werden.",
  },
  firstSetupHint:
    "Der Datenschutzfilter ist an. Umsätze, die zu deinen Geschäftsregeln passen, kommen ins Hauptbuch. Umsätze ohne Zuordnung warten 30 Tage auf deine Prüfung. Private Umsätze werden gelöscht.",
  ruleLiteral: "Erkennen an",
  ruleLiteralHint:
    "Gib nur den Teil an, der immer vorkommt, etwa UAI bei einer Kartenzahlung.",
  autoMatched: "Einer Rechnung zugeordnet",
  progress: "{{done}} von {{total}} einsortiert",
  sentToBooks: "{{name}} ist in der Buchhaltung",
  keptPrivate: "{{name}} bleibt privat, Details gelöscht",
  matchedBill: "einer Rechnung zugeordnet",
  inboxDone: "Nichts mehr zu prüfen",
  inboxDoneHint:
    "Neue unbekannte Umsätze landen nach jedem Import hier und bleiben 30 Tage.",
  unnamed: "Bankumsatz",
  remember: "Für das nächste Mal merken",
  supplierSuggested: "Aus dem Buchungstext vorgeschlagen.",
  laterAction: "Später",
  upNext: "Als Nächstes ({{count}})",
};
