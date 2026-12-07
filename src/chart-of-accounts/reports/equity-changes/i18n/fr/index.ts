import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Tableau de variation des capitaux propres",
  titleShort: "Capitaux propres",
  description:
    "Rapprochement colonne par colonne des capitaux propres entre solde d'ouverture, résultat de la période, apports en capital, distributions, réserves et solde de clôture à partir du grand livre validé.",
  companyId: {
    label: "Société",
    description:
      "Société pour laquelle calculer la variation des capitaux propres",
    placeholder: "Sélectionner une société",
  },
  from: {
    label: "Date de début",
    description: "Premier jour de la période",
    placeholder: "AAAA-MM-JJ",
  },
  to: {
    label: "Date de fin",
    description: "Dernier jour de la période",
    placeholder: "AAAA-MM-JJ",
  },
  currency: {
    label: "Devise",
    placeholder: "Automatique",
  },
  response: {
    company: "Société",
    currency: "Devise",
    from: "Date de début",
    to: "Date de fin",
    rowKey: "Mouvement",
    shareCapital: "Capital social",
    reserves: "Réserves et autres capitaux",
    retainedEarnings: "Report à nouveau",
    currentPeriodResult: "Résultat de la période",
    total: "Total capitaux propres",
    accountId: "ID du compte",
    code: "Code",
    name: "Compte",
    subtype: "Sous-type",
    column: "Composante",
    openingBalance: "Solde d'ouverture",
    additions: "Augmentations",
    reductions: "Diminutions",
    transfers: "Virements / ajustements",
    periodChange: "Variation",
    closingBalance: "Solde de clôture",
    openingEquity: "Capitaux propres d'ouverture",
    closingEquity: "Capitaux propres de clôture",
    computedClosingEquity: "Capitaux propres calculés",
    netChangeInEquity: "Variation nette des capitaux propres",
    netIncome: "Résultat net de la période",
    totalRevenue: "Produits totaux",
    totalExpenses: "Charges totales",
    capitalMovements: "Mouvements de capital (net)",
    capitalContributions: "Apports en capital",
    capitalReductions: "Réductions de capital",
    dividendsDistributions: "Dividendes et distributions",
    retainedEarningsMovements: "Mouvements du report à nouveau",
    reserveMovements: "Mouvements des réserves",
    priorPeriodAndReserveAdjustments:
      "Ajustements antérieurs et affectation en réserves",
    difference: "Écart de rapprochement",
    reconciles: "Rapproché",
    matrix: "Tableau des capitaux propres",
    accounts: "Détail des comptes de capitaux propres",
  },
  widget: {
    selectCompany:
      "Sélectionnez une société pour afficher le tableau de variation des capitaux propres.",
    back: "Retour",
    switchReport: "Changer de rapport",
    navBalanceSheet: "Bilan",
    navProfitLoss: "Compte de résultat",
    navCashFlow: "Flux de trésorerie",
    navStatementNotes: "Annexe et affectation",
    navPostingReview: "Revue des écritures",
    periodRange: "{{from}} au {{to}}",
    reconciled: "Rapproché au bilan",
    discrepancy: "Écart : {{amount}}",
    discrepancyDetail:
      "Les capitaux propres calculés diffèrent du grand livre de {{amount}}. Vérifiez les écritures.",
    matrixSection: "Variation des capitaux propres",
    accountsSection: "Détail des comptes de capitaux propres",
    noAccounts: "Aucun solde de capitaux propres sur la période sélectionnée.",
    drillHint:
      "Cliquez sur une ligne de compte pour ouvrir son grand livre sur la période.",
    colMovement: "Mouvement",
    colShareCapital: "Capital social",
    colReserves: "Réserves",
    colRetainedEarnings: "Report à nouveau",
    colCurrentResult: "Résultat",
    colTotal: "Total",
    colAccount: "Compte",
    colComponent: "Composante",
    colOpening: "Ouverture",
    colAdditions: "Augmentations",
    colReductions: "Diminutions",
    colTransfers: "Virements",
    colClosing: "Clôture",
    rowOpeningBalance: "Solde d'ouverture",
    rowNetIncome: "Résultat de la période",
    rowCapitalContributions: "Apports / (réductions) de capital",
    rowDividendsDistributions: "Dividendes et distributions",
    rowPriorPeriodAndReserves: "Ajustements antérieurs, réserves et virements",
    rowClosingBalance: "Solde de clôture",
    noticeTitle: "Rapport comptable de gestion",
    noticeBody:
      "Tableau de variation des capitaux propres calculé à partir du grand livre validé pour revue comptable. Ce document ne constitue pas un dépôt légal certifié.",
    downloadCsv: "Télécharger CSV",
    copyCsv: "Copier CSV",
    copiedCsv: "CSV copié",
    copyFailed: "Impossible de copier le CSV. Réessayez.",
  },
  tags: {
    ledger: "Grand livre",
    reports: "Rapports",
    equityChanges: "Capitaux propres",
  },
  errors: {
    unauthorized: {
      title: "Non autorisé",
      description:
        "Authentification requise pour consulter la variation des capitaux propres.",
    },
    validation: {
      title: "Paramètres invalides",
      description: "Vérifiez la société, la période et le filtre de devise.",
    },
    forbidden: {
      title: "Accès refusé",
      description:
        "Vous n'avez pas l'autorisation de consulter les rapports de cette société.",
    },
    server: {
      title: "Impossible de calculer la variation des capitaux propres",
      description: "Une erreur inattendue est survenue lors du calcul.",
    },
    unknown: {
      title: "Erreur inconnue",
      description: "Une erreur inconnue s'est produite.",
    },
    conflict: {
      title: "Devises multiples dans le grand livre",
      description:
        "Les écritures couvrent plusieurs devises sans conversion complète. Sélectionnez une devise.",
    },
    network: {
      title: "Erreur réseau",
      description: "Impossible de joindre le serveur.",
    },
    notFound: {
      title: "Société introuvable",
      description: "La société demandée est introuvable.",
    },
    unsavedChanges: {
      title: "Modifications non enregistrées",
      description: "Il existe des modifications non enregistrées.",
    },
  },
  success: {
    title: "Tableau de variation des capitaux propres prêt",
    description:
      "Tableau de variation des capitaux propres calculé depuis le grand livre.",
  },
};
