import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    tax: "impôts",
    vat: "TVA",
    advances: "acomptes d'impôt",
  },
  kind: {
    MOVABLE: "Bien meuble (machine, véhicule, équipement)",
    IMMOVABLE: "Bâtiment ou terrain",
  },
  frequency: {
    NONE: "Pas d'acomptes",
    QUARTERLY: "Trimestriel",
    MONTHLY: "Mensuel",
  },
  fields: {
    companyId: "Société",
    taxYear: "Année d'imposition",
    baseYear: "Année de référence",
    baseYearHelp:
      "Année du dernier impôt établi sur lequel reposent les acomptes. En général l'année précédente.",
    baseTax: "Impôt de l'année de référence",
    baseTaxHelp:
      "Impôt sur le revenu établi pour l'année de référence, avant déduction des acomptes versés.",
    taxableSupplies: "Chiffre d'affaires taxable",
    exemptSupplies: "Chiffre d'affaires exonéré sans droit à déduction",
    provisionalPercent: "Coefficient appliqué en cours d'année (%)",
    provisionalPercentHelp:
      "La part déductible appliquée dans vos déclarations cette année, en général le coefficient définitif de l'an dernier.",
    mixedInputVat: "TVA sur les frais à usage mixte",
    kind: "Type de bien",
    acquisitionYear: "Année de première utilisation",
    initialInputVat: "TVA payée à l'achat",
    initialDeductionPercent: "Part déduite à l'achat (%)",
    adjustmentYear: "Année à vérifier",
    currentDeductionPercent: "Part déductible cette année-là (%)",
    profileId: "Règles du pays",
    legalBasis: "Base légale",
    currency: "Devise",
    frequency: "Rythme de paiement",
    upliftPercent: "Majoration (%)",
    annualAdvance: "Acomptes de l'année",
    instalments: "Échéancier",
    number: "N°",
    dueDate: "Échéance",
    amount: "Montant",
    rawPercent: "Part exacte (%)",
    finalPercent: "Coefficient définitif (%)",
    provisionalDeduction: "Déduit en cours d'année",
    finalDeduction: "Déductible pour l'année",
    adjustment: "Régularisation",
    periodYears: "Période de régularisation (années)",
    yearNumber: "Année de la période",
    annualShare: "TVA par année",
    changePoints: "Variation (points de pourcentage)",
    calculatedAdjustment: "Régularisation calculée",
    belowMateriality: "Sous le seuil des petits montants",
    remainingYears: "Années encore à vérifier",
    year: "Année",
  },
  advances: {
    title: "Échéancier des acomptes d'impôt",
    titleShort: "Acomptes d'impôt",
    description:
      "Calcule à partir de l'impôt de l'an dernier la fréquence, le montant et l'échéance de vos acomptes.",
    success: "Échéancier calculé",
    calculate: "Calculer l'échéancier",
    noAdvances: "Aucun acompte dû : l'impôt reste sous le seuil des acomptes.",
  },
  coefficient: {
    title: "Coefficient de déduction de TVA",
    titleShort: "Coefficient de TVA",
    description:
      "Répartit la TVA sur les frais servant à des ventes taxables et exonérées, et montre la régularisation de fin d'année.",
    success: "Coefficient calculé",
    calculate: "Calculer le coefficient",
    deductMore:
      "Déduisez {{amount}} de TVA en plus dans la dernière déclaration de l'année.",
    payBack:
      "Reversez {{amount}} de TVA dans la dernière déclaration de l'année.",
    noChange: "Aucune régularisation de fin d'année.",
  },
  capitalGoods: {
    asset: "Immobilisation",
    assetHelp:
      "L’année de mise en service provient du registre des immobilisations.",
    openAsset: "Ouvrir l’immobilisation",
    removeAsset: "Effacer la sélection",
    title: "Régularisation de TVA sur immobilisations",
    titleShort: "TVA sur immobilisations",
    description:
      "Vérifie si la TVA déduite sur une machine, un véhicule ou un bâtiment doit être régularisée parce que son usage taxable a changé.",
    success: "Régularisation calculée",
    calculate: "Calculer la régularisation",
    outsidePeriod:
      "{{year}} est hors de la période de régularisation. Rien à régulariser cette année.",
    belowMateriality:
      "La régularisation de {{amount}} reste sous le seuil des petits montants et n'est pas comptabilisée.",
    deductMore: "Déduisez {{amount}} de TVA en plus pour {{year}}.",
    payBack: "Reversez {{amount}} de TVA pour {{year}}.",
    noChange: "Usage inchangé. Rien à régulariser pour {{year}}.",
  },
  draft: {
    title: "Brouillon pour votre conseiller fiscal",
    notice:
      "Ces chiffres suivent des règles provisoires pour votre pays. Faites-les vérifier par votre conseiller fiscal avant de déclarer ou de payer.",
  },
  errors: {
    assetNotFound:
      "Cette immobilisation ne figure pas dans le registre de l’entreprise.",
    assetFirstUseRequired:
      "Renseignez la date de mise en service pour inclure cette immobilisation dans le calcul.",
    firstUseYearRequired:
      "Indiquez l’année de première utilisation ou choisissez une immobilisation.",
    validation: {
      title: "Saisie invalide",
      description: "Vérifiez les champs et réessayez.",
    },
    unauthorized: {
      title: "Non connecté",
      description: "Connectez-vous pour utiliser les calculs fiscaux.",
    },
    forbidden: {
      title: "Accès refusé",
      description:
        "Vous n'avez pas accès aux calculs fiscaux de cette société.",
    },
    notFound: {
      title: "Introuvable",
      description: "Société introuvable.",
    },
    conflict: {
      title: "Conflit",
      description:
        "Les données ont changé entre-temps. Rechargez et réessayez.",
    },
    network: {
      title: "Erreur réseau",
      description: "Le serveur est injoignable. Réessayez.",
    },
    server: {
      title: "Erreur serveur",
      description: "Le calcul a échoué de façon inattendue.",
    },
    unknown: {
      title: "Erreur inattendue",
      description: "Une erreur inattendue est survenue.",
    },
    unsavedChanges: {
      title: "Modifications non enregistrées",
      description: "Enregistrez ou annulez vos modifications avant de quitter.",
    },
    notConfigured:
      "Ces calculs fiscaux ne sont pas encore configurés pour le pays de cette société.",
    notConfiguredCurrency:
      "Ces calculs fiscaux ne valent que pour les sociétés qui tiennent leurs comptes en {{currency}}.",
    noSupplies:
      "Saisissez un chiffre d'affaires taxable ou exonéré supérieur à zéro.",
    baseYearAfterTaxYear:
      "L'année de référence doit précéder l'année d'imposition.",
  },
};
