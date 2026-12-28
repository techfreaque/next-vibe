import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    inventory: "inventaire",
    stocktake: "comptage",
    accounting: "comptabilite",
  },
  status: {
    DRAFT: "Brouillon",
    COUNTING: "En cours",
    POSTED: "Comptabilisé",
    CANCELLED: "Annulé",
  },
  list: {
    title: "Inventaires",
    titleShort: "Inventaires",
    description:
      "Comptez ce qui se trouve vraiment en rayon, puis corrigez le stock et la comptabilité.",
    success: "Sessions d'inventaire chargées",
    empty: "Aucun inventaire pour l'instant.",
    pickCompany: "Sélectionnez une entreprise pour voir les inventaires.",
    createAction: "Nouvel inventaire",
    postAction: "Corriger le stock et la comptabilité",
    openJournal: "Ouvrir l'écriture",
    allStatuses: "Tous les statuts",
    back: "Retour",
    totalLabel: "Inventaires",
    postedLabel: "Sessions comptabilisées",
    openLabel: "Sessions ouvertes",
  },
  create: {
    title: "Nouvel inventaire",
    titleShort: "Nouvel inventaire",
    description:
      "Comptez un entrepôt. Les produits laissés vides ne changent pas.",
    success: "Comptage enregistré",
    createdNotice:
      "{{sessionNumber}} : {{lineCount}} produit(s) comptés, valeur de l'écart {{netVariance}}. Le stock ne change qu'à la correction.",
    submitAction: "Enregistrer le comptage",
    postNowAction: "Corriger le stock et la comptabilité",
    backToList: "Tous les inventaires",
    accountsSection: "Date, comptes et notes",
    addLine: "Ajouter un autre produit",
    removeLine: "Supprimer",
    countHint:
      "Saisissez ce que vous avez compté. Laissez vide ce que vous n'avez pas compté.",
    allMatch: "Tout correspond",
    summary: "{{count}} produits comptés sur {{total}}, écart {{value}}",
    pickWarehouse: "Choisissez un entrepôt pour voir ses produits.",
    noStock:
      "Cet entrepôt n'a pas encore de stock. Ajoutez les produits trouvés.",
    defaultAccount: "Compte standard",
    uncountedOnly: "Uniquement les produits à compter",
    noMatchingRows: "Aucun produit ne correspond à ces filtres.",
    searchProducts: "Rechercher un produit ou une référence",
  },
  post: {
    accountsSection: "Comptes",
    title: "Corriger le stock et la comptabilité",
    titleShort: "Corriger le stock et la comptabilité",
    description:
      "Le stock passe aux quantités comptées et l'écart est comptabilisé.",
    success: "Stock et comptabilité corrigés",
    postedNotice:
      "{{sessionNumber}} : {{adjustedLineCount}} produit(s) corrigés, valeur de l'écart {{netVariance}}.",
    replayNotice:
      "Relecture idempotente : résultat existant retourné pour {{sessionNumber}}.",
    submitAction: "Corriger le stock et la comptabilité",
    openJournal: "Voir l'écriture comptable",
    backToList: "Tous les inventaires",
    consequence:
      "Le stock passe aux quantités comptées et l'écart de valeur est comptabilisé. Cette opération est définitive.",
  },
  fields: {
    id: "ID session",
    sessionId: "Session d'inventaire",
    companyId: "Entreprise",
    warehouseId: "Entrepôt",
    warehouseName: "Entrepôt",
    sessionNumber: "Numéro",
    asOfDate: "Date",
    currency: "Devise",
    status: "Statut",
    inventoryAssetAccountId: "Compte de stock",
    varianceAccountId: "Compte pour l'écart",
    varianceJournalEntryId: "Écriture d'écart",
    varianceJournalEntryNumber: "Écriture comptable",
    notes: "Notes",
    idempotencyKey: "Clé d'idempotence",
    lines: "Lignes de comptage",
    productId: "Produit",
    productName: "Produit",
    binId: "Emplacement",
    lotId: "Lot",
    systemQty: "Attendu",
    countedQty: "Compté",
    varianceQty: "Écart",
    unitCostCents: "Coût unitaire (centimes)",
    varianceValueCents: "Valeur écart (centimes)",
    netVarianceValue: "Valeur de l'écart",
    reason: "Motif",
    lineCount: "Produits",
    varianceLineCount: "Produits avec écart",
    adjustedLineCount: "Produits corrigés",
    idempotentReplay: "Relecture idempotente",
    postedAt: "Comptabilisé le",
    createdAt: "Créé le",
    sessions: "Sessions",
    total: "Total",
    actions: "Actions",
  },
  placeholders: {
    asOfDate: "AAAA-MM-JJ",
    notes: "Notes de comptage ou périmètre d'audit",
    idempotencyKey: "Clé unique contre les doublons",
    reason: "ex. Casse, manquant, excédent",
    currency: "Devise de l'entreprise",
  },
  errors: {
    unauthorized: {
      title: "Connexion requise",
      description: "Connectez-vous pour accéder aux inventaires.",
    },
    validation: {
      title: "Données d'inventaire invalides",
      description:
        "Vérifiez l'entrepôt, la date, les quantités comptées et les comptes GL.",
    },
    forbidden: {
      title: "Accès refusé",
      description:
        "Vous n'avez pas l'autorisation de gérer les inventaires de cette entreprise.",
    },
    notFound: {
      title: "Introuvable",
      description: "Session, entrepôt, produit ou lot introuvable.",
    },
    conflict: {
      title: "Conflit d'inventaire",
      description:
        "Impossible de comptabiliser cette session (déjà comptabilisée, annulée, stock négatif ou période clôturée).",
    },
    server: {
      title: "Erreur serveur",
      description: "Impossible de traiter l'opération d'inventaire.",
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
    invalidDate: "Saisissez une date valide (AAAA-MM-JJ).",
    invalidAccount:
      "Les comptes d'actif et d'écart doivent être des comptes actifs et imputables de cette entreprise.",
    missingAccounts:
      "L'entreprise n'a pas de compte de stock ou de coût des ventes. Choisissez les deux comptes ou créez-les dans le plan comptable.",
    periodClosed:
      "Aucune période comptable ouverte ne couvre la date de l'inventaire.",
    alreadyPosted: "Cette session d'inventaire a déjà été comptabilisée.",
    sessionCancelled: "Une session annulée ne peut pas être comptabilisée.",
    invalidLot: "Le lot référencé n'appartient pas à cet entrepôt et produit.",
    lotUnderflow: "L'ajustement réduirait le lot lié en dessous de zéro.",
    insufficientStock:
      "L'ajustement violerait la politique de stock négatif de l'entrepôt.",
    duplicateIdempotencyKey:
      "Cette clé d'idempotence est déjà utilisée par une autre session.",
    lotCurrencyMismatch:
      "La devise du lot référencé ne correspond pas à la devise de la session d'inventaire.",
    missingExchangeRate:
      "Aucun taux de change n'est disponible pour convertir la devise d'inventaire vers la devise fonctionnelle de l'entreprise.",
    invalidSerialQty:
      "Les lots sérialisés doivent avoir une quantité comptée égale à 0 ou 1.",
    unbalancedJournal:
      "Les lignes comptables d'écart d'inventaire calculées sont invalides ou déséquilibrées.",
  },
};
