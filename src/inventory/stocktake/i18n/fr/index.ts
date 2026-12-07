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
    title: "Sessions d'inventaire physique",
    titleShort: "Inventaire physique",
    description:
      "Gérez les comptages à date, les écarts théorique/réel et les écritures d'écart en comptabilité.",
    success: "Sessions d'inventaire chargées",
    empty:
      "Aucune session d'inventaire n'a encore été créée pour cette entreprise.",
    pickCompany: "Sélectionnez une entreprise pour voir les inventaires.",
    createAction: "Nouvel inventaire",
    postAction: "Comptabiliser l'écart",
    openJournal: "Ouvrir l'écriture",
    allStatuses: "Tous les statuts",
    back: "Retour",
    totalLabel: "Total sessions",
    postedLabel: "Sessions comptabilisées",
    openLabel: "Sessions ouvertes",
  },
  create: {
    title: "Créer une session d'inventaire",
    titleShort: "Nouvel inventaire",
    description:
      "Capturez les stocks théoriques à une date, saisissez les quantités comptées et prévisualisez les écarts.",
    success: "Session d'inventaire créée",
    createdNotice:
      "Session {{sessionNumber}} créée avec {{lineCount}} ligne(s) et un écart net de {{netVariance}}.",
    submitAction: "Créer l'inventaire",
    postNowAction: "Comptabiliser les écarts (stock & GL)",
    backToList: "Toutes les sessions",
    sessionSection: "Paramètres de session",
    accountsSection: "Comptes GL d'écart",
    linesSection: "Lignes de comptage",
    addLine: "Ajouter une ligne",
    removeLine: "Supprimer",
  },
  post: {
    title: "Comptabiliser les écarts d'inventaire",
    titleShort: "Comptabiliser",
    description:
      "Enregistrez atomiquement les ajustements de stock, mettez à jour les lots et passez l'écriture GL équilibrée.",
    success: "Inventaire comptabilisé",
    postedNotice:
      "Session {{sessionNumber}} comptabilisée ({{adjustedLineCount}} ajustement(s), écart net {{netVariance}}).",
    replayNotice:
      "Relecture idempotente : résultat existant retourné pour {{sessionNumber}}.",
    submitAction: "Comptabiliser l'inventaire",
    sectionTitle: "Confirmation de comptabilisation",
    openJournal: "Voir l'écriture comptable",
    backToList: "Toutes les sessions",
  },
  fields: {
    id: "ID session",
    sessionId: "Session d'inventaire",
    companyId: "Entreprise",
    warehouseId: "Entrepôt",
    warehouseName: "Entrepôt",
    sessionNumber: "Numéro de session",
    asOfDate: "À la date du",
    currency: "Devise",
    status: "Statut",
    inventoryAssetAccountId: "Compte d'actif stock",
    varianceAccountId: "Compte d'écart d'inventaire",
    varianceJournalEntryId: "Écriture d'écart",
    varianceJournalEntryNumber: "Écriture comptable",
    notes: "Notes",
    idempotencyKey: "Clé d'idempotence",
    lines: "Lignes de comptage",
    productId: "Produit",
    productName: "Produit",
    binId: "Emplacement",
    lotId: "Lot",
    systemQty: "Qté système",
    countedQty: "Qté comptée",
    varianceQty: "Écart qté",
    unitCostCents: "Coût unitaire (centimes)",
    varianceValueCents: "Valeur écart (centimes)",
    netVarianceValue: "Écart net",
    reason: "Motif",
    lineCount: "Lignes",
    varianceLineCount: "Lignes avec écart",
    adjustedLineCount: "Lignes ajustées",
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
      "Les deux comptes GL sont requis pour comptabiliser un écart non nul.",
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
