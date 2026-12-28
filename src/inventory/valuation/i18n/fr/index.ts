import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    inventory: "inventaire",
    valuation: "valorisation",
    ageing: "anciennete",
  },
  buckets: {
    "0-30": "0–30 jours",
    "31-60": "31–60 jours",
    "61-90": "61–90 jours",
    "91-180": "91–180 jours",
    "180+": "180+ jours",
  },
  expiryStatus: {
    EXPIRED: "Expiré",
    EXPIRING_SOON: "Expire bientôt",
    OK: "Valide",
    NONE: "Sans expiration",
  },
  lotStatus: {
    OPEN: "Ouvert",
    DEPLETED: "Épuisé",
    EXPIRED: "Expiré",
    QUARANTINED: "Quarantaine",
  },
  report: {
    title: "Valorisation FIFO & ancienneté des stocks",
    titleShort: "Valorisation & âge",
    description:
      "La valeur de vos lots, leur durée en stock et ceux qui expirent bientôt.",
    success: "Rapport de valorisation chargé",
    empty: "Aucune marchandise enregistrée par lot",
    pickCompany:
      "Sélectionnez une entreprise pour afficher la valorisation FIFO.",
    back: "Retour",
    receiveLotAction: "Réceptionner un lot",
    consumeFifoAction: "Sortir en FIFO",
    stocktakeAction: "Inventaire physique",
    totalValueLabel: "Valeur FIFO ({{currency}})",
    openQtyLabel: "Unités ouvertes ({{currency}})",
    expiringSoonLabel: "Expire bientôt (≤ {{days}} j)",
    expiredLabel: "Lots expirés",
    ageingSection: "Ancienneté des stocks ({{currency}})",
    expiryAlertSection: "Alertes d'expiration",
    expiryAlertEmpty: "Aucun lot expiré ou expirant sous {{days}} jours.",
    warehouseSection: "Valorisation par entrepôt",
    productSection: "Valorisation par produit",
    lotSection: "Couches de lots FIFO ouvertes",
    daysLeft: "{{days}} j restants",
    daysPast: "{{days}} j dépassés",
    emptyHint:
      "Ce rapport montre l’âge des lots et ceux qui expirent. La valeur du reste du stock se trouve dans les niveaux de stock.",
    stockLevels: "Niveaux de stock",
  },
  fields: {
    companyId: "Entreprise",
    warehouseId: "Entrepôt",
    productId: "Produit",
    asOfDate: "À la date du",
    expiringWithinDays: "Expire sous (jours)",
    currency: "Devise",
    bucket: "Tranche d'âge",
    quantity: "Quantité",
    value: "Valeur FIFO",
    share: "Part",
    lotCount: "Lots",
    warehouseName: "Entrepôt",
    productName: "Produit",
    lotNumber: "Numéro de lot",
    serialNumber: "N° de série",
    binCode: "Emplacement",
    receivedAt: "Reçu le",
    expiresAt: "Expire le",
    ageDays: "Âge (jours)",
    unitCost: "Coût unitaire",
    weightedUnitCost: "Coût unit. pondéré",
    expiryStatus: "Statut expiration",
    status: "Statut",
    currencySummaries: "Synthèses par devise",
    warehouseSummaries: "Synthèses par entrepôt",
    productSummaries: "Synthèses par produit",
    lots: "Couches de lots",
  },
  errors: {
    unauthorized: {
      title: "Connexion requise",
      description: "Connectez-vous pour consulter la valorisation des stocks.",
    },
    validation: {
      title: "Filtres invalides",
      description: "Vérifiez l'entreprise, la date et la fenêtre d'expiration.",
    },
    forbidden: {
      title: "Accès refusé",
      description:
        "Vous n'avez pas l'autorisation de consulter cette valorisation.",
    },
    notFound: {
      title: "Introuvable",
      description: "L'entrepôt ou l'entreprise demandé est introuvable.",
    },
    conflict: {
      title: "Conflit de valorisation",
      description:
        "Impossible de rapprocher la valorisation pour cette demande.",
    },
    server: {
      title: "Erreur serveur",
      description: "Impossible de calculer la valorisation actuellement.",
    },
    unknown: {
      title: "Erreur inattendue",
      description: "Une erreur inattendue est survenue.",
    },
    network: {
      title: "Erreur réseau",
      description: "Connexion interrompue.",
    },
    unsavedChanges: {
      title: "Modifications non enregistrées",
      description: "Vous avez des filtres non enregistrés.",
    },
    invalidDate: "Saisissez une date calendaire valide (AAAA-MM-JJ).",
  },
};
