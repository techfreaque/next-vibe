import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    accounting: "Comptabilité",
    dimensions: "Axes analytiques",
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
    CREATE_DIMENSION: "Créer un axe",
    UPDATE_DIMENSION: "Modifier un axe",
    DEACTIVATE_DIMENSION: "Désactiver un axe",
    CREATE_RULE: "Créer une règle",
    UPDATE_RULE: "Modifier une règle",
    DELETE_RULE: "Supprimer une règle",
  },
  allocateModes: {
    ALLOCATE: "Ventiler la ligne",
    AUTO_ASSIGN: "Affectation automatique",
  },
  manage: {
    title: "Axes analytiques et centres de coûts",
    titleShort: "Axes analytiques",
    description:
      "Gérez les centres de coûts, projets, départements et règles d'affectation automatique des écritures.",
    saveTitle: "Enregistrer un axe ou une règle",
    saveTitleShort: "Enregistrer un axe",
    saveDescription:
      "Créez, modifiez ou désactivez des axes analytiques et règles d'affectation automatique.",
    success: "Axes analytiques chargés",
    saveSuccess: "Modification enregistrée",
  },
  allocate: {
    title: "Ventiler les lignes d'écriture sur les axes",
    titleShort: "Ventiler les axes",
    description:
      "Répartissez les lignes d'écriture entre centres de coûts, projets ou départements au centime près, ou lancez l'affectation automatique.",
    success: "Ventilations analytiques enregistrées",
  },
  report: {
    title: "Compte de résultat par centre de coûts",
    titleShort: "Résultat analytique",
    description:
      "Produits, charges et résultat net par centre de coûts, projet ou département rapprochés du compte de résultat global.",
    success: "Résultat analytique calculé",
  },
  fields: {
    companyId: "Entreprise",
    dimensionType: "Type d'axe",
    includeInactive: "Inclure les inactifs",
    action: "Action",
    dimensionId: "Axe analytique",
    ruleId: "Règle",
    code: "Code",
    name: "Nom",
    description: "Description",
    isActive: "Actif",
    accountId: "Compte comptable",
    keywordPattern: "Mot-clé fournisseur / libellé",
    priority: "Priorité",
    mode: "Mode",
    journalEntryLineId: "Ligne d'écriture",
    journalEntryId: "Écriture comptable",
    includeDrafts: "Inclure les brouillons",
    allocations: "Ventilations",
    amount: "Montant",
    percentage: "Pourcentage (%)",
    from: "Date de début",
    to: "Date de fin",
    currency: "Devise",
    canWrite: "Peut modifier",
    dimensions: "Axes analytiques",
    rules: "Règles automatiques",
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
    selectCompany:
      "Sélectionnez une entreprise pour afficher les axes analytiques.",
    noDimensions: "Aucun axe analytique défini pour le moment.",
    noRules: "Aucune règle d'affectation automatique configurée.",
    noMovements:
      "Aucun mouvement comptabilisé de produits ou charges sur cette période.",
    active: "Actif",
    inactive: "Inactif",
    allTypes: "Tous les types",
    openReport: "Résultat analytique",
    openAllocate: "Ventiler les lignes",
    openManage: "Gérer les axes",
    openProfitLoss: "Compte de résultat",
    newDimension: "Nouvel axe analytique",
    newRule: "Nouvelle règle automatique",
    createDimensionBtn: "Créer l'axe",
    deactivateBtn: "Désactiver",
    createRuleBtn: "Ajouter la règle",
    deleteRuleBtn: "Supprimer",
    runAutoAssignBtn: "Lancer l'affectation auto",
    saveAllocationBtn: "Enregistrer la ventilation",
    splitHint:
      "Utilisez des montants ou des pourcentages pour toutes les répartitions. Le total doit couvrir la ligne entière.",
    addSplitRow: "Ajouter une ligne",
    removeRow: "Retirer",
    dimensionsSection: "Axes analytiques ({{count}})",
    rulesSection: "Règles automatiques ({{count}})",
    colCode: "Code",
    colName: "Nom",
    colType: "Type",
    colStatus: "Statut",
    colAllocations: "Ventilations",
    colActions: "Actions",
    colAccount: "Compte",
    colKeyword: "Mot-clé",
    colPriority: "Priorité",
    colRevenue: "Produits",
    colExpenses: "Charges",
    colNetResult: "Résultat net",
    colShare: "Part",
    anyAccount: "Tout compte",
    anyKeyword: "Tout libellé",
    unallocatedBucket: "Non ventilé",
    companyTotal: "Total compte de résultat",
    reconciled: "Rapproché du compte de résultat",
    discrepancy: "Écart non rapproché",
    periodRange: "{{from}} – {{to}}",
    drillHint: "Cliquez sur un compte pour consulter son grand livre.",
    downloadCsv: "Exporter CSV",
    copyCsv: "Copier CSV",
    copiedCsv: "Copié",
    copyFailed: "Échec de la copie",
    allocatedSummary: "{{count}} ligne(s) ventilée(s) ({{skipped}} ignorées).",
    dimensionCount: "Axes actifs",
    ruleCount: "Règles actives",
    readOnlyHint:
      "Le rôle comptable est requis pour modifier les axes ou ventilations.",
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
