import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    registerTotals: "Ventes par devise",
  },
  category: "Ventes",
  tags: {
    sales: "ventes",
    register: "journal des ventes",
  },
  enums: {
    channel: {
      website: "Site web",
      pos: "Caisse",
      invoice: "Facture",
    },
    kind: {
      sale: "Vente",
      refund: "Remboursement",
    },
  },
  list: {
    title: "Toutes les ventes",
    titleShort: "Toutes les ventes",
    description:
      "Chaque vente et chaque remboursement dans une seule liste : paiements sur le site, factures et caisse, datés du jour d'encaissement.",
    fields: {
      companyId: {
        label: "Entreprise",
        description: "L'entreprise dont vous voulez voir les ventes.",
      },
      search: {
        label: "Recherche",
        description: "Numéro ou nom du client.",
        placeholder: "Numéro ou client",
      },
      channel: {
        label: "Canal",
        description: "Où la vente a eu lieu.",
        placeholder: "Tous les canaux",
      },
      kind: {
        label: "Type",
        description: "Ventes ou remboursements.",
        placeholder: "Ventes et remboursements",
      },
      from: { label: "Du", description: "Premier jour (date de facture)." },
      to: { label: "Au", description: "Dernier jour (date de facture)." },
      page: { label: "Page", description: "Numéro de page." },
      pageSize: { label: "Par page", description: "Lignes par page." },
    },
    response: {
      total: "Nombre de ventes",
      currentPage: "Page",
      pageSizeApplied: "Par page",
      pageCount: "Pages",
      selectedCompanyId: "Entreprise",
      sales: "Ventes",
      id: "ID",
      source: "Pièce",
      day: "Date",
      number: "Numéro",
      customerName: "Client",
      channel: "Canal",
      provider: "Prestataire de paiement",
      kind: "Type",
      currency: "Devise",
      amount: "Montant",
      pageTotals: "Totaux de cette page",
      totals: "Totaux par devise",
    },
    widget: {
      loading: "Chargement des ventes...",
      empty: "Aucune vente sur cette période.",
      emptyHint:
        "Les paiements sur le site, les factures et les ventes en caisse apparaissent ici le jour du paiement.",
      noMatch: "Aucune vente ne correspond à ces filtres.",
      count: "{{shown}} sur {{total}} ventes",
      previous: "Précédent",
      next: "Suivant",
      pageOf: "Page {{page}} sur {{pages}}",
      noCustomer: "Sans client",
      presetThisYear: "Cette année",
      presetRefunds: "Remboursements",
      presetWebsite: "Site web",
      all: "Tout",
    },
    errors: {
      validation: {
        title: "Vérifiez votre saisie",
        description: "Une valeur de filtre n'est pas valide.",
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
        title: "Données modifiées",
        description:
          "Quelque chose a changé pendant le chargement. Rechargez la liste.",
      },
      server: {
        title: "Ventes non chargées",
        description: "Le serveur n'a pas pu charger les ventes. Réessayez.",
      },
      unknown: {
        title: "Une erreur est survenue",
        description: "Les ventes n'ont pas pu être chargées. Réessayez.",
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
      title: "Ventes chargées",
      description: "Toutes les ventes et remboursements de la période.",
    },
  },
};
