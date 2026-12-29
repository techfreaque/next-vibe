import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  checklist: {
    nothingHint:
      "Es gibt nichts abzuschließen. Wähle ein anderes Jahr oder erfasse zuerst die fehlenden Buchungen.",
    nothingTitle: "Keine Buchungen in diesem Jahr",
    title: "Checkliste zum Jahresabschluss",
    next: "Nächster Schritt",
    steps: {
      calendar: "Das Ende des Geschäftsjahres abwarten",
      periods: "Perioden des Geschäftsjahres prüfen",
      opening: "Das nächste Geschäftsjahr vorbereiten",
      ledger: "Buchungen prüfen",
      setup: "Buchhaltungseinstellungen prüfen",
      posting: "Abschluss prüfen und buchen",
    },
    status: {
      done: "Erledigt",
      todo: "Offen",
      blocked: "Blockiert",
      later: "Später",
    },
    actions: {
      periods: "Perioden öffnen",
      journal: "Buchungsjournal öffnen",
      balance: "Saldenliste öffnen",
      accounts: "Kontenplan öffnen",
    },
  },
  title: "Jahresabschluss",
  description:
    "Stimme das Geschäftsjahr ab und prüfe die Buchungen für Abschluss und Eröffnung.",
  tag: "Jahresabschlussbuchungen",
  company: "Unternehmen",
  year: "Beginnjahr des Geschäftsjahres",
  yearHelp: "Gib das Kalenderjahr an, in dem das Geschäftsjahr begonnen hat.",
  summary: "Abstimmung vor dem Abschluss",
  range: "Geschäftsjahr",
  nextFrom: "Beginn des nächsten Geschäftsjahres",
  currency: "Funktionale Währung",
  debit: "Soll",
  credit: "Haben",
  difference: "Differenz der Saldenliste",
  beforeTax: "Ergebnis vor Steuern",
  currentTax: "Gebuchte laufende Ertragsteuer",
  result: "Ergebnis nach Steuern",
  retained: "Konten für Gewinn- und Verlustvortrag",
  accounts: "Kontensalden vor dem Abschluss",
  account: "Konto",
  opening: "Eröffnungssaldo",
  closing: "Saldo vor dem Abschluss",
  plan: "Abschluss- und Eröffnungsbuchungen",
  entry: "Buchung",
  amount: "Betrag",
  blocked: "Vor der Buchung klären",
  token: "Vorschaureferenz",
  missingAccounts: "Fehlendes Konto",
  missingAccountsList:
    "Im Kontenplan fehlen: {{codes}}. Lege diese Konten aus dem Landeskontenrahmen an oder aktiviere sie wieder. Lade dann die Vorschau neu.",
  pendingReview: {
    title: "Prüfung durch Steuerberater ausstehend",
    message:
      "Die Kontenzuordnung für dieses Land hat noch kein Steuerberater geprüft. Geh vorher jede Buchung mit deiner Steuerkanzlei durch. Das Ergebnis ersetzt keinen geprüften Jahresabschluss.",
  },
  receipt: "Buchungsprotokoll",
  postedAt: "Gebucht am (UTC)",
  unavailable: "Nicht verfügbar",
  preview: "Abschluss prüfen",
  review: "Prüfen und bestätigen",
  back: "Zurück",
  confirmTitle: "Abschluss und Eröffnung buchen",
  confirmDescription:
    "Buche die geprüften Buchungssätze, sperre das abgeschlossene Geschäftsjahr und eröffne das nächste.",
  evidenceTitle: "Prüfnachweise",
  evidenceDescription:
    "Gib für jede Prüfung einen Belegverweis an. Erfasse nötige Korrekturbuchungen, bevor du bestätigst.",
  assessedTax: "Ermittelte laufende Ertragsteuer",
  assessedTaxHelp:
    "Erfassten Steuerbetrag in funktionaler Währung mit Dezimalpunkt eingeben. Null nur bei entsprechendem Nachweis angeben.",
  confirm:
    "Ich habe die Nachweise geprüft, die Abschlussfähigkeit bestätigt und gebe Buchungen und Jahressperre frei.",
  posted: "Jahresabschluss gebucht",
  postedHelp:
    "Das Geschäftsjahr ist gesperrt. Übertragbare Salden sind als Eröffnungsbuchung erfasst.",
  replayed: "Buchung bereits erfasst",
  stage: {
    nominal: "Aufwands- und Ertragskonten abschließen",
    balance: "Bestandskonten abschließen",
    result: "Jahresergebnis übertragen",
    opening: "Nächstes Geschäftsjahr eröffnen",
  },
  evidence: {
    eligibility: "Nachweis zu Rechtsform und Abschlussfähigkeit",
    reconciliation: "Abstimmung der Nebenbücher",
    fx: "Fremdwährungsbewertung",
    depreciation: "Abschreibungen und Wertminderungen",
    provisions: "Rückstellungen und Abgrenzungen",
    stocktake: "Inventur und Saldenbestätigungen",
    tax: "Ertragsteuerberechnung",
  },
  evidenceHelp: {
    eligibility:
      "Verweise auf den Nachweis, dass die Gesellschaft nach dem unterstützten doppelten Verfahren bucht und weder Feststellung noch Einreichung endgültig oder geändert sind.",
    reconciliation:
      "Verweise auf den Jahresabgleich von Forderungen, Verbindlichkeiten, Bank, Kasse und weiteren Nebenbüchern mit dem Hauptbuch.",
    fx: "Nenne den Nachweis zur Stichtagsbewertung und den Buchungen oder zur Prüfung ohne Korrekturbedarf.",
    depreciation:
      "Nenne die Anlagenprüfung und die gebuchten Abschreibungen oder Wertminderungen.",
    provisions:
      "Verweise auf die Unterlagen zu Rückstellungen und Abgrenzungen sowie auf zugehörige Korrekturbuchungen.",
    stocktake:
      "Verweise auf unterzeichnete Zähllisten, Saldenbestätigungen und die Klärung von Differenzen.",
    tax: "Verweise auf die laufende Steuerberechnung und die Prüfung latenter Steuern mit Buchungsnachweisen oder Nullnachweis.",
  },
  blockers: {
    profile:
      "Für dieses Länderprofil oder Geschäftsjahr ist kein geprüftes Buchungsverfahren hinterlegt.",
    currency:
      "Die funktionale Währung fehlt oder weicht von der Profilwährung ab.",
    periods:
      "Das Jahr braucht lückenlose Perioden, eine offene Schlussperiode und zulässige Vorperioden.",
    priorPeriods:
      "Eine frühere Periode ist noch änderbar. Schließe sie endgültig ab, bevor du ihre Salden übernimmst.",
    openingPeriod:
      "Zum ersten Tag des nächsten Geschäftsjahres muss eine zulässige offene Periode beginnen.",
    future: "Das Geschäftsjahr muss beendet sein.",
    amended:
      "Eine Abschluss- oder Eröffnungsperiode wurde wieder geöffnet. Kläre das geänderte Jahr mit der Buchhaltung.",
    drafts: "Buche oder bereinige die Buchungsentwürfe des Jahres.",
    openingActivity:
      "Die Eröffnungsperiode enthält bereits Buchungen oder ein späteres Jahr ist endgültig. Stimme die Eröffnung gesondert ab.",
    existingClose:
      "Das Hauptbuch enthält bereits einen Abschluss oder unerwartete Buchungen auf technischen Konten.",
    empty: "Im gewählten Zeitraum liegen keine gebuchten Buchungssätze vor.",
    valuations:
      "Für mindestens eine Buchungszeile fehlt eine schlüssige Bewertung in funktionaler Währung.",
    integrity:
      "Mindestens ein Buchungssatz ist unvollständig, unausgeglichen oder dem falschen Unternehmen oder Zeitraum zugeordnet.",
    unbalanced:
      "Die Saldenliste in funktionaler Währung weist eine Differenz auf.",
    mapping: "Prüfe die Abschluss- und Sachkonten gegen das Länderprofil.",
    priorNominal: "Bereinige Aufwands- oder Ertragssalden aus Vorjahren.",
    priorResult:
      "Kläre den Vorjahressaldo auf dem Konto für das noch zu verwendende Ergebnis.",
    foreignOpening:
      "Offene Fremdwährungssalden brauchen einen Vortrag in beiden Währungen.",
    precision:
      "Eine Buchungszeile überschreitet die Genauigkeit oder den Höchstbetrag des Hauptbuchs.",
    taxPosting:
      "Stimme den laufenden Steueraufwand vor dem Abschluss mit dem Steuerverrechnungskonto ab.",
  },
  errors: {
    unauthorized: "Melde dich an, um das Geschäftsjahr zu prüfen.",
    validation:
      "Ergänze alle Belegverweise und bestätige die Buchung ausdrücklich.",
    forbidden:
      "Diese Aktion erfordert eine aktive Unternehmensrolle als Inhaber, Administrator oder Buchhalter.",
    server: "Der Jahresabschluss konnte nicht verarbeitet werden.",
    unknown: "Beim Jahresabschluss ist ein unerwarteter Fehler aufgetreten.",
    conflict:
      "Die Vorschau hat sich geändert. Lade sie vor der Bestätigung neu.",
    network: "Prüfe deine Verbindung und versuch es erneut.",
    notFound: "Das Geschäftsjahr wurde nicht gefunden.",
    unsaved: "Deine Nachweise enthalten ungespeicherte Änderungen.",
    blocked:
      "Kläre vor der Buchung die offenen Punkte in der Abschlussvorschau.",
    taxMismatch:
      "Die ermittelte laufende Steuer weicht von der gebuchten ab. Stimme die Steuer ab und lade die Vorschau neu.",
    final:
      "Für dieses Geschäftsjahr besteht bereits ein unveränderbares Buchungsprotokoll.",
  },
};
