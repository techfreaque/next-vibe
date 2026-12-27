import type { translations as enTranslations } from "../en";

/** Labels for a count: one, a few (Slavic plural) and many. */
const itemsOne = {
  overdueInvoices: "Facture client en retard",
  billsToApprove: "Facture fournisseur à valider",
  billsToPay: "Facture validée à payer",
  bankLinesToBook: "Ligne bancaire à comptabiliser",
  documentsToReview: "Justificatif fournisseur à vérifier",
  mailBillsToReview: "Facture reçue par e-mail à vérifier",
  expenseReportsToApprove: "Note de frais à approuver",
  draftJournalEntries: "Écriture en brouillon",
  taxFilingsDue: "Déclaration fiscale à déposer",
  unresolvedErrors: "Erreur non résolue",
  openSupportTickets: "Demande de support sans réponse",
  subscriptionsCanceledToday: "Abonnement résilié aujourd'hui",
};

const items = {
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
};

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
  items,
  itemsFew: items,
  itemsOne,
  widget: {
    empty: "Rien ne vous attend pour l'instant.",
    nextDue: "Prochaine échéance {{date}}",
    overdueSince: "En retard depuis le {{date}}",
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
