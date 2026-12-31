import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    payment: "paiement",
  },
  get: {
    title: "Chiffres de facturation",
    titleShort: "Chiffres",
    description:
      "Factures ouvertes et en retard, factures fournisseurs impayées, brouillons et devis envoyés, en chiffres pour les tableaux de bord.",
    fields: {
      recurringSearch: "Rechercher des factures récurrentes",
      companyId: {
        label: "Entreprise",
        description: "L'entreprise dont afficher le tableau de bord",
      },
      range: "Période",
      figures: "Seulement ces chiffres",
    },
    figures: {
      recurringMonthly: {
        label: "Récurrentes : montant par mois",
        description:
          "Ce que rapportent en un mois les factures en cours. Trimestres et années sont répartis à parts égales.",
      },
      recurringRunning: "Récurrentes : en cours",
      recurringDueSoon: "Récurrentes : à payer dans les 7 jours",
      recurringOverdue: "Récurrentes : paiement en retard",
      openInvoices: {
        label: "Factures ouvertes",
      },
      overdueInvoices: {
        label: "En retard chez les clients",
      },
      unpaidBills: {
        label: "Factures fournisseurs impayées",
      },
      billsToPay: {
        label: "Factures à payer",
        description:
          "Factures fournisseurs approuvées moins ce qui est déjà réglé",
      },
      draftInvoices: {
        label: "Brouillons de factures",
        note: "Pas encore émises",
      },
      sentQuotes: {
        label: "Devis envoyés",
      },
      recentInvoices: {
        label: "Factures récentes",
      },
      recentQuotes: {
        label: "Devis récents",
      },
      billsReceived: {
        label: "Factures reçues",
      },
      billsSettled: {
        label: "Factures réglées",
      },
      recentBills: {
        label: "Dernières factures fournisseurs",
      },
      customersOverLimit: {
        label: "Clients au-dessus de leur plafond",
        description: "Doivent plus que le plafond de crédit fixé",
      },
      lateInstalments: {
        label: "Échéances en retard",
        description: "Échéances dépassées des plans de paiement en cours",
      },
      lateFeesApproved: "Frais de retard approuvés",
      lateFeesWaived: "Frais de retard non facturés",
      lateFeeOverdueInvoices: "Factures en retard",
      lateFeesToApprove: {
        label: "Pénalités de retard à valider",
        description: "Calculées sur des factures échues, décision en attente",
      },
    },
    documents: {
      one: "1 document",
      many: "{{count}} documents",
    },
    drafts: {
      one: "1 brouillon",
      many: "{{count}} brouillons",
    },
    columns: {
      supplier: "Fournisseur",
      date: "Date",
      customer: "Client",
      number: "Numéro",
      due: "Échéance",
      validUntil: "Valable jusqu'au",
      status: "Statut",
      total: "Total",
      open: "Ouvert",
    },
    noCustomer: "Sans client",
    unnumbered: "Brouillon",
    actions: {
      send: "Envoyer",
      makeInvoice: "Créer la facture",
    },
    links: {
      recurring: "Factures récurrentes",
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
