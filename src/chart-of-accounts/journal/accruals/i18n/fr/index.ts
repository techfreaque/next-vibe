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
    title: "Régularisations et échéanciers récurrents",
    titleShort: "Échéanciers",
    description:
      "Suivez les charges constatées d’avance, produits différés, charges à payer et écritures mensuelles récurrentes.",
    success: "Échéanciers chargés",
    empty:
      "Aucun échéancier de régularisation ou récurrent n’a encore été créé pour cette société.",
    createAction: "Nouvel échéancier",
    runDueAction: "Comptabiliser les échéances",
    allKinds: "Tous les types",
    allStatuses: "Tous les statuts",
    back: "Retour",
    pickCompany: "Sélectionnez une société pour consulter les échéanciers.",
    activeSchedules: "Échéanciers actifs",
    postedInstallments: "Échéances comptabilisées",
    pendingInstallments: "Échéances en attente",
    autoPostOn: "Comptabilisation auto activée",
    autoPostOff: "Exécution manuelle uniquement",
    progress: "{{posted}} / {{total}} comptabilisées",
    installmentsTitle: "Échéances mensuelles",
    openJournal: "Ouvrir l’écriture",
  },
  create: {
    title: "Créer un échéancier de régularisation ou récurrent",
    titleShort: "Nouvel échéancier",
    description:
      "Définissez un échéancier mensuel exact au centime près pour vos régularisations ou écritures récurrentes.",
    success: "Échéancier créé",
    createdNotice:
      "Échéancier {{scheduleNumber}} créé avec {{count}} échéances mensuelles.",
    submitAction: "Créer l’échéancier",
    detailsSection: "Détails de l’échéancier",
    accountsSection: "Comptes débit et crédit",
    previewSection: "Aperçu des échéances mensuelles",
    previewEmpty:
      "Saisissez un montant total positif, un mois de début (AAAA-MM) et un nombre d’échéances (1–120) pour prévisualiser.",
    previewTotal: "Somme des {{count}} échéances : {{total}}",
    autoPostHint:
      "Opt-in : désactivé par défaut. Une fois activé, la tâche quotidienne comptabilise automatiquement les échéances dues.",
    selectAccount: "Sélectionner un compte",
    viewSchedules: "Tous les échéanciers",
    runDueAction: "Comptabiliser les échéances",
    readOnlyNotice:
      "Vous disposez d’un accès en lecture seule au grand livre de cette société.",
    back: "Retour",
  },
  run: {
    title: "Exécuter les échéances de régularisation dues",
    titleShort: "Exécuter régularisations",
    description:
      "Prévisualisez ou comptabilisez les échéances mensuelles dues des échéanciers actifs.",
    success: "Exécution terminée",
    previewRun: "Prévisualiser les échéances",
    applyRun: "Comptabiliser les échéances",
    openSchedules: "Voir les échéanciers",
    empty:
      "Aucune échéance en attente due pour le mois de coupure sélectionné.",
    back: "Retour",
  },
  kind: {
    PREPAID_EXPENSE: "Charge constatée d’avance",
    DEFERRED_REVENUE: "Produit constaté d’avance",
    ACCRUED_EXPENSE: "Charge à payer",
    ACCRUED_REVENUE: "Produit à recevoir",
    ESTIMATED_ITEM: "Poste estimé",
    RECURRING: "Écriture récurrente",
  },
  scheduleStatus: {
    ACTIVE: "Actif",
    COMPLETED: "Terminé",
    PAUSED: "En pause",
    CANCELLED: "Annulé",
  },
  installmentStatus: {
    PENDING: "En attente",
    POSTED: "Comptabilisée",
    SKIPPED: "Ignorée",
    FAILED: "Échouée",
  },
  runOutcome: {
    POSTED: "Comptabilisée",
    PREVIEW: "Aperçu",
    SKIPPED: "Ignorée",
    FAILED: "Échouée",
  },
  fields: {
    companyId: "Société",
    scheduleId: "ID d’échéancier",
    scheduleNumber: "Numéro d’échéancier",
    kind: "Type d’échéancier",
    name: "Nom de l’échéancier",
    description: "Description",
    evidenceReference: "Référence justificative",
    debitAccountId: "Compte débit",
    creditAccountId: "Compte crédit",
    currency: "Devise",
    totalAmount: "Montant total",
    startMonth: "Mois de début (AAAA-MM)",
    installmentCount: "Échéances (mois)",
    autoPost: "Comptabilisation auto via cron quotidien",
    status: "Statut",
    asOfMonth: "Mois de référence (AAAA-MM)",
    dryRun: "Simulation",
    installmentIndex: "#",
    periodMonth: "Mois",
    postingDate: "Date comptable",
    amount: "Montant",
    journalEntryNumber: "Écriture de journal",
    lastError: "Dernière erreur",
    postedAt: "Comptabilisé le",
    total: "Total",
    schedules: "Échéanciers",
    installments: "Échéances",
    processedCount: "Traitées",
    postedCount: "Comptabilisées",
    previewCount: "Aperçu",
    skippedCount: "Ignorées",
    failedCount: "Échouées",
    completedScheduleCount: "Échéanciers terminés",
    items: "Éléments traités",
  },
  placeholders: {
    name: "ex. Étalement assurance annuelle",
    description: "Amortissement mensuel de l’assurance payée d’avance",
    evidenceReference: "ex. POL-2026-88 / Contrat n°4",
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
    invalidMonth: "Saisissez un mois valide au format AAAA-MM.",
    periodClosed:
      "Aucune période comptable ouverte ne couvre la date de comptabilisation de cette échéance.",
    scheduleNotFound: "Échéancier introuvable pour cette société.",
  },
};
