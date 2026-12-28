import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    accounting: "Comptabilité",
    dimensions: "Centres de coûts",
    costCentres: "Centres de coûts",
    reports: "Rapports",
  },
  dimensionType: {
    COST_CENTRE: "Centre de coûts",
    PROJECT: "Projet",
    DEPARTMENT: "Département",
  },
  assignedBy: {
    MANUAL: "Manuel",
    RULE: "Règle automatique",
  },
  manageActions: {
    CREATE_DIMENSION: "Ajouter un centre de coûts",
    UPDATE_DIMENSION: "Modifier un centre de coûts",
    DEACTIVATE_DIMENSION: "Ne plus utiliser un centre de coûts",
    CREATE_RULE: "Ajouter une règle",
    UPDATE_RULE: "Modifier une règle",
    DELETE_RULE: "Supprimer une règle",
  },
  allocateModes: {
    ALLOCATE: "Une écriture",
    AUTO_ASSIGN: "Toutes les écritures qui suivent mes règles",
  },
  manage: {
    title: "Centres de coûts et services",
    titleShort: "Centres de coûts",
    description:
      "Voyez ce que chaque service, magasin ou projet rapporte et coûte. Les règles classent les nouvelles écritures.",
    saveTitle: "Centre de coûts",
    saveTitleShort: "Enregistrer",
    saveDescription:
      "Un centre de coûts réunit les produits et charges d'une partie de votre activité.",
    success: "Axes analytiques chargés",
    saveSuccess: "Enregistré",
    ruleDescription:
      "Les écritures concernées vont à ce centre de coûts. Indiquez un compte, un mot ou les deux.",
  },
  allocate: {
    title: "Affecter des écritures aux centres de coûts",
    titleShort: "Affecter aux centres de coûts",
    description:
      "Choisissez une écriture et répartissez-la, ou laissez vos règles traiter toute une période.",
    success: "Affecté",
  },
  report: {
    title: "Résultat par centre de coûts",
    titleShort: "Résultat par centre de coûts",
    description:
      "Ce que chaque centre de coûts a rapporté, coûté et laissé, rapproché de votre compte de résultat.",
    success: "Résultat analytique calculé",
  },
  fields: {
    companyId: "Entreprise",
    dimensionType: "Type",
    includeInactive: "Inclure les inactifs",
    action: "Action",
    dimensionId: "Centre de coûts",
    ruleId: "Règle",
    code: "Code court",
    name: "Nom",
    description: "Description",
    isActive: "Utilisé",
    accountId: "Comptabilisé sur le compte",
    keywordPattern: "Mot dans le texte ou le nom du fournisseur",
    priority: "Ordre (le plus petit d'abord)",
    mode: "Que faut-il affecter",
    journalEntryLineId: "Quelle ligne",
    journalEntryId: "Écriture",
    includeDrafts: "Aussi les écritures en brouillon",
    allocations: "Va à",
    amount: "Montant",
    percentage: "Pourcentage (%)",
    from: "Date de début",
    to: "Date de fin",
    currency: "Devise",
    canWrite: "Peut modifier",
    dimensions: "Centres de coûts",
    rules: "Règles",
    allocatedCount: "Lignes ventilées",
    skippedCount: "Lignes ignorées",
    totalRevenue: "Total des produits",
    totalExpenses: "Total des charges",
    netProfit: "Résultat net",
    reconciles: "Rapproché du compte de résultat",
    unallocated: "Non ventilé",
  },
  placeholders: {
    companyId: "Sélectionnez une entreprise",
    code: "ex. CC-100",
    name: "ex. Ingénierie",
    description: "Description facultative",
    keywordPattern: "ex. Hébergement cloud",
    currency: "EUR",
    from: "AAAA-MM-JJ",
    to: "AAAA-MM-JJ",
  },
  widget: {
    back: "Retour",
    selectCompany: "Choisissez une entreprise pour voir ses centres de coûts.",
    noDimensions: "Pas encore de centres de coûts",
    noRules:
      "Pas encore de règles. Sans règle, vous affectez chaque écriture vous-même.",
    noMovements:
      "Aucun mouvement comptabilisé de produits ou charges sur cette période.",
    active: "Utilisé",
    inactive: "Plus utilisé",
    allTypes: "Tous les types",
    openReport: "Résultat par centre de coûts",
    openAllocate: "Affecter des écritures",
    openManage: "Centres de coûts",
    openProfitLoss: "Compte de résultat",
    newDimension: "Nouveau centre de coûts",
    newRule: "Nouvelle règle",
    createDimensionBtn: "Créer l'axe",
    deactivateBtn: "Ne plus utiliser",
    createRuleBtn: "Ajouter la règle",
    deleteRuleBtn: "Supprimer",
    runAutoAssignBtn: "Affecter selon mes règles",
    saveAllocationBtn: "Affecter",
    splitHint:
      "Saisissez un pourcentage ou un montant sur chaque ligne. Ensemble, ils doivent couvrir toute la ligne.",
    addSplitRow: "Partager avec un autre centre de coûts",
    removeRow: "Retirer",
    dimensionsSection: "Centres de coûts",
    rulesSection: "Règles d'affectation",
    colCode: "Code court",
    colName: "Nom",
    colType: "Type",
    colStatus: "Statut",
    colAllocations: "Écritures",
    colActions: "Actions",
    colAccount: "Compte",
    colKeyword: "Contient le mot",
    colPriority: "Ordre",
    colRevenue: "Produits",
    colExpenses: "Charges",
    colNetResult: "Ce qui reste",
    colShare: "Part",
    anyAccount: "Tout compte",
    anyKeyword: "Tout libellé",
    unallocatedBucket: "Non affecté",
    companyTotal: "Toute l'entreprise",
    reconciled: "Conforme à votre compte de résultat",
    discrepancy: "Diffère de votre compte de résultat",
    periodRange: "{{from}} – {{to}}",
    drillHint: "Cliquez sur un compte pour consulter son grand livre.",
    downloadCsv: "Exporter CSV",
    copyCsv: "Copier CSV",
    copiedCsv: "Copié",
    copyFailed: "Échec de la copie",
    allocatedSummary: "{{count}} affectées, {{skipped}} inchangées.",
    dimensionCount: "Centres de coûts utilisés",
    ruleCount: "Règles",
    readOnlyHint:
      "Seules les personnes ayant le rôle comptable peuvent modifier ceci.",
    noDimensionsHint:
      "Ajoutez-en un par partie de l'activité à suivre séparément, par exemple Magasin, Atelier ou En ligne.",
    editBtn: "Modifier",
    reactivateBtn: "Réutiliser",
  },
  validation: {
    duplicateCode: "Un axe analytique avec ce type et ce code existe déjà.",
    dimensionNotFound: "Axe analytique introuvable pour cette entreprise.",
    dimensionInactive: "Impossible de ventiler vers un axe inactif.",
    ruleNotFound: "Règle automatique introuvable pour cette entreprise.",
    ruleMatcherRequired:
      "Indiquez un compte comptable ou un mot-clé non vide pour la règle.",
    invalidAccount:
      "Le compte doit être un compte actif et imputable de cette entreprise.",
    lineNotFound: "Ligne d'écriture introuvable.",
    foreignResource: "La ressource appartient à une autre entreprise.",
    allocationsEmpty: "Au moins une ventilation analytique est requise.",
    duplicateDimension:
      "Chaque axe analytique ne peut apparaître qu'une fois par ligne.",
    invalidAmount:
      "Les montants ventilés doivent être positifs avec au plus 4 décimales.",
    invalidPercentage:
      "Les pourcentages doivent être compris entre 0 et 100 (4 décimales max).",
    mixedInputMode:
      "Fournissez des montants sur toutes les lignes, des pourcentages sur toutes, ou les deux.",
    amountMismatch:
      "La somme des montants ventilés doit égaler exactement le montant de la ligne.",
    percentageMismatch:
      "La somme des pourcentages doit être exactement égale à 100 %.",
    amountPercentageInconsistent:
      "Les montants ventilés doivent être cohérents avec leurs pourcentages.",
    invalidDateRange:
      "La date de fin doit être postérieure ou égale à la date de début.",
    mixedCurrency:
      "Les devises mixtes sans conversion en devise fonctionnelle ne peuvent être combinées.",
    missingRequiredFields:
      "Champs obligatoires manquants pour l'action sélectionnée.",
  },
  errors: {
    unauthorized: {
      title: "Connexion requise",
      description:
        "Vous devez être connecté pour accéder aux axes analytiques.",
    },
    validation: {
      title: "Demande invalide",
      description: "Vérifiez les champs soumis et réessayez.",
    },
    forbidden: {
      title: "Accès refusé",
      description:
        "Vous n'avez pas l'autorisation de consulter ou modifier les axes de cette entreprise.",
    },
    notFound: {
      title: "Introuvable",
      description: "L'axe, la règle ou la ligne d'écriture est introuvable.",
    },
    conflict: {
      title: "Conflit",
      description:
        "Cette opération entre en conflit avec des codes, statuts ou devises existants.",
    },
    server: {
      title: "Erreur serveur",
      description:
        "Une erreur inattendue s'est produite lors du traitement des axes analytiques.",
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
      description: "Vous avez des modifications non enregistrées.",
    },
  },
};
