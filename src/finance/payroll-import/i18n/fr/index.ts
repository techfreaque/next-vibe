import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  statement: {
    exampleFileName: "exemple-paie.csv",
    nameColumn: "Nom (facultatif)",
    personColumn: "Matricule ou nom",
    columnRequired: "Choisis la colonne qui contient cette information.",
    zeroColumns:
      "Ces montants manquent : {{columns}}. Mets-les à zéro seulement s’ils ne s’appliquent pas à cette paie.",
    acceptZeroColumns: "Utiliser les colonnes et les montants à zéro",
    paidRange: "Saisis un montant entre zéro et {{amount}}.",
    people: "Coût par personne",
    employerCost: "Coût pour ton entreprise",
    staffPayment: "À verser au personnel",
    viewStatement: "Voir le relevé de paie",
    savedSummary:
      "La paie de {{month}} est enregistrée avec {{employees}} lignes. Vérifie le coût par personne et les montants à payer.",
    otherDetails: "Autres renseignements",
    unreadableFile: "Impossible de lire le fichier. Sélectionne-le à nouveau.",
    viewBank: "Ouvrir toutes les opérations bancaires",
    setupAccounts: "Choisir où inscrire la paie dans tes comptes",
    postedNext:
      "La paie figure dans tes comptes. Vérifie auprès de ta banque quels paiements sont partis.",
    reversedNext:
      "L’écriture a été annulée dans tes comptes. Vérifie les virements que tu as déjà faits.",
  },
  payments: {
    open: "Reste à payer",
    paid: "Payé",
    mark: "Marquer comme payé",
    options: "Options de paiement",
    partial: "Montant déjà payé",
    record: "Enregistrer le paiement",
    linkBank: "Rechercher un virement",
    recordLinked: "Enregistrer le paiement lié",
    bankLinked: "Virement associé",
    undo: "Annuler la saisie du paiement",
    saved: "Paiement enregistré",
    undone: "Saisie du paiement supprimée",
    conflict:
      "Le montant dépasse le solde restant ou le virement est déjà associé. Vérifiez le relevé et réessayez.",
    collective: "Versements groupés des salaires",
    collectiveNote:
      "Les versements groupés réduisent le solde total. Chaque ligne affiche les paiements affectés à la personne.",
    otherRecipients: "Autres bénéficiaires",
    recognised: "Personnes reconnues dans le fichier",
    payout: "Net à verser",
    totalCost: "Coût total pour votre entreprise",
    more: "Plus",
    paymentId: "Identifiant du paiement",
    recipient: "Bénéficiaire",
    amountCents: "Montant en centimes",
    help: "Enregistrez les règlements effectués dans le relevé mensuel.",
    missingColumns:
      "Colonnes manquantes : {{columns}}. Choisissez un fichier complet.",
    reviewColumns: "Vérifier les montants manquants",
  },
  tags: {
    finance: "finance",
    payroll: "paie",
    import: "import",
    reconciliation: "rapprochement",
  },
  disclaimer:
    "Faites vérifier montants et comptes par votre gestionnaire de paie avant de comptabiliser.",
  enums: {
    batchStatus: {
      DRAFT: "Ne concorde pas",
      RECONCILED: "Prêt à comptabiliser",
      POSTED: "Comptabilisé",
      REVERSED: "Écriture annulée",
    },
    importFormat: {
      CSV_STANDARD: "Fichier (CSV)",
      JSON_V1: "Fichier (JSON)",
      MANUAL_SUMMARY: "Saisir à la main",
    },
    postAction: {
      POST: "Comptabiliser la paie",
      REVERSE: "Annuler l'écriture",
    },
    legKey: {
      GROSS_WAGE_EXPENSE: "Salaires bruts",
      EMPLOYER_SOCIAL_EXPENSE: "Charges sociales patronales",
      EMPLOYER_HEALTH_EXPENSE: "Cotisations maladie patronales",
      NET_WAGES_PAYABLE: "Salaires nets à payer",
      INCOME_TAX_PAYABLE: "Prélèvement à la source à reverser",
      SOCIAL_FUND_PAYABLE: "Dettes envers les organismes sociaux",
      HEALTH_FUND_PAYABLE: "Dettes envers l'assurance maladie",
      OTHER_DEDUCTIONS_PAYABLE: "Autres retenues à reverser",
    },
  },
  errors: {
    validation: {
      title: "Données invalides",
      description:
        "Vérifiez les informations de l'import de paie et réessayez.",
    },
    unauthorized: {
      title: "Non connecté",
      description: "Connectez-vous pour gérer les imports de paie.",
    },
    forbidden: {
      title: "Accès refusé",
      description:
        "Vous n'avez pas accès aux imports de paie de cette société.",
    },
    notFound: {
      title: "Introuvable",
      description: "Ce lot de paie est introuvable.",
    },
    conflict: {
      title: "Conflit",
      description:
        "Ce lot de paie ne peut pas être traité dans son état actuel.",
    },
    network: {
      title: "Erreur réseau",
      description: "Le serveur est injoignable. Réessayez.",
    },
    server: {
      title: "Erreur serveur",
      description:
        "Une erreur inattendue est survenue pendant le traitement du lot de paie.",
    },
    unknown: {
      title: "Erreur inattendue",
      description: "Une erreur inattendue est survenue.",
    },
    unsavedChanges: {
      title: "Modifications non enregistrées",
      description:
        "Enregistrez ou annulez vos modifications avant de quitter la page.",
    },
    invalidDate: "Choisissez une date valide.",
    invalidReversalDate: "Choisissez un jour à partir de la date de paie.",
    idempotencyConflict:
      "Cette clé d'idempotence a déjà servi pour un autre lot de paie.",
    duplicatePayload: "Cette paie existe déjà sous {{batchNumber}}.",
    mappingAccountInvalid:
      "Chaque compte de paie doit être un compte actif et imputable de cette société.",
    mappingAccountTypeMismatch:
      "Le compte {{account}} n'a pas le bon type pour cette ligne de paie (comptes de charges pour les coûts salariaux, comptes de dettes pour les montants à reverser).",
    mappingMissing: "Choisissez d'abord les comptes de paie.",
    mappingOtherDeductionsMissing:
      "Le lot contient d'autres retenues : un compte de dettes pour autres retenues doit être affecté.",
    alreadyPosted: "Cette paie est déjà comptabilisée.",
    alreadyReversed: "Ce lot de paie est déjà extourné.",
    notPosted: "Seuls les lots de paie comptabilisés peuvent être extournés.",
    unbalancedBatch:
      "Les montants ne concordent pas : le net est le brut moins impôt, cotisations et autres retenues.",
    periodClosed: "Le mois de cette date est clôturé dans les comptes.",
    exchangeRateMissing:
      "Aucun taux de change de {{from}} vers {{to}} n'est disponible à la date de paiement.",
    postingFailed:
      "Impossible de créer ou de comptabiliser l'écriture de paie équilibrée.",
    reversalFailed: "Impossible d'extourner l'écriture de paie.",
    bankMatchedEntry:
      "L'écriture de paie est rapprochée d'une ligne de relevé bancaire et ne peut pas être extournée.",
    parse: {
      emptyPayload: "Choisissez un fichier ou collez son contenu.",
      invalidHeader:
        "Associez chaque champ de paie à sa colonne. Le centre de coûts peut rester vide.",
      invalidJson:
        "Les données JSON sont mal formées ou ne suivent pas le format de paie JSON v1.",
      invalidRowColumnCount:
        "La ligne {{line}} ne comporte pas le même nombre de colonnes que l’en-tête.",
      invalidEmployeeRef:
        "Ligne {{line}} : saisissez le nom ou le numéro de la personne.",
      invalidAmount:
        "La ligne {{line}} contient un montant manquant, négatif ou invalide (2 décimales au plus).",
      noLines: "Saisissez au moins une personne.",
      tooManyLines: "Un lot de paie peut contenir au plus 5000 lignes salarié.",
      totalTooLarge:
        "Un total du lot dépasse le montant maximal pris en charge.",
    },
  },
  list: {
    title: "Paie",
    titleShort: "Paie",
    description:
      "Reprenez la paie du mois et comptabilisez-la en une seule écriture.",
    success: {
      title: "Lots de paie chargés",
      description:
        "Les lots de paie et l'affectation des comptes ont été chargés.",
    },
    fields: {
      companyId: {
        label: "Société",
        description: "Société dont vous voulez voir les lots de paie.",
      },
      status: {
        label: "Statut",
        description: "Filtrer les lots de paie par statut.",
        placeholder: "Tous les statuts",
      },
      page: {
        label: "Page",
        description: "Numéro de page de la liste des lots.",
      },
      pageSize: {
        label: "Lots par page",
        description: "Nombre de lots par page.",
      },
    },
    response: {
      totalCount: "Total des lots",
      selectedCompanyId: "ID de la société sélectionnée",
      selectedCompanyName: "Société",
      selectedCompanyCurrency: "Devise de la société",
      profileStatus: "Statut du profil pays",
      profileId: "Profil pays",
      mappingConfigured: "Affectation des comptes définie",
      disclaimer: "Avertissement",
      legKey: "Ligne d'écriture",
      accountCode: "Numéro de compte",
      accountName: "Intitulé du compte",
      suggestedAccountCode: "Compte proposé",
      batchNumber: "Numéro de lot",
      payrollPeriod: "Période de paie",
      payDate: "Date de paiement",
      sourceFormat: "Format source",
      sourceFileName: "Fichier source",
      sourceSha256: "SHA-256 de la source",
      currency: "Devise",
      employeeCount: "Salariés",
      totalGross: "Brut",
      totalEmployerSocial: "Charges sociales patronales",
      totalEmployerHealth: "Cotisations maladie patronales",
      totalEmployeeSocial: "Cotisations sociales salariales",
      totalEmployeeHealth: "Cotisations maladie salariales",
      totalIncomeTax: "Impôt prélevé à la source",
      totalOtherDeductions: "Autres retenues",
      totalNetPayable: "Net",
      isBalanced: "Équilibré",
      discrepancy: "Écart",
      status: "Statut",
      notes: "Notes",
      createdAt: "Importé le",
      postedAt: "Comptabilisé le",
      reversedAt: "Extourné le",
      employeeRef: "Référence salarié",
      side: "Sens",
      amount: "Montant",
    },
    widget: {
      configureAccounts: "Comptes de paie",
      importPayroll: "Reprendre la paie",
      disclaimerTitle: "À faire vérifier",
      profileNotConfiguredTitle: "Pas de comptes suggérés pour ce pays",
      profileNotConfiguredMessage:
        "Choisissez les comptes vous-même. Le reste fonctionne pareil.",
      profileDraftTitle: "Les comptes suggérés ne sont pas encore vérifiés",
      profileDraftMessage:
        "Faites-les confirmer par votre gestionnaire de paie avant de comptabiliser.",
      mappingHeading: "Comptes de paie",
      mappingSubtitle: "Utilisés pour chaque paie comptabilisée.",
      mappingEmptyTitle: "Choisissez une fois les comptes de paie",
      mappingEmptyMessage: "Ensuite, chaque paie se comptabilise en un clic.",
      suggestedLabel: "Proposé : {{code}}",
      notMapped: "Non choisi",
      emptyTitle: "Aucune paie pour l'instant",
      emptyMessage:
        "Déposez le fichier du logiciel de paie ou saisissez les bulletins.",
      balancedYes: "Équilibré",
      balancedNo: "Déséquilibré",
      details: "Détails",
      postAction: "Vérifier et comptabiliser",
      reverseAction: "Annuler l'écriture",
      discrepancyHeading: "Les montants ne concordent pas",
      discrepancyMessage:
        "Écart de {{amount}}. Corrigez le fichier et reprenez-le.",
      previewHeading: "Ce qui sera comptabilisé",
      sideDebit: "Débit",
      sideCredit: "Crédit",
      chooseAccounts: "Choisir les comptes",
    },
  },
  mapping: {
    title: "Comptes de paie",
    titleShort: "Comptes de paie",
    description: "Choisissez une fois le compte de chaque partie de la paie.",
    success: {
      title: "Comptes enregistrés",
      description: "L'affectation des comptes de paie a été enregistrée.",
    },
    fields: {
      companyId: {
        label: "Société",
        description: "Société à laquelle s'applique cette affectation.",
      },
      expenseAccount: {
        description: "Compte de charges de cette société.",
      },
      liabilityAccount: {
        description: "Compte de dettes de cette société.",
      },
      otherDeductionsAccount: {
        description:
          "Compte de dettes facultatif, requis seulement si les lots contiennent d'autres retenues.",
      },
    },
    response: {
      saved: "Enregistré",
      mappingId: "ID de l'affectation",
      updatedAt: "Mis à jour le",
    },
    widget: {
      back: "Retour",
      submit: "Enregistrer",
      savedMessage: "Désormais, chaque paie est comptabilisée sur ces comptes.",
      backToList: "Toutes les paies",
      hint: "Les parts salariale et patronale vont sur le même compte.",
    },
  },
  import: {
    manual: {
      person: "Personne (nom ou numéro)",
      costCentre: "Centre de coûts (facultatif)",
      gross: "Brut",
      incomeTax: "Impôt sur le revenu",
      employeeSocial: "Social, salarié",
      employeeHealth: "Santé, salarié",
      otherDeductions: "Autres retenues",
      netPayable: "Net à payer",
      employerSocial: "Social, entreprise",
      employerHealth: "Santé, entreprise",
      add: "Ajouter une personne",
      remove: "Retirer la personne {{number}}",
    },
    title: "Reprendre la paie",
    titleShort: "Reprendre la paie",
    description:
      "Déposez le fichier de votre logiciel de paie ou saisissez les montants des bulletins. Rien n'est encore comptabilisé.",
    success: {
      title: "Lot de paie importé",
      description:
        "Le lot de paie a été lu, doté d'une empreinte SHA-256 et enregistré.",
    },
    fields: {
      companyId: {
        label: "Société",
        description: "Société à laquelle appartient la paie.",
      },
      sourceFormat: {
        label: "Comment le saisissez-vous ?",
        description:
          "Déposez ou collez un fichier, ou saisissez les montants à la main.",
      },
      payrollPeriod: {
        label: "Mois de paie",
        description: "Le mois travaillé.",
        placeholder: "2026-01",
      },
      payDate: {
        label: "Date de paiement",
        description:
          "Vérifie la date proposée. Indique la date du versement effectué ou prévu.",
        placeholder: "2026-02-10",
      },
      currency: {
        label: "Devise",
        description: "Seulement si ce n'est pas la devise de l'entreprise.",
        placeholder: "EUR",
      },
      sourceFileName: {
        label: "Nom du fichier",
        description: "Pour retrouver le fichier plus tard.",
        placeholder: "paie-2026-01.csv",
      },
      rawPayload: {
        label: "Ou collez le contenu ici",
        description: "Tel que votre logiciel de paie l'a produit.",
        placeholder: "Collez le contenu du fichier",
      },
      manualLines: {
        label: "Lignes récapitulatives saisies (JSON)",
        description:
          "Liste de lignes salarié, tous les montants en centimes entiers.",
      },
      notes: {
        label: "Notes",
        description: "Notes internes facultatives pour ce lot.",
        placeholder: "Paie mensuelle habituelle",
      },
      idempotencyKey: {
        label: "Clé d'idempotence",
        description:
          "Clé facultative : une nouvelle tentative renvoie le même lot au lieu d'importer deux fois.",
        placeholder: "import-2026-01-v1",
      },
    },
    response: {
      id: "ID du lot",
      idempotentReplay: "Appel répété",
    },
    widget: {
      back: "Retour",
      submit: "Vérifier et enregistrer",
      reconciledTitle: "Enregistré. Les montants concordent.",
      draftTitle: "Enregistré, mais les montants ne concordent pas",
      resultSummary:
        "{{batchNumber}} · {{status}} · Salariés : {{employees}} · brut {{gross}} · net {{net}}",
      reviewAndPost: "Vérifier et comptabiliser",
      backToList: "Toutes les paies",
      insertSample: "Insérer un exemple",
      csvHeaderHint:
        "Utilisez les noms de colonnes de votre logiciel de paie. Associez les colonnes inconnues ci-dessous.",
      mapColumns: "Associer les colonnes de paie",
      noColumn: "Aucune colonne sélectionnée",
      sourceColumn: "Colonne {{index}} : {{header}}",
      useColumns: "Utiliser ces colonnes",
      downloadSample: "Télécharger un exemple de CSV",
      liveBalanced: "Les montants concordent",
      liveUnbalanced: "Les montants ne concordent pas",
      liveSummary:
        "Salariés : {{employees}} · brut {{gross}} · net {{net}} · écart {{discrepancy}}",
      liveInvalid: "Encore incomplet ou illisible",
      liveInvalidMessage: "Vérifiez la ligne {{line}}.",
      chooseFile: "Choisir un fichier",
      otherFile: "Choisir un autre fichier",
      dropHint:
        "Choisis le tableau (.csv) ou le fichier de données (.json ou .txt) de ton cabinet comptable.",
    },
  },
  post: {
    title: "Comptabiliser la paie",
    titleShort: "Comptabiliser",
    description:
      "Une seule écriture pour toute la paie. Elle peut être annulée.",
    success: {
      title: "Terminé",
      description: "L'écriture de paie a été comptabilisée ou extournée.",
    },
    fields: {
      batchId: {
        label: "Lot de paie",
        description: "Lot de paie à comptabiliser ou à extourner.",
      },
      action: {
        label: "Que voulez-vous faire ?",
        description: "Comptabiliser le lot au grand livre ou l'extourner.",
      },
      idempotencyKey: {
        label: "Clé d'idempotence",
        description:
          "Répéter l'appel avec la même clé renvoie le résultat initial sans double comptabilisation.",
        placeholder: "post-pay-2026-01-001",
      },
      reversalDate: {
        label: "Annuler au",
        description: "Vide : à la date de paie.",
        placeholder: "2026-02-10",
      },
      reversalReason: {
        label: "Pourquoi ?",
        description: "Conservé avec l'écriture.",
        placeholder: "Mauvais calcul de paie",
      },
    },
    response: {
      id: "ID du lot",
      journalEntryId: "ID de l'écriture",
      reversalJournalEntryId: "ID de l'extourne",
    },
    widget: {
      back: "Retour",
      submitPost: "Comptabiliser",
      submitReverse: "Annuler l'écriture",
      postedSummary: "{{batchNumber}} · {{status}} · brut {{gross}}",
      viewList: "Toutes les paies",
      journalHeading: "Dans les comptes",
      glNotice: "Le mois de la date de paie doit encore être ouvert.",
    },
  },
};
