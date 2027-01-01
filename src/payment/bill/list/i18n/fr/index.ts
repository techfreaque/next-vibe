import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    collectionSummary: "Factures de cette liste",
  },
  duplicates: {
    scheduled: "Contrôle planifié",
    current: "Résultats actuels",
    lastScheduled: "Dernier contrôle planifié le {{when}}",
    moreScheduled:
      "Consultez les résultats actuels pour voir la liste complète.",
    scheduleDescription:
      "Recherche des indices de doublons dans les factures fournisseurs.",
    companiesReviewed: "Sociétés contrôlées",

    report: "Contrôle des doublons",
    backToBills: "Revenir aux factures",
    chooseCompany: "Choisissez une société pour contrôler ses factures.",
    matches: "Factures correspondantes",
    empty: "Aucun indice de doublon.",
    exact: "Correspondance exacte",
    possible: "Doublon possible",
    sameOriginal: "Original archivé identique",
    sameReference: "Même fournisseur et même numéro de facture",
    similarReference: "Numéro de facture proche",
    sameAmountAndDate: "Même montant et dates proches",
    noReference: "Sans numéro de facture",
    reversed: "Écriture contrepassée",
    archived: "Original archivé",
    source: {
      manual: "Saisie manuelle",
      mailbox: "Boîte de réception",
      imported: "Import comptable",
      bank: "Relevé bancaire",
      purchaseOrder: "Bon de commande",
      supplierEvidence: "Justificatif fournisseur",
    },
    postedConflict:
      "Une facture identique est déjà comptabilisée. Comparez les pièces dans le contrôle des doublons.",
    previous: "Page précédente",
    next: "Page suivante",
  },
  collection: {
    total: "Total",
    dateFrom: "Date de facture à partir du",
    dateTo: "Date de facture jusqu’au",
    unpaid: "Impayées",
    needsReview: "À vérifier",
    dueWeek: "D’ici 7 jours",
  },
  tags: {
    payment: "paiement",
    bill: "facture-fournisseur",
    ap: "comptabilité-fournisseurs",
  },
  get: {
    title: "Factures fournisseurs",
    titleShort: "Factures fournisseurs",
    description:
      "Recherchez par numéro de facture, nom du fournisseur ou identifiant. Filtrez par entreprise ou statut.",
    errors: {
      validation: {
        title: "Erreur de validation",
        description: "Vérifiez les paramètres de filtre",
      },
      unauthorized: {
        title: "Non connecté",
        description: "Connectez-vous pour voir les factures",
      },
      forbidden: {
        title: "Accès refusé",
        description: "Vous n'êtes pas membre de cette entreprise",
      },
      conflict: { title: "Conflit", description: "Conflit de données" },
      server: {
        title: "Erreur serveur",
        description: "Impossible de charger les factures",
      },
      unknown: {
        title: "Erreur inconnue",
        description: "Une erreur inattendue s'est produite",
      },
      network: {
        title: "Erreur réseau",
        description: "Vérifiez votre connexion",
      },
      notFound: {
        title: "Introuvable",
        description: "Entreprise introuvable",
      },
      unsavedChanges: {
        title: "Modifications non enregistrées",
        description: "Vous avez des modifications non enregistrées",
      },
    },
    success: {
      title: "Factures chargées",
      description: "Factures fournisseurs récupérées",
    },
    response: {
      totalCount: "Total",
      id: "ID",
      supplierName: "Fournisseur",
      billNumber: "N° de facture",
      billDate: "Date de facture",
      dueDate: "Date d'échéance",
      currency: "Devise",
      billTotal: "Montant initial de la facture",
      actualCost: "Coût après avoirs",
      openAmount: "Reste à payer",
      openShort: "{{amount}} restant dû",
      status: "Statut",
      createdAt: "Créée le",
    },
  },
  companyId: {
    label: "Entreprise",
    description: "Filtrer par entreprise",
    placeholder: "UUID de l'entreprise",
  },
  search: {
    label: "Rechercher des documents",
    description: "Numéro de facture, fournisseur ou montant",
    placeholder: "N°, fournisseur, montant",
  },
  status: {
    label: "Statut",
    description: "Filtrer par statut de facture",
    placeholder: "Tous les statuts",
  },
  page: { label: "Page", description: "Numéro de page" },
  pageSize: { label: "Par page", description: "Résultats par page" },
  enums: {
    billStatus: {
      AWAITING_BANK: "Payé, en attente du relevé bancaire",
      DRAFT: "Brouillon",
      RECEIVED: "Reçue",
      APPROVED: "Approuvée",
      PAID: "Payée",
      DISPUTED: "Contestée",
      VOIDED: "Annulée",
    },
  },
  widget: {
    incomingBills: "Factures reçues par e-mail",
    filters: "Filtres",
    pageCount: "Nombre de pages",
    back: "Retour",
    title: "Factures fournisseurs",
    newBill: "Enregistrer une facture",
    loading: "Chargement des factures...",
    empty: {
      title: "Aucune facture fournisseur",
      hint: "Enregistrez une facture dès que vous recevez celle d'un fournisseur.",
      cta: "Enregistrer une facture",
    },
    company: {
      select: "Choisir une entreprise",
      selected: "Entreprise sélectionnée",
    },
    due: "Échéance",
    overdue: "En retard",
    notApproved: "Pas encore approuvée",
    view: "Voir",
  },
};
