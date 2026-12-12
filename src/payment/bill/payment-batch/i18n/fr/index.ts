import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    payment: "paiement",
    bill: "facture-fournisseur",
    ap: "comptes-fournisseurs",
    paymentBatch: "lot-paiement",
    sepa: "sepa",
  },
  disclaimer:
    "Fichier de paiement généré pour un dépôt manuel auprès de votre banque. Vérifiez les IBAN et les montants dans votre portail bancaire avant d'autoriser l'exécution.",
  enums: {
    batchStatus: {
      DRAFT: "Brouillon",
      PENDING_APPROVAL: "En attente d'approbation",
      APPROVED: "Approuvé",
      EXPORTED: "Exporté",
      CANCELLED: "Annulé",
    },
    approvalAction: {
      approve: "Approuver le lot",
      reject: "Rejeter le lot",
      cancel: "Annuler le lot",
    },
    exportFormat: {
      sepa_pain001: "SEPA pain.001.001.03 XML",
      csv: "Récapitulatif de paiement CSV",
      json: "Récapitulatif de paiement JSON",
    },
  },
  errors: {
    supplierIbanReviewRequired:
      "Le compte de règlement de la facture {{billNumber}} a changé. Vérifiez l’IBAN du fournisseur dans les contrôles d’audit avant de débloquer le paiement.",
    validation: {
      title: "Erreur de validation",
      description: "Vérifiez les champs du lot de paiement et réessayez.",
    },
    unauthorized: {
      title: "Non connecté",
      description: "Connectez-vous pour gérer les lots de paiement.",
    },
    forbidden: {
      title: "Accès refusé",
      description:
        "Vous n'avez pas l'autorisation pour cette action sur le lot de paiement.",
    },
    notFound: {
      title: "Introuvable",
      description: "Le lot de paiement ou la facture est introuvable.",
    },
    conflict: {
      title: "Conflit",
      description: "L'état du lot de paiement empêche cette action.",
    },
    server: {
      title: "Erreur serveur",
      description:
        "Impossible de traiter le lot de paiement. Veuillez réessayer.",
    },
    unknown: {
      title: "Erreur inconnue",
      description: "Une erreur inattendue s'est produite.",
    },
    network: {
      title: "Erreur réseau",
      description: "Vérifiez votre connexion et réessayez.",
    },
    unsavedChanges: {
      title: "Modifications non enregistrées",
      description: "Vous avez des modifications non enregistrées.",
    },
    emptyItems:
      "Sélectionnez au moins une facture approuvée pour préparer un lot de paiement.",
    duplicateBillInRequest:
      "La facture {{billId}} apparaît plus d'une fois dans ce lot.",
    billNotFound:
      "La facture {{billId}} est introuvable dans cette entreprise.",
    billNotApproved:
      "La facture {{billNumber}} a le statut {{status}} et doit être APPROUVÉE avant d'être incluse dans un lot de paiement.",
    mixedCurrencies:
      "Toutes les factures d'un lot de paiement doivent partager la même devise ({{first}} et {{other}} trouvées).",
    billZeroOpenAmount:
      "La facture {{billNumber}} n'a plus de solde ouvert à payer.",
    amountExceedsOpen:
      "Le montant demandé {{requested}} pour la facture {{billNumber}} dépasse son solde ouvert de {{open}}.",
    billInActiveBatch:
      "La facture {{billNumber}} est déjà incluse dans le lot de paiement actif {{batchNumber}}.",
    missingDebtorIban:
      "Fournissez un IBAN débiteur ou configurez d'abord les coordonnées bancaires de l'entreprise.",
    invalidDebtorIban:
      "L'IBAN débiteur {{iban}} est invalide (échec du contrôle ISO 13616 Mod-97).",
    invalidDebtorBic: "Le BIC débiteur {{bic}} est invalide.",
    missingCreditorIban:
      "Fournissez un IBAN créancier pour la facture {{billNumber}}.",
    invalidCreditorIban:
      "L'IBAN créancier {{iban}} pour la facture {{billNumber}} est invalide (échec du contrôle ISO 13616 Mod-97).",
    invalidCreditorBic:
      "Le BIC créancier {{bic}} pour la facture {{billNumber}} est invalide.",
    selfApprovalForbidden:
      "Violation du principe quatre yeux : l'utilisateur ayant préparé ce lot ne peut ni l'approuver ni le rejeter. Un autre administrateur de l'entreprise doit le vérifier.",
    staleRevision:
      "Ce lot de paiement a été modifié par une autre requête (révision attendue {{expected}}, révision actuelle {{current}}). Rechargez et réessayez.",
    invalidStatusTransition:
      "L'action {{action}} n'est pas autorisée lorsque le statut du lot est {{status}}.",
    billChangedSincePrep:
      "La facture {{billNumber}} n'est plus éligible (statut {{status}}, solde ouvert {{open}}, montant du lot {{amount}}).",
    exportRequiresApproved:
      "Le lot de paiement doit être approuvé avant l'exportation (statut actuel : {{status}}).",
    sepaRequiresEur:
      "L'export SEPA pain.001.001.03 nécessite la devise EUR (devise du lot : {{currency}}). Utilisez l'export CSV ou JSON.",
    invalidExecutionDate:
      "Saisissez une date d'exécution demandée valide (AAAA-MM-JJ).",
  },
  list: {
    title: "Lots de paiement",
    titleShort: "Lots de paiement",
    description:
      "Préparez, approuvez et exportez les lots de virements fournisseurs avant dépôt bancaire.",
    success: {
      title: "Lots de paiement chargés",
      description: "Lots de paiement récupérés avec succès.",
    },
    fields: {
      companyId: {
        label: "Entreprise",
        description: "Filtrer les lots de paiement par entreprise",
      },
      status: {
        label: "Statut",
        description: "Filtrer les lots par statut d'approbation",
        placeholder: "Tous les statuts",
      },
      currency: {
        label: "Devise",
        description: "Filtrer par code devise ISO à 3 lettres",
        placeholder: "EUR",
      },
      page: {
        label: "Page",
        description: "Numéro de page",
      },
      pageSize: {
        label: "Taille de page",
        description: "Nombre de lots par page",
      },
    },
    response: {
      totalCount: "Total des lots",
      batches: "Lots de paiement",
      batchNumber: "Numéro de lot",
      status: "Statut",
      currency: "Devise",
      controlSum: "Somme de contrôle",
      itemCount: "Écritures",
      requestedExecutionDate: "Date d'exécution",
      debtorIban: "IBAN débiteur",
      revision: "Révision",
      createdAt: "Créé le",
    },
    widget: {
      allStatuses: "Tous",
      prepareBatch: "Préparer un lot de paiement",
      emptyTitle: "Aucun lot de paiement",
      emptyMessage:
        "Préparez un lot à partir de factures fournisseurs approuvées pour appliquer la validation à quatre yeux et exporter un fichier bancaire.",
      itemsCount: "{{count}} factures",
      executionDate: "Exécution {{date}}",
      pageInfo: "Page {{page}} sur {{total}}",
      previous: "Précédent",
      next: "Suivant",
      allCompanies: "Toutes les entreprises",
    },
  },
  create: {
    title: "Préparer un lot de paiement",
    titleShort: "Préparer un lot",
    description:
      "Regroupez des factures fournisseurs approuvées d'une même devise pour approbation à quatre yeux.",
    success: {
      title: "Lot de paiement préparé",
      description:
        "Lot préparé pour vérification. Les soldes fournisseurs et le grand livre restent inchangés.",
    },
    fields: {
      companyId: {
        label: "Entreprise",
        description: "Entreprise réglant les factures sélectionnées",
      },
      requestedExecutionDate: {
        label: "Date d'exécution souhaitée",
        description: "Date cible d'exécution bancaire (AAAA-MM-JJ)",
        placeholder: "2026-12-10",
      },
      debtorName: {
        label: "Nom du débiteur",
        description:
          "Titulaire du compte (par défaut le profil bancaire de l'entreprise)",
        placeholder: "Acme SAS",
      },
      debtorIban: {
        label: "IBAN débiteur",
        description: "IBAN du compte payeur (validé Mod-97)",
        placeholder: "DE89370400440532013000",
      },
      debtorBic: {
        label: "BIC débiteur",
        description: "Code SWIFT/BIC facultatif de la banque émettrice",
        placeholder: "COBADEFFXXX",
      },
      billIds: {
        label: "IDs de factures approuvées",
        description:
          "Liste facultative d'IDs de factures approuvées utilisant les coordonnées bancaires enregistrées",
      },
      items: {
        label: "Instructions de paiement",
        description:
          "Factures approuvées avec IBAN créancier, BIC facultatif, montant et libellé",
      },
      idempotencyKey: {
        label: "Clé d'idempotence",
        description:
          "Clé unique facultative pour relancer sans doublon la création du lot",
        placeholder: "batch-2026-12-run-1",
      },
      saveAsDraft: {
        label: "Enregistrer en brouillon",
        description:
          "Enregistrer au statut BROUILLON au lieu de soumettre à approbation",
      },
      dryRun: {
        label: "Simulation",
        description: "Valider toutes les factures et IBAN sans enregistrer",
      },
    },
    response: {
      id: "ID du lot",
      batchNumber: "Numéro de lot",
      status: "Statut",
      currency: "Devise",
      itemCount: "Écritures",
      controlSum: "Somme de contrôle",
      revision: "Révision",
      dryRun: "Simulation",
      idempotentReplay: "Lot existant renvoyé",
    },
    widget: {
      back: "Retour",
      debtorSection: "Compte débiteur et échéance",
      billsSection: "Sélectionner les factures fournisseurs approuvées",
      selectCompanyFirst:
        "Sélectionnez d'abord une entreprise pour charger les factures approuvées.",
      noApprovedBills:
        "Aucune facture fournisseur approuvée trouvée pour cette entreprise.",
      selectBill: "Inclure",
      creditorIban: "IBAN créancier",
      creditorBic: "BIC créancier (facultatif)",
      remittanceInfo: "Motif du virement",
      amount: "Montant à payer",
      summaryTitle: "Résumé du lot",
      selectedCount: "Factures sélectionnées",
      controlSum: "Somme de contrôle",
      currencyLabel: "Devise du lot",
      submitButton: "Préparer le lot pour approbation",
      dryRunTitle: "Validation de simulation réussie",
      dryRunMessage:
        "{{count}} factures validées pour un total de {{total}}. Aucun lot enregistré.",
      idempotentReplay: "Lot existant renvoyé pour cette clé d'idempotence.",
      viewBatch: "Ouvrir le lot de paiement",
      prepareAnother: "Préparer un autre lot",
      billTotalLabel: "Total facture : {{amount}}",
      noGlMutationNotice:
        "La préparation d'un lot de paiement ne modifie jamais les soldes fournisseurs ni le grand livre.",
    },
  },
  get: {
    title: "Détails du lot de paiement",
    titleShort: "Détails du lot",
    description:
      "Consultez les instructions de paiement, le statut d'approbation et l'historique d'export.",
    success: {
      title: "Lot de paiement chargé",
      description: "Détails du lot de paiement récupérés.",
    },
    fields: {
      batchId: {
        label: "Lot de paiement",
        description: "Identifiant du lot de paiement",
      },
    },
    response: {
      id: "ID du lot",
      batchNumber: "Numéro de lot",
      status: "Statut",
      currency: "Devise",
      debtorName: "Nom du débiteur",
      debtorIban: "IBAN débiteur",
      debtorBic: "BIC débiteur",
      requestedExecutionDate: "Date d'exécution",
      itemCount: "Écritures",
      controlSum: "Somme de contrôle",
      revision: "Révision",
      exportSha256: "SHA-256 d'export",
    },
    widget: {
      back: "Retour",
      submit: "Charger le lot",
      reviewAndApprove: "Vérifier et approuver",
      exportFile: "Exporter le fichier de paiement",
      selfApprovalNoticeTitle: "Séparation préparateur-approbateur active",
      selfApprovalNoticeBody:
        "Vous avez préparé ce lot. Un autre administrateur ou propriétaire de l'entreprise doit le vérifier et l'approuver avant l'export.",
      metricTotal: "Somme de contrôle",
      metricItems: "Instructions",
      metricExecutionDate: "Date d'exécution",
      metricRevision: "Révision",
      detailsSection: "Détails du lot et piste d'audit",
      company: "Entreprise",
      debtorName: "Nom du débiteur",
      debtorIban: "IBAN débiteur",
      debtorBic: "BIC débiteur",
      preparedBy: "Préparé par (maker)",
      approvedBy: "Vérifié par (checker)",
      approvedAt: "Vérifié le",
      approvalNote: "Note de vérification",
      exportedBy: "Exporté par",
      exportedAt: "Exporté le",
      exportSha256: "SHA-256 d'export",
      itemsSection: "Instructions de paiement",
      supplier: "Fournisseur",
      billNumber: "Numéro de facture",
      creditorIban: "IBAN créancier",
      creditorBic: "BIC créancier",
      remittanceInfo: "Motif",
      endToEndId: "ID End-to-End",
      amount: "Montant",
      openAtPrep: "Solde ouvert à la préparation",
      notYetApproved: "En attente d'approbation",
      notYetExported: "Pas encore exporté",
    },
  },
  approve: {
    title: "Vérifier le lot de paiement",
    titleShort: "Approuver le lot",
    description:
      "Validation à quatre yeux d'un lot préparé. Nécessite un administrateur différent du préparateur.",
    success: {
      title: "Lot de paiement mis à jour",
      description: "Décision d'approbation enregistrée.",
    },
    fields: {
      batchId: {
        label: "Lot de paiement",
        description: "Identifiant du lot de paiement",
      },
      action: {
        label: "Décision",
        description: "Approuver, rejeter ou annuler ce lot de paiement",
      },
      expectedRevision: {
        label: "Révision attendue",
        description: "Numéro de révision pour le contrôle de concurrence",
      },
      note: {
        label: "Note de vérification",
        description: "Note facultative expliquant l'approbation ou le rejet",
        placeholder: "IBAN fournisseurs et montants vérifiés",
      },
    },
    response: {
      id: "ID du lot",
      batchNumber: "Numéro de lot",
      status: "Statut",
      revision: "Révision",
      approvedByUserId: "Approuvé par",
      approvedAt: "Approuvé le",
      approvalNote: "Note de vérification",
    },
    widget: {
      back: "Retour",
      submitApprove: "Approuver le lot de paiement",
      submitReject: "Rejeter le lot de paiement",
      submitCancel: "Annuler le lot de paiement",
      makerCheckerNotice:
        "L'approbation vérifie à nouveau que chaque facture reste approuvée avec un solde ouvert suffisant et enregistre votre identifiant comme vérificateur.",
      selfApprovalBlocked:
        "Vous avez préparé ce lot. Le contrôle à quatre yeux interdit l'auto-approbation ; demandez à un autre administrateur de l'entreprise de le vérifier.",
      batchSummary: "{{batchNumber}} · {{count}} factures · {{total}}",
      viewBatch: "Retour au lot",
      exportNow: "Exporter le fichier de paiement",
    },
  },
  export: {
    title: "Exporter le fichier de paiement",
    titleShort: "Exporter le fichier",
    description:
      "Générez un XML ISO 20022 SEPA pain.001.001.03 (EUR) ou un récapitulatif CSV/JSON pour un lot approuvé.",
    success: {
      title: "Fichier de paiement généré",
      description: "Fichier d'instructions généré et empreinte enregistrée.",
    },
    fields: {
      batchId: {
        label: "Lot de paiement",
        description: "Identifiant du lot de paiement approuvé",
      },
      format: {
        label: "Format d'export",
        description:
          "XML SEPA pain.001.001.03 pour les lots en EUR, ou récapitulatif CSV/JSON pour toute devise",
      },
    },
    response: {
      batchId: "ID du lot",
      batchNumber: "Numéro de lot",
      status: "Statut",
      format: "Format",
      fileName: "Nom du fichier",
      mimeType: "Type MIME",
      currency: "Devise",
      itemCount: "Écritures",
      controlSum: "Somme de contrôle",
      sha256: "Empreinte SHA-256",
      content: "Contenu du fichier",
      disclaimer: "Avis de dépôt bancaire",
      exportedAt: "Exporté le",
    },
    widget: {
      back: "Retour",
      generateButton: "Générer le fichier de paiement",
      downloadButton: "Télécharger {{fileName}}",
      copyButton: "Copier le contenu",
      copiedButton: "Copié",
      copyFailedButton: "Échec de la copie",
      previewButton: "Prévisualiser le fichier généré",
      sha256Label: "Empreinte SHA-256",
      fileNameLabel: "Nom du fichier",
      formatLabel: "Format",
      disclaimerTitle: "Dépôt manuel auprès de la banque requis",
      nonEurNotice:
        "Les lots hors EUR s'exportent en récapitulatifs structurés CSV ou JSON.",
      viewBatch: "Retour au lot",
    },
  },
};
