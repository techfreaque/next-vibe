import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    planStatus: {
      planned: "Planifié",
      held: "Suspendu",
      inBatch: "Dans un lot de paiement",
      awaitingBank: "Payé, en attente du relevé bancaire",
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
    payDue: "Payer les factures échues",
    noDueDate: "Aucune échéance renseignée",
    batchAmountHint:
      "Le montant affiché vient du plan actuel. Ouvre le lot pour voir le montant enregistré.",
    title: "Plan de paiement",
    titleShort: "Plan de paiement",
    description:
      "Quand chaque facture fournisseur ouverte sera payée, et combien. Les escomptes sont payés le dernier jour, le reste à l'échéance.",
    success: "Plan de paiement chargé",
    release: "Créer un lot de paiement",
    batches: "Lots de paiement",
    empty: "Rien à payer",
    emptyMessage: "Aucune facture fournisseur reçue ou validée n'est ouverte.",
    addIban: "Ajouter le compte bancaire",
    dueBy: "À payer jusqu’au {{date}}",
  },
  schedule: {
    title: "Modifier le paiement",
    titleShort: "Modifier",
    description:
      "Déplacez la date de paiement, payez une partie ou suspendez la facture. Un champ vide reste inchangé.",
    success: "Enregistré",
    submit: "Enregistrer",
    noIban: "Ce fournisseur n’a pas encore de compte bancaire",
    noIbanHint:
      "La facture reste hors des lots tant qu’il manque. Une fois ajouté, il sert pour toutes les factures de ce fournisseur.",
  },
  release: {
    noPayingAccountHint:
      "Ajoutez l’IBAN une fois. Tous les lots l’utiliseront.",
    noPayingAccount: "Votre entreprise n’a pas de compte bancaire pour payer",
    paidEarly: "Prévu le {{date}}, part plus tôt avec ce lot",
    plannedFor: "Prévu le {{date}}",
    title: "Créer un lot de paiement",
    titleShort: "Lot de paiement",
    description:
      "Les factures cochées partent dans un seul lot. Une fois validé, vous pouvez exporter le fichier bancaire.",
    success: "Lot de paiement créé",
    submit: "Créer le lot",
    created:
      "Factures : {{count}} · {{amount}}, exécution le {{date}}. Le lot attend maintenant la validation.",
    openBatch: "Ouvrir le lot",
    reasons: {
      alreadyPaid: "déjà payée d'après le reçu",
      held: "suspendue",
      notApproved: "pas encore validée",
      noIban: "compte bancaire manquant",
    },
    solve: {
      notApproved: "Ouvrir la facture",
    },
    summary: "Factures : {{count}} · {{amount}}",
    nothing: "Aucune facture ne peut être payée d’ici ce jour",
    nothingHint:
      "La facture doit être validée et prévue d’ici ce jour, et le fournisseur doit avoir un compte bancaire.",
    leftOut: "Écartées : {{count}}",
  },
  fields: {
    payingAccount: "Payé depuis le compte",
    untilDay: "Jusqu’au {{date}}",
    companyId: "Entreprise",
    until: "Planifier jusqu'au",
    untilHint:
      "Affiche les factures à payer jusqu'à ce jour. Vide signifie quatre semaines.",
    totals: "Totaux",
    days: "Factures affichées par jour de paiement",
    bills: "Factures",
    billId: "Facture",
    plannedDate: "Payer le",
    plannedDateHint: "Jour où le paiement part.",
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
    payDate: "Payer le",
    payDateHint:
      "Jour où la banque envoie l’argent. Affiche toutes les factures prévues jusqu’à ce jour.",
    currency: "Devise",
    currencyHint: "Un lot par devise. Vide signifie la devise de l'entreprise.",
    batchNumber: "Lot de paiement",
    billCount: "Factures",
    executionDate: "Date d'exécution",
    skipped: "Écartées",
    overdue: "En retard, lots compris",
    isOverdue: "En retard",
    isOverdueHint:
      "Toute facture ouverte dont l'échéance est passée, même dans un lot ou suspendue.",
    leftOut: "Non compris : {{reason}}",
    discounts: "Escomptes encore possibles",
    amount: "Montant",
    supplier: "Fournisseur",
    billNumber: "N° de facture",
    dueDate: "Échéance",
    open: "Reste à payer",
    dateSource: "Pourquoi ce jour",
    status: "Statut",
    blocked: "Pas encore payable",
    blockedHint: "Factures suspendues, non validées ou sans compte bancaire.",
    billIdsHint:
      "Seulement ces factures, quelle que soit leur date de paiement. Vide prend tout ce qui est prévu jusqu’à la date choisie.",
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
