import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    journal: "journal",
    accruals: "regularisations",
    recurring: "recurrent",
  },
  cron: {
    name: "Exécution des régularisations et écritures récurrentes",
    description:
      "Comptabilise les échéances mensuelles dues de charges/produits constatés d’avance et d’écritures récurrentes pour les échéanciers actifs autorisés.",
  },
  list: {
    title: "Charges et produits répartis par mois",
    titleShort: "Réparti par mois",
    description:
      "Par exemple une assurance annuelle qui concerne douze mois, ou une écriture qui revient chaque mois.",
    success: "Échéanciers chargés",
    empty: "Rien n'est encore réparti par mois.",
    createAction: "Répartir un montant",
    runDueAction: "Comptabiliser ce qui est dû",
    activeSchedules: "En cours",
    postedInstallments: "Mois comptabilisés",
    pendingInstallments: "Mois à venir",
    autoPostOn: "Comptabilisé automatiquement",
    autoPostOff: "Vous comptabilisez",
    progress: "{{posted}} sur {{total}} comptabilisés",
    installmentsTitle: "Mois par mois",
  },
  get: {
    title: "Montant réparti sur plusieurs mois",
    titleShort: "Montant réparti",
    description:
      "Un montant, ses comptes et ce qui est comptabilisé mois par mois.",
  },
  create: {
    title: "Répartir un montant sur plusieurs mois",
    titleShort: "Répartir un montant",
    description:
      "Chaque mois reçoit sa part dans les comptes. Rien n'est comptabilisé à l'enregistrement.",
    success: "Enregistré",
    createdNotice: "{{scheduleNumber}}, {{count}} mois.",
    submitAction: "Enregistrer",
    detailsSection: "Que voulez-vous répartir ?",
    accountsSection: "Comptes mouvementés chaque mois",
    previewSection: "Mois par mois",
    previewEmpty:
      "Saisissez le montant, le nombre de mois et le premier mois pour voir chaque part.",
    previewTotal: "{{count}} mois, {{total}} au total",
    autoPostHint:
      "Désactivé : vous comptabilisez les mois avec « Comptabiliser ce qui est dû ».",
    selectAccount: "Sélectionner un compte",
    viewSchedules: "Retour à la liste",
    runDueAction: "Comptabiliser ce qui est dû",
    readOnlyNotice:
      "Vous disposez d’un accès en lecture seule au grand livre de cette société.",
    back: "Retour",
  },
  run: {
    title: "Comptabiliser les mois dus",
    titleShort: "Comptabiliser ce qui est dû",
    description: "Regardez d'abord les écritures, puis comptabilisez-les.",
    success: "Terminé",
    previewRun: "Voir d'abord",
    applyRun: "Comptabiliser",
    openSchedules: "Retour à la liste",
    empty: "Rien n'est dû jusqu'à ce mois.",
    back: "Retour",
    previewTitle:
      "Pas encore comptabilisé. Vérifiez la liste, puis cliquez sur Comptabiliser.",
    summary: "Comptabilisés : {{booked}}. En échec : {{failed}}.",
  },
  kind: {
    PREPAID_EXPENSE: "Payé d'avance (p. ex. assurance)",
    DEFERRED_REVENUE: "Reçu d'avance (p. ex. abonnement annuel)",
    ACCRUED_EXPENSE: "Charge, facture à recevoir",
    ACCRUED_REVENUE: "Produit, facture à établir",
    ESTIMATED_ITEM: "Montant estimé",
    RECURRING: "Même écriture chaque mois",
  },
  scheduleStatus: {
    ACTIVE: "Actif",
    COMPLETED: "Terminé",
    PAUSED: "En pause",
    CANCELLED: "Annulé",
  },
  installmentStatus: {
    PENDING: "À venir",
    POSTED: "Comptabilisé",
    SKIPPED: "Ignorée",
    FAILED: "Échouée",
  },
  runOutcome: {
    POSTED: "Comptabilisé",
    PREVIEW: "Aperçu",
    SKIPPED: "Ignorée",
    FAILED: "Échouée",
  },
  fields: {
    companyId: "Société",
    scheduleId: "ID d’échéancier",
    scheduleNumber: "Numéro",
    kind: "Type",
    name: "Nom",
    description: "Libellé de l'écriture",
    evidenceReference: "Numéro de contrat ou de facture",
    debitAccountId: "Compte débit",
    creditAccountId: "Compte crédit",
    currency: "Devise",
    totalAmount: "Montant total",
    postedAmount: "Déjà comptabilisé",
    remainingAmount: "Reste à comptabiliser",
    createdAt: "Créé le",
    startMonth: "Premier mois",
    installmentCount: "Nombre de mois",
    autoPost: "Comptabiliser chaque mois automatiquement",
    status: "Statut",
    asOfMonth: "Jusqu'à (inclus)",
    dryRun: "Simulation",
    installmentIndex: "#",
    periodMonth: "Mois",
    postingDate: "Date de l'écriture",
    amount: "Montant",
    journalEntryNumber: "Écriture de journal",
    lastError: "Dernière erreur",
    postedAt: "Comptabilisé le",
    total: "Total",
    schedules: "Entrées",
    installments: "Mois",
    processedCount: "Traitées",
    postedCount: "Comptabilisées",
    previewCount: "Aperçu",
    skippedCount: "Ignorées",
    failedCount: "Échouées",
    completedScheduleCount: "Échéanciers terminés",
    items: "Éléments traités",
  },
  placeholders: {
    name: "Assurance des bureaux 2027",
    description: "Part de l'assurance des bureaux",
    evidenceReference: "POL-2027-88",
    startMonth: "2026-01",
    asOfMonth: "2026-03",
  },
  errors: {
    unauthorized: {
      title: "Connexion requise",
      description:
        "Connectez-vous pour accéder aux échéanciers de régularisation.",
    },
    validation: {
      title: "Détails d’échéancier invalides",
      description:
        "Vérifiez les comptes, le montant, le mois de début et le nombre d’échéances.",
    },
    forbidden: {
      title: "Accès refusé",
      description:
        "Vous n’avez pas l’autorisation d’effectuer cette action pour cette société.",
    },
    notFound: {
      title: "Introuvable",
      description: "L’échéancier ou la société demandé est introuvable.",
    },
    conflict: {
      title: "Conflit de comptabilisation",
      description:
        "Une période comptable est clôturée ou verrouillée pour cette échéance.",
    },
    server: {
      title: "Erreur serveur",
      description: "Impossible de traiter les échéanciers pour le moment.",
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
    sameAccounts: "Les comptes débit et crédit doivent être distincts.",
    invalidAccounts:
      "Les deux comptes doivent être des comptes actifs et imputables de cette société.",
    invalidAmount:
      "Le montant total doit être positif (2 décimales max) et d’au moins 0,01 par échéance.",
    invalidMonth: "Choisissez un mois et une année.",
    periodClosed:
      "Aucune période comptable ouverte ne couvre la date de comptabilisation de cette échéance.",
    scheduleNotFound: "Échéancier introuvable pour cette société.",
  },
};
