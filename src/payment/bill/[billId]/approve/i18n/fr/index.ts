import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  vatReview: {
    action: "Vérifier la TVA du fournisseur",
    useSupplierVat: "Retenir la TVA facturée par le fournisseur",
    help: "Choisissez entre la TVA facturée et l’autoliquidation calculée à partir du règlement bancaire. Cette vérification n’ouvre aucun droit à déduction.",
    reason: "Motif du traitement de la TVA",
    reasonRequired: "Indiquez le motif de ce traitement de la TVA.",
    unavailable:
      "La facture doit comporter de la TVA et être rattachée au règlement bancaire comptabilisé.",
    save: "Enregistrer la vérification",
    saved: "Vérification de la TVA enregistrée.",
  },
  approvalIntent: "Action sur la facture",
  statusChanged:
    "Le statut de la facture a changé. Rouvrez la facture et vérifiez son statut.",
  approveNow: "Valider tout de suite",
  approveNowHelp:
    "Comptabilise le brouillon en une étape au lieu de noter seulement son arrivée.",
  receiveOnly: "Marquer seulement comme reçue",
  receiveBill: "Marquer la facture comme reçue",
  supplierDocument: {
    confirmMissing: "Confirmer l’absence de justificatif fournisseur",
    confirmSeparate: "Confirmer qu’il s’agit d’une dépense distincte",
    missingHelp:
      "Vérifiez le justificatif bancaire. L’approbation comptabilise le montant TTC sans déduction de TVA.",
    required:
      "Associez le justificatif fournisseur ou confirmez qu’il est indisponible. L’approbation sur preuve bancaire exige le montant TTC vérifié, sans écriture de TVA.",
    possibleDuplicate:
      "Un brouillon bancaire ou un justificatif fournisseur présente des données similaires. Associez le justificatif ou confirmez que la dépense est distincte.",
  },
  threeWayMatch: {
    accept: "Accepter l'écart de prix avec le bon de commande",
    acceptHelp:
      "Le prix facturé s'écarte de plus de 2% du prix commandé. Vérifiez d'abord avec le fournisseur.",
    foreignLine:
      'La ligne "{{line}}" renvoie à une ligne de commande d\'une autre société ou devise.',
    quantity:
      'La ligne "{{line}}" facture plus que la quantité reçue et non facturée. Réceptionnez d\'abord la marchandise ou baissez la quantité.',
    price:
      "La ligne \"{{line}}\" s'écarte de plus de 2% du prix commandé. Confirmez l'écart de prix pour valider.",
    missingRate:
      "Aucun taux de change pour la devise de la facture à sa date. Ajoutez un taux puis validez à nouveau.",
    priceDifferenceLine: "Écart de prix : {{line}}",
  },
  reverseCharge: {
    automatic:
      "Ce fournisseur est configuré pour l’autoliquidation à 19 %. Vérifiez la date et, le cas échéant, la base en EUR.",
    eurBase:
      "Base imposable en EUR au taux de change prévu par le § 16, alinéa 6 UStG",
    taxDate:
      "Date à déclarer au titre du § 13b si elle diffère de la date de facture",
    review:
      "Vérifiez le pays du fournisseur. Si la facture comporte une taxe, saisissez la base et le taux vérifiés.",
    title: "Autoliquidation (facultatif)",
    base: "Base imposable dans la devise de la facture",
    rate: "Taux de TVA (%)",
    help: "Pour une facture reçue par une petite entreprise allemande, renseignez ces deux valeurs après confirmation de l’autoliquidation. La TVA sera comptabilisée en charge et en dette fiscale.",
    invalid:
      "Indiquez la base et le taux confirmés pour une facture reçue sous le régime allemand des petites entreprises.",
    cost: "TVA autoliquidée non déductible",
  },
  existingBooking: {
    title: "Paiement déjà comptabilisé",
    choice: "Paiement bancaire de cette facture",
    choiceHelp:
      "Plusieurs paiements déjà comptabilisés correspondent. Choisissez le bon.",
    chooseRequired:
      "Plusieurs paiements comptabilisés correspondent. Choisissez-en un, puis validez à nouveau.",
    choiceUnavailable:
      "Ce paiement ne correspond plus à la facture. Rechargez la facture et choisissez à nouveau.",
    onApproval:
      "Payée le {{date}} ({{amount}}) et déjà comptabilisée depuis la banque. La validation rattache la facture à cette écriture comme justificatif. Rien n'est comptabilisé deux fois.",
    linkedResult:
      "Facture rattachée au paiement du {{date}} ({{amount}}). Aucune nouvelle écriture.",
    pick: "{{date}} · {{amount}} · {{counterparty}}",
  },
  tags: {
    payment: "paiement",
    bill: "facture-fournisseur",
    ap: "comptabilité-fournisseurs",
  },
  enums: {
    billSettlement: {
      LEDGER: "Comptabilisée comme facture fournisseur",
      EXISTING_BOOKING: "Rattachée à l'écriture bancaire",
    },
    billStatus: {
      DRAFT: "Brouillon",
      RECEIVED: "Reçue",
      APPROVED: "Approuvée",
      PAID: "Payée",
      DISPUTED: "Contestée",
      VOIDED: "Annulée",
    },
  },
  post: {
    title: "Valider la facture",
    titleShort: "Valider la facture",
    description:
      "Met à jour le statut d’une facture fournisseur en brouillon ou reçue.",
    billId: {
      label: "ID de la facture",
      description: "La facture à approuver",
    },
    errors: {
      existingPosting:
        "Rapprochez l’écriture existante de cette facture avant de la valider.",
      lineTotalsReview:
        "Les lignes diffèrent du montant net, de la TVA ou du total enregistré. Vérifiez la facture fournisseur d’origine avant de l’approuver.",
      billLines:
        "Ajoutez des lignes dont le total est positif et utilisez des comptes de charges actifs de cette entreprise.",
      posting:
        "Vérifiez les montants, la devise de l’entreprise, la période comptable et les comptes d’imputation.",
      validation: {
        title: "Erreur de validation",
        description: "ID de facture invalide",
      },
      unauthorized: {
        title: "Non connecté",
        description: "Connectez-vous pour approuver des factures",
      },
      forbidden: {
        title: "Accès refusé",
        description: "Rôle Comptable ou Admin requis",
      },
      conflict: {
        title: "Déjà approuvée",
        description: "Cette facture est déjà approuvée ou payée",
      },
      server: {
        title: "Erreur serveur",
        description: "Impossible d'approuver la facture",
      },
      unknown: {
        title: "Erreur inconnue",
        description: "Une erreur inattendue s'est produite",
      },
      network: {
        title: "Erreur réseau",
        description: "Vérifiez votre connexion",
      },
      notFound: {
        title: "Facture introuvable",
        description: "Cette facture n'existe pas",
      },
      unsavedChanges: {
        title: "Modifications non enregistrées",
        description: "Vous avez des modifications non enregistrées",
      },
    },
    success: {
      title: "Facture approuvée",
      description: "Statut de la facture mis à jour",
    },
    response: {
      status: "Nouveau statut",
      journalEntryId: "ID de l'écriture comptable",
    },
    widget: {
      back: "Retour",
      submit: "Valider la facture",
      confirmTitle: "Valider cette facture ?",
      confirmDescription:
        "La facture est comptabilisée en charge, puis elle est prête à payer. Aucun argent n’est envoyé.",
      confirmButton: "Oui, approuver",
      cancelButton: "Annuler",
      approved: "Statut de la facture mis à jour",
    },
  },
};
