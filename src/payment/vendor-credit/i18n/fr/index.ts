import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    collectionSummary: "Avoirs de cette liste",
  },
  category: "Avoirs fournisseurs",
  tags: {
    vendorCredit: "Avoirs fournisseurs",
    ap: "Dettes fournisseurs",
  },
  enums: {
    status: {
      draft: "Brouillon",
      posted: "Comptabilisé",
      voided: "Annulé",
    },
    allocationKind: {
      bill: "Imputé sur facture",
      refund: "Remboursement",
    },
  },
  errors: {
    validation: {
      title: "Vérifiez l'avoir",
      description: "Certaines valeurs manquent ou sont hors limites.",
    },
    network: {
      title: "Pas de connexion",
      description: "Vérifiez votre connexion et réessayez.",
    },
    unauthorized: {
      title: "Connexion requise",
      description: "Connectez-vous pour gérer les avoirs fournisseurs.",
    },
    forbidden: {
      title: "Accès refusé",
      description: "Votre rôle dans cette société ne permet pas cette action.",
    },
    notFound: {
      title: "Avoir introuvable",
      description: "Cet avoir n'existe pas ou appartient à une autre société.",
    },
    server: {
      title: "Erreur serveur",
      description: "L'avoir n'a pas pu être enregistré. Réessayez.",
    },
    unknown: {
      title: "Erreur inattendue",
      description: "Un problème est survenu. Réessayez.",
    },
    unsavedChanges: {
      title: "Modifications non enregistrées",
      description: "Enregistrez ou abandonnez d'abord vos modifications.",
    },
    conflict: {
      title: "Impossible dans ce statut",
      description:
        "L'avoir a été modifié entre-temps. Rechargez-le et réessayez.",
    },
    notDraft: "Seuls les avoirs en brouillon sont modifiables.",
    notPosted: "Comptabilisez d'abord l'avoir.",
    noLines: "Ajoutez au moins une ligne avec un montant supérieur à 0.",
    supplierRequired:
      "Choisissez un fournisseur ou saisissez le nom du fournisseur.",
    vendorNotFound: "Ce fournisseur n'appartient pas à la société.",
    billNotCreditable:
      "Seules les factures d'achat validées ou payées de cette société peuvent faire l'objet d'un avoir.",
    billLineMismatch: "Cette ligne ne figure pas sur la facture concernée.",
    billLimit: "Le crédit dépasserait le total de la facture.",
    lineLimit:
      "L'avoir dépasserait ce qui reste sur la ligne de facture (quantité ou montant).",
    unitPriceTooHigh:
      "Le prix unitaire de l'avoir ne peut pas dépasser celui de la facture.",
    invalidLine:
      "Chaque ligne doit avoir une désignation, une quantité supérieure à 0, un prix de 0 ou plus et un taux de TVA entre 0 et 100 %.",
    accountRequired:
      "Les lignes sans ligne de facture doivent avoir un compte de charges, de stock ou de réception de marchandises.",
    invalidAccount:
      "Utilisez un compte actif de charges, de stock, de charges constatées d'avance, d'immobilisations ou de réception de marchandises de cette société.",
    invalidProduct: "Ce produit ne figure pas au catalogue de cette société.",
    lineNotFound: "Cette ligne ne figure pas sur l'avoir.",
    originalPosting:
      "L'écriture de la facture concernée est illisible. Vérifiez l'écriture comptable de la facture.",
    missingRate:
      "Aucun taux de change pour cette devise à la date d'émission. Ajoutez d'abord le taux.",
    posting:
      "L'avoir n'a pas pu être comptabilisé. Vérifiez que la période comptable est ouverte et que les comptes existent.",
    billNotOpen: "Il ne reste rien à régler sur cette facture.",
    vendorMismatch: "Cette facture appartient à un autre fournisseur.",
    currencyMismatch: "Cette facture est dans une autre devise.",
    amountTooHigh:
      "Le montant dépasse le solde restant de l'avoir ou de la facture.",
    amountInvalid:
      "Saisissez un montant supérieur à 0 avec au plus 2 décimales.",
    refundAccount:
      "Choisissez un compte bancaire ou de caisse actif de cette société.",
    liveAllocations:
      "Annulez d'abord les imputations et remboursements de cet avoir.",
    alreadyReversed: "Cette imputation a déjà été annulée.",
    voidClosedPeriod:
      "L’avoir est comptabilisé dans une période clôturée et ne peut pas être annulé. Enregistrez la correction comme nouvelle facture ou nouvel avoir fournisseur dans la période en cours.",
    noPeriod: "Aucune période comptable ouverte à cette date.",
    alreadyVoided: "Cet avoir est déjà annulé.",
  },
  fields: {
    companyId: {
      label: "Société",
      description: "La société qui a reçu l'avoir.",
      placeholder: "Choisir une société",
    },
    creditNoteId: {
      label: "Avoir",
      description: "L'avoir du fournisseur.",
      placeholder: "Choisir un avoir",
    },
    originalBillId: {
      label: "Facture concernée",
      description:
        "La facture fournisseur que cet avoir corrige. Les lignes sont reprises de celle-ci.",
      placeholder: "Choisir la facture",
    },
    vendorId: {
      label: "Fournisseur",
      description: "Le fournisseur qui a émis l'avoir.",
      placeholder: "Choisir un fournisseur",
    },
    supplierName: {
      label: "Nom du fournisseur",
      description: "Tel qu'il figure sur l'avoir.",
      placeholder: "Fournisseur SARL",
    },
    supplierVatNumber: {
      label: "N° de TVA du fournisseur",
      description:
        "Le numéro de TVA intracommunautaire du fournisseur, s'il figure sur l'avoir.",
      placeholder: "FR12345678901",
    },
    creditNoteNumber: {
      label: "Numéro d'avoir",
      description: "Le numéro attribué par le fournisseur.",
      placeholder: "AV-2026-014",
    },
    issueDate: {
      label: "Date d'émission",
      description:
        "La date figurant sur l'avoir. L'écriture est passée à cette date.",
    },
    currency: {
      label: "Devise",
      description: "La devise de l'avoir.",
      placeholder: "EUR",
    },
    reason: {
      label: "Motif",
      description:
        "Pourquoi le fournisseur vous accorde un avoir : retour, réduction de prix, remise.",
      placeholder: "2 chaises retournées abîmées",
    },
    lines: {
      label: "Lignes",
      description:
        "Ce qui est crédité. Avec une facture, laissez vide pour créditer tout ce qui reste ouvert dessus.",
    },
    originalBillLineId: {
      label: "Ligne de facture",
      description: "La ligne de facture créditée par cette ligne.",
    },
    description: {
      label: "Désignation",
      description: "Ce qui est crédité.",
      placeholder: "Remise T4",
    },
    accountId: {
      label: "Compte",
      description:
        "Le compte à créditer. Vide sur une ligne de facture : le compte utilisé par la facture.",
      placeholder: "Choisir un compte",
    },
    productId: {
      label: "Article",
      description: "L'article, le cas échéant.",
    },
    quantity: {
      label: "Quantité",
      description: "Nombre d'unités créditées.",
    },
    unitPrice: {
      label: "Prix unitaire HT",
      description:
        "Prix HT par unité. Vide sur une ligne de facture : le prix de la facture.",
    },
    taxRate: {
      label: "Taux de TVA",
      description: "En fraction, 0,2 pour 20 %.",
    },
    lineId: {
      label: "Ligne",
      description: "La ligne d'avoir à supprimer.",
    },
    billId: {
      label: "Facture",
      description:
        "Une facture ouverte du même fournisseur, dans la même devise.",
      placeholder: "Choisir la facture",
    },
    amount: {
      label: "Montant",
      description: "Montant dans la devise de l'avoir.",
    },
    accountNodeId: {
      label: "Où as-tu reçu le remboursement ?",
      description:
        "Choisis ton compte bancaire ou la caisse. Si tu laisses le champ vide, le compte bancaire principal sera utilisé.",
      placeholder: "Choisir un compte",
    },
    refundDate: {
      label: "Date du remboursement",
      description: "Quand l'argent est arrivé.",
    },
    allocationId: {
      label: "Imputation",
      description: "L'imputation ou le remboursement à annuler.",
    },
    search: {
      label: "Recherche",
      description: "Numéro d'avoir, fournisseur ou motif.",
      placeholder: "Rechercher un avoir",
    },
    status: {
      label: "Statut",
      description: "Filtrer par statut.",
      placeholder: "Tous les statuts",
    },
    openOnly: {
      label: "Non soldés",
      description: "Uniquement les avoirs comptabilisés avec un solde restant.",
    },
    page: {
      label: "Page",
      description: "Numéro de page.",
    },
    pageSize: {
      label: "Par page",
      description: "Avoirs par page.",
    },
  },
  response: {
    id: "ID",
    creditNoteNumber: "Numéro",
    supplierName: "Fournisseur",
    supplierVatNumber: "N° de TVA",
    issueDate: "Date",
    currency: "Devise",
    status: "Statut",
    subtotal: "HT",
    taxAmount: "TVA",
    total: "TTC",
    remaining: "Crédit restant chez le fournisseur",
    allocated: "Déduit des factures",
    reason: "Motif",
    originalBillOpen: "Reste dû sur cette facture",
    openAfterPosting: "Reste dû après la comptabilisation",
    originalBillNumber: "Facture concernée",
    journalEntryNumber: "Écriture",
    canWrite: "Modifiable",
    count: "Avoirs",
    postedAt: "Comptabilisé le",
    voidedAt: "Annulé le",
    allocationKind: "Type",
    billNumber: "Facture",
    amount: "Montant",
    allocatedAt: "Date",
    reversedAt: "Annulé le",
    billOpenAmount: "Reste dû sur la facture",
  },
  create: {
    title: "Nouvel avoir fournisseur",
    titleShort: "Nouvel avoir",
    description:
      "Saisissez un avoir reçu d'un fournisseur : à partir d'une facture ou en remise libre.",
    success: {
      title: "Avoir enregistré en brouillon",
      description: "Vérifiez les lignes, puis comptabilisez-le.",
    },
    widget: {
      fromBill: "À partir d'une facture",
      free: "Articles supplémentaires",
      billLines: "Lignes de la facture",
      creditQuantity: "Quantité créditée",
      quantityLimit:
        "Saisis au plus {{quantity}}, la quantité figurant sur la facture.",
      left: "Restant",
      addLine: "Ajouter une ligne",
      removeLine: "Supprimer",
      needsAmount: "Saisissez d'abord le montant.",
      submit: "Enregistrer le brouillon",
      openNote: "Ouvrir l'avoir",
      back: "Retour",
      emptyLinesHint: "Indiquez combien d’unités le fournisseur crédite.",
      amountQuestion: "Combien le fournisseur crédite-t-il ?",
      more: "Devise et numéro de TVA",
      otherRate: "Autre taux",
    },
  },
  update: {
    title: "Modifier l'avoir",
    titleShort: "Modifier",
    description:
      "Modifiez le numéro, la date, le n° de TVA ou le motif d'un brouillon.",
    success: {
      title: "Avoir mis à jour",
      description: "Le brouillon a été enregistré.",
    },
    widget: {
      submit: "Enregistrer",
    },
  },
  lineAdd: {
    title: "Ajouter une ligne d'avoir",
    titleShort: "Ajouter une ligne",
    description: "Ajoutez une ligne à un avoir fournisseur en brouillon.",
    success: {
      title: "Ligne ajoutée",
      description: "Les totaux ont été recalculés.",
    },
    widget: {
      submit: "Ajouter la ligne",
    },
  },
  lineRemove: {
    title: "Supprimer une ligne d'avoir",
    titleShort: "Supprimer la ligne",
    description: "Supprimez une ligne d'un avoir fournisseur en brouillon.",
    success: {
      title: "Ligne supprimée",
      description: "Les totaux ont été recalculés.",
    },
    widget: {
      consequence: "La ligne est retirée du brouillon.",
      submit: "Supprimer la ligne",
    },
  },
  post: {
    title: "Comptabiliser l'avoir",
    titleShort: "Comptabiliser",
    description:
      "Comptabilisez l'avoir : les dettes fournisseurs baissent, la charge et la TVA déductible sont extournées.",
    success: {
      title: "Avoir comptabilisé",
      description: "L’avoir est maintenant comptabilisé.",
    },
    widget: {
      consequence:
        "L’avoir sera déduit du solde de la facture liée. Vous pourrez enregistrer un remboursement ou utiliser le solde de l’avoir sur une autre facture impayée.",
      paidConsequence:
        "Cette facture est soldée. Après la comptabilisation, vous pourrez enregistrer un remboursement ou utiliser l’avoir sur une autre facture impayée.",
      stockHint:
        "Un avoir ne modifie pas le stock. Enregistrez les marchandises retournées comme mouvement de stock.",
      submit: "Comptabiliser",
    },
  },
  allocate: {
    title: "Imputer l'avoir sur une facture",
    titleShort: "Imputer sur facture",
    description:
      "Imputez le solde de l'avoir sur une facture ouverte du même fournisseur.",
    success: {
      title: "Avoir imputé sur la facture",
      description: "Le reste dû sur la facture a baissé.",
    },
    widget: {
      consequence:
        "Le montant ouvert de la facture baisse d’autant. Quand il ne reste rien, elle est considérée comme payée.",
      submit: "Imputer",
    },
  },
  refund: {
    title: "Enregistrer un remboursement fournisseur",
    titleShort: "Remboursement",
    description: "Le fournisseur vous a reversé le solde de l'avoir.",
    success: {
      title: "Remboursement comptabilisé",
      description: "Le remboursement est enregistré sur le compte choisi.",
    },
    widget: {
      reference: "Référence du relevé bancaire (facultatif)",
      amountLimit: "Saisis un montant inférieur ou égal à {{amount}}.",
      account: "Où avez-vous reçu l’argent ?",
      chooseAccount: "Choisissez le compte bancaire ou la caisse",
      consequence:
        "Le remboursement réduit votre avoir chez ce fournisseur du même montant.",
      submit: "Comptabiliser le remboursement",
    },
  },
  void: {
    title: "Annuler l'avoir",
    titleShort: "Annuler",
    description:
      "Annulez un avoir. Un avoir comptabilisé reçoit une écriture de contrepassation.",
    success: {
      title: "Avoir annulé",
      description: "L'écriture a été contrepassée.",
    },
    widget: {
      consequence:
        "L’avoir ne compte plus et son écriture est annulée. Annulez d’abord son imputation sur les factures et les remboursements.",
      submit: "Annuler",
    },
  },
  allocationReverse: {
    title: "Annuler l’utilisation de cet avoir",
    titleShort: "Annuler",
    description:
      "Annulez l'imputation sur une facture ou un remboursement pour libérer à nouveau le solde de l'avoir.",
    success: {
      title: "Utilisation annulée",
      description: "Le solde de l'avoir est de nouveau disponible.",
    },
    widget: {
      consequence:
        "Si l’avoir était imputé à une facture, celle-ci est de nouveau ouverte. S’il s’agissait d’un remboursement, l’écriture sur le compte bancaire est annulée.",
      submit: "Annuler",
    },
  },
  get: {
    title: "Avoir fournisseur",
    titleShort: "Avoir",
    description:
      "Un avoir fournisseur avec ses lignes, imputations et écritures.",
    success: {
      title: "Avoir chargé",
      description: "L'avoir a été chargé.",
    },
    widget: {
      select: "Ouvrir",
      back: "Retour",
      post: "Comptabiliser",
      edit: "Modifier",
      addLine: "Ajouter une ligne",
      removeLine: "Supprimer",
      void: "Annuler",
      reverse: "Annuler",
      supplierAction: "Qu’a fait le fournisseur ?",
      billSettled:
        "Cette facture est payée. Si tu as reçu l’argent sur ton compte, enregistre le remboursement ici.",
      moneyReturned: "Enregistrer le remboursement",
      creditApplied: "Il l’a déduite d’une facture",
      openBill: "Ouvrir la facture",
      viewCost: "Voir le coût réel de la facture",
      openJournal: "Ouvrir l'écriture",
      supplier: "Fournisseur",
      document: "Avoir",
      tabLines: "Lignes",
      tabAllocations: "Utilisé pour",
      noLines: "Aucune ligne pour l'instant.",
      noAllocations: "Pas encore imputé.",
      colDescription: "Désignation",
      colQuantity: "Qté",
      colPrice: "Prix unitaire",
      colTax: "TVA",
      colTotal: "Total",
      actualCost: "Coût réel de la facture",
      returned:
        "Tu as reçu {{amount}} en remboursement. Il te reste {{remaining}} à utiliser.",
      accountFromBill: "Même catégorie de dépense que sur la facture",
      noValue: "-",
      stockHint: "Un avoir ne modifie pas le stock.",
    },
  },
  list: {
    title: "Avoirs fournisseurs",
    titleShort: "Avoirs",
    description:
      "Les avoirs reçus de vos fournisseurs : ce qui est imputé, ce qui reste.",
    success: {
      title: "Avoirs chargés",
      description: "La liste a été chargée.",
    },
    widget: {
      create: "Nouvel avoir",
      empty: "Aucun avoir fournisseur pour l'instant.",
      presetOpen: "Non soldés",
      presetDrafts: "Brouillons",
      noMatch: "Aucun avoir avec ce statut.",
    },
  },
  bill: {
    credited: "Avoir reçu",
    creditNotes: "Avoirs",
    createCreditNote: "Créer un avoir",
  },
};
