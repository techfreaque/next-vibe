import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    accounting: "Comptabilité",
    reports: "Rapports",
    costs: "Coûts",
  },
  enums: {
    costBehavior: {
      variable: "Coût variable",
      fixed: "Coût fixe",
      excluded: "Exclu",
    },
    costClass: {
      direct: "Coût direct",
      indirect: "Frais généraux",
    },
    choice: {
      automatic: "Automatique (selon le type de compte)",
    },
    role: {
      revenue: "Chiffre d'affaires",
    },
    status: {
      reached: "Seuil de rentabilité atteint",
      notReached: "Sous le seuil de rentabilité",
      noContribution:
        "Les coûts variables absorbent tout le chiffre d'affaires",
      noRevenue: "Aucun chiffre d'affaires sur cette période",
    },
  },
  report: {
    title: "Seuil de rentabilité et marge sur coûts variables",
    titleShort: "Seuil de rentabilité",
    description:
      "Le chiffre d'affaires qui couvre vos coûts fixes, ce que rapporte chaque vente et votre écart au-dessus ou en dessous de ce seuil.",
    submit: "Calculer",
    success: "Seuil de rentabilité calculé",
    suggestedNote:
      "{{count}} comptes suivent la classification automatique. Vérifiez-les pour que les chiffres reflètent vos coûts réels.",
    noMovements: "Aucune écriture de produits ou de charges sur cette période.",
    accountsTitle: "Comptes de la période",
    automatic: "automatique",
  },
  classify: {
    title: "Classer un compte de charges",
    titleShort: "Classer un coût",
    description:
      "Indiquez si un compte est un coût variable, fixe ou exclu du seuil de rentabilité, et s'il s'agit d'un coût direct ou de frais généraux.",
    submit: "Enregistrer la classification",
    success: "Classification enregistrée",
    revenueRule:
      "Un compte de produits est compté ou exclu, sans nature de coût.",
  },
  fields: {
    currencyPlaceholder: "Devise de l'entreprise",
    moreOptions: "Plus d'options",
    companyId: "Société",
    from: "Du",
    to: "Au",
    currency: "Devise",
    currencyHelp: "Laisser vide pour la devise de la société.",
    dimensionId: "Centre de coûts ou projet",
    dimensionHelp:
      "Seulement les écritures affectées à cet axe, pondérées par leur part.",
    unitsSold: "Unités vendues",
    unitsSoldHelp:
      "Facultatif. Ajoute le chiffre d'affaires, le coût variable et la marge par unité, ainsi que le seuil en unités.",
    accountId: "Compte",
    costBehavior: "Comportement du coût",
    costBehaviorHelp:
      "Les coûts variables suivent les ventes (marchandises, transport, frais de paiement). Les coûts fixes restent (loyer, salaires, logiciels). Exclu : hors exploitation, comme l'impôt sur les bénéfices.",
    costClass: "Nature du coût",
    costClassHelp:
      "Un coût direct se rattache à un produit ou une commande. Les frais généraux font tourner l'entreprise.",
    reportCompanyName: "Société",
    reportCurrency: "Devise",
    fromResponse: "Du",
    toResponse: "Au",
    revenue: "Chiffre d'affaires",
    variableCosts: "Coûts variables",
    contributionMargin: "Marge sur coûts variables",
    contributionMarginPercent: "Taux de marge sur coûts variables",
    fixedCosts: "Coûts fixes",
    operatingResult: "Résultat d'exploitation",
    breakEvenRevenue: "Chiffre d'affaires au seuil",
    marginOfSafety: "Marge de sécurité",
    marginOfSafetyPercent: "Marge de sécurité en % du CA",
    status: "Statut",
    directCosts: "Coûts directs",
    indirectCosts: "Frais généraux",
    excludedNet: "Exclu (net)",
    unclassifiedAccounts: "Comptes en automatique",
    perUnit: "Par unité",
    revenuePerUnit: "CA par unité",
    variableCostPerUnit: "Coût variable par unité",
    contributionPerUnit: "Marge par unité",
    breakEvenUnits: "Seuil en unités",
    accounts: "Comptes",
    code: "Numéro",
    name: "Compte",
    role: "Traité comme",
    amount: "Montant",
    account: "Compte",
  },
  errors: {
    validation: {
      title: "Vérifiez la saisie",
      description: "Certaines valeurs manquent ou sont invalides.",
    },
    network: {
      title: "Problème de connexion",
      description: "La requête n'a pas atteint le serveur. Réessayez.",
    },
    unauthorized: {
      title: "Connexion requise",
      description: "Connectez-vous pour utiliser la comptabilité.",
    },
    forbidden: {
      title: "Accès refusé",
      description: "Votre rôle dans cette société ne le permet pas.",
    },
    notFound: {
      title: "Introuvable",
      description: "Cette société, ce compte ou cet axe n'existe pas ici.",
    },
    server: {
      title: "Erreur serveur",
      description: "Le calcul a échoué. Réessayez plus tard.",
    },
    unknown: {
      title: "Erreur inattendue",
      description: "Un problème est survenu. Réessayez.",
    },
    unsavedChanges: {
      title: "Modifications non enregistrées",
      description: "Enregistrez ou annulez d'abord vos modifications.",
    },
    conflict: {
      title: "Devises mélangées",
      description:
        "Écritures en plusieurs devises sans valeur en devise de la société. Choisissez une devise.",
    },
    invalidRange: "La date de fin précède la date de début.",
    selectCompany: "Choisissez une société.",
  },
};
