import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Ventes",
  tags: {
    sales: "ventes",
    dashboard: "tableau de bord",
  },
  get: {
    title: "Vos ventes en un coup d'œil",
    titleShort: "Vue d'ensemble",
    description:
      "Devis en attente, commandes à livrer et à facturer, et ce que vous avez vendu ce mois-ci.",
    companyId: {
      label: "Entreprise",
      description: "L'entreprise dont vous voulez voir les ventes.",
    },
    period: "Période",
    noCompany:
      "Vous ne faites encore partie d'aucune entreprise. Créez-en une ou demandez une invitation.",
    actions: {
      newQuote: "Nouveau devis",
      newOrder: "Nouvelle commande",
    },
    links: {
      sales: "Toutes les ventes",
      orders: "Toutes les commandes",
      quotes: "Tous les devis",
      invoices: "Factures",
    },
    errors: {
      validation: {
        title: "Vérifiez votre saisie",
        description: "L'identifiant de l'entreprise n'est pas valide.",
      },
      unauthorized: {
        title: "Connectez-vous d'abord",
        description: "Connectez-vous pour voir vos ventes.",
      },
      forbidden: {
        title: "Pas d'accès à cette entreprise",
        description: "Vous n'êtes pas membre de cette entreprise.",
      },
      conflict: {
        title: "Les données ont changé",
        description:
          "Quelque chose a changé pendant le chargement. Rechargez la vue.",
      },
      server: {
        title: "Impossible de charger vos ventes",
        description: "Le serveur n'a pas pu charger la vue. Réessayez.",
      },
      unknown: {
        title: "Un problème est survenu",
        description: "La vue n'a pas pu être chargée. Réessayez.",
      },
      network: {
        title: "Pas de connexion",
        description: "Vérifiez votre connexion internet et réessayez.",
      },
      notFound: {
        title: "Entreprise introuvable",
        description: "Cette entreprise n'existe pas ou a été supprimée.",
      },
      unsavedChanges: {
        title: "Modifications non enregistrées",
        description: "Enregistrez ou annulez d'abord vos modifications.",
      },
    },
    success: {
      title: "Vue des ventes chargée",
      description: "Vos devis et commandes en cours.",
    },
  },
};
