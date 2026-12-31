import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    assets: "Immobilisations",
    taxPlan: "Amortissement fiscal",
  },
  method: {
    STRAIGHT_LINE: "Linéaire",
    ACCELERATED: "Accéléré (SK §28)",
  },
  group: {
    GROUP_0: "Groupe 0 (2 ans)",
    GROUP_1: "Groupe 1 (4 ans)",
    GROUP_2: "Groupe 2 (6 ans)",
    GROUP_3: "Groupe 3 (8 ans)",
    GROUP_4: "Groupe 4 (12 ans)",
    GROUP_5: "Groupe 5 (20 ans)",
    GROUP_6: "Groupe 6 (40 ans)",
    CUSTOM: "Durée personnalisée",
  },
  country: {
    SK: "Slovaquie (Loi 595/2003)",
    DE: "Allemagne (EStG / AfA)",
    AT: "Autriche (EStG)",
    XX: "Linéaire générique",
  },
  bookSource: {
    POSTED: "Amortissement comptabilisé",
    BOOK_PLAN: "Plan comptable",
    NONE: "Aucun amortissement comptable",
  },
  adjustment: {
    ADD_BACK: "Réintégration fiscale",
    DEDUCTION: "Déduction fiscale",
    NEUTRAL: "Aucune différence",
  },
  status: {
    DRAFT_NEEDS_ACCOUNTANT_REVIEW: "Brouillon — validation comptable requise",
    ACTIVE: "Actif",
    INTERRUPTED: "Suspendu",
    UNCONFIGURED: "Non configuré",
  },
  fields: {
    companyId: "Entreprise",
    assetId: "Immobilisation",
    fiscalYear: "Exercice fiscal",
    countryProfile: "Profil pays",
    taxGroup: "Groupe fiscal",
    usefulLifeYears: "Durée d'utilité (ans)",
    taxMethod: "Méthode fiscale",
    taxCostBasisCents: "Base fiscale (centimes)",
    taxStartYear: "Année de début",
    taxStartMonth: "Mois de début (1–12)",
    interruptedYears: "Années suspendues",
    notes: "Notes",
    verificationStatus: "Statut de vérification",
    disclaimer: "Mention légale",
    reconciliationSummary: "Résumé du rapprochement",
    assets: "Immobilisations",
    schedule: "Plan fiscal",
    taxCostBasis: "Base fiscale",
  },
  placeholders: {
    interruptedYears: "Années séparées par des virgules (ex. 2027, 2028)",
    notes: "Justificatif de classification ou note de révision",
  },
  list: {
    title: "Amortissement fiscal et rapprochement comptable / fiscal",
    titleShort: "Amortissement fiscal",
    description:
      "Plans d'amortissement fiscal par pays, suspensions légales et rapprochement annuel.",
    success: "Plans d'amortissement fiscal chargés",
    back: "Retour",
    configureAction: "Configurer le profil fiscal",
    lifecycleAction: "Écritures de cycle de vie",
    disclaimerTitle: "Validation du comptable requise",
    reconciliationTitle: "Rapprochement annuel comptable / fiscal",
    scheduleTitle: "Plan d'amortissement fiscal annuel",
    selectAssetPrompt:
      "Sélectionnez une immobilisation pour consulter son plan fiscal annuel.",
    emptyTitle: "Aucune immobilisation dans cette entreprise",
    emptyDescription:
      "Créez d'abord des immobilisations, puis configurez leurs profils fiscaux.",
    noProfileYet: "Aucun profil fiscal configuré pour cette immobilisation.",
    metrics: {
      totalBook: "Amortissement comptable",
      totalTax: "Amortissement fiscal",
      netDelta: "Écart comptable − fiscal",
      configured: "Immobilisations avec plan fiscal",
      allAssets: "Actifs au total : {{count}}",
    },
    columns: {
      asset: "Immobilisation",
      profile: "Groupe & méthode",
      bookCharge: "Comptable",
      taxCharge: "Fiscal",
      delta: "Écart C − F",
      adjustment: "Impact fiscal",
      actions: "Actions",
    },
    scheduleColumns: {
      year: "Année",
      activeYear: "Année active",
      openingValue: "Valeur d'ouverture",
      improvement: "Amélioration tech.",
      taxCharge: "Dotation fiscale",
      accumulated: "Cumul",
      closingValue: "Valeur nette",
      status: "Statut",
    },
  },
  configure: {
    title: "Configurer le profil fiscal d'immobilisation",
    titleShort: "Profil fiscal",
    description:
      "Définissez le groupe fiscal, la méthode, la base amortissable, la période de début et les suspensions.",
    success: "Profil fiscal enregistré",
    submitAction: "Enregistrer le profil fiscal",
    viewListAction: "Voir le rapprochement",
    previewTitle: "Aperçu déterministe du plan",
    savedTitle: "Profil fiscal enregistré",
    interruptedYearsHelp:
      "Années de suspension séparées par des virgules (l'année 1 ne peut pas être suspendue).",
  },
  errors: {
    validation: {
      title: "Profil fiscal invalide",
      description:
        "Vérifiez le profil pays, le groupe, la méthode, la date de début et les suspensions.",
    },
    unauthorized: {
      title: "Connexion requise",
      description:
        "Connectez-vous pour consulter ou configurer les plans fiscaux.",
    },
    forbidden: {
      title: "Accès refusé",
      description:
        "Le rôle comptable est requis pour configurer les profils fiscaux.",
    },
    notFound: {
      title: "Immobilisation introuvable",
      description:
        "L'immobilisation sélectionnée est introuvable dans cette entreprise.",
    },
    conflict: {
      title: "Conflit de configuration",
      description: "Impossible de mettre à jour le profil fiscal.",
    },
    server: {
      title: "Erreur du plan fiscal",
      description:
        "Impossible de calculer ou d'enregistrer le plan d'amortissement fiscal.",
    },
    network: {
      title: "Erreur réseau",
      description: "Impossible de joindre le serveur. Veuillez réessayer.",
    },
    unknown: {
      title: "Erreur inattendue",
      description: "Une erreur inattendue est survenue.",
    },
    unsavedChanges: {
      title: "Modifications non enregistrées",
      description: "Vous avez des modifications non enregistrées.",
    },
    invalidCostBasis: "Saisissez un montant supérieur à 0.",
    invalidStartYear: "L'année de début doit être comprise entre 1900 et 2999.",
    invalidStartMonth: "Le mois de début doit être compris entre 1 et 12.",
    invalidUsefulLife:
      "La durée d'utilité doit être un entier entre 1 et 100 ans.",
    statutoryLifeMismatch:
      "La durée d'utilité doit correspondre au groupe fiscal slovaque.",
    acceleratedNotEligible:
      "L'amortissement accéléré est autorisé uniquement pour les groupes slovaques 2 et 3 (Loi 595/2003 §28).",
    interruptionYearOneForbidden:
      "L'amortissement fiscal ne peut pas être suspendu la première année.",
    interruptionBeforeStart:
      "Les années suspendues ne peuvent pas précéder l'année de début.",
    invalidInterruptedYear:
      "Les années suspendues doivent être des années civiles valides.",
  },
};
