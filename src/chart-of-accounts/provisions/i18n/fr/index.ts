import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    provisions: "provisions",
    impairment: "depreciations",
    accounting: "comptabilite",
  },
  list: {
    title: "Provisions",
    titleShort: "Provisions",
    description:
      "Sommes mises de côté dans les comptes pour des frais attendus : factures impayées, garanties, impôts, congés, litiges.",
    success: "Registre des provisions chargé",
    empty: "Rien n'est encore mis de côté",
    createAction: "Nouvelle provision",
    allKinds: "Toutes les natures",
    allStatuses: "Tous les statuts",
    back: "Retour",
    pickCompany:
      "Sélectionnez une société pour consulter les provisions et dépréciations.",
    showAgingPreview: "Proposer d'après les factures impayées",
    hideAgingPreview: "Masquer la proposition",
    totalProvisions: "Provisions",
    activeBalance: "Encore mis de côté",
    totalUtilized: "Utilisé",
    totalReleased: "Plus nécessaire",
    reconciliationTitle: "La liste correspond-elle aux comptes ?",
    registerRemaining: "Dans cette liste",
    glNetCredit: "Dans les comptes",
    variance: "Écart",
    agingPreviewTitle: "Proposition d'après les factures impayées",
    agingDisclaimer:
      "Plus une facture est ancienne, plus la somme mise de côté est élevée. Demandez à votre comptable ce que le fisc accepte.",
    agingTiersTitle: "Tranches d'ancienneté",
    agingInvoicesTitle: "Créances ouvertes échues",
    agingEmpty:
      "Aucune facture n'a plus de 90 jours de retard. Il n'y a rien à mettre de côté.",
    createFromAgingAction: "Mettre cette somme de côté",
    eventsHistoryTitle: "Historique",
    noEvents: "Un brouillon. Il n'est pas encore dans les comptes.",
    actionPost: "Comptabiliser",
    actionIncrease: "Dotation complémentaire",
    actionUtilize: "Utiliser",
    actionRelease: "Reprendre",
    openJournal: "Ouvrir l'écriture",
    basisLabel: "Mode de calcul",
    counterpartyLabel: "Client ou fournisseur",
    sourceDocLabel: "Numéro du document",
    reviewDateLabel: "À revoir le",
    effectiveDateLabel: "Comptabilisé le",
  },
  create: {
    title: "Nouvelle provision",
    titleShort: "Nouvelle provision",
    description:
      "Mettez une somme de côté pour des frais attendus. Cela reste un brouillon jusqu'à la comptabilisation.",
    success: "Brouillon de provision créé",
    createdNotice:
      "{{provisionNumber}} est un brouillon. Vérifiez-le, puis comptabilisez-le.",
    submitAction: "Enregistrer le brouillon",
    detailsSection: "Détails de la provision",
    accountsSection: "Comptes",
    datesSection: "Montant et dates",
    selectAccount: "Sélectionner un compte",
    viewProvisions: "Toutes les provisions",
    postNowAction: "Comptabiliser maintenant",
    readOnlyNotice:
      "Vous disposez d'un accès en lecture seule au grand livre de cette société.",
    back: "Retour",
  },
  action: {
    title: "Comptabiliser ou modifier une provision",
    titleShort: "Action provision",
    description:
      "La modification est comptabilisée aussitôt : les frais sont arrivés, vous augmentez la somme ou vous n'en avez plus besoin.",
    success: "Comptabilisé",
    idempotentNotice:
      "{{eventType}} : déjà comptabilisé sous {{journalEntryNumber}}. Rien n'a été enregistré deux fois.",
    appliedNotice:
      "{{provisionNumber}} : {{eventType}}, comptabilisé sous {{journalEntryNumber}}.",
    submitAction: "Comptabiliser",
    detailsSection: "Ce qui s'est passé",
    accountingSection: "Compte",
    selectCounterAccount: "Sélectionner le compte de contrepartie",
    counterAccountHint:
      "Où va la somme. Obligatoire quand vous utilisez la provision. Lors d'une reprise, vide signifie le compte de charges d'origine.",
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
    POST: "Première mise de côté",
    INCREASE: "Augmenter la somme",
    UTILIZE: "Les frais sont arrivés, l'utiliser",
    RELEASE: "Plus nécessaire, reprendre",
  },
  fields: {
    companyId: "Société",
    provisionId: "ID provision",
    provisionNumber: "Numéro de provision",
    kind: "Nature",
    status: "Statut",
    title: "Intitulé",
    description: "Description",
    basisSummary: "Mode de calcul",
    counterpartyName: "Client ou fournisseur",
    sourceDocumentRef: "Numéro du document",
    currency: "Devise",
    originalAmountCents: "Montant initial (centimes)",
    releasedAmountCents: "Repris (centimes)",
    utilizedAmountCents: "Utilisé (centimes)",
    remainingAmountCents: "Restant (centimes)",
    expenseAccountId: "Compte de charge",
    provisionAccountId: "Compte de provision / dépréciation",
    effectiveDate: "Comptabiliser le",
    reviewDate: "À revoir le",
    includeAgingPreview: "Inclure l'aperçu balance âgée AR",
    asOfDate: "Date d'arrêté (AAAA-MM-JJ)",
    tier91To180RatePercent: "Taux 91–180 j (%)",
    tier181To365RatePercent: "Taux 181–365 j (%)",
    tierOver365RatePercent: "Taux >365 j (%)",
    eventType: "Ce qui s'est passé",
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
    agingTier: "En retard depuis",
    daysOverdue: "Jours de retard",
    ratePercent: "Taux (%)",
    overdueAmount: "Montant échu",
    suggestedAllowance: "À mettre de côté",
    invoiceNumber: "Facture",
    dueDate: "Échéance",
    invoiceCount: "Factures",
    actions: "Actions",
    originalAmount: "Montant",
    amount: "Montant",
    releasedAmount: "Repris",
    utilizedAmount: "Utilisé",
    remainingAmount: "Restant",
    dayRange: "{{from}} à {{to}} jours",
    daysOver: "plus de {{days}} jours",
    agingBasis: "Factures en retard au {{date}} : {{count}}",
  },
  placeholders: {
    title: "ex. Factures impayées 2026",
    description: "Note facultative",
    basisSummary: "ex. la moitié des factures de plus de 180 jours",
    counterpartyName: "ex. Exemple Industrie SAS",
    sourceDocumentRef: "ex. FAC-2026-042",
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
