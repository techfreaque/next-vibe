import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    forecastDays: "Trésorerie jour par jour",
    reserveStatus: "État de la réserve de trésorerie",
  },
  enums: {
    state: {
      ok: "La réserve tient",
      tight: "La réserve cède sur la période",
      short: "Sous la réserve aujourd'hui",
    },
  },
  tags: {
    cash: "trésorerie",
    reserve: "réserve de trésorerie",
  },
  reserve: {
    title: "Trésorerie minimale",
    titleShort: "Réserve de trésorerie",
    description:
      "Combien d'argent doit rester en banque, et si les factures que vous comptez payer en laissent assez. Calculé à partir de vos soldes bancaires, de vos charges courantes moyennes et du plan de paiement.",
    success: "Réserve de trésorerie calculée",
    show: "Calculer",
    editPolicy: "Modifier la règle",
    openPlan: "Ouvrir le plan de paiement",
    ok: "Vous pouvez dépenser {{free}} jusqu'au {{date}} sans entamer la réserve.",
    tight:
      "Le {{date}}, le solde passe sous la réserve. Point bas : {{lowest}}. Décalez ou bloquez des factures dans le plan de paiement.",
    short:
      "La banque affiche {{cash}}, la réserve exige {{required}}. Bloquez des factures ou faites rentrer de la trésorerie.",
    defaultPolicyTitle: "Règle standard",
    defaultPolicy:
      "Un mois de charges courantes, 10 % de marge sur les factures prévues, créances clients non prises en compte. Adaptez la règle à votre activité.",
    costBasis:
      "{{amount}} par mois ({{months}} derniers mois), réserve de {{reserveMonths}} mois",
    withBuffer: "{{amount}}, marge comprise {{buffered}}",
    counted: "{{amount}} à encaisser, dont {{counted}} retenus",
    excluded:
      "Les factures en {{currencies}} ne sont pas prises en compte. Seule la devise de l'entreprise compte.",
    belowReserve: "sous la réserve",
  },
  policy: {
    title: "Règle de réserve de trésorerie",
    titleShort: "Règle",
    description:
      "Combien de trésorerie l'entreprise garde en filet de sécurité. On retient le plus élevé entre le montant plancher et les mois de charges courantes.",
    success: "Règle enregistrée",
    submit: "Enregistrer la règle",
    saved:
      "{{months}} mois de charges courantes, au moins {{minimum}}, prévision sur {{days}} jours.",
    reserveSection: "Réserve",
    horizonSection: "Prévision",
  },
  fields: {
    companyId: "Entreprise",
    currency: "Devise",
    horizonEnd: "Prévision jusqu'au",
    policy: "Règle",
    state: "État",
    cash: "Banque et caisse aujourd'hui",
    cashAccounts: "Comptes de banque et de caisse",
    monthlyCosts: "Charges courantes",
    costMonths: "Charges courantes par mois",
    requiredReserve: "Réserve requise",
    plannedPayments: "Paiements de factures prévus",
    plannedPaymentsBuffered: "Paiements prévus avec marge",
    heldBills: "Factures bloquées (non comptées)",
    receivablesDue: "Factures clients échues",
    receivablesCounted: "Encaissements clients retenus",
    projectedCash: "Trésorerie en fin de période",
    lowestBalance: "Solde le plus bas",
    lowestDate: "Point bas le",
    headroom: "Marge de manœuvre",
    freeCash: "Disponible",
    breachDate: "Sous la réserve le",
    days: "Jour par jour",
    excludedCurrencies: "Autres devises",
    date: "Date",
    outflow: "Sorties",
    inflow: "Entrées",
    balance: "Solde",
    account: "Compte",
    reserveMonths: "Mois de charges courantes",
    reserveMonthsHint:
      "Combien de mois l'entreprise pourrait payer ses charges courantes sans aucune recette. En général 1 à 3.",
    minimumAmount: "Montant plancher",
    minimumAmountHint:
      "Ne jamais descendre en dessous, quelles que soient les charges.",
    horizonDays: "Jours de prévision",
    horizonDaysHint:
      "Jusqu'où le plan de paiement et les factures clients sont pris en compte.",
    outflowBufferPercent: "Marge sur les factures (%)",
    outflowBufferPercentHint:
      "Supplément sur les paiements prévus pour les coûts pas encore facturés.",
    receivablesPercent: "Encaissements clients retenus (%)",
    receivablesPercentHint:
      "Part des factures clients échues sur laquelle vous comptez. 0 signifie aucune.",
    averageMonths: "Mois pour la moyenne",
    averageMonthsHint:
      "Mois complets utilisés pour la moyenne des charges courantes.",
  },
  errors: {
    validation: {
      title: "Vérifiez votre saisie",
      description: "Certains champs manquent ou ne sont pas valides.",
    },
    network: {
      title: "Erreur réseau",
      description: "Le serveur est injoignable. Réessayez.",
    },
    unauthorized: {
      title: "Connexion requise",
      description: "Connectez-vous pour continuer.",
    },
    forbidden: {
      title: "Accès refusé",
      description:
        "Pour modifier la règle, il faut des droits de comptable, d'administrateur ou de propriétaire dans cette entreprise.",
    },
    notFound: {
      title: "Introuvable",
      description: "Cette entreprise n'existe pas.",
    },
    server: {
      title: "Un problème est survenu",
      description: "Le calcul a échoué. Réessayez.",
    },
    unknown: {
      title: "Erreur inattendue",
      description: "Une erreur inattendue s'est produite. Réessayez.",
    },
    unsavedChanges: {
      title: "Modifications non enregistrées",
      description: "Certaines modifications ne sont pas encore enregistrées.",
    },
    conflict: {
      title: "Impossible pour le moment",
      description: "Les données ont changé. Rechargez puis réessayez.",
    },
  },
};
