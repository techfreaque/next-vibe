import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    accounting: "Comptabilité",
  },
  title: "Tableau de bord comptable",
  get: {
    title: "Tableau de bord comptable",
    titleShort: "Tableau de bord",
    description:
      "Consultez les encours, la trésorerie, le résultat et la période comptable en cours.",
    companyId: {
      label: "Entreprise",
      description: "Entreprise dont vous voulez charger le tableau de bord",
    },
    period: "Période",
    selectCompany: {
      title: "Sélectionnez une entreprise pour ouvrir sa comptabilité.",
      message:
        "Sélectionnez une entreprise ci-dessus pour consulter les soldes, la période ouverte et les raccourcis.",
      action: "Gérer les entreprises",
    },
    setup: {
      title: "Configurez votre comptabilité",
      message:
        "Préparez les comptes et les paramètres fiscaux de votre entreprise avant d’enregistrer vos opérations.",
      askAdmin:
        "Demandez à un administrateur de l’entreprise de configurer la comptabilité.",
      action: "Commencer",
    },
    actions: {
      newExpense: "Noter une dépense",
      newEntry: "Nouvelle écriture",
      createPeriod: "Créer une période",
    },
    groups: {
      daily: "Quotidien et contrôle",
      reports: "Rapports financiers",
      setup: "Configuration et exports",
    },
    links: {
      bills: "Factures fournisseurs",
      invoices: "Factures",
      bank: "Rapprochement bancaire",
      journalEntries: "Écritures comptables",
      postingReview: "Contrôle des écritures",
      periods: "Périodes",
      supplierEvidence: "Justificatifs fournisseurs",
      profitLoss: "Compte de résultat",
      trialBalance: "Balance générale",
      balanceSheet: "Bilan",
      receivablesAging: "Balance âgée clients",
      payablesAging: "Balance âgée fournisseurs",
      vatReturn: "Brouillon de TVA",
      taxReport: "Déclaration fiscale",
      statutoryStatements: "États financiers (brouillon)",
      journalExport: "Export du journal",
      chartOfAccounts: "Plan comptable",
      exchangeRates: "Taux de change",
      companies: "Entreprises",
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
      conflict: {
        title: "Conflit",
        description: "Conflit de données",
      },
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
    success: {
      title: "Tableau de bord chargé",
      description: "Vue d'ensemble comptable récupérée",
    },
  },
};
