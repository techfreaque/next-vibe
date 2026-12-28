import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    intercompany: "Intragroupe",
  },
  fields: {
    companyId: "Société",
    partnerCompanyId: "Société liée",
    partnerCompanyIdHint: "Une autre société du même propriétaire.",
    receivableAccountId: "Créance sur la société liée",
    receivableAccountIdHint:
      "Compte d'actif pour ce que la société liée doit à cette société.",
    payableAccountId: "Dette envers la société liée",
    payableAccountIdHint:
      "Compte de passif pour ce que cette société doit à la société liée. Peut être le même compte courant.",
    currency: "Devise",
    date: "Date",
    datePlaceholder: "AAAA-MM-JJ",
    amount: "Montant",
    description: "Libellé",
    offsetAccountId: "Contrepartie (cette société)",
    partnerOffsetAccountId: "Contrepartie (société liée)",
    transactionId: "Écriture intragroupe",
    from: "Du",
    asOf: "Au",
  },
  links: {
    title: "Sociétés liées",
    titleShort: "Sociétés liées",
    description:
      "Associez à chaque autre société du même propriétaire un compte de créance et un compte de dette. Une écriture entre deux sociétés exige l'association des deux côtés.",
    success: "Sociétés chargées",
    partners: "Sociétés liées",
    show: "Voir les sociétés",
    empty: "Aucune autre société de ce propriétaire",
    emptyHint:
      "La comptabilité intragroupe exige au moins deux sociétés du même propriétaire dont vous êtes membre.",
    state: "État",
    notMapped: "Non associée",
    ready: "Prête",
    partnerMissing: "Côté société liée manquant",
    edit: "Associer les comptes",
  },
  linkSave: {
    title: "Associer une société liée",
    titleShort: "Association",
    description:
      "Choisissez les comptes du plan comptable de cette société qui portent le solde avec la société liée.",
    success: "Association enregistrée",
    submit: "Enregistrer l'association",
  },
  post: {
    title: "Écriture intragroupe",
    titleShort: "Nouvelle écriture intragroupe",
    description:
      "Comptabilise les deux sociétés en une fois : cette société enregistre une créance, la société liée une dette. Les deux écritures passent, ou aucune.",
    success: "Les deux sociétés sont comptabilisées",
    submit: "Comptabiliser les deux",
    companyHint: "La société qui facture ou prête.",
    partnerHint: "La société qui doit le montant.",
    amountHint: "Montant positif dans la devise de l'écriture.",
    currencyHint: "Vide signifie la devise de cette société.",
    descriptionHint: "Apparaît sur les deux écritures.",
    offsetHint: "Compte de produits, de banque ou autre de cette société.",
    partnerOffsetHint:
      "Compte de charges, de banque ou autre de la société liée.",
    companyEntry: "Écriture dans cette société",
    partnerEntry: "Écriture dans la société liée",
    entryDescription: "Intragroupe {{partner}} : {{text}}",
    sectionCompanies: "Sociétés",
    sectionAmount: "Montant",
    sectionAccounts: "Contreparties",
  },
  list: {
    title: "Écritures intragroupe",
    titleShort: "Écritures intragroupe",
    description:
      "Toutes les écritures miroir de cette société avec ses sociétés liées, les plus récentes d'abord.",
    success: "Écritures chargées",
    transactions: "Écritures",
    show: "Voir les écritures",
    empty: "Pas encore d'écriture intragroupe",
    emptyHint: "Créez-en une via « Nouvelle écriture intragroupe ».",
    direction: {
      receivable: "Créance",
      payable: "Dette",
    },
    directionLabel: "Sens",
    entry: "Écriture",
    reversed: "Extournée",
    otherCompany: "Autre société",
  },
  reverse: {
    title: "Extourner une écriture intragroupe",
    titleShort: "Extourner",
    description:
      "Extourne les deux écritures d'une opération miroir en une seule étape.",
    success: "Les deux écritures sont extournées",
    submit: "Extourner les deux",
    dateHint:
      "Vide signifie aujourd'hui. Doit tomber dans une période ouverte des deux sociétés.",
    entryDescription: "Extourne : {{text}}",
    which: "Écriture",
    choose: "Choisir une écriture",
    noneTitle: "Rien à annuler",
    noneBody:
      "Cette société n’a aucune écriture ouverte avec une autre de vos sociétés.",
  },
  elimination: {
    title: "Élimination intragroupe",
    titleShort: "Élimination",
    description:
      "Pour la consolidation : vérifie que chaque paire de sociétés voit le même solde et liste les écritures qui éliminent soldes, produits et charges intragroupe.",
    success: "Élimination prête",
    show: "Voir l'élimination",
    companyHint:
      "N'importe quelle société du groupe. Toutes les sociétés du même propriétaire que vous pouvez ouvrir sont incluses.",
    fromHint:
      "Début de la période pour produits et charges. Vide signifie le 1er janvier.",
    asOfHint: "Date des soldes. Vide signifie aujourd'hui.",
    companies: "Sociétés",
    hiddenCompanies: "Sociétés sans accès",
    pairs: "Soldes par paire de sociétés",
    balanceLines: "Éliminer les soldes",
    resultLines: "Éliminer produits et charges",
    openDifferences: "Écarts ouverts",
    noLines: "Rien à éliminer",
    noLinesHint: "Aucun montant intragroupe sur cette période.",
    debit: "Débit",
    credit: "Crédit",
    account: "Compte",
    differences: "{{count}} paires de sociétés ne concordent pas",
    allMatched: "Toutes les paires de sociétés concordent",
    scope: "{{count}} sociétés, du {{from}} au {{asOf}}",
    hidden:
      "Sociétés de ce propriétaire exclues, car vous n'en êtes pas membre : {{count}}",
    noPairs: "Aucune paire associée",
    noPairsHint: "Associez d'abord les sociétés liées.",
    pair: "Sociétés",
    companyView: "Première société",
    partnerView: "Seconde société",
    difference: "Écart",
    status: {
      matched: "Concorde",
      mismatch: "Écart",
      linkMissing: "Un côté non associé",
      currency: "Devises différentes",
    },
  },
  errors: {
    validation: {
      title: "Vérifiez votre saisie",
      description: "Des champs manquent ou sont invalides.",
    },
    network: {
      title: "Problème de connexion",
      description: "La requête n'a pas atteint le serveur. Réessayez.",
    },
    unauthorized: {
      title: "Connexion requise",
      description: "Connectez-vous pour utiliser la comptabilité intragroupe.",
    },
    forbidden: {
      title: "Non autorisé",
      description: "Vous n'êtes pas membre de cette société.",
    },
    notFound: {
      title: "Introuvable",
      description: "Cette écriture intragroupe n'existe pas.",
    },
    server: {
      title: "Échec intragroupe",
      description: "La demande n'a pas abouti. Réessayez.",
    },
    unknown: {
      title: "Une erreur est survenue",
      description: "Erreur inattendue. Réessayez.",
    },
    unsavedChanges: {
      title: "Modifications non enregistrées",
      description: "Enregistrez ou annulez d'abord vos modifications.",
    },
    conflict: {
      title: "Modifié entre-temps",
      description: "Quelqu'un d'autre a modifié ceci. Rechargez et réessayez.",
    },
    partnerNotInGroup:
      "La société liée doit être une autre société du même propriétaire dont vous êtes membre.",
    accountNotInCompany:
      "Les deux comptes doivent être des comptes actifs et mouvementables de cette société.",
    receivableNotAsset: "Le compte de créance doit être un compte d'actif.",
    payableNotBalance:
      "Le compte de dette doit être un compte de passif ou d'actif.",
    bookBoth:
      "Il vous faut les droits propriétaire, admin ou comptable dans les deux sociétés.",
    linkMissing: "Associez d'abord les comptes intragroupe dans {{company}}.",
    offsetNotInCompany:
      "La contrepartie doit être un compte actif et mouvementable de {{company}}.",
    noOpenPeriod: "{{company}} n'a pas de période ouverte pour le {{date}}.",
    noOpenPeriodPlain:
      "Une des sociétés n'a pas de période ouverte pour le {{date}}.",
    postFailed:
      "Les écritures n'ont pas pu être passées. Vérifiez les comptes et le taux de change.",
    alreadyReversed: "Cette écriture est déjà extournée.",
    fromAfterAsOf: "La date de début ne peut pas suivre la date des soldes.",
  },
};
