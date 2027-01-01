import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  remind: {
    names: "Personnes relancées",
    success: "Rappel",
    already: "Un rappel a déjà été envoyé aujourd'hui.",
    sent: "Rappel envoyé à : {{names}}",
    description:
      "Toutes les personnes qui peuvent approuver le lot reçoivent une notification dans l'application, une fois par jour au plus.",
    titleShort: "Relancer dans l'application",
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
      EXPORTED: "Fichier bancaire créé",
      CANCELLED: "Annulé",
      PAID: "Payé",
    },
    approvalAction: {
      approve: "Approuver",
      reject: "Renvoyer",
      cancel: "Annuler le lot",
      submit: "Envoyer pour approbation",
      update: "Mettre le lot à jour",
      paid: "Marquer comme payé",
    },
    exportFormat: {
      sepa_pain001: "Fichier bancaire pour virements (SEPA XML)",
      csv: "Récapitulatif de paiement CSV",
      json: "Récapitulatif de paiement JSON",
    },
  },
  errors: {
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
    mixedCurrencies:
      "Payez les factures en {{first}} et en {{other}} dans des lots séparés.",
    missingDebtorIban:
      "Le compte à débiter manque. Enregistrez votre IBAN dans l'entreprise, sous « Paramètres de paiement ».",
    invalidDebtorIban:
      "Votre IBAN {{iban}} n'est pas valide. Vérifiez la saisie.",
    invalidDebtorBic: "Le BIC débiteur {{bic}} est invalide.",
    invalidCreditorIban:
      "L'IBAN {{iban}} du fournisseur pour la facture {{billNumber}} n'est pas valide. Vérifiez la saisie.",
    invalidCreditorBic:
      "Le BIC créancier {{bic}} pour la facture {{billNumber}} est invalide.",
    selfApprovalForbidden:
      "Vous avez créé ce lot : une autre personne de l'entreprise doit l'approuver.",
    staleRevision:
      "Quelqu'un a modifié ce lot entre-temps. Rechargez la page et vérifiez-le à nouveau.",
    invalidStatusTransition:
      "Ce n'est pas possible dans cet état : {{status}}.",
    exportRequiresApproved:
      "Le fichier bancaire est disponible après l'approbation. État actuel : {{status}}.",
    sepaRequiresEur:
      "Le fichier bancaire (SEPA) n'existe qu'en euros. Pour {{currency}}, choisissez CSV ou JSON.",
    invalidExecutionDate:
      "Choisissez le jour où la banque doit envoyer l'argent.",
    solveFirst: "Réglez d'abord ceci. {{bills}}",
    nothingLeft:
      "Aucune de ces factures ne peut plus être payée. Annulez le lot.",
    paidInFuture:
      "Ce jour n'est pas encore arrivé. Choisissez le jour où la banque a payé.",
    notBooked:
      "{{bill}} n'a pas pu être marquée comme payée : {{reason}} Les factures précédentes sont enregistrées. Appuyez à nouveau pour continuer.",
  },
  list: {
    title: "Lots de paiement",
    titleShort: "Lots de paiement",
    description:
      "Payez plusieurs factures fournisseurs avec un seul fichier bancaire. Une deuxième personne le valide d'abord. Si vous travaillez seul, vous le validez vous-même.",
    success: {
      title: "Lots de paiement chargés",
      description: "Lots de paiement récupérés avec succès.",
    },
    fields: {
      billIds: {
        label: "Factures",
        description: "Seulement les lots qui vont payer une de ces factures",
      },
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
    search: {
      label: "Rechercher",
      placeholder: "Fournisseur, facture ou numéro de lot",
      description:
        "Trouve les lots par fournisseur, numéro de facture ou numéro de lot.",
    },
  },
  create: {
    title: "Nouveau lot de paiement",
    titleShort: "Nouveau lot de paiement",
    description:
      "Choisissez les factures à payer ensemble. Une deuxième personne valide le lot. Si vous travaillez seul, vous le validez vous-même. Ensuite, vous téléchargez le fichier bancaire.",
    success: {
      title: "Lot enregistré",
      description: "Rien n'est encore payé. Le lot indique la prochaine étape.",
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
      batchId: {
        label: "Modifier ce lot",
        description:
          "Modifie un lot existant au lieu d'en créer un. Un lot approuvé devra être approuvé à nouveau.",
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
      alsoPayable: "Vous pouvez aussi payer : {{count}}",
      moreOptions: "Payer depuis un autre compte",
      noOpenBills: "Vous n'avez aucune facture fournisseur en attente.",
      back: "Retour",
      billsSection: "Quelles factures voulez-vous payer ?",
      selectCompanyFirst:
        "Choisissez une entreprise pour voir ses factures approuvées.",
      noDueDate: "Aucune échéance renseignée",
      remittanceInfo: "Référence du paiement",
      submitButton: "Envoyer pour approbation",
      dryRunTitle: "Tout est correct. Rien n'est encore enregistré.",
      dryRunMessage: "Factures : {{count}}, total {{total}}.",
      idempotentReplay: "Lot existant renvoyé pour cette clé d'idempotence.",
      viewBatch: "Ouvrir le lot",
      saveDraft: "Enregistrer le brouillon",
      checkOnly: "Vérifier seulement",
      editTitle: "Modifier le lot de paiement",
      solveFirst: "À régler d'abord : {{count}}",
      solveFirstHint:
        "Une fois réglées, ces factures peuvent rejoindre le lot.",
      inRun: "Déjà dans un lot : {{count}}",
      purpose: "Modifier le motif",
      tickedInRun: "Déjà dans un autre lot, donc pas dans celui-ci : {{count}}",
      tickedUnknown:
        "Factures cochées impossibles à payer ici : {{count}}. Elles sont payées, pas encore validées ou appartiennent à une autre entreprise.",
      tickedNone: "Aucune de vos factures cochées ne reste pour ce lot.",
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
      discount: "Escompte",
      discountUntil: "Escompte jusqu'au",
      discountNote: "{{amount}} d'escompte déduit, valable jusqu'au {{date}}",
      balanceComparison:
        "Solde à la préparation : {{before}} · Solde actuel : {{now}}",
      createAgain: "Recréer avec les montants restants",
      exportFormatHint: "Format du fichier : {{format}}.",
      back: "Retour",
      submit: "Afficher",
      reviewAndApprove: "Vérifier et approuver",
      exportFile: "Obtenir le fichier bancaire",
      selfApprovalNoticeTitle: "Une autre personne doit approuver",
      selfApprovalNoticeBody:
        "Vous avez créé ce lot. Une autre personne le vérifie, puis vous obtenez le fichier pour la banque.",
      metricTotal: "Total",
      metricExecutionDate: "Payer le",
      detailsSection: "Paiement",
      debtorName: "Titulaire du compte",
      debtorIban: "Compte à débiter",
      debtorBic: "BIC",
      preparedBy: "Créé par",
      approvedBy: "Approuvé par",
      approvalNote: "Note",
      exportedBy: "Fichier bancaire créé par",
      itemsSection: "Factures de ce lot",
      supplier: "Fournisseur",
      billNumber: "Facture",
      creditorIban: "Compte du fournisseur",
      creditorBic: "BIC créancier",
      remittanceInfo: "Libellé",
      endToEndId: "ID End-to-End",
      amount: "Montant",
      openAtPrep: "Solde ouvert à la préparation",
      edit: "Modifier",
      cancel: "Annuler le lot",
      problemsTitle: "À régler d'abord",
      problemsBody:
        "Tant que tout n'est pas correct, aucun argent ne part avec ce lot.",
      updateHint:
        "La mise à jour reprend les comptes et montants dus d'aujourd'hui. Les factures payées sortent du lot.",
      draftTitle: "C'est un brouillon",
      draftBody: "Personne n'a encore été sollicité pour l'approuver.",
      returnedTitle: "{{name}} a renvoyé ce lot",
      returnedBody: "Modifiez ce qu'il faut, puis renvoyez-le.",
      approveTitle: "Ce lot attend votre approbation",
      approveBody: "Comparez montants et comptes avec les factures.",
      waitingTitle: "En attente d'approbation",
      approvedTitle: "Approuvé. Récupérez le fichier pour la banque",
      approvedBody:
        "Vous l'importez dans votre banque en ligne. L'argent ne part qu'après confirmation.",
      exportedTitle: "Importez le fichier dans votre banque",
      exportedBody:
        "Quand la banque a payé, marquez le lot comme payé ici. Si vous rapprochez vos lignes bancaires, il passe à « Payé » tout seul.",
      paidTitle: "Toutes les factures de ce lot sont payées",
      cancelledTitle: "Ce lot est annulé",
      cancelledBody: "Ses factures sont libres pour un nouveau lot.",
      fileAgain: "Récupérer à nouveau le fichier",
      returnedBy: "Renvoyé par",
      paidOn: "Payé le",
      paidTitleOn:
        "Depuis le {{date}}, toutes les factures de ce lot sont payées",
      draftSoleBody:
        "Vous êtes seul à pouvoir valider ici. Vous faites donc les deux étapes : demander la validation, puis vérifier et valider.",
      cancelledSettled:
        "Toutes ses factures ont été réglées autrement. Il ne reste rien à payer.",
    },
  },
  approve: {
    title: "Vérifier et approuver",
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
          "Renvoyé, le lot redevient un brouillon. Annulé, il libère ses factures.",
      },
      expectedRevision: {
        label: "Version",
        description:
          "La version que vous avez vue. Si le lot a changé depuis, rien n'est approuvé.",
      },
      note: {
        label: "Note",
        description: "Facultatif. Reste enregistrée avec le lot.",
        placeholder: "Ce que vous avez vérifié ou ce qui doit changer",
      },
      paidOn: {
        label: "Payé le",
        description: "Le jour où la banque a envoyé l'argent.",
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
      submitReject: "Renvoyer",
      submitCancel: "Annuler le lot",
      makerCheckerNotice:
        "Avant l'approbation, chaque facture est revérifiée : toujours due et approuvée.",
      whoCanApprove: "Qui peut valider ?",
      selfApprovalBlocked:
        "Vous avez créé ce lot : une autre personne de l'entreprise doit l'approuver.",
      batchSummary: "{{batchNumber}} · Factures : {{count}} · {{total}}",
      viewBatch: "Retour au lot",
      exportNow: "Obtenir le fichier bancaire",
      paidBody:
        "Chaque facture de ce lot est comptabilisée comme payée depuis votre compte.",
      cancelExported:
        "Annulez seulement si vous n'avez jamais importé le fichier. Si la banque l'a, l'argent partira quand même.",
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
  payDay: {
    over: "Le {{day}} est passé. La banque paie aujourd'hui au plus tôt.",
    moved:
      "Le {{day}} est passé, la date est donc maintenant celle d'aujourd'hui.",
    short: "Jour passé",
  },
  fileAgain: {
    title: "Ce fichier a déjà été créé",
    body: "Si la banque a déjà le fichier, ne le déposez pas une deuxième fois. Elle paierait deux fois.",
  },
  inRun: {
    open: "Cette facture est dans le lot {{batchNumber}}. Pour la payer autrement, retirez-la d'abord de ce lot.",
    atBank:
      "Le fichier bancaire du lot {{batchNumber}} avec cette facture est déjà créé. Enregistrez le lot comme payé. Si le fichier n'a jamais été envoyé à la banque, annulez d'abord le lot.",
    label: "Dans le lot {{batchNumber}}",
    lowers:
      "Cette facture est dans le lot {{batchNumber}}. Une fois comptabilisé, le lot ne paie que le reste dû. S'il ne reste rien, la facture quitte le lot.",
    approveAgain:
      "Le lot est déjà validé. Comme son montant change, quelqu'un doit le valider à nouveau.",
    creditAtBank:
      "Le fichier bancaire du lot {{batchNumber}} paie déjà cette facture en entier. L'avoir n'y change rien : il reste disponible pour une autre facture de ce fournisseur ou un remboursement.",
    bank: "Cette facture est aussi dans le lot {{batchNumber}}, qu'aucune banque n'a encore reçu. Le relevé montre que cet argent est parti. Après l'enregistrement, le lot ne paie que le reste dû. S'il ne reste rien, la facture quitte le lot.",
    bankPaid:
      "Le lot {{batchNumber}} paie cette facture et son fichier bancaire est déjà créé. Cette ligne est ce paiement.",
    add: "Mettre dans un lot",
  },
  problems: {
    otherRun: "Déjà dans le lot {{batchNumber}}.",
    paid: "Déjà payée.",
    alreadyPaid: "Déjà payée selon le reçu.",
    held: "En attente.",
    notApproved: "La facture n'est pas encore approuvée.",
    noAccount: "Compte bancaire manquant.",
    invalidAccount: "L'IBAN n'est pas valide.",
    ownAccount: "C'est votre propre compte.",
    sharedAccount: "Même compte que {{names}}.",
    newAccount: "Le fournisseur a maintenant un autre compte.",
    unsavedAccount: "Ce compte n'est pas enregistré chez le fournisseur.",
    unreviewedAccount: "Le compte a changé et personne ne l'a vérifié.",
    discountOver:
      "L'escompte de {{discount}} a pris fin le {{until}}. Mettez le lot à jour pour payer le montant total.",
    tooMuch: "Paie {{tooMuch}} de trop. Reste dû : {{open}}.",
    bankClosed:
      "Les banques ne travaillent pas le {{day}}. L'argent part le {{payBy}}.",
    late: "Échéance le {{due}}, mais le lot ne paie que le {{day}}.",
    overdue:
      "L'échéance était le {{due}}. L'argent part au plus tôt le {{day}}.",
    discountMissed:
      "L'escompte de {{discount}} vaut jusqu'au {{until}}. Ce jour de paiement est trop tardif.",
    discountLost:
      "L'escompte de {{discount}} valait jusqu'au {{until}}. La facture coûte maintenant le montant total.",
    discountUnused:
      "Paie le montant total alors que vous avez droit à {{discount}} d'escompte jusqu'au {{until}}.",
    partOnly: "Paie {{amount}} sur {{open}}. Le reste est encore dû.",
    duplicate:
      "Ressemble à la facture {{otherBill}}. Comparez-les pour ne pas payer deux fois.",
    sharedConfirmed:
      "Même compte que {{names}}. {{confirmedBy}} l'a confirmé le {{confirmedOn}}.",
    sharedConfirmedUnknown:
      "Même compte que {{names}}. C'est confirmé, mais on ne sait pas par qui.",
    warnings: "À regarder",
    lookAt: "À regarder : {{count}}",
    lookAtNote:
      "Vous pouvez quand même enregistrer le lot. Rien n'est encore enregistré.",
    leftOut:
      "Factures échues hors de ce lot : {{count}}. Ce qui leur manque est indiqué plus haut.",
    accepted: "Confirmé par {{name}} le {{day}}.",
    acceptedNow: "Noté à votre nom.",
    solve: {
      accept: "C'est correct",
      day: "Changer le jour",
      payOn: "Payer le {{day}}",
      edit: "Modifier le paiement",
      otherBill: "Ouvrir l'autre facture",
      addAccount: "Ajouter le compte",
      account: "Vérifier le compte",
      audit: "Vérifier le changement",
      bill: "Ouvrir la facture",
      run: "Ouvrir le lot",
      schedule: "Modifier le paiement",
      update: "Mettre le lot à jour",
    },
  },
};
