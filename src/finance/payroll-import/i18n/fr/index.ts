import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    finance: "finance",
    payroll: "paie",
    import: "import",
    reconciliation: "rapprochement",
  },
  disclaimer:
    "Brouillon à faire vérifier : avant de comptabiliser, faites contrôler les montants de paie et l'affectation des comptes par votre gestionnaire de paie.",
  enums: {
    batchStatus: {
      DRAFT: "Brouillon",
      RECONCILED: "Rapproché",
      POSTED: "Comptabilisé",
      REVERSED: "Extourné",
    },
    importFormat: {
      CSV_STANDARD: "CSV standard",
      JSON_V1: "JSON v1",
      MANUAL_SUMMARY: "Lignes récapitulatives saisies",
    },
    postAction: {
      POST: "Comptabiliser la paie au grand livre",
      REVERSE: "Extourner la paie comptabilisée",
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
    invalidDate: "La date doit être une date valide au format AAAA-MM-JJ.",
    invalidReversalDate:
      "La date d'extourne doit être une date valide (AAAA-MM-JJ) égale ou postérieure à la date de paiement.",
    idempotencyConflict:
      "Cette clé d'idempotence a déjà servi pour un autre lot de paie.",
    duplicatePayload:
      "Ces données de paie ont déjà été importées dans le lot {{batchNumber}}.",
    mappingAccountInvalid:
      "Chaque compte de paie doit être un compte actif et imputable de cette société.",
    mappingAccountTypeMismatch:
      "Le compte {{account}} n'a pas le bon type pour cette ligne de paie (comptes de charges pour les coûts salariaux, comptes de dettes pour les montants à reverser).",
    mappingMissing:
      "Définissez l'affectation des comptes de paie de cette société avant de comptabiliser.",
    mappingOtherDeductionsMissing:
      "Le lot contient d'autres retenues : un compte de dettes pour autres retenues doit être affecté.",
    alreadyPosted: "Ce lot de paie est déjà comptabilisé.",
    alreadyReversed: "Ce lot de paie est déjà extourné.",
    notPosted: "Seuls les lots de paie comptabilisés peuvent être extournés.",
    unbalancedBatch:
      "Le lot de paie n'est pas équilibré. Chaque ligne et le total du lot doivent respecter : brut = net + impôt + cotisations salariales + autres retenues.",
    periodClosed:
      "Aucune période comptable ouverte ne couvre la date de comptabilisation ou d'extourne.",
    exchangeRateMissing:
      "Aucun taux de change de {{from}} vers {{to}} n'est disponible à la date de paiement.",
    postingFailed:
      "Impossible de créer ou de comptabiliser l'écriture de paie équilibrée.",
    reversalFailed: "Impossible d'extourner l'écriture de paie.",
    bankMatchedEntry:
      "L'écriture de paie est rapprochée d'une ligne de relevé bancaire et ne peut pas être extournée.",
    parse: {
      emptyPayload: "Les données de paie sont vides.",
      invalidHeader:
        "L'en-tête CSV doit être : employeeRef,costCentreCode,gross,employerSocial,employerHealth,employeeSocial,employeeHealth,incomeTax,otherDeductions,netPayable",
      invalidJson:
        "Les données JSON sont mal formées ou ne suivent pas le format de paie JSON v1.",
      invalidRowColumnCount:
        "La ligne {{line}} n'a pas exactement 10 colonnes.",
      invalidEmployeeRef:
        "La ligne {{line}} a une référence salarié vide ou trop longue.",
      invalidAmount:
        "La ligne {{line}} contient un montant manquant, négatif ou invalide (2 décimales au plus).",
      noLines: "Les données de paie ne contiennent aucune ligne salarié.",
      tooManyLines: "Un lot de paie peut contenir au plus 5000 lignes salarié.",
      totalTooLarge:
        "Un total du lot dépasse le montant maximal pris en charge.",
    },
  },
  list: {
    title: "Import de paie externe",
    titleShort: "Import de paie",
    description:
      "Importez les journaux de paie de votre logiciel de paie, rapprochez-les au centime près et comptabilisez une seule écriture équilibrée au grand livre.",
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
      totalGross: "Salaires bruts",
      totalEmployerSocial: "Charges sociales patronales",
      totalEmployerHealth: "Cotisations maladie patronales",
      totalEmployeeSocial: "Cotisations sociales salariales",
      totalEmployeeHealth: "Cotisations maladie salariales",
      totalIncomeTax: "Impôt prélevé à la source",
      totalOtherDeductions: "Autres retenues",
      totalNetPayable: "Salaires nets à payer",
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
      configureAccounts: "Définir les comptes",
      importPayroll: "Importer la paie",
      allStatuses: "Tous",
      disclaimerTitle: "Vérification par un comptable requise",
      profileNotConfiguredTitle: "Pas encore configuré pour ce pays",
      profileNotConfiguredMessage:
        "Aucun profil de paie n'existe encore pour le pays de cette société. Vous pouvez importer, rapprocher et comptabiliser la paie sur les comptes que vous affectez vous-même. Les comptes proposés apparaîtront une fois le pays configuré.",
      profileDraftTitle: "Profil pays en brouillon, vérification requise",
      profileDraftMessage:
        "Les comptes proposés pour ce pays sont un brouillon. Faites confirmer l'affectation des cotisations par votre gestionnaire de paie avant de comptabiliser.",
      mappingHeading: "Affectation des comptes de paie",
      mappingSubtitle:
        "Comptes du grand livre utilisés pour chaque ligne de l'écriture de paie.",
      mappingEmptyTitle: "Aucune affectation de comptes",
      mappingEmptyMessage:
        "Affectez les lignes de paie à vos comptes avant de comptabiliser un lot.",
      suggestedLabel: "Proposé : {{code}}",
      notMapped: "Non affecté",
      batchesHeading: "Lots de paie",
      emptyTitle: "Aucun lot de paie",
      emptyMessage:
        "Importez un CSV, un JSON ou des lignes récapitulatives depuis votre logiciel de paie.",
      employeesCount: "{{count}} salariés",
      payDateLabel: "Paiement le {{date}}",
      balancedYes: "Équilibré",
      balancedNo: "Déséquilibré",
      details: "Détails",
      hideDetails: "Masquer les détails",
      postAction: "Vérifier et comptabiliser",
      reverseAction: "Extourner",
      discrepancyHeading: "Le lot n'est pas équilibré",
      discrepancyMessage:
        "Écart de {{amount}}. Corrigez les données source et réimportez. Un lot déséquilibré ne peut pas être comptabilisé.",
      previewHeading: "Aperçu de l'écriture",
      sideDebit: "Débit",
      sideCredit: "Crédit",
      pageInfo: "Page {{page}} sur {{total}}",
      previous: "Précédent",
      next: "Suivant",
    },
  },
  mapping: {
    title: "Affectation des comptes de paie",
    titleShort: "Comptes de paie",
    description:
      "Choisissez les comptes du grand livre utilisés quand un lot de paie est comptabilisé.",
    success: {
      title: "Affectation enregistrée",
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
      submit: "Enregistrer l'affectation",
      savedMessage:
        "Les lots de paie de cette société seront comptabilisés sur les comptes enregistrés.",
      backToList: "Retour aux lots de paie",
      hint: "Les cotisations salariales et patronales passent par les mêmes comptes de dettes sociales et maladie.",
    },
  },
  import: {
    title: "Importer un journal de paie",
    titleShort: "Importer la paie",
    description:
      "Collez ou chargez un journal de paie. Les montants sont convertis au centime près, puis chaque ligne et le total du lot sont contrôlés par l'équation de paie.",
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
        label: "Format",
        description: "Format des données de paie.",
      },
      payrollPeriod: {
        label: "Période de paie",
        description: "Mois couvert par la paie, au format AAAA-MM.",
        placeholder: "2026-01",
      },
      payDate: {
        label: "Date de paiement",
        description:
          "Date de comptabilisation de l'écriture, au format AAAA-MM-JJ.",
        placeholder: "2026-02-10",
      },
      currency: {
        label: "Devise",
        description:
          "Code devise ISO à 3 lettres. Par défaut, la devise de la société.",
        placeholder: "EUR",
      },
      sourceFileName: {
        label: "Nom du fichier source",
        description: "Nom facultatif du fichier de paie exporté.",
        placeholder: "paie-2026-01.csv",
      },
      rawPayload: {
        label: "Données de paie",
        description:
          "Texte CSV ou JSON tel qu'exporté par le logiciel de paie.",
        placeholder: "employeeRef,costCentreCode,gross,...",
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
      submit: "Importer le lot",
      reconciledTitle: "Lot rapproché",
      draftTitle: "Enregistré en brouillon, écart détecté",
      resultSummary:
        "{{batchNumber}} · {{status}} · {{employees}} salariés · brut {{gross}} · net {{net}}",
      reviewAndPost: "Vérifier et comptabiliser",
      backToList: "Retour aux lots de paie",
      insertSample: "Insérer un exemple fictif",
      csvHeaderHint:
        "En-tête : employeeRef,costCentreCode,gross,employerSocial,employerHealth,employeeSocial,employeeHealth,incomeTax,otherDeductions,netPayable",
      liveBalanced: "Les données sont équilibrées",
      liveUnbalanced: "Les données ne sont pas équilibrées",
      liveSummary:
        "{{employees}} salariés · brut {{gross}} · net {{net}} · écart {{discrepancy}}",
      liveInvalid: "Données illisibles",
      liveInvalidMessage: "Vérifiez les données autour de la ligne {{line}}.",
    },
  },
  post: {
    title: "Comptabiliser la paie",
    titleShort: "Comptabiliser la paie",
    description:
      "Comptabilisez un lot de paie rapproché en une seule écriture équilibrée au grand livre, ou extournez un lot comptabilisé.",
    success: {
      title: "Écriture de paie mise à jour",
      description: "L'écriture de paie a été comptabilisée ou extournée.",
    },
    fields: {
      batchId: {
        label: "Lot de paie",
        description: "Lot de paie à comptabiliser ou à extourner.",
      },
      action: {
        label: "Action",
        description: "Comptabiliser le lot au grand livre ou l'extourner.",
      },
      idempotencyKey: {
        label: "Clé d'idempotence",
        description:
          "Répéter l'appel avec la même clé renvoie le résultat initial sans double comptabilisation.",
        placeholder: "post-pay-2026-01-001",
      },
      reversalDate: {
        label: "Date d'extourne",
        description:
          "Par défaut, la date de paiement. Doit être égale ou postérieure et tomber dans une période ouverte.",
        placeholder: "2026-02-10",
      },
      reversalReason: {
        label: "Motif de l'extourne",
        description: "Note facultative enregistrée sur l'extourne.",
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
      submitPost: "Comptabiliser au grand livre",
      submitReverse: "Extourner l'écriture",
      postedSummary: "{{batchNumber}} · {{status}} · brut {{gross}}",
      viewList: "Retour aux lots de paie",
      journalHeading: "Lignes de l'écriture",
      glNotice:
        "Pour comptabiliser, il faut une période ouverte à la date de paiement, une affectation de comptes enregistrée et un lot équilibré au centime près.",
    },
  },
};
