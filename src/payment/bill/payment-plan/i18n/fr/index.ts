import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    planStatus: {
      planned: "Planifié",
      overdue: "En retard",
      held: "Suspendu",
      inBatch: "Dans un lot de paiement",
    },
    dateSource: {
      dueDate: "Échéance",
      discount: "Fin de l'escompte",
      manual: "Fixé à la main",
      billDate: "Date de facture",
    },
  },
  tags: {
    bills: "factures fournisseurs",
    paymentPlan: "plan de paiement",
  },
  plan: {
    title: "Plan de paiement",
    titleShort: "Plan",
    description:
      "Quand chaque facture fournisseur ouverte sera payée, et combien. Les escomptes sont payés le dernier jour, le reste à l'échéance.",
    success: "Plan de paiement chargé",
    show: "Afficher le plan",
    release: "Créer un lot de paiement",
    batches: "Lots de paiement",
    empty: "Rien à payer",
    emptyMessage: "Aucune facture fournisseur reçue ou validée n'est ouverte.",
    notApproved: "pas encore validée",
    change: "Modifier",
    hold: "Suspendre",
    unhold: "Lever la suspension",
  },
  schedule: {
    title: "Modifier le paiement",
    titleShort: "Paiement",
    description:
      "Déplacez la date de paiement, payez une partie ou suspendez la facture. Un champ vide reste inchangé.",
    success: "Enregistré",
    submit: "Enregistrer",
  },
  release: {
    title: "Créer un lot de paiement",
    titleShort: "Lot de paiement",
    description:
      "Place toutes les factures validées prévues jusqu'à la date choisie dans un seul lot. Une deuxième personne le valide avant l'export du fichier bancaire.",
    success: "Lot de paiement créé",
    submit: "Créer le lot",
    created:
      "{{count}} factures, {{amount}}, exécution le {{date}}. Il attend maintenant la validation.",
    openBatch: "Ouvrir le lot",
    skippedTitle: "{{count}} factures écartées",
    reasons: {
      held: "suspendue",
      notApproved: "pas encore validée",
      noIban: "pas de compte bancaire (IBAN) sur la facture",
    },
  },
  fields: {
    companyId: "Entreprise",
    until: "Planifier jusqu'au",
    untilHint:
      "Affiche les factures à payer jusqu'à ce jour (AAAA-MM-JJ). Vide signifie quatre semaines.",
    totals: "Totaux",
    days: "Paiements par jour",
    bills: "Factures",
    billId: "Facture",
    plannedDate: "Payer le",
    plannedDateHint: "Jour où le paiement part (AAAA-MM-JJ).",
    datePlaceholder: "2026-12-31",
    plannedAmount: "Montant à payer",
    plannedAmountHint: "Pour un paiement partiel. Vide paie le montant ouvert.",
    onHold: "Suspendre",
    onHoldHint:
      "Une facture suspendue reste hors des lots jusqu'à ce que vous la libériez.",
    holdReason: "Motif",
    note: "Note",
    reset: "Revenir à l'automatique",
    resetHint:
      "Annule vos changements ; le plan reprend l'échéance ou la date d'escompte.",
    payDate: "Payer tout ce qui est prévu jusqu'au",
    payDateHint:
      "Toutes les factures validées prévues ce jour ou avant (AAAA-MM-JJ).",
    currency: "Devise",
    currencyHint: "Un lot par devise. Vide signifie la devise de l'entreprise.",
    batchNumber: "Lot de paiement",
    billCount: "Factures",
    executionDate: "Date d'exécution",
    skipped: "Écartées",
    due: "À payer",
    overdue: "Dont en retard",
    discounts: "Escomptes encore possibles",
    amount: "Montant",
    supplier: "Fournisseur",
    billNumber: "N° de facture",
    dueDate: "Échéance",
    dateSource: "Pourquoi ce jour",
    status: "Statut",
  },
  errors: {
    validation: {
      title: "Vérifiez la saisie",
      description: "Certains champs manquent ou sont invalides.",
    },
    network: {
      title: "Erreur réseau",
      description: "Le serveur est injoignable. Réessayez.",
    },
    unauthorized: {
      title: "Connexion requise",
      description: "Connectez-vous pour continuer.",
    },
    forbidden: {
      title: "Accès refusé",
      description:
        "Pour modifier le plan de paiement, il faut le rôle comptable, administrateur ou propriétaire dans cette entreprise.",
    },
    notFound: {
      title: "Introuvable",
      description: "Cette facture ou cette entreprise n'existe pas.",
    },
    server: {
      title: "Un problème est survenu",
      description: "La modification n'a pas été enregistrée. Réessayez.",
    },
    unknown: {
      title: "Erreur inattendue",
      description: "Un incident inattendu s'est produit. Réessayez.",
    },
    unsavedChanges: {
      title: "Modifications non enregistrées",
      description: "Vous avez des modifications non enregistrées.",
    },
    conflict: {
      title: "Impossible pour l'instant",
      description:
        "L'enregistrement a changé ou n'est pas dans le bon état. Rechargez et réessayez.",
    },
    untilInPast: "La fin du plan est dans le passé.",
    billNotFound: "Cette facture n'existe pas.",
    billNotOpen:
      "Cette facture est payée, annulée ou encore en brouillon : elle n'est pas dans le plan.",
    billInBatch:
      "Cette facture est déjà dans le lot {{batchNumber}}. Annulez le lot pour la modifier.",
    dateInPast: "La date de paiement est dans le passé.",
    amountAboveOpen: "Le montant dépasse le reste à payer ({{open}}).",
    nothingToPay:
      "Aucune facture validée en {{currency}} n'est prévue jusqu'au {{date}}.",
  },
};
