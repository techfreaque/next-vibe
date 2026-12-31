import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    commissionWarnings: "Commission : à vérifier",
    commission: "Commission gagnée",
  },
  tags: {
    sales: "ventes",
  },
  get: {
    title: "Chiffres de vente",
    titleShort: "Chiffres",
    description:
      "Devis en cours, commandes, ventes et documents en attente, en chiffres pour les tableaux de bord.",
    fields: {
      companyId: {
        label: "Entreprise",
        description: "L'entreprise dont vous voulez voir les ventes.",
      },
      range: "Période",
      figures: "Seulement ces chiffres",
    },
    figures: {
      commissionAttribution: "Ventes à l'origine de la commission",
      commissionSummary: "Commission par devise",
      productProfit: {
        label: "Ce qui reste après l’achat",
        unknown:
          "Aucun produit ne peut encore être classé. Saisis les prix d’achat manquants ci-dessous.",
        description:
          "Le classement montre ce qu’il reste après l’achat, par devise. On prend d’abord les coûts enregistrés. Pour le reste, on utilise ton prix d’achat unitaire. Les produits sans résultat sont en bas. Le loyer et les salaires ne sont pas déduits.",
        sales: "Ventes hors taxes",
        cost: "Coûts d’achat enregistrés",
        missing: "Prix d’achat manquant",
        amount: "Montant restant",
        basis: "Base du calcul",
        estimated: "Estimé",
        recorded: "Coûts enregistrés",
        foreignCurrency: "Vente dans une autre devise",
        addPrice: "Saisir le prix d’achat",
        editPrice: "Modifier le prix d’achat",
      },
      productRevenue: {
        label: "Recettes des ventes hors taxes, déduction faite des avoirs",
        description:
          "Classe les produits par devise selon les ventes facturées et en caisse comptabilisées sur la période choisie, après déduction des avoirs et remboursements. Les coûts sont exclus. Les avoirs sans produit figurent à part.",
        product: "Produit",
        rank: "Rang",
        unallocated: "Avoirs sans produit",
      },
      openQuotes: {
        label: "Devis en attente",
      },
      quotedAmount: {
        label: "Proposé, pas encore commandé",
      },
      ordersToShip: {
        label: "À livrer",
      },
      ordersToInvoice: {
        label: "Commandes clients à facturer",
      },
      confirmedOrders: {
        label: "Commandes clients confirmées",
      },
      soldAmount: {
        label: "Montant vendu",
      },
      salesByMonth: {
        label: "Ventes par mois",
      },
      requestList: {
        label: "Demandes des clients",
      },
      draftOrderList: {
        label: "Commandes clients en brouillon",
      },
      orderToInvoiceList: {
        label: "Quelles commandes clients facturer",
      },
      latestDocuments: {
        label: "Dernières commandes et derniers devis",
      },
      commission: {
        label: "Commission",
        description: "Gagnée par vos vendeurs sur la période",
      },
      commissionByPerson: {
        label: "Commission par vendeur",
        description: "Ventes et commission de chacun sur la période",
      },
    },
    columns: {
      salesperson: "Vendeur",
      number: "Numéro",
      kind: "Type",
      customer: "Client",
      date: "Date",
      total: "Total",
      sales: "Ventes",
      request: "Demande",
      stage: "Étape",
      status: "Statut",
      value: "Valeur",
    },
    kinds: {
      quote: "Devis",
      order: "Commande",
    },
    links: {
      quotes: "Tous les devis",
      orders: "Toutes les commandes",
      sales: "Toutes les ventes",
      requests: "Toutes les demandes",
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
