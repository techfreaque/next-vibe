import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Zahlungsrisiko",
  whopScore: "Whop-Risikowert {{score}}",
  threeDsUnverified: "3-D Secure nicht bestätigt",
  countryMismatch: "Abweichendes Rechnungsland",
  crossContinent:
    "Rechnungsadresse und Käuferstandort liegen auf verschiedenen Kontinenten",
  avsFailed:
    "Zahlungsdienstleister konnte die Postleitzahl der Rechnungsadresse nicht bestätigen",
  avsStreetFailed:
    "Straße stimmt nicht mit der Rechnungsadresse überein (oft nur Schreibweise)",
  addressMismatch: "Widersprüchliche US-Rechnungsadresse",
  rapidLadder: "Schnelle Abfolge von Käufen nach der Anmeldung",
  lowUsage: "Kaum Nutzung vor Tarifwechsel ({{credits}} Credits)",
  assessmentScore: "Zahlungsrisiko {{score}}/100",
  attemptActivity: {
    attemptWindow: "Sperren und Ablehnungen in den letzten {{minutes}} Min.",
    identityWindow: "Karten und Konten im Zeitraum von {{days}} Tagen",
    processorBlockedAttempts: "Vom Zahlungsdienstleister blockiert",
    hardFraudDeclines: "Endgültige Ablehnungen wegen Betrugsverdachts",
    softDeclines: "Vorläufige Ablehnungen",
    cardProblemDeclines: "Ablehnungen wegen Kartenproblemen",
    otherDeclines: "Sonstige Ablehnungen",
    recentCardCount: "Verschiedene Karten",
    recentWhopAccountCount: "Zugehörige Whop-Profile",
    differentCardholderNames:
      "Unterschiedliche Karteninhabernamen auf verschiedenen Karten",
    yes: "Ja",
    no: "Nein",
  },
  level: {
    low: "Geringes Risiko",
    highUnclear: "Hohes Risiko, unklar",
    clear: "Klares Risiko",
  },
  action: {
    none: "Keine Maßnahme",
    identityReview: "Identitätsprüfung erforderlich",
    refundReview: "Rückerstattung zur Prüfung",
    refunded: "Vorsorglich erstattet",
    refundFailed: "Vorsorgliche Rückerstattung fehlgeschlagen",
  },
  signal: {
    scriptSignup: "Hinweise auf eine automatisierte Registrierung",
    scriptCardAbuse:
      "Automatisierte Registrierung über ein Hostingnetz mit mehreren Karten und erhöhtem Whop-Risiko",
    cardholderNameMismatch: "Name des Karteninhabers muss geprüft werden",
    sameAmountAfterInsufficientFunds:
      "Gleicher Betrag nach Ablehnung wegen fehlender Deckung bezahlt: senkt das Risiko",
    lowerAfterInsufficientFunds:
      "Niedrigerer Betrag nach Ablehnung wegen fehlender Deckung: erhöht das Risiko",
    rapidCards: "Mehrere verschiedene Karten in kurzer Zeit verwendet",
    purchaseCluster:
      "Mehrere Karteninhabernamen bei teuren Abo-Zahlungsversuchen in kurzer Zeit",
    processor: "Risikobewertung des Zahlungsdienstes",
    threeDs: "3-D Secure nicht bestätigt",
    paymentCountry: "Abweichendes Zahlungsland",
    disposableEmail: "Wegwerf-E-Mail",
    newEmailDomain: "E-Mail-Domain hier erstmals kürzlich gesehen",
    emailCountry: "E-Mail- und Kartenland weichen ab",
    address: "Auffälligkeit bei der Adressprüfung",
    addressStreet: "Straße der Rechnungsadresse weicht ab",
    billingName: "Auffälliger Name auf der Rechnung",
    ladder: "Schnelle Abfolge von Käufen nach der Anmeldung",
    lowUsage: "Kaum Credits vor dem Kauf verbraucht",
    fastPayment: "Zahlung direkt nach Registrierung",
    earlyUpsell:
      "Upgrade oder Paket am ersten Tag, Kartenprüfung fehlgeschlagen",
    repeatedPayments: "Mehrere Zahlungen kurz hintereinander",
    sameCardRecovered:
      "Zahlung nach weicher Ablehnung mit derselben Karte erfolgreich",
    paymentIdentities: "Mehrere Karten oder Anbieterkonten",
    cardNameChurn: "Dieselbe Karte unter verschiedenen Namen",
    cardTesting: "Kartentest: fehlgeschlagene Versuche unter mehreren Namen",
    sharedCardRing:
      "Eine Karte mit mehreren eingegebenen Namen oder Rechnungsländern auf verbundenen Konten",
    changingBuyer:
      "Ein Konto gab binnen Minuten mehrere Adressen unter verschiedenen Namen oder Ländern an",
    stolenCardRun:
      "Mehrere Karten in wenigen Minuten nach einer Ablehnung wegen Betrugs, ohne 3D Secure aus dem Ausland",
    whopProfileNames: "Unterschiedliche Namen in den Whop-Konten des Käufers",
    processorBlocks: "Sperren durch den Zahlungsdienst",
    relatedAccounts: "Verknüpfte Konten",
    priorRefunds: "Frühere Rückerstattungen",
    priorDisputes: "Frühere Zahlungsanfechtungen",
    confirmedFraud: "Frühere Rückbuchungen wegen Betrugs",
    packUnusedSubscription: "Credit-Paket zu einem kaum genutzten neuen Abo",
    stolenCard:
      "Karte, Rechnungsadresse und IP aus drei Ländern, ohne 3D Secure",
    foreignCardNewAccount:
      "Karte aus einem anderen Land als die Rechnungsadresse, neues Konto, ohne 3D Secure",
    missingEvidence: "Zahlungsrisikodaten fehlen",
  },
};
