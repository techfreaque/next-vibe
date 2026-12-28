import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  checklist: {
    nothingHint:
      "Es gibt nichts abzuschließen. Wählen Sie ein anderes Jahr oder buchen Sie zuerst, was noch fehlt.",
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
    "Stimmen Sie das Geschäftsjahr ab und prüfen Sie die Buchungen für Abschluss und Eröffnung.",
  tag: "Jahresabschlussbuchungen",
  company: "Unternehmen",
  year: "Beginnjahr des Geschäftsjahres",
  yearHelp:
    "Geben Sie das Kalenderjahr an, in dem das Geschäftsjahr begonnen hat.",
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
    "Im Kontenplan fehlen: {{codes}}. Legen Sie diese Konten aus dem Länder-Kontenrahmen an oder aktivieren Sie sie wieder. Danach die Vorschau neu laden.",
  pendingReview: {
    title: "Prüfung durch Steuerberater ausstehend",
    message:
      "Die Kontenzuordnung für dieses Land hat noch kein Steuerberater geprüft. Gehen Sie jede Buchung vorher mit Ihrer Steuerkanzlei durch. Das Ergebnis ersetzt keinen geprüften Jahresabschluss.",
  },
  receipt: "Buchungsprotokoll",
  postedAt: "Gebucht am (UTC)",
  unavailable: "Nicht verfügbar",
  preview: "Abschluss prüfen",
  review: "Prüfen und bestätigen",
  back: "Zurück",
  confirmTitle: "Abschluss und Eröffnung buchen",
  confirmDescription:
    "Buchen Sie die geprüften Buchungssätze, sperren Sie das abgeschlossene Geschäftsjahr und eröffnen Sie das nächste.",
  evidenceTitle: "Prüfnachweise",
  evidenceDescription:
    "Geben Sie für jede Prüfung einen Belegverweis an. Nehmen Sie notwendige Korrekturbuchungen vor der Bestätigung vor.",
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
      "Verweisen Sie auf den Nachweis, dass die Gesellschaft nach dem unterstützten doppelten Verfahren bucht und weder Feststellung noch Einreichung endgültig oder geändert sind.",
    reconciliation:
      "Verweisen Sie auf den Jahresabgleich von Forderungen, Verbindlichkeiten, Bank, Kasse und weiteren Nebenbüchern mit dem Hauptbuch.",
    fx: "Nennen Sie den Nachweis zur Stichtagsbewertung und den Buchungen oder zur Prüfung ohne Korrekturbedarf.",
    depreciation:
      "Nennen Sie die Anlagenprüfung und die gebuchten Abschreibungen oder Wertminderungen.",
    provisions:
      "Verweisen Sie auf die Unterlagen zu Rückstellungen und Abgrenzungen sowie auf zugehörige Korrekturbuchungen.",
    stocktake:
      "Verweisen Sie auf unterzeichnete Zähllisten, Saldenbestätigungen und die Klärung von Differenzen.",
    tax: "Verweisen Sie auf die laufende Steuerberechnung und die Prüfung latenter Steuern mit Buchungsnachweisen oder Nullnachweis.",
  },
  blockers: {
    profile:
      "Für dieses Länderprofil oder Geschäftsjahr ist kein geprüftes Buchungsverfahren hinterlegt.",
    currency:
      "Die funktionale Währung fehlt oder weicht von der Profilwährung ab.",
    periods:
      "Das Jahr braucht lückenlose Perioden, eine offene Schlussperiode und zulässige Vorperioden.",
    priorPeriods:
      "Eine frühere Periode ist noch änderbar. Schließen Sie sie endgültig ab, bevor Sie ihre Salden übernehmen.",
    openingPeriod:
      "Zum ersten Tag des nächsten Geschäftsjahres muss eine zulässige offene Periode beginnen.",
    future: "Das Geschäftsjahr muss beendet sein.",
    amended:
      "Eine Abschluss- oder Eröffnungsperiode wurde wieder geöffnet. Klären Sie das geänderte Jahr mit der Buchhaltung.",
    drafts: "Buchen oder bereinigen Sie die Buchungsentwürfe des Jahres.",
    openingActivity:
      "Die Eröffnungsperiode enthält bereits Buchungen oder ein späteres Jahr ist endgültig. Stimmen Sie die Eröffnung gesondert ab.",
    existingClose:
      "Das Hauptbuch enthält bereits einen Abschluss oder unerwartete Buchungen auf technischen Konten.",
    empty: "Im gewählten Zeitraum liegen keine gebuchten Buchungssätze vor.",
    valuations:
      "Für mindestens eine Buchungszeile fehlt eine schlüssige Bewertung in funktionaler Währung.",
    integrity:
      "Mindestens ein Buchungssatz ist unvollständig, unausgeglichen oder dem falschen Unternehmen oder Zeitraum zugeordnet.",
    unbalanced:
      "Die Saldenliste in funktionaler Währung weist eine Differenz auf.",
    mapping: "Prüfen Sie die Abschluss- und Sachkonten gegen das Länderprofil.",
    priorNominal: "Bereinigen Sie Aufwands- oder Ertragssalden aus Vorjahren.",
    priorResult:
      "Klären Sie den Vorjahressaldo auf dem Konto für das noch zu verwendende Ergebnis.",
    foreignOpening:
      "Offene Fremdwährungssalden brauchen einen Vortrag in beiden Währungen.",
    precision:
      "Eine Buchungszeile überschreitet die Genauigkeit oder den Höchstbetrag des Hauptbuchs.",
    taxPosting:
      "Stimmen Sie den laufenden Steueraufwand vor dem Abschluss mit dem Steuerverrechnungskonto ab.",
  },
  errors: {
    unauthorized: "Melden Sie sich an, um das Geschäftsjahr zu prüfen.",
    validation:
      "Ergänzen Sie alle Belegverweise und bestätigen Sie die Buchung ausdrücklich.",
    forbidden:
      "Diese Aktion erfordert eine aktive Unternehmensrolle als Inhaber, Administrator oder Buchhalter.",
    server: "Der Jahresabschluss konnte nicht verarbeitet werden.",
    unknown: "Beim Jahresabschluss ist ein unerwarteter Fehler aufgetreten.",
    conflict:
      "Die Vorschau hat sich geändert. Rufen Sie sie vor der Bestätigung erneut auf.",
    network: "Prüfen Sie die Verbindung und versuchen Sie es erneut.",
    notFound: "Das Geschäftsjahr wurde nicht gefunden.",
    unsaved: "Ihre Nachweise enthalten ungespeicherte Änderungen.",
    blocked:
      "Klären Sie vor der Buchung die offenen Punkte in der Abschlussvorschau.",
    taxMismatch:
      "Die ermittelte laufende Steuer weicht von der gebuchten ab. Stimmen Sie die Steuer ab und laden Sie die Vorschau neu.",
    final:
      "Für dieses Geschäftsjahr besteht bereits ein unveränderbares Buchungsprotokoll.",
  },
};
