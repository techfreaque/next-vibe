import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    lotValueByCurrency: "Valeur des lots",
  },
  tags: {
    inventory: "inventaire",
    lots: "lots",
    fifo: "fifo",
  },
  trackingType: {
    BATCH_LOT: "Lot",
    SERIAL: "Numéro de série",
  },
  status: {
    OPEN: "En stock",
    DEPLETED: "Épuisé",
    EXPIRED: "Expiré",
    QUARANTINED: "Bloqué",
  },
  expiryStatus: {
    EXPIRED: "Expiré",
    EXPIRING_SOON: "Expire bientôt",
    OK: "Valide",
    NONE: "Sans expiration",
  },
  list: {
    title: "Lots et numéros de série",
    titleShort: "Lots",
    description:
      "Chaque livraison avec son numéro de lot : ce qu'il en reste, ce qu'elle a coûté et sa date d'expiration.",
    success: "Lots chargés",
    empty: "Aucun lot pour l'instant",
    receiveAction: "Réceptionner un lot",
    consumeAction: "Sortir du stock",
    back: "Retour",
    openLabel: "En stock",
    expiringLabel: "Expirés ou bientôt expirés",
    emptyHint:
      "Réceptionnez des articles avec un numéro de lot ou de série. Vous verrez ce qui expire et ce qu'il reste.",
  },
  receive: {
    title: "Réceptionner un lot ou un numéro de série",
    titleShort: "Réceptionner",
    description:
      "Met en stock un lot livré ou un article numéroté, avec son coût et sa date d'expiration.",
    success: "Entré en stock",
    receivedNotice:
      "Lot {{lotNumber}} ({{quantity}} unités) réceptionné dans {{warehouseName}}.",
    submitAction: "Réceptionner le lot",
    sectionTitle: "Ce qui est arrivé",
    backToList: "Tous les lots",
    receiveAnother: "Réceptionner un autre",
    moreTitle: "Plus de détails",
  },
  consume: {
    title: "Sortir d'abord le stock le plus ancien",
    titleShort: "Sortir du stock",
    description:
      "Prélève d'abord dans les lots les plus anciens et comptabilise leur coût.",
    success: "Stock sorti",
    consumedNotice:
      "{{quantity}} prélevés sur {{sliceCount}} lots, coût {{totalCost}}.",
    replayNotice:
      "Relecture idempotente : allocation FIFO existante retournée pour {{idempotencyKey}}.",
    submitAction: "Sortir",
    sectionTitle: "Que sortez-vous ?",
    slicesTitle: "Prélevé sur ces lots",
    backToList: "Tous les lots",
    consumeAnother: "Autre sortie",
  },
  fields: {
    counterAccountId: "Compte de contrepartie",
    counterAccountIdHint:
      "Compte mouvementé en face du stock. Laissez vide pour utiliser le compte de coût des marchandises vendues.",
    valuation: "Écriture comptable",
    valuationPosted: "Comptabilisé",
    valuationJournalEntryId: "Écriture",
    valuationReason: "Non comptabilisé car",
    id: "ID lot",
    companyId: "Entreprise",
    warehouseId: "Entrepôt",
    warehouseName: "Entrepôt",
    productId: "Produit",
    productName: "Produit",
    productSku: "SKU",
    binId: "Emplacement",
    binCode: "Emplacement",
    trackingType: "Suivi par",
    lotNumber: "Numéro de lot",
    serialNumber: "Numéro de série",
    receivedAt: "Reçu le",
    expiresAt: "Expire le",
    initialQty: "Reçu",
    remainingQty: "En stock",
    quantity: "Quantité",
    unitCostCents: "Coût unitaire (centimes)",
    unitCost: "Coût unitaire",
    totalCostCents: "Coût total (centimes)",
    totalValue: "Valeur",
    weightedUnitCostCents: "COGS unitaire pondéré (centimes)",
    currency: "Devise",
    sourceReference: "Document",
    movementReference: "Référence",
    idempotencyKey: "Clé d'idempotence",
    issuedAt: "Sorti le",
    includeExpired: "Utiliser aussi les lots périmés",
    notes: "Notes",
    status: "Statut",
    expiryStatus: "Expiration",
    daysUntilExpiry: "Jours avant expiration",
    expiringWithinDays: "Expire sous (jours)",
    asOfDate: "À la date du",
    movementId: "ID mouvement",
    quantityOnHand: "Qté disponible",
    idempotentReplay: "Relecture idempotente",
    lots: "Lots",
    slices: "Lots utilisés",
    total: "Total",
    createdAt: "Créé le",
    search: "Rechercher",
  },
  placeholders: {
    lotNumber: "ex. LOT-2026-001",
    serialNumber: "Uniquement pour une pièce numérotée",
    expiresAt: "AAAA-MM-JJ",
    sourceReference: "ex. PO-2026-0142",
    movementReference: "ex. SO-2026-0388",
    idempotencyKey: "Clé unique contre les doublons FIFO",
    notes: "Note d'entrepôt optionnelle",
  },
  errors: {
    missingRate:
      "Aucun taux de change pour la devise du lot à cette date. Ajoutez un taux puis réessayez.",
    unauthorized: {
      title: "Connexion requise",
      description: "Connectez-vous pour accéder aux lots d'inventaire.",
    },
    validation: {
      title: "Paramètres de lot invalides",
      description: "Vérifiez les quantités, numéros de série, coûts et dates.",
    },
    forbidden: {
      title: "Accès refusé",
      description:
        "Vous n'avez pas l'autorisation de gérer les lots de cette entreprise.",
    },
    notFound: {
      title: "Introuvable",
      description: "Entrepôt, produit, emplacement ou lot introuvable.",
    },
    conflict: {
      title: "Impossible",
      description:
        "Le stock ne suffit pas ou le numéro de série est déjà utilisé.",
    },
    server: {
      title: "Erreur serveur",
      description: "Impossible de traiter l'opération de lot actuellement.",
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
      description: "Vous avez des modifications non enregistrées.",
    },
    serialRequiresOne:
      "Les articles sérialisés doivent avoir une quantité de 1 et un numéro de série.",
    duplicateSerial:
      "Ce numéro de série est déjà enregistré pour ce produit dans cette entreprise.",
    invalidBin: "L'emplacement sélectionné n'appartient pas à cet entrepôt.",
    invalidDate: "Saisissez une date calendaire valide (AAAA-MM-JJ).",
    insufficientFifoStock:
      "L'entrepôt ne contient pas autant de ce produit. Saisissez une quantité plus petite ou réceptionnez d'abord des articles.",
    mixedCurrency:
      "Ces lots ont été achetés dans des devises différentes. Sortez une quantité plus petite pour ne toucher qu'une devise.",
  },
};
