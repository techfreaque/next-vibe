import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  mailNext: {
    review: "Vérifiez le risque du paiement",
    reason: "Ouvrez l’historique de paiement et examinez le motif signalé.",
    none: "Aucune intervention requise.",
  },
  category: "Notifications ops",
  template: {
    subscription: {
      name: "Nouvel abonnement (ops)",
      description:
        "Mail ops pour les abonnements nouveaux, de retour, migrés ou modifiés, avec source et revenus.",
    },
    pack: {
      name: "Achat de pack de crédits (ops)",
      description:
        "Mail ops pour chaque vente de pack avec source et revenu cumulé.",
    },
  },
  title: {
    subscriptionNew: "Nouvel abonnement",
    subscriptionReturning: "Abonné de retour",
    subscriptionRenewal: "Abonnement renouvelé",
    subscriptionRefused: "Renouvellement refusé",
    subscriptionRecovered: "Renouvellement finalement payé",
    subscriptionLost: "Renouvellement perdu",
    subscriptionSwitch: "Abonnement migré vers un autre prestataire",
    subscriptionChange: "Changement de formule",
    pack: "Pack de crédits vendu",
  },
  subject: {
    purchaseCluster:
      "Série de paiements potentiellement frauduleux : {{payments}} paiements, {{names}} noms",
    subscriptionNew:
      "Nouvel abo: {{offer}} {{amount}} via {{provider}} | {{source}} -> {{landing}} | {{country}}",
    subscriptionReturning:
      "Retour abo: {{offer}} {{amount}} via {{provider}} | {{source}} -> {{landing}} | {{country}}",
    subscriptionRenewal:
      "Renouvellement : {{offer}} {{amount}}, {{period}} | {{account}}",
    subscriptionRefused:
      "Renouvellement refusé: {{offer}} {{amount}}, {{period}} | {{account}}",
    subscriptionRecovered:
      "Renouvellement finalement payé: {{offer}} {{amount}}, {{period}} | {{account}}",
    subscriptionLost:
      "Renouvellement perdu: {{offer}} {{amount}}, {{period}} | {{account}}",
    subscriptionSwitch:
      "Migration: {{offer}} {{previous}} -> {{provider}} {{amount}} | {{country}}",
    subscriptionChange:
      "Changement de formule: {{previous}} -> {{offer}} via {{provider}} | {{country}}",
    pack: "Pack: {{offer}} {{amount}} via {{provider}} | {{source}} -> {{landing}} | {{country}}",
  },
  refusal: {
    subscriptionRefused: "Rien à faire. Payable jusqu'au {{date}}.",
    subscriptionRecovered:
      "Finalement payé. Il était payable jusqu'au {{date}}.",
    subscriptionLost: "Perdu. Il était payable jusqu'au {{date}}.",
    text: "Premier refus le {{date}}. Motif de la banque : {{reason}}",
  },
  reason: {
    funds: "solde insuffisant ou plafond de la carte dépassé",
    bankDeclined: "la banque a refusé sans donner de motif",
    notAllowed: "la carte n'autorise pas ce paiement",
    security: "bloqué pour risque de sécurité",
    cardDetails: "données de carte erronées ou expirées",
    verificationFailed: "la confirmation auprès de la banque a échoué",
    verificationExpired: "la confirmation auprès de la banque a expiré",
    reviewVoided:
      "un contrôle de risque, le nôtre ou celui du prestataire, l'a arrêté",
    other: "autre motif",
    none: "aucun motif indiqué",
  },
  preview: "{{source}} -> {{landing}}",
  cardholderAttempts: {
    heading: "Titulaires par tentative de paiement",
    failed: "Refusé",
    open: "En cours",
    paid: "Payé",
    refunded: "Remboursé",
  },
  section: {
    who: "Qui",
    source: "D'où il vient",
    value: "Valeur",
    risk: "Risque",
  },
  row: {
    user: "Utilisateur",
    offer: "Acheté",
    payment: "Paiement",
    previous: "Avant",
    firstSource: "Premier contact",
    landing: "Page d'arrivée",
    referrer: "Référent",
    lastCampaign: "Dernier contact de campagne",
    lastPage: "Dernière page avant paiement",
    signupPath: "Inscription",
    localeCountry: "Langue / pays",
    device: "Appareil",
    timeline: "Chronologie",
    purchases: "Achats précédents",
    revenue: "Revenu cumulé",
    usedLastMonth: "Crédits utilisés le mois dernier",
    nextRenewal: "Prochain renouvellement",
    usedSinceRefusal: "Crédits utilisés depuis le refus",
    balance: "Solde de crédits",
    balanceAfterPurchase: "Solde de crédits après l’achat",
    firstModel: "Premier modèle",
    topModel: "Modèle le plus utilisé",
    abuse: "Signaux",
    admin: "Admin",
  },
  value: {
    month: "mois {{number}}",
    year: "année {{number}}",
    endsOn: "se termine le {{date}}",
    partialPayment: "paiement partiel",
    signupAt: "inscription {{date}}",
    paymentVia: "{{amount}} via {{provider}}",
    none: "aucun",
    unknown: "inconnu",
    noLanding: {
      api: "inscription par API ou script, sans visite navigateur",
      noVisit: "aucune visite navigateur enregistrée",
      noLead: "aucun lead lié",
    },
    direct: "Direct",
    firstVisit: "première visite {{date}}",
    signup: "inscription +{{duration}}",
    payment: "paiement +{{duration}}",
    purchases: "{{count}} avant celui-ci",
    topModel: "{{model}} ({{credits}} crédits)",
    openUser: "Ouvrir l'utilisateur",
    openBilling: "Facturation",
  },
  sourceKind: {
    search: "moteur de recherche",
    ai: "assistant IA",
    referral: "code de parrainage",
    campaign: "campagne",
    website: "site web",
    direct: "direct",
  },
  abuse: {
    disposable: "domaine e-mail jetable",
    sharedNetwork: "partage un réseau avec {{count}} autres comptes",
    hosting: "réseau d'hébergement / VPN (ASN {{asn}})",
  },
  footer: "Mail ops interne. Aucune adresse IP, e-mail masqué.",
};
