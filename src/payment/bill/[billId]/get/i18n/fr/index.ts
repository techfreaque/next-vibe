import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    payment: "paiement",
    bill: "facture-fournisseur",
    ap: "comptabilité-fournisseurs",
  },
  get: {
    title: "Détails de la facture",
    titleShort: "Détails de la facture",
    description: "Consulter une facture fournisseur avec toutes ses lignes",
    billId: {
      label: "ID de la facture",
      description: "La facture à consulter",
    },
    errors: {
      validation: {
        title: "Erreur de validation",
        description: "ID de facture invalide",
      },
      unauthorized: {
        title: "Non connecté",
        description: "Connectez-vous pour voir les factures",
      },
      forbidden: {
        title: "Accès refusé",
        description: "Vous n'êtes pas membre de cette entreprise",
      },
      conflict: { title: "Conflit", description: "Conflit de données" },
      server: {
        title: "Erreur serveur",
        description: "Impossible de charger la facture",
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
      title: "Facture chargée",
      description: "Détails de la facture récupérés",
    },
    response: {
      id: "ID",
      companyId: "ID de l'entreprise",
      supplierName: "Fournisseur",
      supplierVatNumber: "N° TVA du fournisseur",
      billNumber: "N° de facture",
      billDate: "Date de facture",
      dueDate: "Date d'échéance",
      currency: "Devise",
      subtotal: "Sous-total HT",
      taxAmount: "TVA",
      total: "Total TTC",
      status: "Statut",
      notes: "Notes",
      journalEntryId: "Écriture comptable",
      paidAt: "Payée le",
      amountPaid: "Déjà payé",
      amountCredited: "Avoir utilisé",
      costSummary: "Coût après avoir",
      creditNotes: "Avoirs du fournisseur",
      discount: "Escompte",
      openAmount: "Reste dû",
      createdAt: "Créée le",
      updatedAt: "Modifiée le",
      lines: "Lignes",
      lineId: "ID de la ligne",
      lineDescription: "Désignation",
      expenseCategory: "Catégorie de dépense",
      quantity: "Qté",
      unitPrice: "Prix unitaire",
      expectedVendorTierUnitPrice:
        "Prix unitaire du palier fournisseur en vigueur",
      taxRate: "Taux de TVA",
      lineTaxAmount: "TVA",
      lineTotal: "Total",
    },
  },
  enums: {
    existingBooking: {
      LINKED: "Justificatif d'un paiement comptabilisé",
      ON_APPROVAL: "Paiement déjà comptabilisé",
      CHOOSE: "Choisir le paiement",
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
  widget: {
    actualCost: "Coût après avoirs",
    creditNext:
      "Ton paiement est enregistré. Si le fournisseur t’a envoyé un avoir, saisis-le ici.",
    costBreakdown:
      "Facture {{original}} · Payé {{paid}} · Remboursé {{refunded}}",
    creditedAmount: "{{amount}} déduits de cette facture",
    refundedAmount: "{{amount}} remboursés",
    paymentRun: "Lot de paiements",
    supplierOpen: "Total dû à ce fournisseur",
    supplierOwedTotal:
      "Au total, vous devez encore {{amount}} à ce fournisseur.",
    showSupplierOpen: "Voir les factures ouvertes",
    paymentOn: "Paiement du {{date}}",
    approveNext: "Une fois approuvée, elle peut être payée.",
    draftNext:
      "Ton brouillon est enregistré. Compare-le à la facture d’origine, puis valide-le.",
    stillOpen: "Il reste {{amount}} à payer.",
    overdueSince: "{{amount}} en retard depuis le {{date}}.",
    stillOpenDue: "Il reste {{amount}} à payer, échéance le {{date}}.",
    existingBooking: {
      linked:
        "Payée le {{date}} ({{amount}}). Ce paiement était déjà comptabilisé, la facture lui sert de justificatif. Rien n'a été comptabilisé deux fois.",
      onApproval:
        "Payée le {{date}} ({{amount}}) et déjà comptabilisée depuis la banque. La validation la rattache à cette écriture au lieu de la comptabiliser une seconde fois.",
      choose:
        "Plusieurs paiements comptabilisés correspondent, le plus proche le {{date}} ({{amount}}). Vous choisirez le bon à la validation.",
      journal: "Écriture : {{numbers}}",
    },
    vendorTierDifference:
      "Le prix unitaire facturé ({{bill}}) diffère du prix du palier fournisseur en vigueur ({{tier}}).",
    lineReviewRequired:
      "Le total des lignes diffère du montant enregistré. Vérifiez la facture fournisseur d’origine avant de la modifier ou de l’approuver.",
    removeAction: "Supprimer",
    removeLine: "Supprimer {{description}}",
    grossTotal: "Total TTC",
    taxPending:
      "La taxe du fournisseur reste à confirmer. Vérifiez le montant sur le justificatif avant de réceptionner ou comptabiliser la facture.",
    confirmSupplierTax: "Confirmer la taxe du fournisseur",
    bankDocumentMissing:
      "Justificatif fournisseur en attente. Associez-le ici ou confirmez le montant TTC sur la base du justificatif bancaire lors de l’approbation.",
    bankDocumentTaxReview:
      "Justificatif fournisseur associé après comptabilisation. Examinez séparément tout reclassement fiscal ou comptable. L’écriture initiale reste en place.",
    linkBankDocument: "Associer le justificatif fournisseur",
    inputVat: "Déduction de la TVA",
    taxIncludedCost: "TVA incluse dans la charge",
    reverseCharge: "TVA à payer par autoliquidation",

    back: "Retour",
    submit: "Rechercher la facture",
    billNumber: "Facture",
    supplier: "Fournisseur",
    overdue: "En retard",
    billDate: "Date de facture",
    dueDate: "Échéance",
    paidAt: "Payée",
    journalEntry: "Écriture comptable",
    lineItems: "Lignes",
    description: "Désignation",
    qty: "Qté",
    unitPrice: "Prix unitaire",
    tax: "TVA",
    net: "Hors taxe",
    total: "Total",
    subtotal: "Sous-total",
    approveBill: "Approuver la facture",
    payBill: "Enregistrer le paiement",
    addLine: "Ajouter une ligne",
    accountingEvidence: "Écritures comptables",
    approvalJournal: "Comptabilisation de la facture",
    settlementJournal: "Comptabilisation du paiement",
    payments: "Paiements",
    reversePayment: "Annuler le paiement",
    paymentReversed: "Annulé",
    applyAdvance: "Imputer l'avance",
    voidBill: "Annuler la facture",
    approveConfirmTitle: "Approuver cette facture ?",
    approveConfirmDescription:
      "Le statut de la facture va avancer. Une fois approuvée, une écriture comptable sera passée. Cette action est irréversible.",
    approveConfirmProceed: "Oui, approuver",
    approveConfirmCancel: "Annuler",
    status: {
      draft: "Brouillon",
      received: "Reçue",
      approved: "Approuvée",
      paid: "Payée",
      disputed: "Contestée",
      voided: "Annulée",
    },
  },
};
