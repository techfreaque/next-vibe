import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Eigene Nutzung je Anbieter",
  description:
    "Nur, was du selbst ausgeführt hast. Was alle genutzt haben, steht unter „Nutzung und Kosten“.",
  provider: "Anbieter",
  paidWith: "Bezahlt über",
  runs: "Anfragen",
  cost: "Kosten",
  costNote:
    "Vom Anbieter gemeldet, sonst geschätzt. Ein Abo kostet nichts pro Anfrage.",
  listValue: "Listenwert in USD",
  reported: "Gemeldete Kosten in USD",
  estimated: "Geschätzte Kosten in USD",
  remoteCost: "Abbuchung vom entfernten Guthaben in USD",
  missingCash: "Buchungen ohne Kostenangabe",
  missingValue: "Buchungen ohne Listenwert",
  loading: "Nutzungsdaten werden geladen",
  empty: "Keine KI-Nutzung in diesem Zeitraum",
  unavailable: "Nicht verfügbar",
  noProvider: "Anbieter nicht gespeichert",
  apiKey: "API-Schlüssel",
  subscription: "Abonnement",
  remoteSource: "Entferntes Guthaben",
  failed: "Nutzungsdaten konnten nicht geladen werden",
  forbidden: "Dieser Bericht ist lokalen Instanzadministratoren vorbehalten",
  settings: "Regeln für eigene Abos",
  footerVia: "über {{source}}",
  footerCost: "Kosten {{amount}}",
  footerValue: "Listenwert {{amount}}",
  footerNoLocalCharge: "Keine lokalen Credits abgebucht",
  footerObservedWeek:
    "{{percent}} des Wochenkontingents im gesamten Konto verbraucht",
  footerQuotaUnavailable: "Wochenverbrauch nicht verfügbar",
  footerSubscription: "{{provider}}-Abo",
  footerApiKey: "API-Schlüssel für {{provider}}",
  footerRemoteWallet: "Guthaben auf {{instance}}",
};
