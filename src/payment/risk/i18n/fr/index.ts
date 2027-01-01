import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Risque de paiement",
  whopScore: "Score de risque Whop : {{score}}",
  threeDsUnverified: "3D Secure non confirmé",
  countryMismatch: "Pays de facturation différent",
  crossContinent:
    "Adresse de facturation et acheteur sur des continents différents",
  avsFailed: "Le processeur n’a pas pu vérifier le code postal de facturation",
  avsStreetFailed:
    "La rue ne correspond pas à l’adresse de facturation (souvent une simple graphie)",
  addressMismatch: "Adresse de facturation américaine incohérente",
  rapidLadder: "Achats rapprochés après l’inscription",
  lowUsage: "Peu de crédits utilisés avant le changement d’offre ({{credits}})",
  assessmentScore: "Risque de paiement {{score}}/100",
  attemptActivity: {
    attemptWindow: "Blocages et refus dans les {{minutes}} min précédentes",
    identityWindow: "Cartes et comptes sur {{days}} jours",
    processorBlockedAttempts: "Blocages du prestataire de paiement",
    hardFraudDeclines: "Refus définitifs pour suspicion de fraude",
    softDeclines: "Refus temporaires",
    cardProblemDeclines: "Refus dus à un problème de carte",
    otherDeclines: "Autres refus",
    recentCardCount: "Cartes distinctes",
    recentWhopAccountCount: "Profils Whop associés",
    differentCardholderNames:
      "Noms de titulaires différents sur des cartes distinctes",
    yes: "Oui",
    no: "Non",
  },
  level: {
    low: "Risque faible",
    highUnclear: "Risque élevé, cas incertain",
    clear: "Risque manifeste",
  },
  action: {
    none: "Aucune action",
    identityReview: "Vérification d’identité requise",
    refundReview: "Remboursement à examiner",
    refunded: "Remboursement préventif effectué",
    refundFailed: "Échec du remboursement préventif",
  },
  signal: {
    scriptSignup: "L’inscription présente des signes d’automatisation",
    scriptCardAbuse:
      "Inscription automatisée depuis un réseau d’hébergement avec plusieurs cartes et un risque élevé selon Whop",
    cardholderNameMismatch: "Le nom du titulaire de la carte doit être vérifié",
    sameAmountAfterInsufficientFunds:
      "Même montant payé après un refus pour fonds insuffisants : le risque diminue",
    lowerAfterInsufficientFunds:
      "Montant inférieur après un refus pour fonds insuffisants : le risque augmente",
    rapidCards: "Plusieurs cartes différentes utilisées en peu de temps",
    purchaseCluster:
      "Plusieurs titulaires de carte lors de tentatives rapprochées de paiement d’abonnements coûteux",
    processor: "Risque selon le prestataire",
    threeDs: "3D Secure non confirmé",
    paymentCountry: "Pays du paiement différent",
    disposableEmail: "Adresse e-mail jetable",
    newEmailDomain: "Domaine e-mail récemment vu sur le service",
    emailCountry: "Pays du domaine et de la carte différents",
    address: "Problème de vérification de l’adresse de facturation",
    addressStreet: "La rue de facturation ne correspond pas",
    billingName: "Nom de facturation inhabituel",
    ladder: "Achats rapprochés après l’inscription",
    lowUsage: "Peu de crédits utilisés avant l’achat",
    fastPayment: "Paiement peu après l’inscription",
    earlyUpsell:
      "Upgrade ou pack le premier jour, vérification de carte échouée",
    repeatedPayments: "Plusieurs paiements rapprochés",
    sameCardRecovered: "Paiement avec la même carte après un refus temporaire",
    paymentIdentities: "Plusieurs cartes ou comptes prestataire",
    cardNameChurn: "Même carte utilisée sous des noms différents",
    cardTesting: "Test de cartes : tentatives échouées sous plusieurs noms",
    sharedCardRing:
      "Une carte avec plusieurs noms saisis ou pays de facturation sur des comptes liés",
    changingBuyer:
      "Un compte a saisi en quelques minutes plusieurs adresses sous des noms ou pays différents",
    stolenCardRun:
      "Plusieurs cartes en quelques minutes après un refus pour fraude, sans 3D Secure et depuis un autre pays",
    whopProfileNames: "Noms différents sur les comptes Whop de l’acheteur",
    processorBlocks: "Paiements bloqués par le prestataire",
    relatedAccounts: "Comptes liés",
    priorRefunds: "Remboursements antérieurs",
    priorDisputes: "Litiges antérieurs",
    confirmedFraud: "Rétrofacturations antérieures pour fraude",
    packUnusedSubscription:
      "Pack de crédits sur un nouvel abonnement presque inutilisé",
    stolenCard:
      "Carte, adresse de facturation et IP dans trois pays, sans 3D Secure",
    foreignCardNewAccount:
      "Carte d’un autre pays que l’adresse de facturation, compte récent, sans 3D Secure",
    missingEvidence: "Données de risque de paiement manquantes",
  },
};
