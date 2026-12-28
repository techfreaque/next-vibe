import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    finance: "finance",
    treasury: "tresorerie",
    debt: "emprunts",
    leases: "baux",
  },
  facilityType: {
    BANK_LOAN: "Emprunt bancaire",
    SHAREHOLDER_LOAN: "Compte courant d'associé",
    FINANCE_LEASE: "Crédit-bail (location-financement)",
    OPERATING_LEASE: "Location simple",
  },
  amortizationMethod: {
    ANNUITY: "Même montant chaque mois",
    LINEAR_PRINCIPAL: "Capital constant, intérêts dégressifs",
    INTEREST_ONLY: "Intérêts seuls, capital à la fin",
  },
  dayCountBasis: {
    "30_360": "Chaque mois compte 30 jours (30/360)",
    ACT_365: "Jours réels, année de 365 (ACT/365)",
    ACT_360: "Jours réels, année de 360 (ACT/360)",
  },
  facilityStatus: {
    ACTIVE: "Actif",
    PAID_OFF: "Remboursé",
    CANCELLED: "Annulé",
  },
  instalmentStatus: {
    CANCELLED: "Annulé",
    SCHEDULED: "À venir",
    POSTED: "Comptabilisée",
    SKIPPED: "Ignorée",
  },
  list: {
    title: "Emprunts et leasing",
    titleShort: "Emprunts et leasing",
    description:
      "Ce que vous devez encore, la prochaine échéance et ce qui est déjà comptabilisé.",
    success: "Contrats chargés",
    empty: "Aucun emprunt ni contrat de leasing pour l'instant.",
    createAction: "Nouvel emprunt ou leasing",
    postInstalmentAction: "Comptabiliser l'échéance",
    openJournal: "Ouvrir l'écriture",
    allTypes: "Tous les types",
    allStatuses: "Tous les statuts",
    back: "Retour",
    pickCompany:
      "Choisissez une entreprise pour voir ses emprunts et contrats de leasing.",
    currencyTotalsTitle: "Restant dû",
    currencyTotalsHint: "Chaque devise séparément.",
    facilitiesCount: "{{active}} sur {{total}} en cours",
    remainingPrincipal: "Capital restant dû",
    remainingInterest: "Intérêts à venir",
    totalScheduledOutflow: "Tous les paiements à venir",
    nextDueLabel: "Prochaine échéance : #{{number}} le {{date}} ({{amount}})",
    noUpcomingInstalment: "Plus rien à payer",
    progress: "{{posted}} sur {{total}} comptabilisées",
    instalmentsTitle: "Échéances",
    leaseDraftBadge:
      "Échéancier comptable provisoire — validation de l'expert-comptable requise",
    leaseSectionTitle: "Dette locative & droit d'utilisation ROU (brouillon)",
    leaseDraftNotice:
      "Synthèse provisoire IFRS 16 / PCG de la dette locative et de l'actif ROU. Validez le classement et le taux d'actualisation avec votre comptable.",
  },
  create: {
    title: "Nouvel emprunt ou leasing",
    titleShort: "Nouvel emprunt ou leasing",
    description:
      "Saisissez les conditions du contrat. Vous voyez chaque échéance avant d'enregistrer.",
    success: "Enregistré",
    previewSuccess: "Aperçu du tableau calculé",
    createdNotice: "{{facilityNumber}} avec {{count}} échéances.",
    previewNotice:
      "Aperçu calculé pour {{count}} échéances. Aucune donnée n'a été enregistrée.",
    submitAction: "Enregistrer",
    previewAction: "Prévisualiser",
    detailsSection: "Selon votre contrat",
    accountsSection: "Comptes comptables par défaut (facultatif)",
    accountsHint:
      "Votre comptable peut choisir les comptes plus tard, à la première échéance.",
    previewSection: "Vos échéances",
    previewEmpty:
      "Saisissez le montant, la date de début et le nombre de mois pour voir chaque échéance.",
    previewSummary:
      "{{count}} échéances : {{principal}} plus {{interest}} d'intérêts, {{total}} au total",
    selectAccount: "Sélectionner un compte",
    noAccountSelected: "Choisir plus tard",
    viewFacilities: "Tous les emprunts et leasings",
    postFirstAction: "Comptabiliser la première échéance",
    readOnlyNotice:
      "Vous disposez d'un accès en lecture seule à la trésorerie de cette société.",
    back: "Retour",
    moreSection: "Paiement final, devise et comptes",
  },
  postInstalment: {
    title: "Comptabiliser une échéance",
    titleShort: "Comptabiliser l'échéance",
    description:
      "Enregistre le capital, les intérêts et le paiement bancaire en une étape.",
    success: "Échéance comptabilisée",
    postedNotice:
      "L'échéance {{number}} de {{facilityNumber}} est l'écriture {{entryNumber}}.",
    paidOffNotice: "C'était la dernière. Tout est remboursé.",
    submitAction: "Comptabiliser",
    detailsSection: "Quelle échéance et quand ?",
    accountsSection: "Comptes",
    accountsHint: "Les comptes enregistrés avec l'emprunt sont déjà remplis.",
    openJournal: "Ouvrir l'écriture comptable",
    viewFacilities: "Retour aux emprunts et leasings",
    back: "Retour",
    whichLoan: "Emprunt ou leasing",
    chooseLoan: "Choisir un contrat",
    whichInstalment: "Échéance",
    chooseInstalment: "Choisir une échéance",
    chooseAccount: "Choisir un compte",
  },
  fields: {
    companyId: "Société",
    facilityId: "ID du contrat",
    facilityNumber: "Numéro",
    facilityType: "Type",
    amortizationMethod: "Comment le remboursez-vous ?",
    dayCountBasis: "Jours d'intérêts",
    name: "Nom",
    lenderName: "Banque ou société de leasing",
    currency: "Devise",
    principalAmount: "Montant",
    annualInterestRatePercent: "Intérêt annuel (%)",
    startDate: "Date de début (AAAA-MM-JJ)",
    termMonths: "Durée en mois",
    residualValue: "Paiement final à la fin",
    liabilityAccountId: "Compte d'emprunt",
    interestExpenseAccountId: "Compte d'intérêts",
    cashAccountId: "Payé depuis",
    status: "Statut",
    dryRun: "Simulation uniquement",
    instalmentId: "ID d'échéance",
    instalmentNumber: "#",
    dueDate: "Date d'échéance",
    postingDate: "Payé le",
    exchangeRate: "Taux de change",
    openingBalance: "Dû avant",
    principalPayment: "Capital",
    interestPayment: "Intérêts",
    totalPayment: "Vous payez",
    closingBalance: "Dû après",
    journalEntryId: "ID d'écriture",
    journalEntryNumber: "Écriture comptable",
    postedAt: "Comptabilisée le",
    total: "Total",
    facilities: "Contrats",
    instalments: "Échéances",
    currencyTotals: "Totaux par devise",
    totalPrincipal: "Capital total",
    totalInterest: "Intérêts totaux",
    totalPayments: "Paiements totaux",
    remainingInstalments: "Échéances restantes",
    presentValue: "Valeur actuelle de la dette locative",
    initialRouAsset: "Actif ROU initial",
    monthlyRouAmortization: "Amortissement mensuel ROU",
    finalMonthRouAmortization: "Amortissement ROU dernier mois",
    totalLeasePayments: "Loyers totaux",
    totalInterestUnwinding: "Intérêts totaux",
    impliedMonthlyPayment: "Mensualité implicite",
  },
  placeholders: {
    name: "ex. Prêt de trésorerie 2026",
    lenderName: "ex. BNP Paribas / Erste Leasing",
    currency: "EUR",
    startDate: "2026-01-01",
    postingDate: "2026-02-01",
    exchangeRate: "1.0000",
  },
  errors: {
    unauthorized: {
      title: "Connexion requise",
      description:
        "Connectez-vous pour accéder aux tableaux d'emprunts et de baux.",
    },
    validation: {
      title: "Paramètres invalides",
      description:
        "Vérifiez le capital, la valeur résiduelle, le taux, les dates, la durée et les comptes.",
    },
    forbidden: {
      title: "Accès refusé",
      description:
        "Vous n'avez pas l'autorisation d'effectuer cette action pour cette société.",
    },
    notFound: {
      title: "Introuvable",
      description: "Le contrat ou l'échéance demandé(e) est introuvable.",
    },
    conflict: {
      title: "Conflit de comptabilisation",
      description:
        "Cette échéance est déjà comptabilisée, annulée ou appartient à une période clôturée.",
    },
    server: {
      title: "Erreur serveur",
      description:
        "Impossible de traiter les tableaux de dette pour le moment.",
    },
    unknown: {
      title: "Erreur inattendue",
      description:
        "Une erreur inattendue est survenue lors du traitement des tableaux de dette.",
    },
    network: {
      title: "Erreur réseau",
      description:
        "Connexion interrompue lors du traitement des tableaux de dette.",
    },
    unsavedChanges: {
      title: "Modifications non enregistrées",
      description:
        "Vous avez des modifications non enregistrées dans ce formulaire.",
    },
    invalidSchedule:
      "Le capital doit être positif (2 décimales max.), la valeur résiduelle inférieure ou égale au capital, la date au format AAAA-MM-JJ et la durée de 1 à 360 mois.",
    invalidAccounts:
      "Tous les comptes comptables doivent être actifs, imputables, distincts et appartenir à cette société.",
    missingAccounts:
      "Les comptes de dette, de charges d'intérêts (si intérêts > 0) et de banque sont requis.",
    missingInstalmentTarget:
      "Indiquez un identifiant d'échéance ou un numéro d'échéance.",
    facilityNotFound: "Contrat introuvable pour cette société.",
    facilityCancelled:
      "Impossible de comptabiliser une échéance d'un contrat annulé.",
    instalmentNotFound: "Échéance introuvable pour ce contrat.",
    alreadyPosted: "Cette échéance a déjà été comptabilisée au grand livre.",
    instalmentNotScheduled:
      "Seules les échéances planifiées peuvent être comptabilisées.",
    invalidPostingDate:
      "Saisissez une date de comptabilisation valide au format AAAA-MM-JJ.",
    periodClosed:
      "Aucune période comptable ouverte ne couvre la date sélectionnée.",
    exchangeRateRequired:
      "Un taux de change est requis lorsque la devise du contrat diffère de la devise fonctionnelle.",
    invalidJournalEntry:
      "Les lignes comptables générées ne respectent pas l'équilibre débit/crédit.",
  },
};
