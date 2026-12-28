import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    payment: "paiement",
    offsetting: "compensation",
    ar: "creances",
    ap: "dettes",
    netting: "compensation-bilaterale",
  },
  disclaimer:
    "Projet d'avis de compensation bilatérale — vérifiez les conditions légales et les signatures avec votre conseil juridique ou comptable.",
  enums: {
    offsetStatus: {
      DRAFT: "Brouillon",
      POSTED: "Comptabilisée",
      REVERSED: "Annulée",
    },
    offsetSide: {
      RECEIVABLE: "Créance (AR)",
      PAYABLE: "Dette (AP)",
    },
    postAction: {
      POST: "Comptabiliser",
      REVERSE: "Annuler",
    },
  },
  errors: {
    validation: {
      title: "Erreur de validation",
      description: "Vérifiez les détails de la compensation et réessayez.",
    },
    unauthorized: {
      title: "Non connecté",
      description: "Connectez-vous pour gérer les compensations AR/AP.",
    },
    forbidden: {
      title: "Accès refusé",
      description:
        "Vous n'avez pas l'autorisation pour les compensations de cette entreprise.",
    },
    notFound: {
      title: "Introuvable",
      description: "La compensation ou le document demandé est introuvable.",
    },
    conflict: {
      title: "Conflit",
      description:
        "La compensation ne peut pas être traitée dans son état actuel.",
    },
    network: {
      title: "Erreur réseau",
      description: "Impossible de joindre le serveur. Veuillez réessayer.",
    },
    server: {
      title: "Erreur serveur",
      description: "Une erreur inattendue est survenue lors du traitement.",
    },
    unknown: {
      title: "Erreur inattendue",
      description: "Une erreur inattendue est survenue.",
    },
    unsavedChanges: {
      title: "Modifications non enregistrées",
      description: "Enregistrez ou ignorez vos modifications avant de quitter.",
    },
    unbalancedAllocations:
      "Les deux côtés doivent être égaux et supérieurs à zéro. Modifiez les montants ou utilisez la proposition.",
    emptyAllocations:
      "Saisissez un montant pour au moins une facture de chaque côté.",
    duplicateDocument:
      "Chaque document ne peut apparaître qu'une seule fois par compensation.",
    invalidAllocationAmount:
      "Chaque montant affecté doit être un entier positif en centimes.",
    mixedCurrency:
      "Tous les documents sélectionnés doivent avoir la même devise que la compensation.",
    overAllocation: "Le montant dépasse le restant dû de {{documentNumber}}.",
    invalidCurrency: "La devise doit être un code ISO de 3 lettres majuscules.",
    invalidDate: "La date de compensation doit être au format AAAA-MM-JJ.",
    invalidReversalDate:
      "La date de contrepassation doit être égale ou postérieure à la date de compensation.",
    documentUnavailable:
      "Un ou plusieurs documents sélectionnés ne sont plus ouverts.",
    controlAccountMissing:
      "Des comptes collectifs clients (AR) et fournisseurs (AP) actifs sont requis.",
    controlAccountInvalid:
      "Le compte collectif AR ou AP sélectionné est invalide pour cette entreprise.",
    periodClosed:
      "Aucune période comptable ouverte ne couvre la date demandée.",
    idempotencyConflict:
      "Cette clé d'idempotence a déjà été utilisée pour une autre compensation.",
    alreadyPosted: "Cette compensation a déjà été comptabilisée.",
    alreadyReversed: "Cette compensation a déjà été contrepassée.",
    notPosted:
      "Seules les compensations comptabilisées peuvent être contrepassées.",
    settlementPostingFailed:
      "Échec de la comptabilisation des écritures de compensation.",
    settlementReversalFailed:
      "Échec de la contrepassation des écritures de compensation.",
    bankMatchedSettlement:
      "Une écriture de règlement est rapprochée d'un relevé bancaire et ne peut pas être contrepassée.",
  },
  list: {
    title: "Compenser factures clients et fournisseurs",
    titleShort: "Compensation",
    description:
      "Quand un client est aussi votre fournisseur, compensez les deux côtés et ne payez que la différence.",
    success: {
      title: "Compensations chargées",
      description: "Contreparties éligibles et compensations récupérées.",
    },
    fields: {
      companyId: {
        label: "Entreprise",
        description: "Entreprise pour laquelle afficher les compensations.",
      },
      status: {
        label: "Statut",
        description: "Filtrer les compensations par statut.",
        placeholder: "Tous les statuts",
      },
      currency: {
        label: "Devise",
        description: "Filtre optionnel de devise ISO à 3 lettres.",
        placeholder: "Toutes les devises",
      },
      page: {
        label: "Page",
        description: "Numéro de page des compensations.",
      },
      pageSize: {
        label: "Taille de page",
        description: "Nombre de compensations par page.",
      },
    },
    response: {
      totalCount: "Total compensations",
      selectedCompanyId: "ID entreprise",
      selectedCompanyName: "Entreprise",
      eligibleCounterparties: "Contreparties bilatérales éligibles",
      offsets: "Compensations mutuelles",
      offsetNumber: "Numéro de compensation",
      counterpartyName: "Contrepartie",
      counterpartyTaxId: "N° TVA / fiscal",
      currency: "Devise",
      offsetDate: "Date de compensation",
      totalOffsetCents: "Total compensé (centimes)",
      totalOffsetFormatted: "Total compensé",
      status: "Statut",
      writtenNoticeReference: "Référence d'avis",
      notes: "Notes",
      journalEntryId: "Écriture GL principale",
      reversalJournalEntryId: "Écriture de contrepassation",
      postedAt: "Comptabilisé le",
      reversedAt: "Contrepassé le",
      createdAt: "Créé le",
      documentNumber: "Document",
      side: "Côté",
      allocatedCents: "Affecté (centimes)",
      allocatedFormatted: "Affecté",
      openBeforeCents: "Ouvert avant (centimes)",
      openBeforeFormatted: "Ouvert avant",
      receivableOpenCents: "AR ouvert (centimes)",
      payableOpenCents: "AP ouvert (centimes)",
      maxOffsettableCents: "Max compensable (centimes)",
    },
    widget: {
      createOffset: "Nouvelle compensation",
      allStatuses: "Toutes",
      eligibleHeading: "Vous vous devez mutuellement",
      eligibleSubtitle:
        "Des factures qu'ils ne vous ont pas réglées et d'autres que vous leur devez, dans la même devise.",
      noEligibleTitle: "Rien à compenser",
      noEligibleMessage:
        "Une entreprise apparaît ici dès qu'elle vous doit une facture et que vous lui en devez une dans la même devise.",
      openReceivables: "On vous doit",
      openPayables: "Vous devez",
      maxOffsettable: "Compensable",
      documentsSummary: "Factures émises : {{arCount}}, reçues : {{apCount}}",
      createFromCounterparty: "Compenser",
      offsetsHeading: "Vos compensations",
      emptyTitle: "Aucune compensation pour l'instant",
      emptyMessage:
        "Choisissez une entreprise ci-dessus pour créer la première.",
      postAction: "Comptabiliser",
      reverseAction: "Annuler",
      viewNotice: "Voir la lettre",
      hideNotice: "Masquer la lettre",
      downloadNotice: "Télécharger la lettre",
      allocationsCount: "Factures : {{count}}",
      offsetDateLabel: "{{date}}",
      noticeTitle: "Projet de lettre à l'autre entreprise",
      pageInfo: "Page {{page}} sur {{total}}",
      previous: "Précédent",
      next: "Suivant",
    },
  },
  create: {
    title: "Nouvelle compensation",
    titleShort: "Nouvelle compensation",
    description:
      "Choisissez les factures qui se compensent. Rien n'est comptabilisé avant la validation du brouillon.",
    success: {
      title: "Brouillon enregistré",
      description: "Le brouillon équilibré a été enregistré.",
    },
    fields: {
      companyId: {
        label: "Entreprise",
        description: "Entreprise créant la compensation.",
      },
      counterpartyName: {
        label: "Nom dans la lettre",
        description: "Raison sociale de la contrepartie.",
        placeholder: "Danube Partner SAS",
      },
      counterpartyTaxId: {
        label: "Son numéro de TVA",
        description: "Identifiant fiscal ou TVA optionnel.",
        placeholder: "FR12345678901",
      },
      currency: {
        label: "Devise",
        description: "Code ISO 3 lettres commun à tous les documents.",
        placeholder: "EUR",
      },
      offsetDate: {
        label: "Date",
        description: "La compensation est comptabilisée à cette date.",
        placeholder: "2026-12-07",
      },
      arAccountId: {
        label: "Compte collectif AR",
        description: "ID optionnel du compte créances clients.",
      },
      apAccountId: {
        label: "Compte collectif AP",
        description: "ID optionnel du compte dettes fournisseurs.",
      },
      writtenNoticeReference: {
        label: "Numéro d'accord ou de lettre",
        description: "Référence contractuelle ou légale optionnelle.",
        placeholder: "NET-2026-01",
      },
      notes: {
        label: "Notes",
        description: "Mémo comptable interne optionnel.",
        placeholder: "Compensation bilatérale convenue",
      },
      idempotencyKey: {
        label: "Clé d'idempotence",
        description: "Clé unique optionnelle contre les doublons.",
        placeholder: "offset-2026-12-07-a",
      },
      receivableAllocations: {
        label: "Affectations créances (AR)",
        description: "Factures clients ouvertes et montants en centimes.",
      },
      payableAllocations: {
        label: "Affectations dettes (AP)",
        description:
          "Factures fournisseurs approuvées et montants en centimes.",
      },
    },
    response: {
      id: "ID compensation",
      offsetNumber: "Numéro de compensation",
      status: "Statut",
      totalOffsetCents: "Total compensé (centimes)",
      totalOffsetFormatted: "Total compensé",
      idempotentReplay: "Rejeu idempotent",
    },
    widget: {
      back: "Retour",
      selectCandidate: "Avec qui compensez-vous ?",
      selectCandidateHint:
        "Sélectionnez une contrepartie pour préremplir les factures AR et AP ouvertes.",
      receivablesSection: "On vous doit",
      payablesSection: "Vous devez",
      openLabel: "Restant dû : {{amount}}",
      allocateLabel: "Montant compensé",
      arTotalLabel: "Sur vos factures émises",
      apTotalLabel: "Sur leurs factures",
      differenceLabel: "Écart",
      balancedBadge: "Les deux côtés sont égaux",
      unbalancedBadge: "Les deux côtés doivent être égaux",
      autoBalance: "Proposer les montants",
      submitDraft: "Enregistrer le brouillon",
      postNow: "Comptabiliser maintenant",
      backToList: "Voir toutes les compensations",
      noOpenDocs:
        "Sélectionnez une entreprise ayant des factures AR et AP ouvertes.",
      more: "Lettre et notes",
    },
  },
  post: {
    title: "Comptabiliser ou annuler une compensation",
    titleShort: "Comptabiliser ou annuler",
    description:
      "La comptabilisation solde les montants choisis des deux côtés. L'annulation les rouvre.",
    success: {
      title: "C'est fait",
      description:
        "Les écritures du grand livre et les soldes ouverts ont été mis à jour.",
    },
    fields: {
      offsetId: {
        label: "Compensation",
        description: "ID de la compensation à traiter.",
      },
      action: {
        label: "Que voulez-vous faire ?",
        description: "POST pour comptabiliser ou REVERSE pour contrepasser.",
      },
      idempotencyKey: {
        label: "Clé d'idempotence",
        description: "Clé unique optionnelle pour réessayer en sécurité.",
        placeholder: "post-offset-001",
      },
      reversalDate: {
        label: "Annuler à la date du",
        description: "Vide : le jour de la compensation.",
        placeholder: "Jour de la compensation",
      },
      reversalReason: {
        label: "Motif",
        description: "Mémo optionnel enregistré sur la contrepassation.",
        placeholder: "ex. : mauvaise facture choisie",
      },
    },
    response: {
      id: "ID compensation",
      offsetNumber: "Numéro de compensation",
      status: "Statut",
      totalOffsetCents: "Total compensé (centimes)",
      totalOffsetFormatted: "Total compensé",
      journalEntryId: "Écriture GL principale",
      reversalJournalEntryId: "Écriture de contrepassation",
      settlementJournalEntryIds: "Écritures de règlement",
      reversalJournalEntryIds: "Écritures de contrepassation",
      idempotentReplay: "Rejeu idempotent",
    },
    widget: {
      back: "Retour",
      submitPost: "Comptabiliser",
      submitReverse: "Annuler la compensation",
      glNotice:
        "La comptabilisation crée des écritures équilibrées réduisant également AR et AP avec un solde de compensation nul.",
      viewList: "Toutes les compensations",
      postedSummary: "{{offsetNumber}} · {{status}} · {{total}}",
    },
  },
};
