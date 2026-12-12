import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    accounting: "comptabilité",
    anomalyDetection: "détection d'anomalies",
    audit: "contrôle",
  },
  rules: {
    UNUSUAL_JOURNAL_ENTRY: "Écriture inhabituelle",
    SUPPLIER_IBAN_CHANGE: "Changement de compte bancaire fournisseur",
    UNPUBLISHED_SUPPLIER_IBAN: "Compte fournisseur non publié",
    SUSPICIOUS_SUPPLIER_PAYMENT: "Paiement fournisseur suspect",
    UNRECORDED_LIABILITY: "Dette possiblement non comptabilisée",
    MARGIN_DETERIORATION: "Baisse de marge",
    FINANCIAL_WEAKNESS: "Fragilité financière",
    RATIO_ANOMALY: "Saut de ratio",
    CONTRACT_PRICE_MISMATCH: "Prix différent du contrat",
  },
  severity: {
    HIGH: "Élevée",
    MEDIUM: "Moyenne",
    LOW: "Faible",
  },
  status: {
    OPEN: "Ouvert",
    INVESTIGATING: "En vérification",
    RESOLVED_VALID: "Vérifié, rien à signaler",
    CONFIRMED_ISSUE: "Problème confirmé",
  },
  subKind: {
    WEEKEND_POSTING: "Passée un week-end",
    ROUND_AMOUNT: "Gros montant rond",
    STATISTICAL_OUTLIER: "Bien au-dessus du montant habituel",
    UNUSUAL_ACCOUNT_SIDE: "Sens débit ou crédit inhabituel",
    IBAN_CHANGED: "Nouveau compte bancaire",
    IBAN_NOT_PUBLISHED: "Compte absent de la liste publiée",
    SPLIT_BELOW_THRESHOLD: "Fractionné sous le seuil d'approbation",
    RAPID_DUPLICATE_AMOUNT: "Même montant deux fois",
    POST_CUTOFF_BILL: "Facture saisie après la clôture",
    POST_CUTOFF_BANK_OUTFLOW: "Paiement après la clôture",
    GROSS_MARGIN_DROP: "Marge brute en baisse",
    OPERATING_MARGIN_DROP: "Marge opérationnelle en baisse",
    NET_MARGIN_DROP: "Marge nette en baisse",
    LOW_QUICK_RATIO_L2: "Liquidité réduite sous 1",
    NEGATIVE_EQUITY: "Capitaux propres négatifs",
    HIGH_DEBT_RATIO: "Endettement élevé",
    PERIOD_RATIO_SPIKE: "Variation brutale d'un ratio",
    CONTRACT_PRICE_ABOVE: "Facturé au-dessus du contrat",
    CONTRACT_PRICE_BELOW: "Facturé en dessous du contrat",
    CONTRACT_ITEM_MISSING: "Article hors contrat",
  },
  metric: {
    GROSS_MARGIN: "Marge brute",
    OPERATING_MARGIN: "Marge opérationnelle",
    NET_MARGIN: "Marge nette",
    QUICK_RATIO_L2: "Liquidité réduite (L2)",
    TOTAL_EQUITY: "Capitaux propres",
    DEBT_RATIO: "Taux d'endettement",
    CASH_RATIO: "Liquidité immédiate",
    CURRENT_RATIO: "Liquidité générale",
    EQUITY_RATIO: "Ratio d'autonomie financière",
    ASSET_TURNOVER: "Rotation de l'actif",
  },
  weekday: {
    SUNDAY: "Dimanche",
    MONDAY: "Lundi",
    TUESDAY: "Mardi",
    WEDNESDAY: "Mercredi",
    THURSDAY: "Jeudi",
    FRIDAY: "Vendredi",
    SATURDAY: "Samedi",
  },
  side: {
    DEBIT: "Débit",
    CREDIT: "Crédit",
  },
  findings: {
    UNUSUAL_JOURNAL_ENTRY: {
      title: "Écriture inhabituelle",
      summary:
        "L'écriture {{entryNumber}} du {{entryDate}} pour {{amount}} déclenche {{kindCount}} contrôle(s).",
    },
    SUPPLIER_IBAN_CHANGE: {
      title: "Le fournisseur a changé de compte bancaire",
      summary:
        "La facture {{billNumber}} de {{supplierName}} indique le compte {{newIban}}, les factures précédentes indiquaient {{previousIban}}. Confirmez le changement par téléphone avec le fournisseur avant de payer.",
    },
    UNPUBLISHED_SUPPLIER_IBAN: {
      title: "La facture paie un compte non publié",
      summary:
        "La facture {{billNumber}} de {{supplierName}} indique le compte {{newIban}}, absent de la liste publiée des comptes du fournisseur (vérifiée le {{verifiedOn}}). Payez uniquement sur un compte publié, sinon vous risquez de devoir sa TVA.",
    },
    SUSPICIOUS_SUPPLIER_PAYMENT: {
      title: "Paiement fournisseur suspect",
      summarySplit:
        "{{billCount}} factures de {{supplierName}} en {{windowDays}} jours font {{combinedAmount}} au total ; chacune reste sous le seuil d'approbation de {{threshold}}.",
      summaryDuplicate:
        "{{supplierName}} a facturé {{amount}} deux fois en {{windowDays}} jours ({{billNumber}}).",
    },
    UNRECORDED_LIABILITY: {
      title: "Dette possiblement non comptabilisée",
      summaryBill:
        "La facture {{billNumber}} de {{supplierName}} est datée du {{issueDate}} mais a été saisie le {{recordedDate}}, après la clôture de la période au {{periodTo}}.",
      summaryBank:
        "Le paiement de {{amount}} à {{counterparty}} le {{recordedDate}} relève peut-être de la période close au {{periodTo}}, sans facture ni charge à payer correspondante.",
    },
    MARGIN_DETERIORATION: {
      title: "Marge en baisse",
      summary:
        "{{metric}} est passée de {{prior}} à {{current}} ({{deltaBps}} points de base).",
    },
    FINANCIAL_WEAKNESS: {
      title: "Fragilité financière",
      summaryQuickRatio:
        "La liquidité réduite est de {{current}}, sous {{threshold}} : l'actif à court terme ne couvre pas les dettes à court terme.",
      summaryNegativeEquity:
        "Les capitaux propres sont négatifs ({{current}}) : les dettes dépassent l'actif.",
      summaryDebtRatio:
        "Le taux d'endettement est de {{current}}, au-dessus de {{threshold}}.",
    },
    RATIO_ANOMALY: {
      title: "Variation brutale d'un ratio",
      summary:
        "{{metric}} est passé de {{prior}} à {{current}} ({{deltaPercent}}) par rapport à la période précédente.",
    },
    CONTRACT_PRICE_MISMATCH: {
      title: "Prix différent du contrat",
      summary:
        "{{documentNumber}} ({{counterparty}}) facture {{lineDescription}} à {{billedPrice}} alors que le contrat {{contractNumber}} prévoit {{agreedPrice}}. Écart {{amount}}.",
      summaryNotInContract:
        "{{documentNumber}} ({{counterparty}}) facture {{lineDescription}} à {{billedPrice}}, un article que le contrat {{contractNumber}} ne couvre pas.",
    },
  },
  evidence: {
    agreedPrice: "Prix contractuel",
    billedPrice: "Prix facturé",
    contractNumber: "Contrat",
    documentNumber: "Pièce",
    lineDescription: "Article",
    quantity: "Quantité",
    account: "Compte",
    amount: "Montant",
    billNumber: "Facture",
    billNumbers: "Factures",
    changeBps: "Variation (points de base)",
    changePercent: "Variation",
    combinedAmount: "Montant cumulé",
    counterparty: "Contrepartie",
    current: "Actuel",
    dayOfWeek: "Jour",
    entryDate: "Date de l'écriture",
    entryNumber: "Écriture",
    historicalCount: "Écritures antérieures",
    issueDate: "Date de facture",
    mean: "Moyenne",
    median: "Médiane",
    metric: "Indicateur",
    newIban: "Nouveau compte bancaire",
    verifiedOn: "Registre vérifié le",
    previousBill: "Facture précédente",
    previousIban: "Ancien compte bancaire",
    prior: "Précédent",
    recordedDate: "Saisie le",
    side: "Sens",
    stddev: "Écart type",
    supplier: "Fournisseur",
    supplierTaxId: "Numéro fiscal du fournisseur",
    threshold: "Seuil",
    windowDays: "Fenêtre (jours)",
    zScore: "Score Z",
  },
  fields: {
    approvalThreshold: "Seuil d'approbation",
    companyId: "Société",
    currency: "Devise",
    existingFindings: "Déjà connus",
    finding: "Constat",
    findingId: "Constat",
    findings: "Constats",
    newFindings: "Nouveaux constats",
    periodFrom: "Du",
    periodTo: "Au",
    previousStatus: "Statut précédent",
    profileConfigured: "Profil pays configuré",
    profileId: "Profil pays",
    resolutionNote: "Note",
    ruleCode: "Contrôle",
    scannedRules: "Contrôles exécutés",
    severity: "Gravité",
    skippedRules: "Contrôles ignorés",
    status: "Statut",
    summary: "Synthèse",
    targetStatus: "Nouveau statut",
    total: "Total",
  },
  placeholders: {
    approvalThreshold: "5000",
    periodFrom: "2026-01-01",
    periodTo: "2026-12-31",
    resolutionNote: "Ce que vous avez vérifié et constaté",
  },
  list: {
    title: "Contrôles comptables",
    titleShort: "Contrôles",
    description:
      "Passe les comptes au crible : écritures du week-end, comptes fournisseurs modifiés, factures fractionnées, dettes saisies en retard et marges en baisse. Chaque constat renvoie à ses pièces.",
    success: "Constats chargés",
    pickCompany: "Choisissez une société pour voir ses constats.",
    scanAction: "Lancer le contrôle",
    reviewAction: "Examiner",
    back: "Retour",
    allRules: "Tous les contrôles",
    allSeverities: "Toutes les gravités",
    allStatuses: "Tous les statuts",
    openHigh: "Ouverts, élevés",
    openMedium: "Ouverts, moyens",
    openLow: "Ouverts, faibles",
    investigating: "En vérification",
    resolvedValid: "Vérifiés, rien à signaler",
    confirmedIssues: "Problèmes confirmés",
    empty: "Aucun constat. Lancez un contrôle sur une période.",
    truncatedNotice:
      "{{shown}} constats affichés sur {{total}}. Affinez les filtres pour voir le reste.",
    draftTitle: "Seuils en brouillon",
    draftNotice:
      "Les seuils de ces contrôles sont des brouillons pour votre pays. Faites-les valider par votre expert-comptable avant de vous fier à un résultat sans constat.",
    ibanOnly:
      "Vous pouvez toujours détecter les changements de coordonnées bancaires des fournisseurs.",
    notConfiguredTitle: "Non configuré",
    notConfiguredCountry:
      "Les contrôles ne sont pas encore configurés pour le pays de cette société.",
    notConfiguredCurrency:
      "Les contrôles ne sont pas encore configurés pour la devise de cette société.",
    periodLabel: "Période",
    detectedLabel: "Détecté le",
    reviewedAtLabel: "Examiné le",
    resolutionNoteLabel: "Note d'examen",
    affectedAccountsTitle: "Comptes à l'origine de la variation",
    deltaLabel: "Variation",
  },
  scan: {
    title: "Lancer le contrôle",
    titleShort: "Contrôle",
    description:
      "Exécute tous les contrôles sur une période. Un constat déjà examiné n'est jamais rouvert ni dupliqué.",
    success: "Contrôle terminé",
  },
  resolve: {
    title: "Examiner un constat",
    titleShort: "Examiner le constat",
    description:
      "Fixez l'issue d'un constat avec une note. Chaque modification garde son auteur et sa date.",
    success: "Constat mis à jour",
  },
  errors: {
    validation: {
      title: "Données invalides",
      description: "Vérifiez les champs et réessayez.",
    },
    unauthorized: {
      title: "Non connecté",
      description: "Connectez-vous pour voir les contrôles.",
    },
    forbidden: {
      title: "Accès refusé",
      description: "Vous n'avez pas accès aux contrôles de cette société.",
    },
    notFound: {
      title: "Introuvable",
      description: "Ce constat est introuvable.",
    },
    conflict: {
      title: "Conflit",
      description: "Le constat a changé entre-temps. Rechargez et réessayez.",
    },
    network: {
      title: "Erreur réseau",
      description: "Le serveur est injoignable. Réessayez.",
    },
    server: {
      title: "Erreur serveur",
      description: "Les contrôles ont échoué de façon inattendue.",
    },
    unknown: {
      title: "Erreur inattendue",
      description: "Une erreur inattendue est survenue.",
    },
    unsavedChanges: {
      title: "Modifications non enregistrées",
      description:
        "Enregistrez ou annulez vos modifications avant de quitter la page.",
    },
    findingNotFound: "Ce constat est introuvable pour cette société.",
    invalidPeriod:
      "La date de début doit être antérieure ou égale à la date de fin.",
    periodTooLong: "Un contrôle couvre au plus 10 ans.",
    noChange: "Le constat a déjà ce statut.",
    noteRequired: "Indiquez ce que vous avez vérifié.",
    notConfiguredCountry:
      "Les contrôles ne sont pas encore configurés pour le pays de cette société.",
    notConfiguredCurrency:
      "Les contrôles ne sont pas encore configurés pour la devise de cette société.",
  },
};
