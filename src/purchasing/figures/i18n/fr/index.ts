import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    purchasing: "Achats",
  },
  get: {
    title: "Chiffres des achats",
    titleShort: "Chiffres",
    description:
      "Paiements aux fournisseurs, commandes en cours et livraisons, sous forme de chiffres pour les tableaux de bord.",
    fields: {
      companyId: {
        label: "Entreprise",
        description: "L'entreprise dont afficher le tableau de bord",
      },
      range: "Période",
      figures: "Seulement ces chiffres",
    },
    figures: {
      paidToSuppliers: {
        label: "Payé aux fournisseurs",
        description: "Paiements bancaires rattachés à un fournisseur",
      },
      paymentsWithoutBill: {
        label: "Paiements sans facture",
        description: "Paiements bancaires aux fournisseurs sans facture jointe",
      },
      topSuppliers: {
        label: "Principaux fournisseurs",
      },
      draftOrders: {
        label: "Commandes fournisseurs en brouillon",
      },
      confirmedOrders: {
        label: "Commandes fournisseurs confirmées",
      },
      ordersToReceive: {
        label: "En attente de livraison",
        description:
          "Commandes envoyées ou confirmées dont la marchandise n’est pas arrivée en entier",
      },
      lateDeliveries: {
        label: "Livraisons fournisseurs en retard",
      },
      activeSuppliers: {
        label: "Fournisseurs actifs",
      },
      openOrderValue: {
        label: "Reste à recevoir, taxes comprises",
        description:
          "Ce qui reste à livrer sur les commandes envoyées et confirmées",
      },
      upcomingDeliveries: {
        label: "Prochaines livraisons",
      },
      supplierPerformanceRanking: "Classement des fournisseurs",
      supplierPerformanceByMonth: "Performance des fournisseurs par mois",
      supplierReliability: {
        label: "Fiabilité des fournisseurs",
        description:
          "Livraisons à l'heure et complètes sur 12 mois, les moins fiables d'abord",
      },
    },
    payments: {
      one: "1 paiement",
      many: "{{count}} paiements",
    },
    dueSoon: {
      one: "1 attendue sous 7 jours",
      many: "{{count}} attendues sous 7 jours",
    },
    columns: {
      supplier: "Fournisseur",
      bills: "Factures",
      withoutBill: "Sans facture",
      paid: "Payé",
      billed: "Facturé",
      order: "Commande",
      expected: "Prévue le",
      total: "Reste à recevoir, taxes comprises",
    },
    late: "En retard",
    links: {
      orders: "Tous les bons de commande",
      suppliers: "Fournisseurs",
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
