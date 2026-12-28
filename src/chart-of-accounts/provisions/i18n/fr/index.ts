import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    provisions: "provisions",
    impairment: "depreciations",
    accounting: "comptabilite",
  },
  list: {
    title: "Provisions et dépréciations",
    titleShort: "Provisions",
    description:
      "Gérez les provisions (litiges, garanties, impôts, congés) et dépréciations avec comptabilisation au grand livre, utilisation, reprise et aperçu de balance âgée.",
    success: "Registre des provisions chargé",
    empty:
      "Aucune provision ni dépréciation n'a encore été enregistrée pour cette société.",
    createAction: "Nouvelle provision",
    allKinds: "Toutes les natures",
    allStatuses: "Tous les statuts",
    back: "Retour",
    pickCompany:
      "Sélectionnez une société pour consulter les provisions et dépréciations.",
    showAgingPreview: "Afficher l'aperçu balance âgée",
    hideAgingPreview: "Masquer l'aperçu balance âgée",
    totalProvisions: "Total des provisions",
    activeBalance: "Solde actif restant",
    totalUtilized: "Utilisé",
    totalReleased: "Repris",
    reconciliationTitle: "Rapprochement grand livre par devise",
    registerRemaining: "Solde actif du registre",
    glNetCredit: "Solde créditeur grand livre",
    variance: "Écart",
    agingPreviewTitle: "Aperçu dépréciation créances douteuses (balance âgée)",
    agingDisclaimer:
      "Suggestion indicative basée sur l'ancienneté : la déductibilité fiscale des provisions et dépréciations varie selon la juridiction et requiert l'examen d'un expert-comptable.",
    agingTiersTitle: "Tranches d'ancienneté",
    agingInvoicesTitle: "Créances ouvertes échues",
    agingEmpty:
      "Aucune facture client ouverte ne correspond aux tranches de dépréciation.",
    createFromAgingAction: "Créer un brouillon depuis l'aperçu",
    eventsHistoryTitle: "Événements et écritures comptables",
    noEvents: "Brouillon uniquement - non encore comptabilisé au grand livre.",
    actionPost: "Comptabiliser",
    actionIncrease: "Dotation complémentaire",
    actionUtilize: "Utiliser",
    actionRelease: "Reprendre",
    openJournal: "Ouvrir l'écriture",
    basisLabel: "Base d'évaluation",
    counterpartyLabel: "Tiers",
    sourceDocLabel: "Pièce justificative",
    reviewDateLabel: "Date de revue",
    effectiveDateLabel: "Date d'effet",
  },
  create: {
    title: "Créer une provision ou dépréciation",
    titleShort: "Nouvelle provision",
    description:
      "Enregistrez un brouillon de provision ou de dépréciation avant sa comptabilisation au grand livre.",
    success: "Brouillon de provision créé",
    createdNotice:
      "Brouillon {{provisionNumber}} créé. Vérifiez les informations puis comptabilisez-le au grand livre.",
    submitAction: "Créer le brouillon",
    detailsSection: "Détails de la provision",
    accountsSection: "Comptes de charge et de provision",
    datesSection: "Dates et devise",
    selectAccount: "Sélectionner un compte",
    viewProvisions: "Toutes les provisions",
    postNowAction: "Comptabiliser au grand livre",
    readOnlyNotice:
      "Vous disposez d'un accès en lecture seule au grand livre de cette société.",
    back: "Retour",
  },
  action: {
    title: "Comptabiliser ou ajuster la provision",
    titleShort: "Action provision",
    description:
      "Exécutez une comptabilisation, dotation complémentaire, utilisation ou reprise atomique et idempotente au grand livre.",
    success: "Événement enregistré",
    idempotentNotice:
      "L'événement {{eventType}} a déjà été enregistré (relecture idempotente, écriture {{journalEntryNumber}}).",
    appliedNotice:
      "{{eventType}} appliqué à {{provisionNumber}} avec l'écriture {{journalEntryNumber}}.",
    submitAction: "Comptabiliser l'événement",
    detailsSection: "Détails de l'événement",
    accountingSection: "Compte de contrepartie et idempotence",
    selectCounterAccount: "Sélectionner le compte de contrepartie",
    counterAccountHint:
      "Obligatoire pour l'utilisation (ex. compte client ou règlement). Optionnel pour la reprise (par défaut le compte de charge initial).",
    viewProvisions: "Toutes les provisions",
    openJournal: "Ouvrir l'écriture",
    readOnlyNotice:
      "Vous disposez d'un accès en lecture seule au grand livre de cette société.",
    back: "Retour",
    generateKeyAction: "Nouvelle clé",
  },
  kind: {
    BAD_DEBT_ALLOWANCE: "Dépréciation des créances douteuses",
    INVENTORY_IMPAIRMENT: "Dépréciation des stocks",
    ASSET_IMPAIRMENT: "Dépréciation d'immobilisations",
    LEGAL_PROVISION: "Provision pour litiges",
    WARRANTY_PROVISION: "Provision pour garanties",
    TAX_PROVISION: "Provision pour impôts",
    UNUSED_VACATION_PROVISION: "Provision pour congés payés",
    OTHER_PROVISION: "Autre provision",
  },
  status: {
    DRAFT: "Brouillon",
    POSTED: "Comptabilisée",
    PARTIALLY_RELEASED: "Partiellement reprise",
    RELEASED: "Reprise",
    UTILIZED: "Utilisée",
  },
  eventType: {
    POST: "Dotation initiale",
    INCREASE: "Augmentation",
    UTILIZE: "Utilisation",
    RELEASE: "Reprise / annulation",
  },
  fields: {
    companyId: "Société",
    provisionId: "ID provision",
    provisionNumber: "Numéro de provision",
    kind: "Nature",
    status: "Statut",
    title: "Intitulé",
    description: "Description",
    basisSummary: "Base de calcul",
    counterpartyName: "Tiers",
    sourceDocumentRef: "Référence justificative",
    currency: "Devise",
    originalAmountCents: "Montant initial (centimes)",
    releasedAmountCents: "Repris (centimes)",
    utilizedAmountCents: "Utilisé (centimes)",
    remainingAmountCents: "Restant (centimes)",
    expenseAccountId: "Compte de charge",
    provisionAccountId: "Compte de provision / dépréciation",
    effectiveDate: "Date d'effet",
    reviewDate: "Date de revue",
    includeAgingPreview: "Inclure l'aperçu balance âgée AR",
    asOfDate: "Date d'arrêté (AAAA-MM-JJ)",
    tier91To180RatePercent: "Taux 91–180 j (%)",
    tier181To365RatePercent: "Taux 181–365 j (%)",
    tierOver365RatePercent: "Taux >365 j (%)",
    eventType: "Type d'événement",
    eventDate: "Date d'événement",
    amountCents: "Montant (centimes)",
    counterAccountId: "Compte de contrepartie",
    notes: "Notes",
    idempotencyKey: "Clé d'idempotence",
    journalEntryNumber: "Écriture comptable",
    total: "Total",
    provisions: "Provisions",
    reconciliationByCurrency: "Rapprochement par devise",
    agingPreview: "Aperçu balance âgée",
    agingTier: "Tranche",
    daysOverdue: "Jours de retard",
    ratePercent: "Taux (%)",
    overdueAmount: "Montant échu",
    suggestedAllowance: "Dépréciation suggérée",
    invoiceNumber: "Facture",
    dueDate: "Échéance",
    invoiceCount: "Factures",
    actions: "Actions",
    originalAmount: "Montant initial",
    amount: "Montant",
    releasedAmount: "Repris",
    utilizedAmount: "Utilisé",
    remainingAmount: "Restant",
  },
  placeholders: {
    title: "ex. Dépréciation créances échues exercice 2026",
    description: "Notes d'audit facultatives",
    basisSummary: "ex. Balance âgée > 180 jours à 50 %",
    counterpartyName: "ex. Exemple Industrie SAS",
    sourceDocumentRef: "ex. AR-AGING-2026-Q4",
    effectiveDate: "2026-01-31",
    reviewDate: "2026-06-30",
    asOfDate: "2026-12-31",
    notes: "Libellé ou référence de règlement",
    idempotencyKey: "ex. prv-post-2026-0001",
  },
  errors: {
    unauthorized: {
      title: "Connexion requise",
      description:
        "Connectez-vous pour accéder aux provisions et dépréciations.",
    },
    validation: {
      title: "Données invalides",
      description:
        "Vérifiez les comptes, montants, dates et champs obligatoires.",
    },
    forbidden: {
      title: "Accès refusé",
      description:
        "Vous n'avez pas l'autorisation d'effectuer cette action pour cette société.",
    },
    notFound: {
      title: "Introuvable",
      description: "La provision ou la société demandée est introuvable.",
    },
    conflict: {
      title: "Conflit de provision",
      description:
        "Cette transition n'est pas autorisée dans l'état ou la période actuelle.",
    },
    server: {
      title: "Erreur serveur",
      description: "Impossible de traiter les provisions pour le moment.",
    },
    unknown: {
      title: "Erreur inattendue",
      description:
        "Une erreur inattendue s'est produite lors du traitement des provisions.",
    },
    network: {
      title: "Erreur réseau",
      description: "Connexion interrompue lors du traitement des provisions.",
    },
    unsavedChanges: {
      title: "Modifications non enregistrées",
      description: "Vous avez des modifications non enregistrées.",
    },
    sameAccounts:
      "Le compte de charge et le compte de provision doivent être distincts.",
    invalidAccounts:
      "Tous les comptes sélectionnés doivent être actifs, imputables et appartenir à cette société.",
    invalidDate: "Saisissez une date valide au format AAAA-MM-JJ.",
    reviewBeforeEffective:
      "La date de revue ne peut pas être antérieure à la date d'effet.",
    invalidCurrency: "La devise doit être un code ISO de 3 lettres majuscules.",
    currencyMismatch:
      "La devise de la provision doit correspondre à la devise fonctionnelle de la société.",
    invalidAmount: "Saisissez un montant supérieur à 0.",
    amountRequired: "Saisissez un montant supérieur à 0.",
    postAmountMismatch:
      "Le montant de comptabilisation initiale doit correspondre au montant d'origine.",
    exceedsRemaining:
      "Le montant demandé dépasse le solde actif restant de la provision.",
    counterAccountRequired:
      "Un compte de contrepartie est obligatoire pour l'utilisation.",
    counterAccountSameAsProvision:
      "Le compte de contrepartie doit être différent du compte de provision.",
    invalidTransition:
      "Cet événement n'est pas autorisé pour le statut actuel de la provision.",
    idempotencyConflict:
      "Cette clé d'idempotence a déjà été utilisée pour une autre provision ou un autre événement.",
    periodClosed:
      "Aucune période comptable ouverte ne couvre la date sélectionnée.",
    provisionNotFound: "Provision introuvable pour cette société.",
  },
};
