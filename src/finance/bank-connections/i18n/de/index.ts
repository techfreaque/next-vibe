import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  possibleDuplicateBookings:
    "Die Buchungen könnten sich mit einem früheren Import überschneiden. Prüfe das Bankkonto im Hauptbuch, bevor du es erneut versuchst. Es wurden keine Buchungen gespeichert.",
  privacyBeforeImport:
    "Lege die Datenschutzregeln fest, bevor du Buchungen in der Vorschau prüfst oder importierst.",
  previewResult: "Ergebnis der Vorschau",
  importResult: "Importergebnis",
  bookingDay: "Buchungstag {{date}}",
  bookingWindow: "Buchungszeitraum vom {{from}} bis {{to}}",
  providerBookings: "Buchungen des Anbieters geprüft",
  eligibleBookings: "Zulässige geschäftliche Buchungen",
  savedBookings: "Gebucht",
  previewPrivacyResult:
    "Die verworfenen Umsätze haben deine Datenschutzregeln nicht erfüllt. Beim Speichern werden passende Rechnungen zugeordnet. Uneindeutige Fälle bleiben offen.",
  importPrivacyResult:
    "Die verworfenen Umsätze haben deine Datenschutzregeln nicht erfüllt. Uneindeutige Rechnungszuordnungen bleiben offen.",
  setup: "Bankverbindung einrichten",
  setupHint:
    "Speichere das Bankkonto und das Startdatum. Lege danach die Datenschutzregeln fest. Bei der Einrichtung werden noch keine Umsätze abgerufen.",
  privacyAction: "Datenschutz festlegen",
  privacyRequired:
    "Speichere die Datenschutzeinstellungen, bevor du Bankumsätze abrufst.",
  setupSaved:
    "Die Bankverbindung ist gespeichert. Du kannst jetzt Regeln für Lieferanten festlegen.",
  supplierTotals: "Zugeordnete Lieferantenbeträge im Zeitraum",
  errors: {
    validation: {
      title: "Eingabe prüfen",
      description:
        "Wähle ein Unternehmen und ein aktives, bebuchbares Bankkonto in dessen Währung.",
    },
    network: {
      title: "Netzwerkfehler",
      description: "Prüfe deine Verbindung und versuch es erneut.",
    },
    unauthorized: {
      title: "Anmeldung erforderlich",
      description: "Melde dich für den Bankabgleich an.",
    },
    forbidden: {
      title: "Zugriff verweigert",
      description: "Deine Rolle im Unternehmen erlaubt diese Aktion nicht.",
    },
    notFound: {
      title: "Bankzeile oder Konto nicht verfügbar",
      description: "Prüfe das Unternehmen und das Bankkonto.",
    },
    server: {
      title: "Bankvorgang fehlgeschlagen",
      description:
        "Versuch es erneut. Bei einem Fehler bleiben die Daten unverändert.",
    },
    unknown: {
      title: "Unerwarteter Bankfehler",
      description: "Versuch es erneut.",
    },
    unsavedChanges: {
      title: "Ungespeicherte Änderungen",
      description: "Deine Änderungen stehen noch im Formular.",
    },
    conflict: {
      title: "Konflikt beim Bankabgleich",
      description: "Aktualisiere den Kontoauszug und prüfe die Buchung.",
    },
  },
  maintenance: "Bankverbindungen pflegen",
  maintenanceHint:
    "Abgelaufene private Daten löschen, Kontoinhaber an auslaufende Freigaben erinnern und aktivierte Verbindungen aktualisieren.",
  completed: "Aktualisierte Verbindungen",
  failedFeeds: "Zu prüfende Verbindungen",
  notified: "Gesendete Erinnerungen",
  syncEnabled: "Täglicher Bankabruf aktiv",
  matchedOnly: "Nur Treffer für Lieferantenregeln übernehmen",
  discardedCount: "Verworfen",
  autoMatched: "Belegen zugeordnet",
  discardHint:
    "Ist die Einstellung an, werden Umsätze ohne Geschäftsregel verworfen. Lässt du sie aus, warten die Umsätze 30 Tage auf deine Prüfung.",
  company: "Unternehmen",
  account: "Bankkonto im Hauptbuch",
  start: "Erster Buchungstag",
  daily: "Täglich abrufen",
  connect: "Bank verbinden",
  review: "Umsätze prüfen",
  held: "Warten auf Prüfung",
  privateCount: "Privat",
  connected:
    "Der erste Import läuft jetzt. Er holt bis zu ein Jahr gebuchter Umsätze, solange die Bank sie noch liefert.",
  failed: "Die Verbindung ist fehlgeschlagen. Verbinde die Bank erneut.",
  consentFailure: {
    attemptUnavailable:
      "Dieser Anmeldelink ist abgelaufen oder wurde schon verwendet. Starte die Anmeldung erneut mit „Bank verbinden“.",
    denied:
      "Die Anmeldung bei der Bank wurde abgebrochen oder abgelehnt. Versuch es erneut mit „Bank verbinden“.",
    noLinkedAccounts:
      "Die Anmeldung bei der Bank hat geklappt, aber die Bank hat kein Konto übermittelt. Zeigt sie eine Kontoauswahl, wähle mindestens ein Konto. Andernfalls muss ein Admin die Bank zuerst in der Verwaltung von Enable Banking mit der Anwendung verknüpfen („Link accounts“). Verbinde die Bank danach erneut.",
    forbidden:
      "Nur Admins des Unternehmens können eine Bank verbinden. Bitte einen Admin darum.",
    ledgerAccountUnavailable:
      "Das gewählte Bankkonto im Hauptbuch ist inaktiv oder nicht mehr bebuchbar. Wähle ein aktives Konto und verbinde die Bank erneut.",
    bankMismatch:
      "Die Bank hat eine andere Bank oder Kontoart bestätigt. Wähle die bestätigte Bank und Kontoart („Privat“ oder „Geschäftlich“) und verbinde die Bank erneut.",
    consentExpired:
      "Die Freigabe ist abgelaufen. Verbinde die Bank erneut, damit du den Zugriff neu freigeben kannst.",
    providerUnavailable:
      "Die Bank oder Enable Banking hat nicht geantwortet. Warte ein paar Minuten und verbinde die Bank erneut.",
    providerRejected:
      "Enable Banking hat die Antwort der Bank abgelehnt. Verbinde die Bank erneut. Scheitert es zweimal, melde dich beim Kundendienst und gib die Uhrzeit des Versuchs an.",
    applicationAccessDenied:
      "Enable Banking verweigert dieser Anwendung den Zugriff. Prüfe den Status der Anwendung und verbinde die Bank erneut.",
    invalidSession:
      "Die Bank hat Kontodaten gesendet, die wir nicht lesen konnten. Die Ursache ist protokolliert. Melde dich beim Kundendienst und gib die Uhrzeit des Versuchs an.",
    unexpected:
      "Die Verbindung ließ sich nicht speichern. Die Ursache ist protokolliert. Versuch es in ein paar Minuten erneut.",
  },
  check: "Bankanbindung testen",
  active: "Die Anwendung ist für Kontoinformationen freigeschaltet.",
  inactive: "Die Anwendung ist für Kontoinformationen nicht freigeschaltet.",
  appUnavailable: "Anwendungsstatus nicht verfügbar.",
  linking:
    "Verbinde eine Bank, um gebuchte Umsätze abzurufen. Geschäftliche Umsätze landen in der Buchhaltung. Alles, was sich nicht zuordnen lässt, wartet auf deine Prüfung.",
  pick: "Wähle ein Konto, um die gebuchten Umsätze in der Vorschau zu sehen.",
  finishPeriod: "Zeitraum abschließen",
  apply: "Import ausführen",
  previewAction: "Importvorschau",
  dailyHint:
    "Wähle das Startdatum und prüfe die erkannten Lieferanten vor dem Import.",
  importFile: "Stattdessen Datei importieren",
  title: "Verbundene Bankkonten",
  description: "Neue Umsätze deiner Bank erscheinen hier automatisch.",
  select: "Bankverbindung wählen",
  preview: "Nur Vorschau",
  sync: "Bankumsätze abrufen",
  connection: "Bankverbindung",
  consentUntil: "Einwilligung gültig bis",
  period: "Buchungszeitraum",
  imported: "Importiert",
  skipped: "Bereits importiert",
  unavailable:
    "Diese Bankverbindung ist nicht verfügbar. Prüfe die Verbindung und die Kontoberechtigungen.",
  consent: "Deine Einwilligung ist abgelaufen. Erneuere sie bei deiner Bank.",
  rateLimit: "Die Bank ist ausgelastet. Versuch es später erneut.",
  invalidResponse:
    "Der Kontoauszug ist unvollständig. Der Importstand wurde beibehalten.",
  windowTooLarge:
    "Der Zeitraum enthält zu viele Buchungen. Importiere einen kürzeren Auszug.",
  empty: "Keine verbundenen Bankkonten",
  noBookings: "Keine Buchungen in diesem Zeitraum.",
  newBookings: "Neue Buchungen",
  through: "Letzter importierter Buchungstag",
  viewTransactions: "Importierte Umsätze ansehen",
  connectedTitle: "Bank verbunden",
  failedTitle: "Bank nicht verbunden",
  connectAgain: "Erneut verbinden",
  bookedInto: "Bucht auf {{account}}",
  notInBooks: "Noch nicht in der Buchhaltung",
  mapHint:
    "Wähle das Bankkonto im Hauptbuch, auf dem die Umsätze gebucht werden sollen. Danach startet der Import sofort.",
  mapAction: "Auf dieses Konto buchen",
  importFirst: "Umsätze importieren",
  importNew: "Neue Umsätze importieren",
  importRunning: "Gebuchte Umsätze seit {{date}} werden importiert…",
  importRunningNew: "Neue Umsätze werden importiert…",
  importRunningHint:
    "Der Import dauert bis zu einer Minute. Du kannst auf dieser Seite bleiben.",
  importFailed: "Import abgebrochen",
  nextReview:
    "Als Nächstes: Umsätze ohne passende Regel als geschäftlich oder privat einordnen ({{count}}).",
  nextMatch:
    "Als Nächstes: offene Bankumsätze Rechnungen und Belegen zuordnen ({{count}}).",
  nextDone:
    "Alle importierten Umsätze sind zugeordnet. Neue kommen mit dem nächsten Import.",
  reviewAction: "Jetzt prüfen ({{count}})",
  matchAction: "Umsätze zuordnen ({{count}})",
  balances: {
    title: "Kontostand-Abgleich",
    titleShort: "Kontostand-Abgleich",
    description:
      "Vergleicht Tag für Tag den Saldo deiner Bank mit dem Saldo in deiner Buchhaltung. Private Zahlungen fließen nur als Tagessumme ein.",
    from: "Von",
    to: "Bis",
    feeds: "Bankkonten",
    rangeInvalid:
      "Wähle ein Startdatum vor dem Enddatum. Beide dürfen höchstens 400 Tage auseinanderliegen.",
    booksInto: "Bucht auf {{account}}",
    latest: "Kontostand {{amount}} am {{date}}",
    types: {
      CLBD: "Tagesendsaldo",
      ITBD: "Bisher gebuchter Stand des Tages",
      XPCD: "Enthält noch vorgemerkte Zahlungen",
    },
    noBalance:
      "Noch kein Kontostand gespeichert. Der nächste Bankabruf liest ihn ein.",
    needTwo:
      "Der Abgleich startet, sobald Kontostände von zwei verschiedenen Tagen vorliegen. Der tägliche Abruf speichert jeden Tag einen.",
    mismatchSummary:
      "Tage mit Differenz: {{count}}. An diesen Tagen fehlt eine Buchung oder eine ist falsch.",
    allMatch: "Jeder Tag stimmt. Bank und Buchhaltung passen zusammen.",
    table: "Täglicher Kontostand-Abgleich für {{name}}",
    columns: {
      day: "Tag",
      balance: "Kontostand",
      bankChange: "Veränderung Bank",
      ledgerChange: "Gebucht",
      privateSum: "Privat",
      notBooked: "Noch nicht gebucht",
      difference: "Ergebnis",
    },
    total: "{{from}} bis {{to}}",
    compact: "Bank {{bank}} · gebucht {{booked}} · privat {{private}}",
    matches: "Stimmt",
    off: "Differenz {{amount}}",
    formula:
      "Veränderung des Banksaldos = gebucht + privat + noch nicht gebucht. „Noch nicht gebucht“ umfasst Umsätze ohne Buchung und Zahlungen, die auf deine Prüfung warten.",
    noFeeds: "Kein Bankabruf eingerichtet",
    noFeedsHint:
      "Verbinde unter „Bankkonten“ eine Bank. Der Abgleich beginnt mit dem ersten Abruf.",
    openCheck: "Kontostände prüfen",
  },
  wallet: {
    title: "Krypto-Wallet einlesen",
    description:
      "Legt deine Krypto-Transaktionen von Revolut in die offenen Prüfungen. Gebucht wird dabei nichts.",
    from: "Ab",
    action: "Wallet einlesen",
    read: "Gelesene Transaktionen",
    new: "Neu",
    known: "Schon in Prüfung oder entschieden",
    unpriced: "Ohne EUR-Wert",
    notConfigured:
      "Für diese Bankverbindung ist kein Krypto-Wallet eingerichtet.",
    checkInput: "Wähle ein Startdatum, das nicht in der Zukunft liegt.",
    refused:
      "Revolut hat den Wallet-Schlüssel abgelehnt. Prüfe, ob er aktiv ist und Transaktionen lesen darf.",
    unavailable:
      "Revolut hat nicht die ganze Liste geliefert. Es wurde nichts gespeichert. Versuch es in ein paar Minuten erneut.",
  },
};
