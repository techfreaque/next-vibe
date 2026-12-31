import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    pos: "Caisse",
  },
  get: {
    title: "Chiffres de caisse",
    titleShort: "Chiffres",
    description:
      "Ventes, remboursements et caisses ouvertes, sous forme de chiffres pour les tableaux de bord.",
    fields: {
      companyId: {
        label: "Entreprise",
        description: "L'entreprise dont afficher le tableau de bord",
      },
      range: "Période",
      figures: "Seulement ces chiffres",
    },
    figures: {
      grossSales: {
        label: "Ventes en caisse avant remboursements",
      },
      netSales: {
        label: "Ventes en caisse après remboursements",
        description:
          "Ventes finalisées moins les remboursements de la même période",
      },
      refunds: {
        label: "Remboursements en caisse",
      },
      openTills: {
        label: "Caisses ouvertes",
      },
      tills: {
        label: "Caisses",
      },
    },
    sales: {
      one: "1 vente",
      many: "{{count}} ventes",
    },
    refunds: {
      one: "1 remboursement",
      many: "{{count}} remboursements",
    },
    tillsActive: "{{active}} actives sur {{total}}",
    columns: {
      till: "Caisse",
      location: "Emplacement",
      currency: "Devise",
      expectedCash: "Espèces attendues en caisse",
      status: "Statut",
    },
    states: {
      selling: "En vente",
      ready: "Prête",
      inactive: "Inactive",
    },
    actions: {
      openRegister: "Encaisser une vente",
      reviewShift: "Vérifier la caisse",
      closeTill: "Compter les espèces",
      openTill: "Ouvrir la caisse",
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
