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
    ANNUITY: "Annuités constantes",
    LINEAR_PRINCIPAL: "Amortissement constant",
    INTEREST_ONLY: "In fine (intérêts seuls)",
  },
  dayCountBasis: {
    "30_360": "30/360",
    ACT_365: "ACT/365",
    ACT_360: "ACT/360",
  },
  facilityStatus: {
    ACTIVE: "Actif",
    PAID_OFF: "Remboursé",
    CANCELLED: "Annulé",
  },
  instalmentStatus: {
    SCHEDULED: "Planifiée",
    POSTED: "Comptabilisée",
    SKIPPED: "Ignorée",
  },
  list: {
    title: "Emprunts & dettes de location",
    titleShort: "Emprunts & baux",
    description:
      "Suivez les emprunts bancaires, prêts d'associés et tableaux d'amortissement de location avec soldes restants et écritures comptables.",
    success: "Contrats chargés",
    empty:
      "Aucun emprunt ni contrat de location n'a encore été enregistré pour cette société.",
    createAction: "Nouvel emprunt ou bail",
    postInstalmentAction: "Comptabiliser l'échéance",
    openJournal: "Ouvrir l'écriture",
    allTypes: "Tous les types",
    allStatuses: "Tous les statuts",
    back: "Retour",
    pickCompany:
      "Sélectionnez une société pour consulter les échéanciers d'emprunts et de baux.",
    currencyTotalsTitle: "Soldes restants par devise",
    currencyTotalsHint:
      "Les montants sont regroupés strictement par devise et ne sont jamais cumulés entre devises différentes.",
    facilitiesCount: "{{active}} actifs / {{total}} au total",
    remainingPrincipal: "Capital restant dû",
    remainingInterest: "Intérêts restants",
    totalScheduledOutflow: "Décaissements planifiés",
    nextDueLabel: "Prochaine échéance : #{{number}} le {{date}} ({{amount}})",
    noUpcomingInstalment: "Aucune échéance planifiée restante",
    progress: "{{posted}} / {{total}} comptabilisées",
    instalmentsTitle: "Tableau d'amortissement",
    leaseDraftBadge:
      "Échéancier comptable provisoire — validation de l'expert-comptable requise",
    leaseSectionTitle: "Dette locative & droit d'utilisation ROU (brouillon)",
    leaseDraftNotice:
      "Synthèse provisoire IFRS 16 / PCG de la dette locative et de l'actif ROU. Validez le classement et le taux d'actualisation avec votre comptable.",
  },
  create: {
    title: "Créer un échéancier d'emprunt ou de location",
    titleShort: "Nouvel emprunt / bail",
    description:
      "Configurez un emprunt ou un bail avec amortissement exact au centime (annuités, linéaire ou in fine).",
    success: "Contrat créé",
    previewSuccess: "Aperçu du tableau calculé",
    createdNotice: "Contrat {{facilityNumber}} créé avec {{count}} échéances.",
    previewNotice:
      "Aperçu calculé pour {{count}} échéances. Aucune donnée n'a été enregistrée.",
    submitAction: "Créer le contrat",
    previewAction: "Prévisualiser",
    detailsSection: "Conditions du contrat",
    accountsSection: "Comptes comptables par défaut (facultatif)",
    accountsHint:
      "Les comptes peuvent être renseignés maintenant ou lors de la comptabilisation d'une échéance.",
    previewSection: "Aperçu exact au centime",
    previewEmpty:
      "Saisissez un capital positif, une date de début valide (AAAA-MM-JJ) et une durée (1–360 mois).",
    previewSummary:
      "{{count}} échéances · Capital {{principal}} · Intérêts {{interest}} · Total {{total}}",
    selectAccount: "Sélectionner un compte",
    noAccountSelected: "Non affecté",
    viewFacilities: "Tous les emprunts & baux",
    postFirstAction: "Comptabiliser l'échéance #1",
    readOnlyNotice:
      "Vous disposez d'un accès en lecture seule à la trésorerie de cette société.",
    back: "Retour",
  },
  postInstalment: {
    title: "Comptabiliser une échéance au grand livre",
    titleShort: "Comptabiliser l'échéance",
    description:
      "Comptabilise atomiquement une échéance planifiée (Débit Dette + Débit Charges d'intérêts / Crédit Banque ou Fournisseur).",
    success: "Échéance comptabilisée au grand livre",
    postedNotice:
      "Échéance #{{number}} de {{facilityNumber}} comptabilisée sous le numéro {{entryNumber}}.",
    paidOffNotice:
      "Toutes les échéances sont comptabilisées — le contrat est désormais Remboursé.",
    submitAction: "Comptabiliser au grand livre",
    detailsSection: "Échéance et date de comptabilisation",
    accountsSection: "Comptes comptables spécifiques (facultatif)",
    accountsHint:
      "Laissez vide pour utiliser les comptes du contrat. Indiquez un taux de change si la devise diffère de la devise fonctionnelle.",
    openJournal: "Ouvrir l'écriture comptable",
    viewFacilities: "Retour aux emprunts & baux",
    back: "Retour",
  },
  fields: {
    companyId: "Société",
    facilityId: "ID du contrat",
    facilityNumber: "Numéro de contrat",
    facilityType: "Type de contrat",
    amortizationMethod: "Méthode d'amortissement",
    dayCountBasis: "Base de calcul des jours",
    name: "Intitulé",
    lenderName: "Prêteur / bailleur",
    currency: "Devise",
    principalAmount: "Capital emprunté",
    annualInterestRatePercent: "Taux d'intérêt annuel (%)",
    startDate: "Date de début (AAAA-MM-JJ)",
    termMonths: "Durée (mois)",
    residualValue: "Valeur résiduelle",
    liabilityAccountId: "Compte de dette principale",
    interestExpenseAccountId: "Compte de charges d'intérêts",
    cashAccountId: "Compte banque / dette à payer",
    status: "Statut",
    dryRun: "Simulation uniquement",
    instalmentId: "ID d'échéance",
    instalmentNumber: "#",
    dueDate: "Date d'échéance",
    postingDate: "Date de comptabilisation",
    exchangeRate: "Taux de change (vers devise fonctionnelle)",
    openingBalance: "Solde initial",
    principalPayment: "Capital",
    interestPayment: "Intérêts",
    totalPayment: "Échéance totale",
    closingBalance: "Solde final",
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
