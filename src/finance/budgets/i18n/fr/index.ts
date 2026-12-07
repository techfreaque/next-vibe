import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    finance: "Finance",
    budgets: "Budgets",
    variance: "Écarts",
    planning: "Planification",
  },
  status: {
    DRAFT: "Brouillon",
    ACTIVE: "Actif",
    ARCHIVED: "Archivé",
  },
  accountType: {
    REVENUE: "Produit",
    EXPENSE: "Charge",
  },
  manageActions: {
    CREATE_BUDGET: "Créer un budget",
    UPDATE_BUDGET: "Modifier le budget",
    UPSERT_LINES: "Enregistrer les lignes mensuelles",
    SET_STATUS: "Changer le statut",
  },
  manage: {
    title: "Budgets annuels et mensuels",
    titleShort: "Budgets",
    description:
      "Définissez des budgets annuels et mensuels par compte comptable avec un périmètre optionnel de centre de coûts.",
    saveTitle: "Enregistrer le budget",
    saveTitleShort: "Enregistrer le budget",
    saveDescription:
      "Créez ou modifiez des budgets, lignes mensuelles et statuts de cycle de vie.",
    success: "Budgets chargés",
    saveSuccess: "Budget enregistré",
  },
  variance: {
    title: "Écarts budget vs. réalisé",
    titleShort: "Écarts budgétaires",
    description:
      "Comparez les objectifs budgétés au réalisé comptable, en mettant en évidence les dépassements de charges et retards de produits.",
    success: "Écarts budgétaires calculés",
  },
  fields: {
    companyId: "Entreprise",
    budgetId: "Budget",
    action: "Action",
    name: "Nom du budget",
    fiscalYear: "Exercice fiscal",
    currency: "Devise",
    status: "Statut",
    dimensionId: "Centre de coûts / axe",
    accountId: "Compte comptable",
    month: "Mois",
    budgetAmount: "Montant budgété",
    note: "Note",
    lines: "Lignes budgétaires",
    replaceAll: "Remplacer les lignes existantes",
    fromMonth: "Mois de début",
    toMonth: "Mois de fin",
    canWrite: "Peut modifier",
    budgets: "Budgets",
    totalBudgetRevenue: "Produits budgétés",
    totalActualRevenue: "Produits réalisés",
    revenueVariance: "Écart produits",
    totalBudgetExpenses: "Charges budgétées",
    totalActualExpenses: "Charges réalisées",
    expenseVariance: "Écart charges",
    budgetNetProfit: "Résultat budgété",
    actualNetProfit: "Résultat réalisé",
    netProfitVariance: "Écart résultat net",
    overBudgetCount: "Charges hors budget",
    underTargetCount: "Produits sous objectif",
    variance: "Écart",
    variancePercent: "Écart %",
    actualAmount: "Réalisé",
    monthlyTotals: "Synthèse mensuelle",
  },
  placeholders: {
    companyId: "Sélectionnez une entreprise",
    name: "ex. Budget d'exploitation 2026",
    currency: "EUR",
    note: "Hypothèse ou note facultative",
    budgetId: "Sélectionnez un budget",
  },
  widget: {
    back: "Retour",
    selectCompany:
      "Sélectionnez une entreprise pour gérer ou consulter les budgets.",
    noBudgets: "Aucun budget créé pour cette entreprise.",
    noLines: "Aucune ligne configurée pour ce budget.",
    noVarianceData:
      "Aucun budget sélectionné ou disponible pour le suivi des écarts.",
    openVariance: "Budget vs. réalisé",
    openManage: "Gérer les budgets",
    openDimensions: "Centres de coûts",
    createBudgetTitle: "Nouveau budget",
    createBudgetBtn: "Créer le budget",
    activateBtn: "Activer",
    archiveBtn: "Archiver",
    allStatuses: "Tous les statuts",
    companyWide: "Toute l'entreprise",
    budgetsSection: "Budgets ({{count}})",
    linesSection: "Lignes mensuelles ({{count}})",
    monthlySection: "Synthèse mensuelle ({{from}} – {{to}})",
    revenueSection: "Produits",
    expensesSection: "Charges",
    colName: "Budget",
    colYear: "Année",
    colCurrency: "Devise",
    colDimension: "Périmètre",
    colStatus: "Statut",
    colRevenueBudget: "Objectif produits",
    colExpenseBudget: "Plafond charges",
    colActions: "Actions",
    colAccount: "Compte",
    colMonth: "Mois",
    colBudget: "Budget",
    colActual: "Réalisé",
    colVariance: "Écart",
    colVariancePct: "Écart %",
    colAlert: "Statut",
    colNetBudget: "Net budgété",
    colNetActual: "Net réalisé",
    overBudgetBadge: "Hors budget",
    underTargetBadge: "Sous objectif",
    favorableBadge: "Favorable",
    unfavorableBadge: "Défavorable",
    onTrackBadge: "Conforme",
    totalRevenueRow: "Total produits",
    totalExpensesRow: "Total charges",
    netProfitRow: "Résultat net",
    monthLabel: "Mois {{month}}",
    periodLabel: "EX {{year}} · M{{from}}–M{{to}}",
    drillHint: "Cliquez sur un compte pour consulter son grand livre.",
    downloadCsv: "Exporter CSV",
    copyCsv: "Copier CSV",
    copiedCsv: "Copié",
    copyFailed: "Échec de la copie",
    excludedOtherCurrencies:
      "{{count}} ligne(s) dans d'autres devises sans conversion en {{currency}} ont été exclues.",
    alertsBannerTitle:
      "{{over}} ligne(s) de charge hors budget, {{under}} ligne(s) de produit sous objectif",
    readOnlyHint:
      "Le rôle comptable est requis pour créer ou modifier des budgets.",
  },
  validation: {
    budgetNotFound: "Budget introuvable pour cette entreprise.",
    foreignResource: "La ressource appartient à une autre entreprise.",
    dimensionNotFound: "Centre de coûts / axe analytique introuvable.",
    dimensionInactive:
      "Impossible de lier un budget à un axe analytique inactif.",
    invalidAccount:
      "Chaque ligne budgétaire doit référencer un compte actif imputable de cette entreprise.",
    invalidMonthRange:
      "Le mois de début doit être inférieur ou égal au mois de fin.",
    duplicateAccountMonth:
      "Chaque combinaison compte et mois ne peut apparaître qu'une seule fois.",
    missingRequiredFields:
      "Champs obligatoires manquants pour l'action sélectionnée.",
    invalidCurrency: "La devise doit être un code ISO valide de 3 lettres.",
  },
  errors: {
    unauthorized: {
      title: "Connexion requise",
      description:
        "Vous devez être connecté pour accéder aux budgets et écarts.",
    },
    validation: {
      title: "Demande budgétaire invalide",
      description: "Vérifiez les champs soumis et réessayez.",
    },
    forbidden: {
      title: "Accès refusé",
      description:
        "Vous n'avez pas l'autorisation de consulter ou modifier les budgets de cette entreprise.",
    },
    notFound: {
      title: "Introuvable",
      description: "Le budget ou l'axe demandé est introuvable.",
    },
    conflict: {
      title: "Conflit",
      description:
        "Cette opération entre en conflit avec l'état actuel du budget.",
    },
    server: {
      title: "Erreur serveur",
      description:
        "Une erreur inattendue s'est produite lors du traitement des budgets.",
    },
    network: {
      title: "Erreur réseau",
      description: "Impossible de joindre le serveur. Veuillez réessayer.",
    },
    unknown: {
      title: "Erreur inattendue",
      description: "Une erreur inattendue s'est produite.",
    },
    unsavedChanges: {
      title: "Modifications non enregistrées",
      description: "Vous avez des modifications budgétaires non enregistrées.",
    },
  },
};
