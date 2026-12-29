import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    compliance: "conformité",
    contacts: "contacts",
    verification: "vérification",
  },
  enums: {
    checkKind: {
      vies: "Numéro de TVA UE (VIES)",
      vatRegistration: "Statut d'assujetti à la TVA",
      bankAccount: "Compte bancaire publié",
      legalEntity: "Registre des entreprises",
      financialStatements: "Comptes annuels déposés",
      taxDebtor: "Liste des débiteurs fiscaux",
      insolvency: "Registre des insolvabilités",
    },
    status: {
      verified: "Vérifié",
      notRegistered: "Non enregistré",
      warning: "Alerte",
      unavailable: "Vérification indisponible",
      notConfigured: "Indisponible pour ce pays",
      missingIdentifier: "Identifiant manquant",
    },
    provider: {
      euVies: "VIES (UE)",
      czAdis: "Registre TVA tchèque (ADIS)",
      czAres: "Registre des entreprises tchèque (ARES)",
      czIsir: "Registre des insolvabilités tchèque (ISIR)",
      skRpo: "Registre des personnes morales slovaque (RPO)",
      skRuz: "Registre des comptes annuels slovaque (RÚZ)",
      skFsDebtors:
        "Liste des débiteurs fiscaux slovaque (administration fiscale)",
      none: "Aucune source",
    },
    notConfiguredReason: {
      country:
        "Aucun registre public gratuit n'est encore connecté pour ce pays.",
      keyRequired:
        "Le registre exige une clé d'accès enregistrée, qui n'est pas configurée.",
      noFreeSource:
        "Ce pays n'a pas de registre public gratuit pour cette vérification.",
    },
  },
  fields: {
    companyId: "Entreprise",
    partnerId: "Contact",
    checkKinds: "Vérifications",
    checkKind: "Vérification",
    status: "Résultat",
    provider: "Registre",
    subject: "Identifiant vérifié",
    checkedAt: "Vérifié le",
    sourceDate: "Données du registre au",
    partnerName: "Contact",
    country: "Pays",
    results: "Résultats",
    checked: "Vérifications lancées",
    stored: "Résultats enregistrés",
    vendorsOnly: "Fournisseurs uniquement",
    olderThanDays: "Revérifier les résultats de plus de (jours)",
    limit: "Contacts par passage",
    partnersChecked: "Contacts vérifiés",
    partnersRemaining: "Contacts restant à vérifier",
    onlyLatest: "Dernier résultat uniquement",
    stale: "À revérifier",
    total: "Total",
    items: "Résultats de vérification",
    warnings: "Alertes",
    finding: "Anomalie",
  },
  placeholders: {
    olderThanDays: "30",
    limit: "20",
  },
  details: {
    registryName: "Nom au registre",
    registryAddress: "Adresse au registre",
    registeredSince: "Immatriculé depuis",
    terminatedOn: "Radié le",
    legalForm: "Forme juridique",
    nameMatches: "Le nom correspond au contact",
    unreliablePayer: "Assujetti TVA non fiable",
    publishedIbans: "Comptes bancaires publiés",
    partnerIban: "Compte bancaire du contact",
    debtAmount: "Dette fiscale listée",
    lastStatementPeriodEnd: "Derniers comptes pour l'exercice clos le",
    lastStatementFiledOn: "Déposés le",
    statementCount: "Comptes déposés",
    proceedings: "Procédures d'insolvabilité",
    activeProceedings: "Procédures en cours",
    consultationNumber: "Numéro de consultation VIES",
    errorCode: "Réponse du registre",
    unreadableResponse:
      "Nous n’avons pas pu lire la réponse du registre. Vérifiez à nouveau ce contact.",
    attribution: "Source et licence",
    notConfiguredReason: "Pourquoi aucune vérification n'a eu lieu",
    yes: "Oui",
    no: "Non",
    none: "Aucun",
  },
  warnings: {
    unpublishedIban:
      "Le compte bancaire de ce contact ne figure pas sur la liste publiée. En le payant, vous pouvez devoir la TVA du fournisseur.",
    unreliablePayer:
      "L'administration fiscale classe ce fournisseur comme assujetti TVA non fiable.",
    terminated: "Selon le registre, cette entreprise est radiée.",
    debtorListed:
      "Ce contact figure sur la liste publiée des débiteurs fiscaux.",
    activeInsolvency:
      "Le registre des insolvabilités montre une procédure en cours.",
    noRecentStatement: "Aucun compte annuel déposé depuis deux ans.",
    nameMismatch:
      "Le nom au registre diffère du nom du contact. Vérifiez qu'il s'agit de la bonne entreprise.",
  },
  check: {
    title: "Vérifier un contact dans les registres publics",
    titleShort: "Vérifier le contact",
    description:
      "Contrôle un client ou un fournisseur dans les registres publics gratuits de son pays : numéro de TVA UE, statut TVA, comptes bancaires publiés, registre des entreprises, comptes déposés, débiteurs fiscaux et insolvabilité. Chaque résultat est enregistré avec sa date.",
    success: "Contact vérifié",
    action: "Lancer les vérifications",
    empty: "Aucune vérification lancée pour l'instant.",
  },
  list: {
    title: "Vérification des contacts",
    titleShort: "Résultats de vérification",
    description:
      "Derniers résultats des registres publics pour vos clients et fournisseurs, alertes en tête.",
    success: "Résultats chargés",
    empty: "Aucun contact vérifié pour l'instant",
    emptyHint:
      "Vérifiez un client ou un fournisseur dans les registres publics de son pays.",
    recheckAction: "Revérifier les fournisseurs",
    verifyAction: "Vérifier un contact",
  },
  record: {
    title: "Contact dans les registres",
    description: "La dernière réponse de chaque registre public.",
    openContact: "Ouvrir le contact",
    checkAgain: "Revérifier",
  },
  recheck: {
    title: "Revérifier les fournisseurs dans les registres publics",
    titleShort: "Revérifier les fournisseurs",
    description:
      "Relance les vérifications des contacts dont le dernier résultat manque ou dépasse la limite. À faire avant chaque campagne de paiement.",
    success: "Revérification terminée",
    action: "Revérifier maintenant",
  },
  errors: {
    validation: {
      title: "Saisie invalide",
      description: "Vérifiez les champs et réessayez.",
    },
    unauthorized: {
      title: "Non connecté",
      description: "Connectez-vous pour vérifier des contacts.",
    },
    forbidden: {
      title: "Accès refusé",
      description: "Vous n'avez pas accès aux contacts de cette entreprise.",
    },
    notFound: {
      title: "Introuvable",
      description: "Le contact est introuvable.",
    },
    conflict: {
      title: "Conflit",
      description:
        "Les données ont changé entre-temps. Rechargez et réessayez.",
    },
    network: {
      title: "Erreur réseau",
      description: "Le serveur est injoignable. Réessayez.",
    },
    server: {
      title: "Erreur serveur",
      description: "La vérification a échoué de façon inattendue.",
    },
    unknown: {
      title: "Erreur inattendue",
      description: "Une erreur inattendue s'est produite.",
    },
    unsavedChanges: {
      title: "Modifications non enregistrées",
      description: "Enregistrez ou annulez vos modifications avant de quitter.",
    },
    partnerNotFound: "Ce contact est introuvable dans cette entreprise.",
  },
};
