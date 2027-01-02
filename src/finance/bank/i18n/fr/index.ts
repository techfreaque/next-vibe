import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    progress: "Lignes rapprochées à ce jour",
    total: "Toutes les lignes bancaires",
    matched: "Lignes bancaires rapprochées",
    open: "Lignes bancaires non rapprochées",
  },
  workList: {
    start: "Vérifier les paiements ({{count}})",
    process: "Vérifier ou enregistrer",
    accepted: "Acceptées : {{count}}",
    overview: "{{open}} à attribuer · {{done}} attribuées · {{total}} au total",
    check: "Vérifier",
    none: "Aucune correspondance pour le moment",
    maybe: "Peut-être : {{target}}",
    suggestion: "Rapprochement proposé",
    accept: "Accepter",
    acceptMany: "Accepter {{count}} propositions",
    review: "Vérifier la proposition",
    reviewDetails: "Voir le détail de l’association",
    confirmOne:
      "Vérifiez l’opération et l’association proposée. Si l’écriture existe déjà, elle sera associée à l’opération.",
    confirmSummary:
      "Chaque opération cochée est liée à l’écriture affichée. Ce qui est déjà comptabilisé ne l’est pas une deuxième fois. Décochez ce qui est faux. Vous pourrez annuler juste après.",
    partial:
      "{{count}} acceptées. {{remaining}} ont changé et restent à vérifier.",
    target: {
      journal_line: "Écriture existante : {{target}}",
      invoice: "Règlement de la facture {{target}}",
      bill: "Paiement de la facture fournisseur {{target}}",
    },
  },
  adjustment: {
    confirmHint:
      "Confirmez pour lier la ligne bancaire et comptabiliser les ajustements affichés.",
    autoMatch: "Rapprocher automatiquement les paiements fournisseurs vérifiés",
    autoMatched: "Rapprochés automatiquement",
    followup: "Suite à donner au mouvement",
    followupHint:
      "Vérifiez la facture provisoire ou annulez un rapprochement confirmé.",
    vendor: "Fournisseur",
    expenseAccount: "Compte de charges",
    reversalDate: "Date d’extourne (AAAA-MM-JJ)",
    reason: "Motif de l’annulation",
    openDraft: "Ouvrir la facture fournisseur",
    settings: "Règles de rapprochement",
    settingsHint:
      "Définissez quand une opération bancaire et une facture correspondent au même paiement.",
    settingsSaved: "Règles enregistrées",
    save: "Enregistrer les paramètres",
    foreignCurrency: "Devise des factures",
    absTolerance: "Écart maximal en montant",
    bpsTolerance: "Écart maximal en centièmes de pour cent (100 = 1 %)",
    days: "Jours entre facture et paiement",
    gainAccount: "Comptabiliser les gains de change sur",
    lossAccount: "Comptabiliser les pertes de change sur",
    feeAccount: "Comptabiliser les frais bancaires sur",
    invalidSettings:
      "Vérifiez la paire de devises, les limites et les comptes actifs de cette société.",
    description: "Écriture de rapprochement {{reference}}",
    unavailable:
      "Écriture impossible. Vérifiez la date, la période ouverte et les comptes.",
    journal: "Écriture d’ajustement",
    kind: "Type de rapprochement",
    fxDifference: "Gain ou perte de change",
    release: "Annuler l’association",
    releaseHint:
      "Dissociez la ligne et extournez l’écriture dans une période ouverte.",
    releaseSuccess: "Rapprochement annulé",
    draft: "Créer une facture fournisseur",
    draftHint:
      "Utilisez le montant comptabilisé comme justificatif provisoire. Ajoutez la facture originale avant toute déduction fiscale.",
    draftReady: "Brouillon fournisseur prêt",
    confirmDraft: "Créer un brouillon provisoire",
    sourceMemo:
      "Justificatif bancaire {{reference}}. Facture fournisseur originale en attente.",
    otherCurrency: "Paiements dans une autre devise",
    otherCurrencyHint:
      "Nécessaire seulement si des factures sont dans une autre devise que votre compte.",
  },
  statement: {
    textColumnHint:
      "Choisissez la colonne qui indique le payeur ou le motif. Sans elle, impossible de rattacher les paiements aux factures.",
    changeFormat: "Changer le format",
    readAs: "Fichier reconnu. Dates ou montants incorrects ?",
    otherFile: "Choisir un autre fichier",
    dropHint:
      "Déposez le relevé ici : CSV, CAMT.053, MT940 ou PDF de votre banque. Le format est reconnu tout seul.",
    projected: "Prêtes à importer",
    localPreview:
      "L’aperçu du fichier affiche les dates et les montants avant le filtrage de confidentialité.",
    screenedOut: "Écartées par le contrôle de confidentialité",
    screenedOutCount:
      "Le contrôle de confidentialité a écarté {{count}} lignes du registre bancaire.",
    format: "Format du relevé",
    mapping: "Correspondance des colonnes",
    preview: "Aperçu de l’import",
    previewSuccess: "Aperçu de l’import",
    invalid:
      "Le format sélectionné ne permet pas de lire le relevé (ligne {{row}}).",
    decimal: "Séparateur décimal",
    dotDecimal: "Point décimal",
    commaDecimal: "Virgule décimale",
    unmapped: "Aucune colonne",
    overlap:
      "Chevauchement possible avec un autre relevé. Vérifiez les références bancaires d’origine.",
    columns: {
      counterpartyIban: "IBAN de la contrepartie",
      id: "Référence bancaire",
      date: "Date de comptabilisation",
      valueDate: "Date de valeur",
      amount: "Montant comptabilisé",
      currency: "Devise comptabilisée",
      nativeAmount: "Montant d’origine",
      nativeCurrency: "Devise d’origine",
      feeAmount: "Frais documentés",
      feeCurrency: "Devise des frais",
      description: "Description",
      counterparty: "Contrepartie",
      status: "Statut",
    },
    formats: {
      normalized: "CSV standard",
      c24: "CSV C24",
      revolut: "CSV Revolut particulier",
      revolutBusiness: "CSV Revolut Business",
      mapped: "CSV personnalisé",
      camt053: "CAMT.053",
      mt940: "MT940",
      pdf: "Relevé PDF",
    },
    pdfFile: "Relevé bancaire PDF",
    pdfSummary: "Relevé PDF extrait",
    pdfPages: "Pages",
    pdfAccount: "Compte du relevé",
    pdfRows: "Opérations extraites",
    pdfReadyHint:
      "PDF chargé. Prévisualisez les pages, soldes et opérations extraits avant d’importer.",
  },
  tags: {
    bank: "banque",
    reconciliation: "rapprochement",
  },
  fields: {
    exactAmount: "Montant exact",
    status: "État",
    company: "Entreprise",
    account: "Compte bancaire",
    csv: "Relevé bancaire",
    line: "Ligne bancaire",
    transactionId: "Identifiant de transaction",
    bookedDate: "Date de comptabilisation",
    amount: "Montant",
    currency: "Devise",
    journalLine: "Ligne comptable",
    entryNumber: "Écriture comptable",
    description: "Description",
    journalDate: "Date de l’écriture",
    confirm: "Confirmer le rapprochement",
    confirmDescription:
      "Rien n’est enregistré tant que la valeur n’est pas true.",
    imported: "Importées",
    skipped: "Doublons ignorés",
    matchedAt: "Rapprochée le",
    page: "Page",
    pageSize: "Lignes par page",
    visibleTotal: "Transactions correspondantes",
    total: "Total",
  },
  ui: {
    exactMatch: "Rapprochement exact",
    csvFormat: "Séparateur de colonnes",
    commaFormat: "Virgule",
    semicolonFormat: "Point-virgule",
    sameDay: "Même montant, même jour",
    upload: "Choisir le fichier du relevé",
    pasteCsv: "Coller le texte du relevé",
    supportedFormat: "Formats pris en charge",
    mapping: "Associer les colonnes",
    chooseColumn: "Choisir une colonne CSV",
    preview: "Aperçu (5 premières opérations)",
    matchRow: "Attribuer",
    unmatched: "En attente",
    matched: "Rapproché",
    allLines: "Toutes",
    splitMatched: "Ventilé",
    selectAccount: "Ouvrir le compte",
    csvHelp:
      "Choisissez un export bancaire ou associez les colonnes CSV. La date comptable et le montant signé sont requis.",
    pdfHelp:
      "L’import PDF prend en charge les relevés multipages avec couche texte contenant soldes d’ouverture et de clôture, période, devise et lignes datées.",
    unsupported:
      "Utilisez CSV, CAMT.053 XML, texte MT940 ou relevés PDF avec couche texte. Les PDF scannés en image et les tableurs ne sont pas pris en charge.",
    chooseBankAccount: "Choisissez un compte bancaire",
    chooseBankAccountHint:
      "Ouvrez un compte pour voir les opérations qu’il reste à attribuer.",
    chooseScope: "Sélectionnez une entreprise et un compte bancaire actif.",
    chooseScopeHint:
      "Choisissez une entreprise et un compte bancaire ci-dessus, ou connectez une banque pour importer des relevés.",
    chooseScopeHintImport:
      "Cette page affiche les opérations d'un compte bancaire pour les rapprocher de vos factures clients et fournisseurs. Choisissez le compte ci-dessus, puis importez un relevé de votre banque : CSV, CAMT.053, MT940 ou PDF.",
    allMatchedTitle: "Toutes les lignes du relevé sont rapprochées",
    allMatchedHint:
      "Chaque ligne importée sur ce compte bancaire est lettrée. Affichez toutes les lignes pour consulter les rapprochements.",
    showAllLines: "Afficher toutes les lignes",
    pickLineTitle: "Choisir une ligne bancaire à rapprocher",
    pickLineHint:
      "Ouvrez les opérations bancaires et choisissez une ligne à rapprocher.",
    search: "Rechercher",
    searchPlaceholder: "Nom, texte, référence ou montant",
    noMatchedLines: "Aucune opération rapprochée sur ce relevé",
    noSearchResults: "Aucune opération ne correspond à la recherche",
    downloadPage: "Télécharger cette page en CSV",
    clearSearch: "Effacer la recherche",
    noAccounts: "Aucun compte bancaire dans votre comptabilité",
    noAccountsHint:
      "Configurez votre comptabilité ou ajoutez-y un compte bancaire avant d’importer un relevé.",
    openAccounting: "Ouvrir la comptabilité",
    noTransactions: "Aucune opération bancaire pour le moment",
    empty: "Aucune ligne à rapprocher",
    emptyHint: "Importez un relevé pour commencer le rapprochement.",
    review: "Examiner les correspondances",
    noCandidates: "Aucune ligne comptable correspondante",
    noCandidatesHint:
      "Vérifiez le compte bancaire, la devise et le montant de l’écriture.",
    alreadyMatched: "Cette ligne a déjà été rapprochée.",
    importShort: "Importer",
    importAction: "Importer le relevé",
    connectionsAction: "Banques connectées",
    listAction: "Afficher les lignes bancaires",
    back: "Retour",
    previous: "Précédente",
    next: "Suivante",
    matchAction: "Rapprocher cette écriture",
    confirmHint:
      "Le lien conserve l’auteur de la confirmation. Il ne crée aucune écriture et ne déclenche aucun virement.",
  },
  errors: {
    validation: {
      title: "Vérifiez les données",
      description:
        "Sélectionnez une entreprise et un compte bancaire actif et imputable dans sa devise.",
    },
    network: {
      title: "Erreur réseau",
      description: "Vérifiez votre connexion et réessayez.",
    },
    unauthorized: {
      title: "Connexion requise",
      description: "Connectez-vous pour utiliser le rapprochement bancaire.",
    },
    forbidden: {
      title: "Accès refusé",
      description: "Votre rôle dans l’entreprise ne permet pas cette action.",
    },
    notFound: {
      title: "Compte ou ligne bancaire indisponible",
      description: "Vérifiez l’entreprise et le compte bancaire sélectionnés.",
    },
    server: {
      title: "Opération bancaire échouée",
      description: "Réessayez. En cas d’échec, les données restent inchangées.",
    },
    unknown: {
      title: "Erreur bancaire inattendue",
      description: "Réessayez.",
    },
    unsavedChanges: {
      title: "Modifications non enregistrées",
      description: "Vos modifications sont toujours dans le formulaire.",
    },
    conflict: {
      title: "Conflit de rapprochement bancaire",
      description: "Actualisez le relevé et vérifiez l’écriture sélectionnée.",
    },
  },
  balances: {
    overview: "Comptes et totaux",
    title: "Soldes du relevé",
    ledgerComparison: "Comparaison avec le grand livre",
    period: "Période du relevé",
    allImports: "Tous les relevés",
    verified: "Soldes du relevé vérifiés",
    unverifiedHint:
      "Cet import ne contient pas de soldes d’ouverture et de clôture vérifiés. Vous pouvez quand même rapprocher les opérations.",
    bankOpening: "Solde bancaire d’ouverture",
    ledgerOpening: "Solde comptable d’ouverture",
    openingDifference: "Écart à l’ouverture",
    bankClosing: "Solde bancaire de clôture",
    ledgerClosing: "Solde comptable de clôture",
    closingDifference: "Écart à la clôture",
    openingLedger: "Consulter les écritures antérieures",
    periodLedger: "Consulter les écritures de la période",
    reviewUnmatched: "Examiner les opérations à rapprocher",
    differenceHint:
      "L’écart correspond au solde bancaire moins le solde comptable. Si les soldes d’ouverture divergent, examinez les écritures antérieures.",
  },
  check: {
    balanceDetails:
      "Vérifiez les dates et les devises du relevé. La vérification des soldes exige des journées comptables complètes.",
    balanceMismatch:
      "Le solde d’ouverture et les mouvements comptabilisés ne donnent pas le solde de clôture. Cherchez les opérations manquantes ou en double dans le relevé d’origine.",
    balanceOverlap:
      "Cette période chevauche celle d’un relevé vérifié. Comparez les dates, les soldes et les opérations avant de réimporter le fichier.",
    balanceContinuity:
      "Le solde de clôture diffère du solde d’ouverture du relevé suivant. Vérifiez les deux relevés.",
    duplicateStatementLines:
      "Un identifiant d’opération apparaît plusieurs fois. Vérifiez le fichier source avant de l’importer.",
    pdfFormat: "Téléversez un fichier de relevé bancaire PDF valide.",
    pdfSize: "Utilisez un relevé PDF de 4 Mo et 100 pages au maximum.",
    pdfScanned:
      "PDF illisible ou scanné: une couche texte exploitable est requise.",
    pdfIncompletePages:
      "Une ou plusieurs pages manquent dans ce relevé PDF. Téléversez le relevé multipage complet.",
    pdfUnsupportedLayout:
      "Impossible d’extraire les soldes et opérations de cette mise en page PDF. Vérifiez les soldes d’ouverture et de clôture, les dates et les montants signés.",
    encoding: "Enregistrez le fichier en CSV UTF-8.",
    mappingHeader:
      "Choisissez le séparateur et indiquez au moins quatre colonnes nommées dans l’en-tête.",
    mapping: "Choisissez une colonne différente pour chaque champ obligatoire.",
    columns: "La ligne {{row}} doit avoir les mêmes colonnes que l’en-tête.",
    value: "La valeur de {{field}} est invalide à la ligne {{row}}.",
    size: "Utilisez un CSV de 256 Ko et 1 000 lignes de données au maximum.",
    header:
      "Utilisez exactement les en-têtes transactionId,date,amount,currency.",
    empty: "Ajoutez au moins une ligne de transaction.",
    row: "Vérifiez l’identifiant, la date, le montant signé et la devise de la ligne {{row}}.",
    duplicate:
      "La ligne {{row}} répète un identifiant de transaction avec des données différentes.",
    storedDuplicate:
      "Une ligne enregistrée utilise déjà cet identifiant avec d’autres données.",
    currency: "Toutes les lignes doivent utiliser la devise de l’entreprise.",
    journalTaken: "La ligne comptable sélectionnée est déjà rapprochée.",
    journalMatch:
      "Choisissez une ligne comptabilisée et non rapprochée du même compte, du même montant et de la même devise.",
    confirmation:
      "Rien n’a été enregistré. Refaites le même appel avec confirm à true.",
    splitTotalMismatch:
      "La somme des lignes ventilées doit égaler exactement le montant de la ligne bancaire.",
    discountAccount:
      "Le compte {{code}} des escomptes obtenus est désactivé. Activez-le dans le plan comptable, puis rapprochez à nouveau la ligne.",
    splitMissingRate:
      "Aucun taux de change {{from}} vers {{to}} au {{date}}. Ajoutez-le dans les taux de change, puis répartissez à nouveau la ligne.",
    splitTargetInvalid:
      "Vérifiez que chaque facture, dépense ou compte appartient à cette société et correspond au sens du flux.",
  },
  reconciliation: {
    statusTitle: "Statut du rapprochement",
    accountsTitle: "Statut des comptes bancaires",
    unmatchedLines: "En attente",
    matchedLines: "Rapprochées",
    statementNet: "Solde net du relevé bancaire",
    ledgerBalance: "Solde comptable",
    difference: "Écart",
  },
  autoMatch: {
    withDiscount: "{{amount}} d'escompte déduit",
    blocked: {
      discount:
        "Le compte {{code}} pour les escomptes obtenus est désactivé. Activez-le dans le plan comptable, puis acceptez le rapprochement.",
      fee: "Le compte {{code}} pour les frais bancaires est désactivé. Activez-le dans le plan comptable, puis acceptez le rapprochement.",
      gain: "Le compte {{code}} pour les gains de change est désactivé. Activez-le dans le plan comptable, puis acceptez le rapprochement.",
      loss: "Le compte {{code}} pour les pertes de change est désactivé. Activez-le dans le plan comptable, puis acceptez le rapprochement.",
    },
    undoReason: "Suggestion acceptée puis annulée",
    undoChanged:
      "L'une de ces opérations a été modifiée entre-temps. Rien n'a été annulé. Ouvrez-la et retirez-y le rapprochement.",
    undone: "Annulées : {{count}}. Les opérations sont de nouveau à traiter.",
    undo: "Annuler",
    title: "Correspondances proposées",
    description:
      "Opérations bancaires qui correspondent clairement à une facture ou à une écriture. Vérifiez la liste, puis acceptez-les toutes d'un coup.",
    success: "Rapprochement automatique terminé",
    action: "Auto-rapprocher",
    dryRun: "Aperçu uniquement",
    previewAction: "Prévisualiser",
    applyAction: "Appliquer les rapprochements",
    previewBanner:
      "Aperçu : {{count}} correspondances sans ambiguïté trouvées.",
    appliedBanner: "{{count}} lignes bancaires rapprochées automatiquement.",
    skippedHint: "{{count}} lignes ambiguës ignorées pour revue manuelle.",
    matchedCount: "Rapprochées",
    invoiceMatches: "Factures",
    billMatches: "Factures fournisseurs",
    journalMatches: "Écritures",
    skippedAmbiguous: "Ambiguës ignorées",
    items: "Éléments rapprochés",
    targetType: "Type",
    targetLabel: "Cible",
    basisLabel: "Critère",
    emptyTitle: "Aucune correspondance automatique",
    emptyHint:
      "Rapprochez les opérations ouvertes à la main ou autorisez plus de jours entre facture et paiement dans les règles.",
    targets: {
      journal_line: "Ligne comptable",
      invoice: "Facture",
      bill: "Facture fournisseur",
    },
    basis: {
      reference: "Même référence",
      iban: "Même numéro de compte bancaire",
      amount_date: "Même montant, date proche",
      fx_tolerance: "Petit écart de frais ou de change",
    },
  },
  split: {
    title: "Répartir un paiement",
    description:
      "Un seul paiement pour plusieurs factures ? Indiquez la part de chacune.",
    success: "Le paiement est rapproché",
    openAction: "Ventiler",
    allocations: "À quoi correspond cet argent ?",
    count: "Affectations",
    remaining: "Reste à répartir",
    selectTarget: "Choisir",
    nothingOpen: "Rien en attente",
    addRow: "Ajouter une facture ou un compte",
    removeRow: "Supprimer",
    confirmAction: "Enregistrer la répartition",
    documentCandidates: "Factures et dépenses ouvertes",
    types: {
      journal_line: "Écriture existante",
      invoice: "Facture client",
      bill: "Facture fournisseur",
      account: "Compte",
    },
    missing: {
      target: "Choisissez sur chaque ligne à quoi correspond l’argent.",
      amount: "Saisissez un montant sur chaque ligne.",
      rest: "Il reste {{amount}} à répartir.",
      tooMuch: "Vous avez réparti {{amount}} de trop.",
    },
  },
  import: {
    title: "Importer un relevé bancaire",
    description: "Reprenez les opérations d'un compte depuis un fichier.",
    success: "Relevé traité",
  },
  list: {
    title: "Opérations bancaires",
    description:
      "Consultez les lignes importées et associez-les aux écritures comptabilisées.",
    success: "Lignes bancaires chargées",
  },
  candidates: {
    title: "Rapprocher une opération bancaire",
    description:
      "Confirmez la proposition ou comptabilisez l'opération autrement.",
    success: "Écritures correspondantes chargées",
  },
  match: {
    title: "Confirmer le rapprochement bancaire",
    description: "Associez cette ligne bancaire à son écriture comptabilisée.",
    success: "Ligne bancaire rapprochée",
  },
  reconcile: {
    linkDocument: "Associer la facture",
    undoBooking: "Annuler l’enregistrement",
    chooseDocument: "Choisir une facture ou répartir le paiement",
    moreOptions: "Plus",
    others: "Voir les autres documents ouverts ({{count}})",
    progress: "{{done}} sur {{total}} rapprochées",
    list: "Revenir aux paiements à traiter",
    linkedEntry: "Écriture liée",
    moneyIn: "{{amount}} de {{name}} : associé à {{target}}.",
    moneyOut: "{{amount}} à {{name}} : associé à {{target}}.",
    linked: "Associé à {{target}}",
    booked: "Enregistré dans « {{target}} »",
    show: "Voir",
    open: "Ouvrir",
    openEntry: "Voir l’enregistrement",
    linkedTo: "Associée à l’écriture {{entry}}",
    undoHint:
      "Ce paiement sera de nouveau à traiter. Toute écriture créée lors de l’enregistrement sera annulée à la date du jour.",
    undoReason: "Rapproché par erreur",
    undone: "Le paiement est de nouveau à traiter.",
    linksOnly:
      "Cette écriture existe déjà. La confirmation la relie seulement, rien n’est comptabilisé deux fois.",
    undoOtherDate: "Annuler à une autre date",
    nextLine: "Opération suivante",
    allDone: "Toutes les opérations de ce compte sont rapprochées.",
    splitWhy:
      "Impossible d'associer en une seule étape. En ventilant, cette correspondance est déjà saisie ; vous ajoutez le reste.",
    suggested: "Correspondance probable",
    noSuggestionHint:
      "Rien dans vos livres ne correspond encore. De quoi s'agit-il ?",
    confirm: "Confirmer le rapprochement",
    skip: "Passer",
    otherwise: "Sans facture ni justificatif",
    backToList: "Revenir aux opérations",
    undoing: "Annulation de l’association…",
    chooseCategory:
      "Indiquez à quoi correspond le paiement pour pouvoir l’enregistrer.",
    suggestedCategory:
      "Le libellé du paiement correspond à cette catégorie. Vous pouvez la modifier.",
    bookTo: "Choisir le motif",
    book: "Enregistrer le paiement",
    private: "Privé ({{account}})",
    createDrawing: "Dépense privée ? Créer un compte dédié",
    ownerDrawings: "Prélèvements de l'exploitant",
    privateDescription: "Usage privé",
    enterKey: "Entrée",
    keys: "Touches : Entrée confirme, les flèches changent la correspondance, P passe en privé, S répartit, N passe.",
    reasons: {
      amount: "Même montant",
      date: "Date à 3 jours près",
      counterparty: "Tiers identique",
      reference: "Référence dans le libellé",
    },
  },
};
