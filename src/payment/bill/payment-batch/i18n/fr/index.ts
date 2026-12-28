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
    emptyItems: "Choisissez au moins une facture.",
    duplicateBillInRequest:
      "La facture {{billId}} apparaît plus d'une fois dans ce lot.",
    billNotFound:
      "La facture {{billId}} est introuvable dans cette entreprise.",
    billNotApproved:
      "La facture {{billNumber}} a le statut {{status}} et doit être APPROUVÉE avant d'être incluse dans un lot de paiement.",
    mixedCurrencies:
      "Payez les factures en {{first}} et en {{other}} dans des lots séparés.",
    billZeroOpenAmount: "La facture {{billNumber}} est déjà entièrement payée.",
    amountExceedsOpen:
      "Le montant demandé {{requested}} pour la facture {{billNumber}} dépasse son solde ouvert de {{open}}.",
    billInActiveBatch:
      "La facture {{billNumber}} est déjà dans le lot {{batchNumber}}.",
    missingDebtorIban:
      "Nous ne savons pas depuis quel compte payer. Saisissez votre IBAN ici ou enregistrez-le une fois dans les réglages de paiement.",
    invalidDebtorIban:
      "Votre IBAN {{iban}} n'est pas valide. Vérifiez la saisie.",
    invalidDebtorBic: "Le BIC débiteur {{bic}} est invalide.",
    missingCreditorIban:
      "Saisissez l'IBAN du fournisseur pour la facture {{billNumber}}.",
    invalidCreditorIban:
      "L'IBAN {{iban}} du fournisseur pour la facture {{billNumber}} n'est pas valide. Vérifiez la saisie.",
    invalidCreditorBic:
      "Le BIC créancier {{bic}} pour la facture {{billNumber}} est invalide.",
    selfApprovalForbidden:
      "Vous avez créé ce lot : une autre personne de l'entreprise doit l'approuver.",
    staleRevision:
      "Quelqu'un a modifié ce lot entre-temps (version {{expected}}, maintenant {{current}}). Rechargez la page.",
    invalidStatusTransition:
      "L'action {{action}} n'est pas autorisée lorsque le statut du lot est {{status}}.",
    billChangedSincePrep:
      "La facture {{billNumber}} n'est plus éligible (statut {{status}}, solde ouvert {{open}}, montant du lot {{amount}}).",
    exportRequiresApproved:
      "Le lot de paiement doit être approuvé avant l'exportation (statut actuel : {{status}}).",
    sepaRequiresEur:
      "Le fichier bancaire (SEPA) n'existe qu'en euros. Pour {{currency}}, choisissez CSV ou JSON.",
    invalidExecutionDate:
      "Choisissez le jour où la banque doit envoyer l'argent.",
  },
  list: {
    title: "Lots de paiement",
    titleShort: "Lots de paiement",
    description:
      "Payez plusieurs factures fournisseurs avec un seul fichier bancaire. Une deuxième personne l'approuve d'abord.",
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
        placeholder: "Toutes les devises",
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
      prepareBatch: "Nouveau lot de paiement",
      emptyTitle: "Aucun lot de paiement",
      emptyMessage:
        "Choisissez les factures approuvées à payer et obtenez un fichier pour votre banque.",
      itemsCount: "{{count}} factures",
      executionDate: "Paiement le {{date}}",
      pageInfo: "Page {{page}} sur {{total}}",
      previous: "Précédent",
      next: "Suivant",
      allCompanies: "Toutes les entreprises",
    },
  },
  create: {
    title: "Nouveau lot de paiement",
    titleShort: "Nouveau lot de paiement",
    description:
      "Choisissez les factures à payer ensemble. Une deuxième personne approuve le lot avant le fichier bancaire.",
    success: {
      title: "Lot enregistré",
      description:
        "Rien n'est encore payé. Une autre personne doit maintenant l'approuver.",
    },
    fields: {
      companyId: {
        label: "Entreprise",
        description: "Entreprise réglant les factures sélectionnées",
      },
      requestedExecutionDate: {
        label: "Payer le",
        description: "Le jour où la banque doit envoyer l'argent.",
        placeholder: "2026-12-10",
      },
      debtorName: {
        label: "Titulaire du compte",
        description:
          "Titulaire du compte (par défaut le profil bancaire de l'entreprise)",
        placeholder: "Selon les données de votre entreprise",
      },
      debtorIban: {
        label: "Votre IBAN",
        description: "IBAN du compte payeur (validé Mod-97)",
        placeholder: "Selon les données de votre entreprise",
      },
      debtorBic: {
        label: "Votre BIC",
        description: "Code SWIFT/BIC facultatif de la banque émettrice",
        placeholder: "Selon les données de votre entreprise",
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
        label: "Enregistrer comme brouillon",
        description: "Pour vous seulement, sans demander d'approbation.",
      },
      dryRun: {
        label: "Vérifier seulement, sans enregistrer",
        description:
          "Indique si toutes les factures et tous les comptes sont corrects.",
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
      debtorSection: "Payer depuis un autre compte",
      billsSection: "Quelles factures voulez-vous payer ?",
      selectCompanyFirst:
        "Choisissez une entreprise pour voir ses factures approuvées.",
      noApprovedBills:
        "Aucune facture approuvée à payer. Approuvez d'abord une facture fournisseur.",
      selectBill: "Inclure",
      creditorIban: "IBAN du fournisseur",
      creditorBic: "BIC du fournisseur",
      remittanceInfo: "Référence du paiement",
      amount: "Montant à payer",
      summaryTitle: "Total",
      selectedCount: "Factures",
      controlSum: "À payer",
      currencyLabel: "Devise du lot",
      submitButton: "Créer le lot",
      dryRunTitle: "Tout est correct",
      dryRunMessage:
        "Factures : {{count}}, total {{total}}. Rien n'est encore enregistré. Créez le lot ci-dessous.",
      idempotentReplay: "Lot existant renvoyé pour cette clé d'idempotence.",
      viewBatch: "Ouvrir le lot",
      prepareAnother: "Préparer un autre lot",
      billTotalLabel: "Total facture : {{amount}}",
      noGlMutationNotice:
        "La préparation d'un lot de paiement ne modifie jamais les soldes fournisseurs ni le grand livre.",
      savedAccount: "Enregistré chez le fournisseur",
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
    title: "Approuver ou refuser un lot",
    titleShort: "Approuver",
    description:
      "Le lot doit être approuvé par une autre personne que son auteur.",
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
        label: "Version",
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
      submitApprove: "Approuver",
      submitReject: "Refuser",
      submitCancel: "Annuler le lot",
      makerCheckerNotice:
        "Avant l'approbation, chaque facture est revérifiée : toujours due et approuvée.",
      selfApprovalBlocked:
        "Vous avez créé ce lot : une autre personne de l'entreprise doit l'approuver.",
      batchSummary: "{{batchNumber}} · {{count}} factures · {{total}}",
      viewBatch: "Retour au lot",
      exportNow: "Exporter le fichier de paiement",
    },
  },
  export: {
    title: "Exporter le fichier de paiement",
    titleShort: "Exporter le fichier",
    description: "Obtenez le fichier à importer dans votre banque en ligne.",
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
