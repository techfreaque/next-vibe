import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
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
      commissionAttribution: "Commission par commercial",
      commissionSummary: "Total",
      productProfit: {
        unknown:
          "Impossible de calculer la marge brute. Aucun produit n’a de coût de stock enregistré pour toutes ses ventes et tous ses remboursements sur cette période.",
        label: "Marge brute selon le coût de stock enregistré",
        description:
          "Ventes hors taxes après avoirs, diminuées des coûts de stock enregistrés. La marge apparaît si toutes les ventes et tous les remboursements du produit ont un mouvement de stock de caisse correspondant dans la devise de l’entreprise. Les factures ne sont pas directement liées aux coûts de stock. Les frais généraux sont exclus.",
        sales: "Ventes nettes",
        cost: "Coûts de stock enregistrés",
        missing: "Ventes ou remboursements sans coût associé",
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
        label: "À facturer",
      },
      confirmedOrders: {
        label: "Commandes",
      },
      soldAmount: {
        label: "Vendu",
      },
      salesByMonth: {
        label: "Ventes par mois",
      },
      requestList: {
        label: "Demandes",
      },
      draftOrderList: {
        label: "Brouillons de commande",
      },
      orderToInvoiceList: {
        label: "À facturer",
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
