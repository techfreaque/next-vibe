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
  },
  schedule: {
    title: "Modifier le paiement",
    titleShort: "Modifier",
    description:
      "Déplacez la date de paiement, payez une partie ou suspendez la facture. Un champ vide reste inchangé.",
    success: "Enregistré",
    submit: "Enregistrer",
  },
  release: {
    noPayingAccountHint:
      "Ajoutez l’IBAN une fois. Tous les lots l’utiliseront.",
    noPayingAccount: "Votre entreprise n’a pas de compte bancaire pour payer",
    paidEarly: "Prévu le {{date}}, part plus tôt avec ce lot",
    plannedFor: "Prévu le {{date}}",
    nothing: "Aucune facture ne peut être payée d’ici ce jour",
    nothingHint:
      "La facture doit être validée et prévue d’ici ce jour, et le fournisseur doit avoir un compte bancaire.",
  },
  sums: {
    open: "Vous devez à vos fournisseurs",
    due: "Dont à payer d'ici le {{date}}, pas encore dans un lot",
    inBatch: "Dont déjà dans un ordre de paiement",
    held: "Dont mises en attente",
    awaitingBank: "Dont payées selon le reçu, écriture bancaire manquante",
    later: "Dont prévues plus tard",
    discounts: "Escompte économisé",
    overdue: "En retard, déjà compris ci-dessus",
    openShort: "Vous devez {{amount}} à vos fournisseurs",
    blocked: "Quelque chose à régler d'abord",
    asOf: "Au {{date}}",
  },
  fields: {
    acceptWarning: "Avertissement correct",
    acceptWarningHint:
      "Note que vous avez vérifié cet avertissement de la facture et qu'il est correct.",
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
    currency: "Devise",
    batchNumber: "Lot de paiement",
    billCount: "Factures",
    executionDate: "Date d'exécution",
    isOverdue: "En retard",
    isOverdueHint:
      "Toute facture ouverte dont l'échéance est passée, même dans un lot ou suspendue.",
    amount: "Montant",
    supplier: "Fournisseur",
    billNumber: "N° de facture",
    dueDate: "Échéance",
    open: "Reste à payer",
    dateSource: "Pourquoi ce jour",
    status: "Statut",
    blocked: "À régler d'abord",
    blockedHint:
      "Factures à débloquer avant paiement : non approuvées, ou compte ou montant incorrect. Sans les factures en attente ni celles d’un lot de paiement.",
    changedRunHint:
      "Un lot en cours de modification : ses factures comptent comme libres.",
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
      "Cette facture est déjà dans le lot {{batchNumber}}. Retirez-la du lot pour la modifier.",
    dateInPast: "La date de paiement est dans le passé.",
    amountAboveOpen: "Le montant dépasse le reste à payer ({{open}}).",
  },
  account: {
    title: "Compte du fournisseur",
    titleShort: "Compte",
    description:
      "Vos paiements à ce fournisseur vont sur ce compte. Il vaut pour toutes ses factures.",
    iban: "IBAN du fournisseur",
    ibanHint: "Il figure sur la facture du fournisseur.",
    bic: "BIC (facultatif)",
    bicHint: "Inutile pour les comptes en Europe.",
    confirmShared: "Oui, les deux fournisseurs utilisent ce compte",
    confirmSharedHint:
      "Par exemple deux sociétés d'un même groupe. Nous ne poserons plus la question.",
    sharedRefused:
      "{{names}} a le même compte. Corrigez l'IBAN ou confirmez ci-dessous qu'ils le partagent.",
    otherWrong: "L'erreur est chez {{names}} ? Corrigez-la dans ce contact.",
    save: "Enregistrer le compte",
    success: "Compte enregistré",
    badIban:
      "Cet IBAN n'est pas valide. Vérifiez qu'il n'y a pas de faute de frappe.",
    badBic: "Ce BIC n'est pas valide. Laissez vide en cas de doute.",
  },
};
