import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    scheme: {
      core: "CORE (particuliers et entreprises)",
      b2b: "B2B (entreprises uniquement)",
    },
    mandateStatus: {
      active: "Actif",
      revoked: "Révoqué",
      expired: "Caduc",
    },
    sequence: {
      first: "Premier prélèvement",
      recurring: "Récurrent",
    },
    itemStatus: {
      submitted: "Envoyé à la banque",
      returned: "Rejeté",
    },
    mandateAction: {
      save: "Enregistrer le mandat",
      revoke: "Révoquer le mandat",
    },
    skip: {
      noMandate: "Aucun mandat actif",
      mandateExpired: "Mandat caduc : inutilisé depuis 36 mois",
      notEur: "Pas en euros",
      preNotification:
        "Facture trop récente : le client doit être prévenu à temps",
      alreadySubmitted: "Déjà dans une remise",
      nothingOpen: "Rien à encaisser",
    },
  },
  tags: {
    directDebit: "prélèvement",
    sepa: "SEPA",
  },
  overview: {
    title: "Prélèvements",
    titleShort: "Prélèvements",
    description:
      "Encaissez les factures ouvertes des clients qui ont signé un mandat SEPA. Créez ici le fichier de remise et déposez-le à votre banque. L'encaissement est comptabilisé au rapprochement de la ligne de relevé.",
    success: "Prélèvements chargés",
    show: "Afficher",
    createCollection: "Créer une remise",
    addMandate: "Ajouter un mandat",
    settings: "ICS",
    notAvailableTitle: "Prélèvement indisponible",
    setupTitle: "Configuration incomplète",
    setupMessage:
      "Renseignez votre identifiant créancier SEPA (ICS) et votre compte bancaire (IBAN dans les paramètres de paiement) avant de créer une remise.",
    rules:
      "Prévenir le client {{notice}} jours avant, déposer à la banque {{lead}} jour ouvré avant, mandat caduc après {{months}} mois sans utilisation.",
    change: "Modifier",
    revoke: "Révoquer",
    markReturned: "Marquer comme rejeté",
    nextTitle: "{{count}} factures à prélever le {{date}}, {{total}}",
    noMandates: "Aucun mandat pour l’instant",
    openFile: "Ouvrir le fichier",
    enterCreditorId: "Saisir l’ICS",
    enterIban: "Ajouter votre compte bancaire",
  },
  mandate: {
    title: "Mandat SEPA",
    titleShort: "Mandat",
    description:
      "L'autorisation signée du client pour prélever sur son compte. Conservez le formulaire signé : la banque peut le demander.",
    success: "Mandat enregistré",
    submit: "Enregistrer le mandat",
    revokeTitle: "Révoquer le mandat",
    revokeDescription:
      "Plus aucun prélèvement sur ce mandat. Les factures ouvertes restent ouvertes.",
    revokeSubmit: "Révoquer",
    errors: {
      notFound: "Ce mandat n'existe pas.",
      pickMandate: "Choisissez le mandat à révoquer.",
      notActive: "Ce mandat n'est plus actif.",
      pickCustomer: "Choisissez le client qui a signé le mandat.",
      customerNotFound: "Ce client n'existe pas dans la société.",
      badIban:
        "L'IBAN manque ou est erroné. Saisissez-le ici ou dans la fiche contact du client.",
      badBic:
        "Le BIC n'est pas valide. Laissez vide si vous ne le connaissez pas.",
      signedInFuture: "La date de signature ne peut pas être dans le futur.",
      referenceTaken:
        "La référence unique de mandat {{reference}} est déjà utilisée. Chaque mandat a la sienne.",
      alreadyActive:
        "Ce client a déjà un mandat actif pour ce schéma. Modifiez-le ou révoquez-le.",
    },
    more: "Référence, titulaire et note",
  },
  settings: {
    title: "Identifiant créancier SEPA",
    titleShort: "ICS",
    description:
      "Votre identifiant créancier SEPA (ICS), délivré par la banque centrale ou votre banque. Il figure sur chaque remise.",
    success: "Enregistré",
    submit: "Enregistrer",
    ibanFrom:
      "Les prélèvements arrivent sur {{iban}}, selon les paramètres de paiement.",
    noIban:
      "Pas encore d'IBAN pour la société. Ajoutez-le dans les paramètres de paiement, puis créez vos remises.",
    errors: {
      badCreditorId:
        "Cet ICS n'est pas valide. Il commence par le code pays et deux chiffres de contrôle, par exemple DE98ZZZ09999999999.",
    },
  },
  collection: {
    title: "Remise de prélèvements",
    titleShort: "Remise",
    description:
      "Reprend toutes les factures ouvertes des clients avec un mandat actif, échues à la date de prélèvement. Vérifiez d'abord l'aperçu, puis désactivez-le pour créer le fichier.",
    success: "Terminé",
    submit: "Calculer",
    download: "Télécharger {{fileName}}",
    copy: "Copier le XML",
    copied: "Copié",
    copyFailed: "Échec de la copie",
    created: "Remise {{number}} créée",
    previewTitle: "Aperçu : aucun fichier créé",
    summary: "{{count}} factures, {{total}}",
    errors: {
      tooEarly:
        "La banque doit recevoir le fichier plus tôt. Première date de prélèvement possible : {{date}}.",
      noCreditorId: "Renseignez d'abord votre ICS.",
      noCompanyIban:
        "L'IBAN ou le BIC de la société manque dans les paramètres de paiement, ou il est erroné.",
      nothingToCollect: "Rien à prélever le {{date}}.",
      notFound: "Ce fichier de prélèvement n’existe pas dans l’entreprise.",
    },
    create: "Créer le fichier de prélèvement",
    uploadHint:
      "{{count}} factures, {{total}}. Téléchargez le fichier puis déposez-le dans votre banque en ligne.",
    nothing: "Aucune facture ne peut être prélevée ce jour-là",
    nothingHint:
      "Le client doit avoir un mandat actif et la facture être échue à la date du prélèvement.",
    leftOut: "Non incluses : {{count}}",
    intro:
      "Choisissez le jour et les factures. Le fichier va à votre banque, qui prélève l’argent sur les comptes de vos clients.",
  },
  returned: {
    title: "Prélèvement rejeté",
    titleShort: "Rejet",
    description:
      "La banque a rejeté un prélèvement. Saisissez le code motif du relevé : la facture redevient ouverte, et un compte clôturé ou un mandat absent met fin au mandat.",
    success: "Rejet enregistré",
    submit: "Enregistrer le rejet",
    done: "Rejet de {{invoice}} enregistré",
    mandateRevoked:
      "Le mandat a été révoqué : demandez de nouvelles coordonnées bancaires au client.",
    invoiceOpenAgain: "La facture pourra partir dans la prochaine remise.",
    revokeReason: "Rejeté par la banque ({{code}})",
    errors: {
      notFound: "Cette ligne de remise n'existe pas.",
      alreadyReturned: "Ce prélèvement est déjà marqué comme rejeté.",
    },
  },
  fields: {
    companyId: "Société",
    collectionDate: "Date de prélèvement",
    collectionDateHint:
      "Jour du débit (AAAA-MM-JJ). Vide : le premier jour possible.",
    datePlaceholder: "2026-12-31",
    profile: "Règles",
    rules: "Règles",
    creditorId: "ICS",
    creditorIdHint:
      "Code pays, clé de contrôle, code activité et identifiant national.",
    creditorIdPlaceholder: "DE98ZZZ09999999999",
    creditorIban: "Encaissé sur",
    mandates: "Mandats",
    candidates: "Factures à cette date",
    collections: "Remises",
    items: "Factures prélevées",
    action: "Action",
    mandateId: "Mandat",
    mandateIdHint: "Vide : un nouveau mandat est créé.",
    partnerId: "Client",
    partnerIdHint: "Le contact qui a signé le mandat.",
    scheme: "Schéma",
    schemeHint:
      "CORE convient à tous. B2B réservé aux entreprises, sans droit au remboursement.",
    reference: "Référence unique de mandat (RUM)",
    referenceHint:
      "Imprimée sur le formulaire signé. Vide : une référence est créée.",
    signedOn: "Signé le",
    signedOnHint: "Date du formulaire signé (AAAA-MM-JJ). Vide : aujourd'hui.",
    iban: "IBAN",
    ibanHint: "Vide : l'IBAN de la fiche contact du client.",
    bic: "BIC",
    debtorName: "Titulaire du compte",
    debtorNameHint: "Vide : le nom du client.",
    revokeReason: "Motif",
    note: "Note",
    mandate: "Mandat",
    excludeInvoices: "Exclure",
    excludeInvoicesHint:
      "Numéros de facture à exclure, séparés par des virgules.",
    preview: "Aperçu seulement",
    previewHint: "Affiche les factures sans créer le fichier.",
    collectionNumber: "Remise",
    total: "Total",
    itemCount: "Factures",
    included: "Dans le fichier",
    skipped: "Exclues",
    fileName: "Fichier",
    sha256: "SHA-256",
    content: "XML",
    itemId: "Ligne de remise",
    itemIdHint: "La facture prélevée que la banque a rejetée.",
    reasonCode: "Code motif",
    reasonCodeHint:
      "Quatre caractères du relevé bancaire, par exemple AM04 (provision insuffisante) ou MD01 (pas de mandat).",
    reasonCodePlaceholder: "AM04",
    status: "Statut",
    invoiceNumber: "Facture",
    invoiceDate: "Date de facture",
    dueDate: "Échéance",
    amount: "Montant",
    mandateRevoked: "Mandat révoqué",
    lastCollection: "Dernier prélèvement",
    sequence: "Type de prélèvement",
    existingCollectionId: "Prélèvement précédent",
    existingCollectionIdHint:
      "Renvoie le fichier enregistré de ce prélèvement au lieu d’en créer un nouveau.",
  },
  errors: {
    validation: {
      title: "Vérifiez votre saisie",
      description: "Certains champs sont manquants ou invalides.",
    },
    network: {
      title: "Erreur réseau",
      description: "Le serveur est injoignable. Réessayez.",
    },
    unauthorized: {
      title: "Connexion requise",
      description: "Connectez-vous pour continuer.",
    },
    forbidden: {
      title: "Accès refusé",
      description:
        "Les prélèvements demandent un rôle comptable, administrateur ou propriétaire dans cette société.",
    },
    notFound: {
      title: "Introuvable",
      description: "Cette société n'existe pas.",
    },
    server: {
      title: "Un problème est survenu",
      description: "Rien n'a été enregistré. Réessayez.",
    },
    unknown: {
      title: "Erreur inattendue",
      description: "Un incident inattendu s'est produit. Réessayez.",
    },
    unsavedChanges: {
      title: "Modifications non enregistrées",
      description: "Certaines modifications ne sont pas encore enregistrées.",
    },
    conflict: {
      title: "Impossible pour le moment",
      description: "L'enregistrement a changé. Rechargez et réessayez.",
    },
    notAvailable:
      "Le prélèvement SEPA n'est pas disponible pour les sociétés situées en {{country}}. Il faut une société dans un pays SEPA et des factures en euros.",
  },
};
