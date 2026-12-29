import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    pos: "Caisse",
    dashboard: "tableau-de-bord",
  },
  get: {
    title: "Caisses et ventes du jour",
    titleShort: "Vue d'ensemble",
    description:
      "Ouvrez ou fermez une caisse, contrôlez un service et consultez les ventes et les remboursements par devise.",
    companyId: {
      label: "Entreprise",
      description: "L'entreprise dont afficher le tableau de bord",
    },
    period: "Période",
    noCompany:
      "Vous ne faites encore partie d'aucune entreprise. Créez-en une ou demandez une invitation.",
    noTills: {
      title: "Aucune caisse",
      message: "Ajoutez une caisse pour vendre au comptoir.",
    },
    actions: {
      salesHistory: "Ventes et tickets",
      newTill: "Nouvelle caisse",
      createTill: "Ajouter une caisse",
    },
    links: {
      sales: "Ventes et tickets",
      tills: "Gérer les caisses",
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
