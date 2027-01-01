import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  remind: {
    names: "Personnes relancées",
    success: "Rappel",
    already: "Un rappel a déjà été envoyé aujourd'hui.",
    sent: "Rappel envoyé à : {{names}}",
    description:
      "Toutes les personnes qui peuvent approuver le lot reçoivent une notification dans l'application, une fois par jour au plus.",
    titleShort: "Relancer",
    title: "Relancer pour l'approbation",
  },
  tags: {
    payment: "paiement",
    bill: "facture-fournisseur",
    ap: "comptes-fournisseurs",
    paymentBatch: "lot-paiement",
    sepa: "sepa",
  },
  disclaimer:
    "Déposez le fichier dans votre banque en ligne. Vérifiez-y les IBAN et les montants avant de confirmer.",
  enums: {
    batchStatus: {
      DRAFT: "Brouillon",
      PENDING_APPROVAL: "En attente d'approbation",
      APPROVED: "Approuvé",
      EXPORTED: "Exporté",
      CANCELLED: "Annulé",
    },
    approvalAction: {
      approve: "Approuver",
      reject: "Refuser",
      cancel: "Annuler le lot",
    },
    exportFormat: {
      sepa_pain001: "Fichier bancaire pour virements (SEPA XML)",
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
    nothingToPay:
      "Aucune facture validée en {{currency}} n'est prévue jusqu'au {{date}}.",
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
      "Le compte à débiter manque. Enregistrez votre IBAN dans l'entreprise, sous « Paramètres de paiement ».",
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
      suppliers: "Fournisseurs",
      totalCount: "Total des lots",
      batches: "Lots de paiement",
      batchNumber: "Lot de paiement",
      status: "Statut",
      currency: "Devise",
      controlSum: "Total",
      itemCount: "Factures",
      requestedExecutionDate: "Paiement le",
      debtorIban: "Depuis le compte",
      revision: "Révision",
      createdAt: "Créé le",
    },
    widget: {
      prepareBatch: "Nouveau lot de paiement",
      emptyTitle: "Aucun lot de paiement",
      emptyMessage:
        "Choisissez les factures approuvées à payer et obtenez un fichier pour votre banque.",
      itemsCount: "Factures : {{count}}",
      executionDate: "Paiement le {{date}}",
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
        description: "IBAN du compte d’où part l’argent",
        placeholder: "Selon les données de votre entreprise",
      },
      debtorBic: {
        label: "Votre BIC",
        description: "Code SWIFT/BIC facultatif de la banque émettrice",
        placeholder: "Selon les données de votre entreprise",
      },
      selectedBillIds: {
        description:
          "Seulement ces factures, quelle que soit leur date de paiement. Vide prend tout ce qui est prévu jusqu’à la date choisie.",
      },
      billIds: {
        label: "IDs de factures approuvées",
        description:
          "Liste facultative d'IDs de factures approuvées utilisant les coordonnées bancaires enregistrées",
      },
      paymentCurrency: {
        label: "Devise",
        description:
          "Un lot par devise. Vide signifie la devise de l'entreprise.",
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
      skipped: "Écartées",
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
      nextPayable:
        "Aucune facture n'est à payer aujourd'hui. La prochaine est prévue le {{date}}, ce jour est donc déjà indiqué.",
      summary: "Factures : {{count}} · {{amount}}",
      accountsMissing:
        "Il manque le compte bancaire de ces factures. Cochez-en une et saisissez l'IBAN.",
      payNext: "Payer plutôt la prochaine le {{date}}",
      plannedLater: "Prévues plus tard : {{count}}",
      enterAccount:
        "Aucun compte bancaire n'est enregistré pour {{supplier}}. Saisissez l'IBAN ici pour ce paiement ou enregistrez-le chez le fournisseur.",
      bankDetails: "Coordonnées bancaires et référence",
      moreOptions: "Autre compte, brouillon ou simple vérification",
      noOpenBills: "Vous n'avez aucune facture fournisseur en attente.",
      back: "Retour",
      billsSection: "Quelles factures voulez-vous payer ?",
      selectCompanyFirst:
        "Choisissez une entreprise pour voir ses factures approuvées.",
      noDueDate: "Aucune échéance renseignée",
      assignedRun: "Déjà dans le lot de paiements {{batchNumber}}",
      creditorIban: "IBAN du fournisseur",
      creditorBic: "BIC du fournisseur",
      remittanceInfo: "Référence du paiement",
      submitButton: "Créer le lot",
      dryRunTitle: "Tout est correct",
      dryRunMessage:
        "Factures : {{count}}, total {{total}}. Rien n'est encore enregistré. Créez le lot ci-dessous.",
      idempotentReplay: "Lot existant renvoyé pour cette clé d'idempotence.",
      viewBatch: "Ouvrir le lot",
      savedAccount: "Enregistré chez le fournisseur",
      missingAccount: "Manquant, à saisir ici",
    },
  },
  get: {
    title: "Lot de paiement",
    titleShort: "Lot de paiement",
    description:
      "Quelles factures sont payées ensemble, depuis quel compte et qui l'a approuvé.",
    success: {
      title: "Lot de paiement chargé",
      description: "Lot de paiement chargé",
    },
    fields: {
      batchId: {
        label: "Lot de paiement",
        description: "Le lot concerné.",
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
      giveAccess: "Donner accès",
      soleApproverBody:
        "L'entreprise n'a pas d'autre propriétaire ou administrateur. Si une deuxième personne doit vérifier les paiements, donnez accès à un collègue.",
      soleApproverTitle: "Vous approuvez ce lot vous-même",
      approvers: "Peuvent approuver : {{names}}.",
      currentOpenAmount: "Solde restant actuel",
      balanceComparison:
        "Solde à la préparation : {{before}} · Solde actuel : {{now}}",
      balanceWarning: "Ce lot paie trop",
      balanceDifference:
        "{{bills}} : le lot contient {{saved}}, mais il ne reste que {{open}} à payer. C’est {{difference}} de trop. Annule ce lot et recrée-le avec les montants restants.",
      createAgain: "Recréer avec les montants restants",
      exportFormatHint: "Format du fichier : {{format}}.",
      sepaExportExplanation:
        "Importe ce fichier dans ta banque en ligne pour saisir plusieurs virements d’un coup.",
      exportAfterApproval: "Tu peux exporter le fichier après approbation.",
      back: "Retour",
      submit: "Afficher",
      reviewAndApprove: "Vérifier et approuver",
      exportFile: "Obtenir le fichier bancaire",
      selfApprovalNoticeTitle: "Une autre personne doit approuver",
      selfApprovalNoticeBody:
        "Vous avez créé ce lot. Une autre personne le vérifie, puis vous obtenez le fichier pour la banque.",
      metricTotal: "Total",
      metricExecutionDate: "Payer le",
      metricRevision: "Version",
      detailsSection: "Paiement",
      debtorName: "Titulaire du compte",
      debtorIban: "Compte à débiter",
      debtorBic: "BIC",
      preparedBy: "Créé par",
      approvedBy: "Approuvé par",
      approvalNote: "Note",
      exportedBy: "Fichier bancaire créé par",
      exportSha256: "Empreinte du fichier",
      itemsSection: "Factures de ce lot",
      supplier: "Fournisseur",
      billNumber: "Facture",
      creditorIban: "Compte du fournisseur",
      creditorBic: "BIC créancier",
      remittanceInfo: "Libellé",
      endToEndId: "ID End-to-End",
      amount: "Montant",
      openAtPrep: "Solde ouvert à la préparation",
    },
  },
  approve: {
    title: "Approuver ou refuser un lot",
    titleShort: "Approuver",
    description:
      "Le lot doit être approuvé par une autre personne que son auteur.",
    success: {
      title: "Décision enregistrée",
      description: "Décision enregistrée",
    },
    fields: {
      batchId: {
        label: "Lot de paiement",
        description: "Le lot concerné.",
      },
      action: {
        label: "Décision",
        description:
          "En cas de refus ou d'annulation, les factures sont de nouveau disponibles pour un autre lot.",
      },
      expectedRevision: {
        label: "Version",
        description:
          "La version que vous avez vue. Si le lot a changé depuis, rien n'est approuvé.",
      },
      note: {
        label: "Note",
        description: "Facultatif. Reste enregistrée avec le lot.",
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
      selfApprovalAllowed:
        "Personne d'autre dans l'entreprise ne peut approuver : vous approuvez donc votre propre lot. Revérifiez les montants et les comptes.",
      cancelledBody:
        "Rien n'a été payé. Les factures sont disponibles pour un nouveau lot.",
      cancelled: "Le lot {{batchNumber}} est annulé",
      cancelReasonExample: "Les montants ne sont plus justes",
      cancelReason: "Raison de l'annulation",
      cancelFreesBody:
        "Rien n'est payé. Vous pourrez ensuite mettre ces factures dans un nouveau lot.",
      cancelFrees: "Ces factures seront de nouveau disponibles",
      keepRun: "Garder le lot",
      back: "Retour",
      submitApprove: "Approuver",
      submitReject: "Refuser",
      submitCancel: "Annuler le lot",
      makerCheckerNotice:
        "Avant l'approbation, chaque facture est revérifiée : toujours due et approuvée.",
      whoCanApprove: "Qui peut valider ?",
      selfApprovalBlocked:
        "Vous avez créé ce lot : une autre personne de l'entreprise doit l'approuver.",
      batchSummary: "{{batchNumber}} · Factures : {{count}} · {{total}}",
      viewBatch: "Retour au lot",
      exportNow: "Obtenir le fichier bancaire",
    },
  },
  export: {
    title: "Obtenir le fichier bancaire",
    titleShort: "Obtenir le fichier bancaire",
    description: "Obtenez le fichier à importer dans votre banque en ligne.",
    success: {
      title: "Le fichier est prêt",
      description:
        "Déposez le fichier dans votre banque en ligne. Vérifiez-y les IBAN et les montants avant de confirmer.",
    },
    fields: {
      batchId: {
        label: "Lot de paiement",
        description: "Le lot concerné.",
      },
      format: {
        label: "Type de fichier",
        description:
          "Pour les paiements en euros, les banques acceptent le SEPA XML. CSV et JSON conviennent à toutes les devises.",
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
      itemCount: "Factures",
      controlSum: "Total",
      sha256: "Empreinte SHA-256",
      content: "Contenu du fichier",
      disclaimer: "Avis de dépôt bancaire",
      exportedAt: "Exporté le",
    },
    widget: {
      back: "Retour",
      generateButton: "Créer le fichier",
      downloadButton: "Télécharger {{fileName}}",
      copyButton: "Copier le contenu",
      copiedButton: "Copié",
      copyFailedButton: "Échec de la copie",
      previewButton: "Afficher le contenu du fichier",
      sha256Label: "Empreinte du fichier",
      fileNameLabel: "Nom du fichier",
      formatLabel: "Format",
      disclaimerTitle: "Rien n'est encore payé",
      nonEurNotice: "Le SEPA XML ne fonctionne que pour les lots en euros.",
      viewBatch: "Retour au lot",
    },
  },
};
