import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    journal: "journal",
    voucher: "piece-interne",
  },
  list: {
    title: "Pièces internes",
    titleShort: "Pièces internes",
    description:
      "Parcourez les pièces comptables internes numérotées et leurs écritures de journal comptabilisées.",
    success: "Pièces internes chargées",
    empty:
      "Aucune pièce interne n’a encore été comptabilisée pour cette société.",
    createAction: "Nouvelle pièce interne",
    openJournal: "Ouvrir l’écriture de journal",
    allTypes: "Tous les types de pièces",
    allStatuses: "Tous les statuts",
    previous: "Précédent",
    next: "Suivant",
    back: "Retour",
    pickCompany: "Sélectionnez une société pour afficher les pièces internes.",
    totalLabel: "Total des pièces",
    postedLabel: "Pièces comptabilisées",
  },
  create: {
    title: "Comptabiliser une pièce interne",
    titleShort: "Nouvelle pièce",
    description:
      "Créez et comptabilisez immédiatement une pièce interne équilibrée et numérotée à partir d’un modèle ou manuellement.",
    success: "Pièce interne comptabilisée",
    replayNotice:
      "Relecture idempotente : pièce existante {{voucherNumber}} renvoyée.",
    postedNotice:
      "Pièce {{voucherNumber}} comptabilisée et liée à l’écriture {{entryNumber}}.",
    submitAction: "Comptabiliser la pièce interne",
    templateSection: "Modèle facultatif",
    selectTemplate: "Sélectionner un modèle de journal",
    noTemplate: "Saisie manuelle (sans modèle)",
    loadTemplate: "Charger les lignes du modèle",
    voucherSection: "Détails de la pièce",
    linesSection: "Lignes comptables équilibrées",
    previewSection: "Aperçu de l’équilibre",
    addLine: "Ajouter une ligne",
    removeLine: "Supprimer",
    totalDebit: "Total débit",
    totalCredit: "Total crédit",
    balanced: "Équilibrée",
    unbalanced: "Déséquilibrée ({{diff}})",
    openJournal: "Voir l’écriture de journal",
    backToList: "Toutes les pièces internes",
    readOnlyNotice:
      "Vous disposez d’un accès en lecture seule au grand livre de cette société.",
    debitSide: "Débit",
    creditSide: "Crédit",
    selectAccount: "Sélectionner un compte",
  },
  voucherType: {
    GENERAL: "Général",
    ACCRUAL: "Charge/produit à payer ou à recevoir",
    DEFERRAL: "Régularisation différée",
    PROVISION: "Provision",
    ESTIMATED_ITEM: "Poste estimé",
    ADJUSTMENT: "Ajustement",
  },
  voucherStatus: {
    POSTED: "Comptabilisée",
    REVERSED: "Contrepassée",
  },
  fields: {
    companyId: "Société",
    voucherId: "ID de pièce",
    templateId: "Modèle de journal",
    voucherType: "Type de pièce",
    accountingDate: "Date comptable",
    currency: "Devise",
    description: "Description",
    evidenceReference: "Référence justificative",
    memo: "Mémo",
    idempotencyKey: "Clé d’idempotence",
    lines: "Lignes comptables",
    accountId: "Compte",
    accountCode: "Numéro de compte",
    accountName: "Nom du compte",
    side: "Sens",
    amount: "Montant",
    lineDescription: "Description de ligne",
    voucherNumber: "Numéro de pièce",
    journalEntryId: "ID d’écriture",
    journalEntryNumber: "Écriture de journal",
    periodId: "Période comptable",
    status: "Statut",
    total: "Total",
    page: "Page",
    pageSize: "Taille de page",
    totalDebit: "Total débit",
    totalCredit: "Total crédit",
    createdAt: "Créé le",
    idempotentReplay: "Relecture idempotente",
    vouchers: "Pièces internes",
  },
  placeholders: {
    evidenceReference: "ex. DOC-2026-014 / Note n°12",
    description: "Décrivez l’ajustement comptable ou la pièce interne",
    memo: "Note d’audit interne facultative",
    idempotencyKey: "Clé unique facultative pour éviter les doublons",
    lineDescription: "Libellé de ligne",
  },
  errors: {
    unauthorized: {
      title: "Connexion requise",
      description: "Connectez-vous pour accéder aux pièces internes.",
    },
    validation: {
      title: "Détails de pièce invalides",
      description:
        "Vérifiez les champs, les comptes et l’équilibre des montants.",
    },
    forbidden: {
      title: "Accès refusé",
      description:
        "Vous n’avez pas l’autorisation d’effectuer cette action pour cette société.",
    },
    notFound: {
      title: "Introuvable",
      description:
        "La pièce ou le modèle demandé est introuvable pour cette société.",
    },
    conflict: {
      title: "Conflit de comptabilisation",
      description:
        "Impossible de comptabiliser dans une période clôturée ou verrouillée.",
    },
    server: {
      title: "Erreur serveur",
      description: "Impossible de traiter la pièce interne pour le moment.",
    },
    unknown: {
      title: "Erreur inattendue",
      description: "Une erreur inattendue est survenue lors du traitement.",
    },
    network: {
      title: "Erreur réseau",
      description: "La connexion a été interrompue pendant le traitement.",
    },
    unsavedChanges: {
      title: "Modifications non enregistrées",
      description:
        "Vous avez des modifications non enregistrées dans ce formulaire.",
    },
    periodClosed:
      "Aucune période comptable ouverte ne couvre la date comptable sélectionnée.",
    invalidDate: "Saisissez une date calendaire valide (AAAA-MM-JJ).",
    invalidEvidence:
      "Fournissez une référence justificative de 1 à 200 caractères.",
    missingDescription:
      "Fournissez une description ou choisissez un modèle avec description par défaut.",
    missingLines:
      "Fournissez au moins deux lignes équilibrées ou choisissez un modèle enregistré.",
    unbalancedLines:
      "Les totaux débit et crédit doivent être strictement égaux et positifs.",
    invalidAccount:
      "Chaque ligne doit référencer un compte actif et imputable de cette société.",
    currencyMismatch:
      "Toutes les lignes doivent utiliser la devise comptable de la société.",
    templateNotFound:
      "Le modèle de journal sélectionné est introuvable pour cette société.",
  },
};
