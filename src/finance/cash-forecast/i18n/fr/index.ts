import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Prévision de Trésorerie à 30 / 60 / 90 Jours",
  titleShort: "Prévision de trésorerie",
  description:
    "Estimez vos disponibilités à 30, 60 et 90 jours. Retrouvez les factures et les estimations d’impôts qui expliquent ce montant.",
  companyId: {
    label: "Entreprise",
    description: "Entreprise pour la prévision de trésorerie",
    placeholder: "Sélectionner une entreprise",
  },
  asOfDate: {
    label: "Date de référence",
    description: "Date d'évaluation du solde initial et des horizons (UTC)",
    placeholder: "AAAA-MM-JJ",
  },
  currency: {
    label: "Devise",
    description: "Devise unique de rapport (aucun mélange de devises)",
    placeholder: "Devise par défaut",
  },
  usePaymentDelayAdjustment: {
    label: "Ajuster selon le retard de paiement client",
    description:
      "Décale les dates d'encaissement prévues selon la moyenne historique de retard par client (0–90 jours)",
  },
  tags: {
    finance: "Finance",
    cashForecast: "Prévision de Trésorerie",
    planning: "Planification",
  },
  response: {
    company: "Entreprise",
    currency: "Devise",
    asOfDate: "Date de référence",
    usePaymentDelayAdjustment: "Ajustement retard actif",
    startingCash: "Trésorerie initiale",
    estimatedNetVatPayable: "TVA nette à payer estimée",
    nextVatDueDate: "Prochaine échéance TVA",
    customerDelaysAppliedCount: "Créances décalées",
    horizonDays: "Horizon (jours)",
    endDate: "Date de fin",
    openingCash: "Trésorerie initiale",
    expectedInflows: "Encaissements prévus",
    expectedOutflows: "Décaissements prévus",
    netFlow: "Flux net",
    projectedClosingCash: "Trésorerie finale prévue",
    minimumProjectedCash: "Trésorerie minimale prévue",
    lowCashWarning: "Alerte trésorerie basse",
    bucket: "Tranche",
    inflows: "Encaissements",
    outflows: "Décaissements",
    itemCount: "Éléments",
    openInvoicesCount: "Factures ouvertes",
    openBillsCount: "Factures fournisseurs ouvertes",
    recurringSchedulesCount: "Échéanciers récurrents",
    glLinesCount: "Lignes comptables",
    id: "ID événement",
    kind: "Source",
    direction: "Sens",
    sourceId: "ID source",
    reference: "Référence",
    counterparty: "Tiers",
    dueDate: "Échéance",
    expectedDate: "Date prévue",
    appliedDelayDays: "Retard (jours)",
    amount: "Montant",
    confidence: "Fiabilité",
  },
  buckets: {
    overdue: "Échu",
    days_0_30: "0–30 jours",
    days_31_60: "31–60 jours",
    days_61_90: "61–90 jours",
    beyond_90: "Au-delà de 90 jours",
  },
  kinds: {
    AR_INVOICE: "Facture client",
    RECURRING_INVOICE: "Facture récurrente",
    AP_BILL: "Facture fournisseur",
    TAX_VAT_ESTIMATE: "TVA nette est.",
  },
  directions: {
    inflow: "Encaissement",
    outflow: "Décaissement",
  },
  confidences: {
    committed: "Engagé",
    scheduled: "Planifié",
    estimated: "Estimé",
  },
  widget: {
    closingIncludesOverdue:
      "Le solde de clôture prévu inclut les encaissements et décaissements en retard.",
    back: "Retour",
    selectCompany:
      "Sélectionnez une entreprise pour consulter sa prévision de trésorerie à 30 / 60 / 90 jours.",
    selectCompanyHint:
      "Démarre sur les soldes comptabilisés de banque et caisse dans une seule devise.",
    horizonCardTitle: "Projection à {{days}} jours",
    horizonClosingLabel: "Clôture",
    horizonMinLabel: "Minimum : {{amount}}",
    horizonNetLabel: "Net : {{amount}}",
    lowCashAlertTitle: "Trésorerie négative prévue",
    lowCashAlertBody:
      "La trésorerie projetée descend à {{amount}} sur l'horizon de 90 jours. Vérifiez les décaissements à venir et les impayés.",
    excludedCurrencyTitle: "Autres devises exclues",
    excludedCurrencyBody:
      "Pour ne pas mélanger les devises, les écritures dans d'autres devises sont exclues des totaux {{currency}} : {{details}}.",
    excludedCurrencyItem:
      "{{currency}} ({{invoices}} factures, {{bills}} factures fourn., {{schedules}} récurrentes, {{glLines}} lignes GL)",
    delayAppliedNote:
      "Le retard historique client a décalé {{count}} créance(s).",
    delayDisabledNote:
      "Échéances contractuelles affichées sans décalage historique.",
    bucketTableTitle: "Flux par tranche d'horizon",
    itemsTableTitle: "Détail des flux à venir",
    filterAll: "Tous ({{count}})",
    filterInflows: "Encaissements ({{count}})",
    filterOutflows: "Décaissements ({{count}})",
    colBucket: "Tranche",
    colInflows: "Encaissements",
    colOutflows: "Décaissements",
    colNetFlow: "Flux net",
    colCount: "Éléments",
    colSource: "Source",
    colReference: "Référence",
    colCounterparty: "Tiers",
    colDueDate: "Échéance",
    colExpectedDate: "Prévu",
    colConfidence: "Fiabilité",
    colAmount: "Montant",
    delayBadge: "+{{days}}j retard",
    emptyItems: "Aucun flux prévu ne correspond à ce filtre.",
    downloadCsv: "Télécharger CSV",
    copyCsv: "Copier CSV",
    copiedCsv: "Copié",
    copyFailed: "Échec de la copie",
    openTaxCalendar: "Calendrier Fiscal",
  },
  errors: {
    unauthorized: {
      title: "Non autorisé",
      description: "Connectez-vous pour voir la prévision de trésorerie.",
    },
    forbidden: {
      title: "Accès refusé",
      description:
        "Vous n'avez pas l'autorisation de consulter cette prévision.",
    },
    validation: {
      title: "Paramètres invalides",
      description: "Indiquez une entreprise, une devise et une date valides.",
    },
    notFound: {
      title: "Entreprise introuvable",
      description: "L'entreprise demandée est introuvable.",
    },
    conflict: {
      title: "Conflit",
      description: "La prévision de trésorerie n'a pas pu être calculée.",
    },
    server: {
      title: "Erreur serveur",
      description: "Échec du calcul de la prévision de trésorerie.",
    },
    network: {
      title: "Erreur réseau",
      description: "Impossible de joindre le serveur.",
    },
    unknown: {
      title: "Erreur inattendue",
      description: "Une erreur inattendue est survenue lors du calcul.",
    },
    unsavedChanges: {
      title: "Modifications non enregistrées",
      description: "Des modifications ne sont pas enregistrées.",
    },
  },
  success: {
    title: "Prévision chargée",
    description:
      "Prévision de trésorerie 30 / 60 / 90 jours calculée avec succès.",
  },
};
