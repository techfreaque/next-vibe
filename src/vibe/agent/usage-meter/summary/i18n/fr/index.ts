import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Utilisation par source",
  description:
    "Exécutions du propriétaire comptabilisées sur les sept derniers jours.",
  runs: "Exécutions",
  listValue: "Valeur au tarif public en USD",
  reported: "Coût déclaré en USD",
  estimated: "Coût estimé en USD",
  remoteCost: "Débit du portefeuille distant en USD",
  missingCash: "Écritures sans coût connu",
  missingValue: "Écritures sans valeur au tarif public",
  loading: "Chargement de l’utilisation par source",
  empty: "Aucune exécution du propriétaire sur les sept derniers jours",
  unavailable: "Indisponible",
  apiKey: "Clé API",
  subscription: "Abonnement",
  remoteSource: "Portefeuille distant",
  failed: "Impossible de charger l’utilisation par source",
  forbidden: "Ce rapport est réservé aux administrateurs de l’instance locale",
  settings: "Réglages des sources",
  footerVia: "via {{source}}",
  footerCost: "coût {{amount}}",
  footerValue: "valeur {{amount}}",
  footerNoLocalCharge: "Aucun crédit local débité",
  footerObservedWeek:
    "{{percent}} du quota hebdomadaire consommé sur le compte",
  footerQuotaUnavailable: "consommation hebdomadaire indisponible",
  footerSubscription: "l’abonnement {{provider}}",
  footerApiKey: "la clé API {{provider}}",
  footerRemoteWallet: "le portefeuille sur {{instance}}",
};
