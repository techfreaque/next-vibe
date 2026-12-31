import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Mon utilisation par fournisseur",
  description:
    "Seulement ce que vous avez lancé vous-même. L’usage de tous se trouve dans Utilisation et coûts.",
  provider: "Fournisseur",
  paidWith: "Payé avec",
  runs: "Requêtes",
  cost: "Coût",
  costNote:
    "Indiqué par le fournisseur, sinon estimé. Un abonnement ne coûte rien par requête.",
  listValue: "Valeur au tarif public en USD",
  reported: "Coût déclaré en USD",
  estimated: "Coût estimé en USD",
  remoteCost: "Débit du portefeuille distant en USD",
  missingCash: "Écritures sans coût connu",
  missingValue: "Écritures sans valeur au tarif public",
  loading: "Chargement de l’utilisation par source",
  empty: "Aucune utilisation de l’IA sur cette période",
  unavailable: "Indisponible",
  noProvider: "Fournisseur non enregistré",
  apiKey: "Clé API",
  subscription: "Abonnement",
  remoteSource: "Portefeuille distant",
  failed: "Impossible de charger l’utilisation par source",
  forbidden: "Ce rapport est réservé aux administrateurs de l’instance locale",
  settings: "Règles pour vos abonnements",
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
