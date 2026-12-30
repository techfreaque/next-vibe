import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tag: "Balance d'ouverture",
  title: "Balance d'ouverture",
  description:
    "Reprenez les soldes et les factures non soldées de votre ancien logiciel. Une seule écriture d'ouverture à la date de démarrage, des pièces ouvertes prêtes à être réglées.",
  bank: {
    title: "Saisir le solde de départ en banque",
    help: "Indique l’argent que tu as déjà versé sur le compte de ton entreprise. Si tu reprends une comptabilité existante, utilise l’import complet.",
    account: "Compte bancaire",
    funding: "D’où vient l’argent ?",
    fundingHelp:
      "Choisis selon que tu as promis cette somme à la création de ton entreprise ou que tu as versé de l’argent en plus.",
    foundingMoney:
      "Somme promise à la création de ton entreprise ({{account}})",
    additionalMoney: "Argent personnel versé en plus ({{account}})",
    ownerFunds: "Argent personnel versé ({{account}})",
    chooseFunding: "Choisis le type d’apport",
    chooseAccount: "Choisis ton compte bancaire",
    amount: "Montant en banque",
    amountError: "Saisis un montant supérieur à zéro, par exemple 125,50.",
    date: "Solde au",
    dateError: "Indique la date à laquelle ce montant était en banque.",
    save: "Enregistrer le solde de départ",
    saved: "Solde bancaire enregistré : {{amount}}",
    next: "Indique maintenant les articles que tu as déjà en stock, puis crée ta première facture.",
    stock: "Saisir le stock",
    loadError: "Impossible de charger les comptes bancaires",
    retry: "Réessayer",
    unavailable: "Le compte bancaire reste à préparer",
    unavailableHint:
      "Prépare d’abord ta comptabilité. Tu pourras ensuite saisir le montant en banque.",
    fullImport: "Importer les soldes et les factures impayées",
  },
  previewTitle: "Contrôler la balance d'ouverture",
  previewDescription:
    "Rapproche la balance générale et les pièces non soldées de votre plan comptable. Aucun enregistrement.",
  applyTitle: "Comptabiliser les à-nouveaux",
  applyDescription:
    "Passe l'écriture d'ouverture et crée en une fois les factures clients et fournisseurs non soldées.",
  reverseTitle: "Contre-passer les à-nouveaux",
  reverseDescription:
    "Contre-passe l'écriture d'ouverture et annule les factures reprises. Possible uniquement tant qu'aucune n'a reçu de règlement.",
  company: "Société",
  goLiveDate: "Date de démarrage",
  goLiveHelp:
    "Premier jour de saisie dans ce logiciel. La balance générale reprend les soldes à la clôture de la veille.",
  trialBalance: "Balance générale",
  trialBalanceHelp:
    "Une ligne par compte : accountCode, debit, credit. CSV séparé par virgule, point-virgule ou tabulation, ou tableau JSON.",
  openItems: "Factures clients et fournisseurs non soldées",
  openItemsHelp:
    "Factures clients et fournisseurs impayées la veille du démarrage. Laissez vide s'il n'y en a pas.",
  acceptDifference: "Accepter un écart de rapprochement",
  acceptDifferenceHelp:
    "Comptabiliser malgré un total des pièces ouvertes différent du solde clients ou fournisseurs.",
  differenceReason: "Motif de l'écart",
  confirmed: "J'ai vérifié l'aperçu",
  confirm: "Comptabiliser les à-nouveaux",
  check: "Contrôler",
  cancel: "Annuler",
  file: "Charger un fichier",
  editor: {
    manual: "Saisir les soldes",
    paste: "Coller ou importer un fichier",
    help: "Saisissez le solde de chaque compte à la veille du démarrage. Banque, créances clients et autres actifs vont en général au Débit ; emprunts, dettes fournisseurs et capitaux propres au Crédit. Les deux colonnes doivent donner le même total.",
    account: "Compte",
    chooseAccount: "Choisir un compte",
    noAccounts:
      "Aucun compte mouvementable pour l'instant. Configurez d'abord votre plan comptable.",
    addRow: "Ajouter un compte",
    remove: "Supprimer la ligne",
    balanced: "Débit et crédit sont équilibrés",
  },
  template: {
    title: "Format du fichier",
    help: "Séparateur décimal . ou , sans séparateur de milliers. Dates au format YYYY-MM-DD. Conservez les noms de colonnes en anglais.",
    trialBalance: "Télécharger le modèle de balance",
    openItems: "Télécharger le modèle de pièces ouvertes",
  },
  preview: {
    label: "Résultat du contrôle",
    ready: "Prêt à comptabiliser",
    notReady: "Corrigez les anomalies ci-dessous avant de comptabiliser",
    alreadyApplied:
      "Cet import est déjà comptabilisé à l'identique. Une nouvelle validation renvoie l'import existant.",
    accounts: "Comptes",
    items: "Pièces ouvertes",
    totals: "Totaux",
    debit: "Débit",
    credit: "Crédit",
    difference: "Écart",
    accountCode: "Compte",
    accountName: "Libellé",
    type: "Type",
    partner: "Tiers",
    partnerMatched: "Rattaché à un contact existant",
    partnerNew: "Aucun contact correspondant : le nom figure sur la pièce",
    documentNumber: "N°",
    issueDate: "Émise le",
    dueDate: "Échéance",
    openAmount: "Restant dû",
    functionalAmount: "En devise de la société",
    exchangeRate: "Taux",
    receivable: "Créances clients",
    payable: "Dettes fournisseurs",
    ledger: "Balance générale",
    itemsTotal: "Pièces ouvertes",
    row: "Ligne",
    importKey: "Clé d'import",
  },
  itemType: {
    INVOICE: "Facture client",
    BILL: "Facture fournisseur",
  },
  receipt: {
    label: "À-nouveaux comptabilisés",
    help: "L'écriture d'ouverture est passée. Les pièces ouvertes se règlent, se lettrent et se relancent comme toute autre pièce.",
    entry: "Écriture d'ouverture",
    invoices: "Factures clients",
    bills: "Factures fournisseurs",
    alreadyApplied: "Déjà comptabilisé : voici l'import existant.",
  },
  imports: {
    label: "Imports",
    empty: "Aucune balance d'ouverture comptabilisée pour cette société.",
    goLive: "Date de démarrage",
    entry: "Écriture d'ouverture",
    reversal: "Écriture de contre-passation",
    documents: "Pièces",
    debitTotal: "Total débit",
    reason: "Écart accepté",
  },
  status: {
    posted: "Comptabilisé",
    reversed: "Contre-passé",
  },
  result: {
    label: "Contre-passation",
    help: "L'écriture d'ouverture est contre-passée et les pièces reprises sont annulées. Vous pouvez relancer l'import.",
    entry: "Écriture de contre-passation",
    voidedInvoices: "Factures annulées",
    removedBills: "Factures fournisseurs annulées",
  },
  importId: "Import",
  reverseConfirm: "Contre-passer cet import",
  reverseWarning:
    "L'écriture d'ouverture sera contre-passée et toutes les factures reprises seront annulées.",
  issues: {
    amount:
      "Montant invalide : saisissez un nombre positif ou nul avec deux décimales au plus.",
    unknownAccount: "Ce numéro de compte n'existe pas dans le plan comptable.",
    notPostable:
      "Compte de regroupement ou inactif. Imputez sur un compte mouvementable.",
    emptyTrialBalance:
      "La balance doit comporter au moins deux comptes soldés.",
    unbalanced: "Le total des débits ne correspond pas au total des crédits.",
    itemType: "Le type doit être INVOICE ou BILL.",
    itemFields: "Le nom du tiers et le numéro de pièce sont obligatoires.",
    itemDate:
      "La date d'émission doit être valide et antérieure à la date de démarrage. L'échéance doit être valide ou vide.",
    itemCurrency: "Devise non prise en charge.",
    itemRate:
      "Aucun taux de change pour cette devise à la veille du démarrage. Ajoutez une colonne exchangeRate.",
    itemDuplicate: "Cette pièce figure deux fois dans le fichier.",
    itemAccount:
      "L'accountCode n'est pas un compte clients (factures) ou fournisseurs (factures d'achat) mouvementable.",
    itemAccountRequired:
      "La balance répartit les créances ou les dettes fournisseurs sur plusieurs comptes. Ajoutez une colonne accountCode et indiquez le compte de chaque pièce.",
    itemExists: "Une pièce portant ce numéro existe déjà dans la société.",
    receivableMismatch:
      "Le total des factures clients non soldées ne correspond pas au solde clients de la balance.",
    payableMismatch:
      "Le total des factures fournisseurs non soldées ne correspond pas au solde fournisseurs de la balance.",
    reasonRequired: "Indiquez le motif de l'écart accepté.",
    noReceivableAccount:
      "Le plan comptable ne contient aucun compte clients mouvementable.",
    noPayableAccount:
      "Le plan comptable ne contient aucun compte fournisseurs mouvementable.",
    noOpenPeriod:
      "Aucune période comptable ouverte à la date de démarrage. Ouvrez-en une d'abord.",
    alreadyImported:
      "Les à-nouveaux de cette société sont déjà comptabilisés. Contre-passez d'abord cet import.",
  },
  errors: {
    validation: "Vérifiez les champs signalés.",
    format:
      "Lecture du tableau impossible. Vérifiez la ligne d'en-tête et les séparateurs.",
    forbidden:
      "Seuls les propriétaires, administrateurs et comptables de la société peuvent comptabiliser les à-nouveaux.",
    notFound: "Cet import de balance d'ouverture est introuvable.",
    conflict:
      "La balance d'ouverture a été modifiée entre-temps. Relancez le contrôle.",
    server: "Traitement de la balance d'ouverture impossible. Réessayez.",
    confirm: "Confirmez que vous avez vérifié l'aperçu.",
    notReady:
      "L'import comporte encore des anomalies. Relancez le contrôle et corrigez-les.",
    posting:
      "Impossible de passer l'écriture. Vérifiez les comptes et la période comptable.",
    alreadyReversed: "Cet import est déjà contre-passé.",
    hasPayments:
      "Au moins une pièce reprise a reçu un règlement ou un avoir. Annulez-les d'abord.",
    unsaved: "Vous avez des modifications non enregistrées.",
  },
};
