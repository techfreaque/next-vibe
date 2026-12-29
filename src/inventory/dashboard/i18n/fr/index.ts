import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    inventory: "Stocks",
    dashboard: "tableau-de-bord",
  },
  get: {
    title: "Vue d’ensemble du stock",
    titleShort: "Vue d’ensemble",
    description:
      "Ce qui est en stock, ce qui s’épuise et les transferts en route.",
    companyId: {
      label: "Entreprise",
      description: "L'entreprise dont afficher le tableau de bord",
    },
    period: "Période",
    noCompany:
      "Vous ne faites encore partie d'aucune entreprise. Créez-en une ou demandez une invitation.",
    noWarehouses: {
      title: "Aucun entrepôt pour l’instant",
      message: "Créez un entrepôt pour recevoir et déplacer du stock.",
    },
    actions: {
      createProduct: "Ajouter un produit",
      reorder: "Réapprovisionner",
      newTransfer: "Nouveau transfert",
      receiveStock: "Réceptionner du stock",
      createWarehouse: "Créer un entrepôt",
    },
    links: {
      stock: "Niveaux de stock",
      transfers: "Transferts",
      warehouses: "Entrepôts",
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
