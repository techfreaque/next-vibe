import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    payment: "paiement",
    dashboard: "tableau-de-bord",
  },
  title: "Documents commerciaux",
  get: {
    title: "Tableau de bord des paiements",
    titleShort: "Tableau de bord",
    description:
      "Vue d'ensemble des factures, factures fournisseurs et paiements",
    companyId: {
      label: "Entreprise",
      description: "L'entreprise dont afficher le tableau de bord",
    },
    period: "Période",
    noCompany:
      "Vous ne faites encore partie d'aucune entreprise. Créez-en une ou demandez une invitation.",
    actions: {
      newQuote: "Nouveau devis",
      newInvoice: "Nouvelle facture",
    },
    links: {
      invoices: "Toutes les factures",
      quotes: "Devis",
      bills: "Factures fournisseurs",
    },
    errors: {
      validation: {
        title: "Erreur de validation",
        description: "Paramètres de requête invalides",
      },
      network: {
        title: "Erreur réseau",
        description: "Erreur de connexion réseau",
      },
      unauthorized: {
        title: "Non autorisé",
        description: "Authentification requise",
      },
      forbidden: {
        title: "Accès interdit",
        description: "Vous devez être membre de cette entreprise",
      },
      notFound: {
        title: "Introuvable",
        description: "Entreprise introuvable",
      },
      server: {
        title: "Erreur serveur",
        description: "Une erreur interne du serveur s'est produite",
      },
      unknown: {
        title: "Erreur inconnue",
        description: "Une erreur inconnue s'est produite",
      },
      unsavedChanges: {
        title: "Modifications non enregistrées",
        description: "Des modifications ne sont pas enregistrées",
      },
      conflict: {
        title: "Conflit",
        description: "Un conflit s'est produit",
      },
    },
    success: {
      title: "Succès",
      description: "Données du tableau de bord chargées",
    },
  },
};
