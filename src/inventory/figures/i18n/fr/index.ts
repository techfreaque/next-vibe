import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    inventory: "Stocks",
  },
  get: {
    title: "Chiffres du stock",
    titleShort: "Chiffres",
    description:
      "Produits en stock, bientôt épuisés ou en rupture, transferts et entrepôts, sous forme de chiffres pour les tableaux de bord.",
    fields: {
      companyId: {
        label: "Entreprise",
        description: "L'entreprise dont afficher le tableau de bord",
      },
      range: "Période",
      figures: "Seulement ces chiffres",
    },
    figures: {
      productsInStock: {
        label: "En stock",
      },
      productsOutOfStock: {
        label: "En rupture",
      },
      productsLowOnStock: {
        label: "Stock bas",
      },
      transfersInTransit: {
        label: "Transferts en transit",
      },
      warehouses: {
        label: "Entrepôts",
      },
      stockToWatch: {
        label: "Stocks à surveiller",
      },
    },
    columns: {
      product: "Produit",
      warehouse: "Entrepôt",
      available: "Disponible",
    },
    unnamedProduct: "Produit sans nom",
    actions: {
      newOrder: "Nouvelle commande",
    },
    links: {
      stock: "Niveaux de stock",
      transfers: "Transferts",
      warehouses: "Entrepôts",
      reorder: "À réapprovisionner",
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
