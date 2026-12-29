import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Bank verbinden",
  description:
    "Du gibst nur Lesezugriff frei. Wähle deine Bank, bestätige das Buchungskonto und gib den Zugriff bei der Bank frei. Der Import startet, sobald du zurück bist.",
  company: "Unternehmen",
  ledgerAccount: "Bankkonto im Hauptbuch",
  bankCountry: "Land der Bank",
  bankName: "Bankname",
  psu: "Bankzugang",
  personal: "Privates Bankkonto",
  business: "Geschäftlich",
  start: "Bankfreigabe starten",
  ready: "Bankfreigabe bereit",
  continueDescription:
    "Prüfe die gewählte Bank und das Sachkonto, bevor du fortfährst.",
  starting: "Bankfreigabe wird gestartet…",
  authorize: "Weiter zur Bank",
  unavailable: "Die Bankfreigabe ließ sich nicht starten. Versuch es erneut.",
  bankUnavailable:
    "Für dieses Land oder diese Zugangsart ist die Bank nicht verfügbar. Geh zurück und prüfe deine Auswahl.",
  invalidAuthorizationResponse:
    "Enable Banking hat keinen gültigen Freigabelink geliefert. Versuch es erneut oder wende dich an deine Administration.",
  redirectNotRegistered:
    "Die Rücksprungadresse ist bei Enable Banking nicht registriert. Lass sie in der Verwaltung von Enable Banking hinterlegen.",
  applicationAccessDenied:
    "Enable Banking hat der Anwendung den Zugriff verweigert. Lass in der Verwaltung von Enable Banking prüfen, ob die Anwendung aktiv ist und die nötigen Rechte hat.",
  noLinkedAccounts:
    "Enable Banking braucht ein verknüpftes Konto. Verknüpfe dein Bankkonto in der Verwaltung von Enable Banking mit der Anwendung und versuch es erneut.",
  authorizationRequestRejected:
    "Enable Banking hat die Freigabeanfrage abgelehnt. Lass die Anfrage in der Verwaltung von Enable Banking prüfen.",
  forbidden: "Du hast keinen Zugriff auf dieses Unternehmen und Bankkonto.",
  invalidAccount:
    "Die Bankfreigabe ist nicht verfügbar oder bereits abgelaufen.",
  expiryTitle: "Bankfreigabe läuft bald ab",
  bankStep: "1 von 4 · Bank wählen",
  ledgerStep: "2 von 4 · Sachkonto wählen",
  authorizeStep: "3 von 4 · Lesezugriff freigeben",
  next: "Sachkonto wählen",
  back: "Zurück zur Bankauswahl",
  createAccount: "Neues Bankkonto im Hauptbuch anlegen",
  noLedger:
    "Diese Firma hat noch kein Bankkonto im Hauptbuch. Wir haben eines vorbereitet.",
  search: "Bank suchen",
  noBanks:
    "Keine passende Bank gefunden. Prüfe den Namen, das Land oder die Zugangsart.",
  loading: "Bankverzeichnis wird geladen…",
  unconfigured:
    "Die Serververwaltung muss die Anwendungs-ID und den Signaturschlüssel für Enable Banking hinterlegen.",
  directoryUnavailable:
    "Das Bankenverzeichnis ist gerade nicht erreichbar. Lade es erneut.",
  retry: "Erneut versuchen",
  newLedgerName: "Bank {{bank}}",
  ledgerHint:
    "Jeder Umsatz dieser Bank wird auf dieses Konto im Hauptbuch gebucht.",
  ledgerSuggested:
    "Der Name passt zu deiner Bank. Deshalb schlagen wir dieses Konto vor.",
  ledgerCode: "Kontonummer",
  ledgerName: "Kontobezeichnung",
  creatingLedger: "Wird angelegt…",
  createLedgerAction: "Anlegen und verwenden",
  cancel: "Abbrechen",
  authorizeHint:
    "Die Seite deiner Bank öffnet sich in diesem Tab. Sobald du den Lesezugriff freigibst und hierher zurückkommst, startet der Import automatisch.",
  accountNumber: "Konto {{ordinal}}",
  accountTypes: {
    current: "Girokonto",
    savings: "Sparkonto",
    card: "Kartenkonto",
    loan: "Darlehenskonto",
  },
};
