import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    payment: "paiement",
    dashboard: "tableau-de-bord",
  },
  get: {
    title: "Tableau de bord des paiements",
    titleShort: "Tableau de bord",
    description:
      "Vue d'ensemble des factures, factures fournisseurs et paiements",
    form: {
      title: "Tableau de bord",
      description: "Vue d'ensemble des paiements de votre entreprise",
    },
    response: {
      invoiceNumber: "Numéro de facture",
      customerName: "Client",
      amountDue: "Montant dû",
      estimates: "Devis",
      byCurrency: "Totaux par devise",
      openInvoices: "Factures ouvertes",
      overdueInvoices: "En retard",
      unpaidBills: "Factures fournisseurs impayées",
      draftInvoices: "Factures en brouillon",
      currency: "Devise",
      recentInvoices: "Factures récentes",
      openCount: "Nombre ouvertes",
      openTotal: "Total ouvert",
      overdueCount: "Nombre en retard",
      overdueTotal: "Total en retard",
      unpaidCount: "Nombre impayées",
      unpaidTotal: "Total impayé",
      draftCount: "Nombre de brouillons",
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
  companyId: {
    label: "Entreprise",
    description: "L'entreprise dont afficher le tableau de bord",
    placeholder: "Saisissez l'ID de l'entreprise",
  },
  widget: {
    creditNote: "Avoir",
    documentCountOne: "1 document",
    estimateDraftOne: "1 brouillon",
    documentCount: "{{count}} documents",
    draftHint: "Pas encore émises",
    noRecentEstimatesHint:
      "Les devis envoyés apparaissent ici avec la réponse du client.",
    columns: {
      number: "Numéro",
      customer: "Client",
      status: "Statut",
      total: "Total",
      open: "Ouvert",
    },
    unnumberedInvoice: "Facture sans numéro",
    estimatesSent: "Devis envoyés",
    estimateDrafts: "{{count}} brouillons",
    recentEstimates: "Devis récents",
    noRecentEstimates: "Aucun devis pour l'instant",
    validUntil: "Valable jusqu'au {{date}}",
    noRecentInvoicesHint:
      "Créez votre première facture. Vous verrez ici son échéance et la date de paiement.",
    commercialDocuments: "Documents commerciaux",
    retry: "Réessayer",
    loading: "Chargement du tableau de bord...",
    noData: "Aucune entreprise sélectionnée.",
    noDataHint: "Choisissez une entreprise pour voir ses paiements.",
    openInvoices: "Factures ouvertes",
    overdue: "En retard",
    unpaidBills: "Factures fournisseurs impayées",
    draftInvoices: "Brouillons de factures",
    newInvoice: "Nouvelle facture",
    allInvoices: "Toutes les factures",
    newEstimate: "Nouveau devis",
    allEstimates: "Devis",
    recentInvoices: "Factures récentes",
    noRecentInvoices: "Aucune facture émise pour l'instant",
    view: "Voir",
    due: "Échéance",
    status: {
      draft: "Brouillon",
      open: "Ouverte",
      paid: "Payée",
      void: "Annulée",
      uncollectible: "Irrécouvrable",
    },
  },
};
