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
      submitted: "En attente du paiement",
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
    addMandate: "Ajouter un mandat",
    notAvailableTitle: "Prélèvement indisponible",
    setupTitle: "Configuration incomplète",
    setupMessage:
      "La banque n’accepte une remise qu’avec votre ICS et votre compte bancaire.",
    rules:
      "Prévenez le client {{notice}} jours avant. Délai de la banque en jours ouvrés : {{lead}}. Un mandat devient caduc après {{months}} mois sans utilisation.",
    markReturned: "Marquer comme rejeté",
    enterCreditorId: "Saisir l’ICS",
    enterIban: "Ajouter votre compte bancaire",
    empty: "Aucune remise pour l’instant",
    emptyHint:
      "Votre client signe un mandat, vous le saisissez ici. Ensuite, une seule remise encaisse toutes ses factures échues.",
    readyFor: "À prélever le {{date}}",
    nothingReady: "Rien pour le moment",
    setupOthers:
      "L’ICS ou le compte bancaire manque. Un propriétaire ou un administrateur de la société peut les saisir.",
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
    loaded: "Mandat chargé",
    recordDescription:
      "Un mandat avec ses coordonnées bancaires, son état et tout ce qui a été prélevé.",
    change: "Modifier",
    changeTitle: "Modifier le mandat",
    signAgain: "Ajouter un nouveau mandat",
    lapsedTitle: "Ce mandat est caduc",
    lapsedHint:
      "Rien n’a été prélevé depuis trop longtemps. Demandez au client d’en signer un nouveau.",
    revokedOn: "Révoqué le {{date}}",
    nothingCollected: "Rien de prélevé pour l’instant",
    nothingCollectedHint:
      "Les factures échues du client partiront dans la prochaine remise.",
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
    download: "Télécharger le fichier",
    copy: "Copier le XML",
    copied: "Copié",
    copyFailed: "Échec de la copie",
    created: "Remise {{number}} créée",
    previewTitle: "Aperçu : aucun fichier créé",
    summary: "Factures : {{count}} · {{total}}",
    errors: {
      tooEarly:
        "La banque doit recevoir le fichier plus tôt. Première date de prélèvement possible : {{date}}.",
      noCreditorId: "Renseignez d'abord votre ICS.",
      noCompanyIban:
        "L'IBAN ou le BIC de la société manque dans les paramètres de paiement, ou il est erroné.",
      nothingToCollect: "Rien à prélever le {{date}}.",
      notFound: "Cette remise n’existe pas.",
    },
    create: "Créer une remise",
    uploadHint:
      "Téléchargez-le puis déposez-le dans votre banque en ligne. D’ici là, aucun argent ne bouge.",
    nothing: "Aucune facture ne peut être prélevée ce jour-là",
    nothingHint:
      "Le client doit avoir un mandat actif et la facture être échue à la date du prélèvement.",
    leftOut: "Non incluses : {{count}}",
    intro:
      "Choisissez le jour et les factures. La remise va à votre banque, qui prélève l’argent sur les comptes de vos clients.",
    loaded: "Remise chargée",
    recordDescription:
      "Une remise avec ses factures. Téléchargez-la pour la banque et enregistrez les rejets.",
    uploadTitle: "Ce fichier est pour votre banque",
    moneyReceived: "Argent reçu",
  },
  returned: {
    title: "Prélèvement rejeté",
    titleShort: "Rejet",
    description:
      "La banque a rejeté un prélèvement. Choisissez le motif indiqué sur le relevé.",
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
    question: "Que dit la banque ?",
    endsMandate:
      "Ce motif met fin au mandat. Le client doit en signer un nouveau.",
    pickTitle: "Quelle facture a été rejetée ?",
    pickHint:
      "Ouvrez la remise et cliquez sur « Marquer comme rejeté » à côté de la facture.",
    stillPaid:
      "La facture est encore marquée comme payée. Annulez-y le paiement pour pouvoir la prélever à nouveau.",
    reasons: {
      am04: "Provision insuffisante",
      md06: "Le client a demandé le remboursement",
      ms02: "Le client a refusé le prélèvement",
      ac04: "Compte clôturé",
      md01: "Pas de mandat valable",
      ac01: "IBAN erroné",
      ac06: "Compte bloqué",
      ac13: "Compte de particulier, exclu du B2B",
      md07: "Titulaire décédé",
      ms03: "Motif non précisé par la banque",
      sl01: "La banque du client bloque vos prélèvements",
    },
  },
  fields: {
    companyId: "Société",
    collectionDate: "Date de prélèvement",
    collectionDateHint:
      "Jour du débit (AAAA-MM-JJ). Vide : le premier jour possible.",
    datePlaceholder: "2026-12-31",
    rules: "Règles",
    creditorId: "ICS",
    creditorIdHint:
      "Code pays, clé de contrôle, code activité et identifiant national.",
    creditorIdPlaceholder: "DE98ZZZ09999999999",
    creditorIban: "Encaissé sur",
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
    reasonCodeHint: "Quatre caractères du relevé, s’il indique un autre motif.",
    reasonCodePlaceholder: "AM04",
    status: "Statut",
    invoiceNumber: "Facture",
    dueDate: "Échéance",
    amount: "Montant",
    mandateRevoked: "Mandat révoqué",
    lastCollection: "Dernier prélèvement",
    sequence: "Type de prélèvement",
    createdAt: "Créée le",
    currency: "Devise",
    returnedCount: "Rejets",
    revokedOn: "Révoqué le",
    withReturns: "Avec rejets",
    withReturnsHint:
      "Seulement les remises dont la banque a rejeté une partie.",
    collectionIdHint: "La remise qui contient la facture.",
    invoicePaid: "Facture payée",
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
    noCountry:
      "Cette société n'a pas encore de pays. Indiquez-le dans ses informations : le prélèvement fonctionne dans tous les pays SEPA.",
  },
  mandates: {
    title: "Mandats",
    description:
      "Les clients qui vous autorisent à prélever leur compte, et si leur accord est encore valable.",
    success: "Mandats chargés",
    empty: "Aucun mandat pour l’instant",
    emptyHint:
      "Faites signer le formulaire de mandat au client, puis saisissez ici la date et l’IBAN.",
  },
};
