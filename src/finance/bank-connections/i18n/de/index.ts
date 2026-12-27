import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  possibleDuplicateBookings:
    "Die Buchungen könnten sich mit einem früheren Import überschneiden. Prüfen Sie das Bankkonto im Hauptbuch vor einem neuen Versuch. Es wurden keine Buchungen gespeichert.",
  privacyBeforeImport:
    "Legen Sie den Datenschutz fest, bevor Sie Buchungen in der Vorschau prüfen oder importieren.",
  previewResult: "Ergebnis der Vorschau",
  importResult: "Importergebnis",
  bookingDay: "Buchungstag {{date}}",
  bookingWindow: "Buchungszeitraum vom {{from}} bis {{to}}",
  providerBookings: "Buchungen des Anbieters geprüft",
  eligibleBookings: "Zulässige geschäftliche Buchungen",
  savedBookings: "Gebucht",
  previewPrivacyResult:
    "Verworfene Buchungen erfüllten Ihre Datenschutzregeln nicht. Beim Speichern werden passende Rechnungen zugeordnet. Uneindeutige Fälle bleiben ohne Zuordnung.",
  importPrivacyResult:
    "Verworfene Buchungen erfüllten Ihre Datenschutzregeln nicht. Uneindeutige Rechnungszuordnungen bleiben offen.",
  setup: "Bankverbindung einrichten",
  setupHint:
    "Speichern Sie das Bankkonto und das Startdatum. Legen Sie danach den Datenschutz fest. Die Einrichtung liest keine Umsätze.",
  privacyAction: "Datenschutz festlegen",
  privacyRequired:
    "Speichern Sie die Datenschutzeinstellungen, bevor Sie Bankumsätze abrufen.",
  setupSaved:
    "Bankverbindung gespeichert. Sie können jetzt Lieferantenregeln festlegen.",
  supplierTotals: "Zugeordnete Lieferantenbeträge im Zeitraum",
  errors: {
    validation: {
      title: "Eingabe prüfen",
      description:
        "Wählen Sie ein Unternehmen und ein aktives, bebuchbares Bankkonto in dessen Währung.",
    },
    network: {
      title: "Netzwerkfehler",
      description: "Prüfen Sie Ihre Verbindung und versuchen Sie es erneut.",
    },
    unauthorized: {
      title: "Anmeldung erforderlich",
      description: "Melden Sie sich für den Bankabgleich an.",
    },
    forbidden: {
      title: "Zugriff verweigert",
      description: "Ihre Unternehmensrolle erlaubt diese Aktion nicht.",
    },
    notFound: {
      title: "Bankzeile oder Konto nicht verfügbar",
      description: "Prüfen Sie Unternehmen und Bankkonto.",
    },
    server: {
      title: "Bankvorgang fehlgeschlagen",
      description:
        "Versuchen Sie es erneut. Bei einem Fehler bleiben die Daten unverändert.",
    },
    unknown: {
      title: "Unerwarteter Bankfehler",
      description: "Versuchen Sie es erneut.",
    },
    unsavedChanges: {
      title: "Ungespeicherte Änderungen",
      description: "Ihre Änderungen stehen noch im Formular.",
    },
    conflict: {
      title: "Konflikt beim Bankabgleich",
      description:
        "Aktualisieren Sie den Kontoauszug und prüfen Sie die Buchung.",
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
    "Eingeschaltet werden Umsätze ohne Geschäftsregel spurlos verworfen. Lassen Sie es aus: Sie warten 30 Tage im Prüfeingang.",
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
  failed: "Die Verbindung ist fehlgeschlagen. Verbinden Sie die Bank erneut.",
  consentFailure: {
    attemptUnavailable:
      "Dieser Bank-Login ist abgelaufen oder wurde schon verwendet. Starten Sie mit „Bank verbinden“ einen neuen.",
    denied:
      "Der Bank-Login wurde abgebrochen oder abgelehnt. Versuchen Sie es mit „Bank verbinden“ erneut.",
    noLinkedAccounts:
      "Die Anmeldung bei der Bank hat geklappt, aber es kam kein Konto zurück. Zeigt die Bank eine Kontoauswahl, wählen Sie mindestens ein Konto. Zeigt sie keine, muss ein Admin diese Bank zuerst im Enable-Banking-Control-Panel mit der Anwendung verknüpfen (Link accounts). Danach erneut verbinden.",
    forbidden:
      "Nur Unternehmens-Admins können eine Bank verbinden. Bitten Sie einen Admin darum.",
    ledgerAccountUnavailable:
      "Das gewählte Bankkonto im Hauptbuch ist inaktiv oder nicht mehr bebuchbar. Wählen Sie ein aktives Konto und verbinden Sie erneut.",
    bankMismatch:
      "Die Bank hat eine andere Bank oder Kontoart bestätigt als gewählt. Wählen Sie genau diese Bank und Privat oder Geschäftlich, dann verbinden Sie erneut.",
    consentExpired:
      "Die Freigabe der Bank ist bereits abgelaufen. Verbinden Sie erneut, um eine neue Freigabe zu erhalten.",
    providerUnavailable:
      "Die Bank oder Enable Banking hat nicht geantwortet. Warten Sie ein paar Minuten und verbinden Sie dann erneut.",
    providerRejected:
      "Enable Banking hat die Antwort der Bank abgelehnt. Verbinden Sie erneut. Scheitert es zweimal, melden Sie sich beim Support mit der Uhrzeit des Versuchs.",
    applicationAccessDenied:
      "Enable Banking verweigert dieser Anwendung den Zugriff. Prüfen Sie den Anwendungsstatus und verbinden Sie erneut.",
    invalidSession:
      "Die Bank hat Kontodaten gesendet, die wir nicht lesen konnten. Die Ursache ist protokolliert. Melden Sie sich beim Support mit der Uhrzeit des Versuchs.",
    unexpected:
      "Die Verbindung konnte nicht gespeichert werden. Die Ursache ist protokolliert. Versuchen Sie es in ein paar Minuten erneut.",
  },
  check: "Bankanbindung testen",
  active: "Die Anwendung ist für Kontoinformationen freigeschaltet.",
  inactive: "Die Anwendung ist für Kontoinformationen nicht freigeschaltet.",
  appUnavailable: "Anwendungsstatus nicht verfügbar.",
  linking:
    "Verbinden Sie eine Bank, um ihre gebuchten Umsätze zu importieren. Geschäftliches landet in der Buchhaltung, Unbekanntes wartet auf Ihre Prüfung.",
  pick: "Wählen Sie ein Konto für die Vorschau der gebuchten Umsätze.",
  finishPeriod: "Zeitraum abschließen",
  apply: "Import ausführen",
  previewAction: "Importvorschau",
  dailyHint:
    "Wählen Sie das Startdatum und prüfen Sie die Lieferantentreffer vor dem Import.",
  importFile: "Stattdessen Datei importieren",
  title: "Verbundene Bankkonten",
  description: "Ihre Bank liefert neue Umsätze automatisch hierher.",
  select: "Bankverbindung wählen",
  preview: "Nur Vorschau",
  sync: "Bankumsätze abrufen",
  connection: "Bankverbindung",
  consentUntil: "Einwilligung gültig bis",
  period: "Buchungszeitraum",
  imported: "Importiert",
  skipped: "Bereits importiert",
  unavailable:
    "Diese Bankverbindung ist nicht verfügbar. Prüfen Sie Verbindung und Kontoberechtigungen.",
  consent: "Die Einwilligung ist abgelaufen. Erneuern Sie sie bei der Bank.",
  rateLimit: "Die Bank ist ausgelastet. Versuchen Sie es später erneut.",
  invalidResponse:
    "Der Kontoauszug ist unvollständig. Der Importstand wurde beibehalten.",
  windowTooLarge:
    "Der Zeitraum enthält zu viele Buchungen. Importieren Sie einen kleineren Auszug.",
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
    "Wählen Sie das Bankkonto im Hauptbuch, auf das dieses Konto bucht. Danach startet der Import sofort.",
  mapAction: "Auf dieses Konto buchen",
  importFirst: "Umsätze importieren",
  importNew: "Neue Umsätze importieren",
  importRunning: "Gebuchte Umsätze seit {{date}} werden importiert…",
  importRunningNew: "Neue Umsätze werden importiert…",
  importRunningHint:
    "Das dauert bis zu einer Minute. Sie können auf der Seite bleiben.",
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
      "Vergleicht den Kontostand Ihrer Bank Tag für Tag mit Ihrer Buchhaltung. Private Zahlungen zählen nur als Tagessumme.",
    from: "Von",
    to: "Bis",
    feeds: "Bankkonten",
    rangeInvalid:
      "Wählen Sie ein Startdatum vor dem Enddatum, höchstens 400 Tage auseinander.",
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
      "Veränderung Bank = gebucht + privat + noch nicht gebucht. Noch nicht gebucht sind Bankumsätze ohne Buchung und Zahlungen, die auf Ihre Prüfung warten.",
    noFeeds: "Kein Bankabruf eingerichtet",
    noFeedsHint:
      "Verbinden Sie unter Bankkonten eine Bank. Der Abgleich beginnt mit dem ersten Abruf.",
    openCheck: "Kontostände prüfen",
  },
};
