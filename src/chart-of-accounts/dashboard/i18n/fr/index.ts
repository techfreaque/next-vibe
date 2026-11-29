import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  dashboard: {
    title: "Tableau de bord comptable",
    titleShort: "Tableau de bord",
    description:
      "Consultez les encours, la trésorerie, le résultat et la période comptable en cours.",
    companyId: {
      label: "ID de l'entreprise",
      description: "Entreprise dont vous voulez charger le tableau de bord",
      placeholder: "UUID de l'entreprise",
    },
    response: {
      currentPeriod: "Période en cours",
      accountCount: "Comptes",
      draftEntryCount: "Écritures en brouillon",
      postedThisMonthCount: "Comptabilisées ce mois-ci",
      hasSetup: "Configuration",
      currency: "Devise",
    },
    success: {
      title: "Tableau de bord chargé",
      description: "Vue d'ensemble comptable récupérée",
    },
    errors: {
      unauthorized: {
        title: "Non autorisé",
        description: "Connexion requise",
      },
      validation: {
        title: "Erreur de validation",
        description: "Vérifiez vos saisies",
      },
      forbidden: {
        title: "Accès refusé",
        description: "Aucun accès à cette entreprise",
      },
      server: {
        title: "Erreur serveur",
        description: "Impossible de charger le tableau de bord",
      },
      unknown: {
        title: "Erreur inconnue",
        description: "Une erreur inattendue s'est produite",
      },
      conflict: { title: "Conflit", description: "Conflit de données" },
      network: {
        title: "Erreur réseau",
        description: "Impossible de joindre le serveur",
      },
      notFound: {
        title: "Introuvable",
        description: "Entreprise introuvable",
      },
      unsavedChanges: {
        title: "Modifications non enregistrées",
        description: "Vous avez des modifications non enregistrées",
      },
    },
    widget: {
      noPeriodHint:
        "Ouvrez une période comptable avant de comptabiliser des écritures.",
      zeroMetricsHint:
        "Ces chiffres évoluent lorsque vous émettez des factures, approuvez les factures fournisseurs et comptabilisez des opérations.",
      financialOverview: "Vue financière",
      openReceivables: "Créances clients",
      approvedPayables: "Factures fournisseurs approuvées à payer",
      cashBalance: "Caisse et banques",
      monthToDateProfit: "Résultat du mois",
      needsAttention: "À traiter",
      currentPeriod: "Période en cours",
      noPeriod: "Aucune période ouverte",
      createPeriod: "Créer une période",
      totalAccounts: "Comptes",
      viewAccounts: "Voir",
      draftEntries: "Écritures en brouillon",
      viewDrafts: "Voir",
      postedThisMonth: "Comptabilisées ce mois-ci",
      configured: "Configuré",
      notSetUp: "Non configuré",
      runSetup: "Lancer la configuration",
      setupStatus: "Configuration",
      loading: "Chargement du tableau de bord…",
      noData: "Aucune donnée comptable disponible.",
      navTitle: "Comptabilité",
      chartOfAccounts: "Plan comptable",
      journalEntries: "Écritures comptables",
      periods: "Périodes",
      balanceSheet: "Bilan",
      profitLoss: "Compte de résultat",
      trialBalance: "Balance générale",
      taxReport: "Déclaration fiscale",
      companies: "Entreprises",
      invoices: "Factures",
      bills: "Factures fournisseurs",
      newInvoice: "Nouvelle facture",
      newEntry: "Nouvelle écriture",
      statutoryStatements: "États financiers",
      vatReturn: "Déclaration de TVA",
      bank: "Rapprochement bancaire",
      exchangeRates: "Taux de change",
      journalExport: "Export du journal",
      selectCompany: "Sélectionnez une entreprise pour ouvrir sa comptabilité.",
    },
  },
  category: "Comptabilité",
  tag: "Tableau de bord",
};
