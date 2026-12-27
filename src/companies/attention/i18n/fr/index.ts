import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "À traiter",
  titleShort: "À traiter",
  description:
    "Le travail en attente dans votre entreprise : factures en retard, factures fournisseurs à valider, lignes bancaires à comptabiliser et déclarations à venir.",
  tag: "à traiter",
  companyId: {
    label: "Entreprise",
    description: "Entreprise dont afficher le travail en attente",
  },
  response: {
    items: "Points en attente",
  },
  items: {
    failedPayments: "Paiements échoués aujourd’hui",
    overdueInvoices: "Factures clients en retard",
    billsToApprove: "Factures fournisseurs à valider",
    billsToPay: "Factures validées à payer",
    bankLinesToBook: "Lignes bancaires à comptabiliser",
    documentsToReview: "Justificatifs fournisseurs à vérifier",
    mailBillsToReview: "Factures reçues par e-mail à vérifier",
    expenseReportsToApprove: "Notes de frais à approuver",
    draftJournalEntries: "Écritures en brouillon",
    taxFilingsDue: "Déclarations fiscales à déposer",
    unresolvedErrors: "Erreurs non résolues",
    openSupportTickets: "Demandes de support sans réponse",
    subscriptionsCanceledToday: "Abonnements résiliés aujourd'hui",
  },
  widget: {
    review: "Examiner",
    setup: "Premiers pas",
    start: "Commencer",
    setupSteps: {
      customer: "Ajouter un client",
      invoice: "Créer la première facture",
      bank: "Importer un relevé bancaire",
    },
    performance: "Activité en bref",
    performanceRows: {
      revenue: "Produits",
      expenses: "Charges",
      profit: "Résultat net",
    },
    forecast: "Échéances des prochaines semaines",
    through: "Jusqu’au {{date}}",
    forecastRows: {
      incoming: "Factures clients ouvertes",
      outgoing: "Factures fournisseurs approuvées",
      tax: "Prochaine déclaration fiscale",
    },
    noneDue: "Aucune échéance",
    actions: {
      overdueInvoices: "Voir les factures",
      billsToApprove: "Voir les factures",
      billsToPay: "Voir les paiements",
      bankLinesToBook: "Rapprocher",
      documentsToReview: "Voir les documents",
      mailBillsToReview: "Voir les factures",
      expenseReportsToApprove: "Voir les notes",
      draftJournalEntries: "Voir les écritures",
      taxFilingsDue: "Ouvrir le calendrier",
      unresolvedErrors: "Voir les erreurs",
      openSupportTickets: "Répondre",
      subscriptionsCanceledToday: "Voir les résiliations",
      failedPayments: "Voir les paiements",
    },
    empty: "Rien ne vous attend pour l'instant.",
    nextDue: "Prochaine échéance {{date}}",
    open: "Ouvrir",
    loading: "Vérification du travail en attente…",
    selectCompany: "Choisissez une entreprise pour voir ce qui l'attend.",
  },
  success: {
    title: "Travail en attente chargé",
    description: "Tout ce qui demande votre attention",
  },
  errors: {
    unauthorized: {
      title: "Non connecté",
      description: "Connectez-vous d'abord",
    },
    validation: {
      title: "Saisie invalide",
      description: "Vérifiez l'entreprise",
    },
    forbidden: {
      title: "Accès refusé",
      description: "Vous n'êtes pas membre de cette entreprise",
    },
    server: {
      title: "Erreur serveur",
      description: "Impossible de charger le travail en attente",
    },
    unknown: {
      title: "Erreur inconnue",
      description: "Un problème est survenu",
    },
    conflict: { title: "Conflit", description: "Conflit de données" },
    network: {
      title: "Erreur réseau",
      description: "Serveur injoignable",
    },
    notFound: { title: "Introuvable", description: "Entreprise introuvable" },
    unsavedChanges: {
      title: "Modifications non enregistrées",
      description: "Vous avez des modifications non enregistrées",
    },
  },
};
