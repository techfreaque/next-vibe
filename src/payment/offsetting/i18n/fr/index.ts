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
      POSTED: "Comptabilisé",
      REVERSED: "Contrepassé",
    },
    offsetSide: {
      RECEIVABLE: "Créance (AR)",
      PAYABLE: "Dette (AP)",
    },
    postAction: {
      POST: "Comptabiliser la compensation",
      REVERSE: "Contrepasser la compensation",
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
      "Le total des créances affectées doit égaler le total des dettes affectées et être strictement positif.",
    emptyAllocations:
      "Sélectionnez au moins une facture client ouverte et une facture fournisseur approuvée.",
    duplicateDocument:
      "Chaque document ne peut apparaître qu'une seule fois par compensation.",
    invalidAllocationAmount:
      "Chaque montant affecté doit être un entier positif en centimes.",
    mixedCurrency:
      "Tous les documents sélectionnés doivent avoir la même devise que la compensation.",
    overAllocation:
      "Le montant affecté dépasse le solde ouvert actuel de {{documentNumber}}.",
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
    title: "Compensation mutuelle AR/AP",
    titleShort: "Compensation AR/AP",
    description:
      "Consultez les soldes bilatéraux éligibles, créez des brouillons équilibrés, comptabilisez au grand livre et générez les avis de compensation.",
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
        placeholder: "EUR",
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
      createOffset: "Créer une compensation",
      allStatuses: "Tous les statuts",
      eligibleHeading: "Contreparties bilatérales éligibles",
      eligibleSubtitle:
        "Contreparties disposant de factures clients ouvertes (AR) et factures fournisseurs approuvées (AP) dans la même devise.",
      noEligibleTitle: "Aucun solde bilatéral éligible",
      noEligibleMessage:
        "Les contreparties apparaissent ici lorsqu'elles ont à la fois des créances et des dettes ouvertes dans la même devise.",
      openReceivables: "AR ouvert",
      openPayables: "AP ouvert",
      maxOffsettable: "Max compensable",
      documentsSummary: "{{arCount}} AR · {{apCount}} AP",
      createFromCounterparty: "Créer compensation",
      offsetsHeading: "Compensations mutuelles",
      emptyTitle: "Aucune compensation",
      emptyMessage:
        "Créez une compensation équilibrée depuis une contrepartie éligible ou saisissez les affectations.",
      postAction: "Comptabiliser",
      reverseAction: "Contrepasser",
      viewNotice: "Avis",
      hideNotice: "Masquer l'avis",
      downloadNotice: "Télécharger l'avis (.md)",
      allocationsCount: "{{count}} affectations",
      offsetDateLabel: "Date : {{date}}",
      noticeTitle: "Projet d'avis de compensation bilatérale",
      pageInfo: "Page {{page}} sur {{total}}",
      previous: "Précédent",
      next: "Suivant",
    },
  },
  create: {
    title: "Créer une compensation AR/AP",
    titleShort: "Créer compensation",
    description:
      "Crée un brouillon équilibré entre factures clients et fournisseurs ouvertes d'une même contrepartie.",
    success: {
      title: "Brouillon de compensation créé",
      description: "Le brouillon équilibré a été enregistré.",
    },
    fields: {
      companyId: {
        label: "Entreprise",
        description: "Entreprise créant la compensation.",
      },
      counterpartyName: {
        label: "Nom de la contrepartie",
        description: "Raison sociale de la contrepartie.",
        placeholder: "Danube Partner SAS",
      },
      counterpartyTaxId: {
        label: "N° TVA / fiscal",
        description: "Identifiant fiscal ou TVA optionnel.",
        placeholder: "FR12345678901",
      },
      currency: {
        label: "Devise",
        description: "Code ISO 3 lettres commun à tous les documents.",
        placeholder: "EUR",
      },
      offsetDate: {
        label: "Date de compensation",
        description: "Date comptable effective (AAAA-MM-JJ).",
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
        label: "Référence de l'avis écrit",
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
      selectCandidate: "Choisir une contrepartie éligible",
      selectCandidateHint:
        "Sélectionnez une contrepartie pour préremplir les factures AR et AP ouvertes.",
      receivablesSection: "Factures clients (AR)",
      payablesSection: "Factures fournisseurs (AP)",
      openLabel: "Ouvert : {{amount}}",
      allocateLabel: "Montant compensé",
      arTotalLabel: "Total AR",
      apTotalLabel: "Total AP",
      differenceLabel: "Écart",
      balancedBadge: "Équilibré",
      unbalancedBadge: "Déséquilibré",
      autoBalance: "Équilibrer automatiquement",
      submitDraft: "Enregistrer le brouillon",
      postNow: "Comptabiliser maintenant",
      backToList: "Voir toutes les compensations",
      noOpenDocs:
        "Sélectionnez une entreprise ayant des factures AR et AP ouvertes.",
    },
  },
  post: {
    title: "Comptabiliser ou contrepasser",
    titleShort: "Comptabiliser / Contrepasser",
    description:
      "Comptabilise atomiquement un brouillon au grand livre ou contrepasser une compensation comptabilisée.",
    success: {
      title: "Compensation mise à jour",
      description:
        "Les écritures du grand livre et les soldes ouverts ont été mis à jour.",
    },
    fields: {
      offsetId: {
        label: "Compensation mutuelle",
        description: "ID de la compensation à traiter.",
      },
      action: {
        label: "Action",
        description: "POST pour comptabiliser ou REVERSE pour contrepasser.",
      },
      idempotencyKey: {
        label: "Clé d'idempotence",
        description: "Clé unique optionnelle pour réessayer en sécurité.",
        placeholder: "post-offset-001",
      },
      reversalDate: {
        label: "Date de contrepassation",
        description:
          "Date optionnelle AAAA-MM-JJ pour les écritures de contrepassation.",
        placeholder: "2026-12-08",
      },
      reversalReason: {
        label: "Motif de contrepassation",
        description: "Mémo optionnel enregistré sur la contrepassation.",
        placeholder: "Affectation contestée par la contrepartie",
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
      submitPost: "Comptabiliser la compensation",
      submitReverse: "Contrepasser la compensation",
      glNotice:
        "La comptabilisation crée des écritures équilibrées réduisant également AR et AP avec un solde de compensation nul.",
      viewList: "Retour aux compensations",
      postedSummary: "{{offsetNumber}} · {{status}} · {{total}}",
    },
  },
};
