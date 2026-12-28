import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    requisitionStatus: {
      submitted: "En attente de validation",
      approved: "Validée",
      rejected: "Refusée",
      sourcing: "Devis demandés",
      ordered: "Commandée",
      cancelled: "Annulée",
    },
    requisitionDecision: {
      approve: "Valider",
      reject: "Refuser",
      cancel: "Retirer la demande",
    },
    convertTarget: {
      order: "Bon de commande",
      rfq: "Demande de devis",
    },
    rfqStatus: {
      open: "Ouverte",
      awarded: "Attribuée",
      cancelled: "Annulée",
    },
    rfqVendorStatus: {
      invited: "Invité",
      quoted: "Devis reçu",
      declined: "A décliné",
    },
    vendorRating: {
      good: "Bon",
      watch: "À surveiller",
      atRisk: "À risque",
      noData: "Pas assez de données",
    },
  },
  tags: {
    purchasing: "achats",
    requisitions: "demandes d'achat",
    rfqs: "devis",
    performance: "évaluation des fournisseurs",
  },
  requisitions: {
    list: {
      title: "Demandes d'achat",
      titleShort: "Demandes",
      description:
        "Ce que l'équipe veut acheter, qui valide et où en est chaque demande.",
      success: "Demandes d'achat chargées",
      show: "Afficher les demandes",
      new: "Nouvelle demande",
      empty: "Aucune demande d'achat",
      emptyMessage:
        "Les demandes s'affichent ici dès que quelqu'un veut acheter quelque chose.",
      open: "Ouvrir",
    },
    create: {
      title: "Nouvelle demande d'achat",
      titleShort: "Nouvelle demande",
      description:
        "Indiquez ce dont vous avez besoin et pourquoi. Un propriétaire ou un administrateur valide avant toute commande.",
      success: "Demande envoyée",
      submit: "Envoyer pour validation",
      next: "Un propriétaire ou un administrateur va trancher.",
      what: "Ce dont vous avez besoin",
      addLine: "Ajouter un article",
      removeLine: "Retirer l'article",
    },
    detail: {
      title: "Demande d'achat",
      titleShort: "Demande",
      description:
        "Commandez chez un fournisseur ou demandez d’abord des prix à plusieurs.",
      success: "Demande d'achat chargée",
      toOrder: "Créer le bon de commande",
      toRfq: "Demander des devis",
      openOrder: "Ouvrir la commande",
      openRfq: "Ouvrir la demande de devis",
      waiting:
        "En attente d'un propriétaire ou d'un administrateur. Vous ne pouvez pas valider votre propre demande.",
    },
    decide: {
      title: "Statuer sur la demande",
      titleShort: "Décision",
      description:
        "Validez ou refusez la demande. Un refus doit être motivé pour que le demandeur sache quoi corriger.",
      success: "Décision enregistrée",
      submit: "Enregistrer la décision",
    },
    convert: {
      title: "Passer en commande",
      titleShort: "Étape suivante",
      description:
        "Commandez tout de suite chez un fournisseur, ou comparez d'abord les prix de plusieurs fournisseurs.",
      success: "Créé",
      submit: "Créer",
      orderNext:
        "Le bon de commande est un brouillon. Vérifiez-le, puis envoyez-le au fournisseur.",
      rfqNext:
        "Invitez des fournisseurs et saisissez leurs prix au fil des réponses.",
    },
  },
  rfqs: {
    list: {
      title: "Demandes de devis",
      titleShort: "Demandes de devis",
      description:
        "Demandez des prix à plusieurs fournisseurs, comparez les réponses et commandez chez le meilleur.",
      success: "Demandes de devis chargées",
      show: "Afficher les demandes de devis",
      new: "Nouvelle demande de devis",
      empty: "Aucune demande de devis",
      emptyMessage: "Créez-en une, ou partez d'une demande d'achat validée.",
      open: "Ouvrir",
    },
    create: {
      title: "Nouvelle demande de devis",
      titleShort: "Nouvelle demande de devis",
      description:
        "Listez ce que vous voulez faire chiffrer. Invitez ensuite les fournisseurs et notez chaque réponse.",
      success: "Demande de devis créée",
      submit: "Créer la demande de devis",
      next: "Invitez maintenant les fournisseurs.",
      what: "À faire chiffrer",
      addLine: "Ajouter un article",
      removeLine: "Retirer l'article",
    },
    detail: {
      title: "Demande de devis",
      titleShort: "Demande de devis",
      description:
        "Fournisseurs invités, leurs réponses et les prix article par article.",
      success: "Demande de devis chargée",
      invite: "Inviter un fournisseur",
      compare: "Voir la comparaison",
      compareAndAward: "Comparer et attribuer",
      enterQuote: "Saisir le devis",
      updateQuote: "Modifier le devis",
      noVendors:
        "Aucun fournisseur invité. Invitez-en au moins deux pour comparer les prix.",
    },
    invite: {
      title: "Inviter un fournisseur",
      titleShort: "Fournisseur",
      description:
        "Ajoute un fournisseur à la demande de devis. Envoyez-lui la liste des articles comme d'habitude.",
      success: "Fournisseur invité",
      submit: "Inviter",
    },
    quote: {
      title: "Saisir un devis",
      titleShort: "Réponse du fournisseur",
      description:
        "Saisissez les prix que le fournisseur vous a envoyés. Un nouvel enregistrement remplace la réponse précédente.",
      success: "Devis enregistré",
      submit: "Enregistrer le devis",
    },
    compare: {
      title: "Comparaison des devis",
      titleShort: "Comparaison",
      description:
        "Les devis complets et encore valables, classés par prix, délai de livraison et historique du fournisseur.",
      success: "Comparaison chargée",
      recalculate: "Recalculer",
      award: "Attribuer",
      awardTo: "Attribuer à",
      expired: "expiré",
      partial: "{{count}} articles chiffrés",
      noneComplete:
        "Aucun devis ne chiffre encore tous les articles, le classement est donc impossible.",
      empty: "Pas encore de réponse",
      emptyMessage:
        "Saisissez d'abord les devis des fournisseurs dans la demande de devis.",
      changeWeights: "Changer ce qui compte le plus",
    },
    award: {
      title: "Attribuer le devis",
      titleShort: "Attribution",
      description:
        "Crée un bon de commande en brouillon aux prix du devis et clôt la demande de devis.",
      success: "Attribué",
      submit: "Attribuer et créer la commande",
      next: "{{count}} prix enregistrés dans le tarif du fournisseur.",
    },
  },
  performance: {
    title: "Performance des fournisseurs",
    titleShort: "Évaluation fournisseurs",
    description:
      "Ponctualité, livraisons complètes, factures justes et réponses aux demandes de devis, fournisseur par fournisseur.",
    success: "Performance des fournisseurs chargée",
    show: "Afficher",
    editRules: "Règles de notation",
    empty: "Aucune activité fournisseur",
    emptyMessage:
      "Les notes apparaissent dès que des commandes ont été envoyées, reçues ou facturées sur la période.",
    rulesSummary:
      "Ponctualité {{onTime}}, complétude {{fill}}, facturation {{bill}}, devis {{response}}",
    thresholds: "À risque sous {{atRisk}}, à surveiller sous {{watch}}",
    filter: "Filtre",
  },
  rules: {
    title: "Règles de notation des fournisseurs",
    titleShort: "Règles",
    description:
      "Les pondérations fixent le poids de chaque critère. Seul leur rapport compte.",
    success: "Règles de notation enregistrées",
    submit: "Enregistrer les règles",
    supplierSection: "Note fournisseur",
    quoteSection: "Comparaison des devis",
  },
  fields: {
    companyId: "Entreprise",
    status: "Statut",
    mine: "Mes demandes uniquement",
    requisitions: "Demandes d'achat",
    requisitionNumber: "Demande",
    title: "Titre",
    titlePlaceholder:
      "ex. Ordinateurs portables pour la nouvelle équipe support",
    requestedBy: "Demandé par",
    neededBy: "Pour le",
    estimatedTotal: "Total estimé",
    result: "Résultat",
    justification: "Pourquoi c'est nécessaire",
    justificationHint: "Aide la personne qui valide à décider vite.",
    datePlaceholder: "AAAA-MM-JJ",
    suggestedVendor: "Fournisseur souhaité",
    suggestedVendorHint:
      "Facultatif. Repris quand la demande devient une commande.",
    currency: "Devise",
    currencyHint: "Vide : devise de l'entreprise.",
    lines: "Articles",
    item: "Article",
    quantity: "Quantité",
    unit: "Unité",
    estimatedUnitPrice: "Prix unitaire estimé",
    product: "Produit",
    decidedBy: "Décidé par",
    decision: "Décision",
    decisionNote: "Motif",
    decisionNoteHint: "Obligatoire en cas de refus.",
    target: "Étape suivante",
    targetHint:
      "Un bon de commande à un fournisseur, ou une demande de devis à plusieurs.",
    vendor: "Fournisseur",
    vendorConvertHint:
      "Obligatoire pour un bon de commande. Pour une demande de devis, ce fournisseur est invité.",
    responseDue: "Réponses attendues le",
    responseDueHint: "Dernier jour de réponse pour les fournisseurs.",
    documentNumber: "Numéro",
    rfqs: "Demandes de devis",
    rfqNumber: "Demande de devis",
    answers: "Réponses",
    awardedVendor: "Attribué à",
    rfqNotes: "Notes pour les fournisseurs",
    rfqNotesHint:
      "Adresse de livraison, spécifications, tout ce qui influe sur le prix.",
    vendors: "Fournisseurs",
    vendorsHint:
      "Identifiants des fournisseurs à inviter tout de suite. Vous pouvez aussi les inviter plus tard.",
    invited: "Invités",
    inviteHint: "Uniquement les fournisseurs actifs de cette entreprise.",
    quoteVendorHint: "Un fournisseur non invité est ajouté automatiquement.",
    declined: "Le fournisseur a décliné",
    declinedHint: "Cochez si le fournisseur ne fera pas de devis.",
    validUntil: "Valable jusqu'au",
    leadTimeDays: "Délai de livraison (jours)",
    leadTimeHint: "Jours entre la commande et la livraison.",
    prices: "Prix unitaires",
    pricesHint:
      "Un prix par article. Laissez vide un article que le fournisseur n'a pas chiffré.",
    quoteNotes: "Notes",
    quoteTotal: "Total",
    quotedLines: "Articles chiffrés",
    revision: "Révision",
    priceWeight: "Prix",
    leadTimeWeight: "Délai de livraison",
    performanceWeight: "Historique",
    weightHint: "Vide : règles de notation de l'entreprise.",
    weights: "Pondérations",
    rankings: "Classement",
    bestPerLine: "Meilleur prix par article",
    recommended: "Recommandé",
    score: "Note",
    unitPrice: "Prix unitaire",
    amount: "Montant",
    awardVendorHint: "Le fournisseur dont le devis l'emporte.",
    savePrices: "Enregistrer les prix dans le tarif",
    savePricesHint:
      "Les prix proposés pour les produits du catalogue deviennent les prix de ce fournisseur.",
    awardNote: "Note",
    awardNoteHint:
      "Pourquoi ce fournisseur l'emporte. Conservé dans la demande de devis.",
    pricesSaved: "Prix enregistrés",
    from: "Du",
    fromHint: "Vide : les douze derniers mois.",
    to: "Au",
    vendorFilterHint: "Vide : tous les fournisseurs ayant de l'activité.",
    series: "Par mois",
    rules: "Règles de notation",
    period: "Période",
    thresholds: "Seuils de notation",
    rating: "Évaluation",
    onTimeRate: "Dans les délais",
    fillRate: "Complètes",
    billAccuracyRate: "Factures justes",
    responseRate: "Devis répondus",
    avgLeadTimeDays: "Délai moyen (jours)",
    orders: "Commandes / livraisons",
    month: "Mois",
    deliveries: "Livraisons",
    onTimeWeight: "Poids de la ponctualité",
    fillRateWeight: "Poids des livraisons complètes",
    billAccuracyWeight: "Poids des factures justes",
    responseWeight: "Poids des réponses aux devis",
    atRiskBelow: "À risque sous la note",
    watchBelow: "À surveiller sous la note",
    quotePriceWeight: "Poids du prix",
    quoteLeadTimeWeight: "Poids du délai de livraison",
    quotePerformanceWeight: "Poids de l'historique",
    fromProducts: "Issu de vos produits",
  },
  errors: {
    validation: {
      title: "Vérifiez la saisie",
      description: "Certains champs manquent ou sont invalides.",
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
      description: "Vous n'avez pas le rôle requis dans cette entreprise.",
    },
    notFound: {
      title: "Introuvable",
      description:
        "Cette demande n'existe pas ou appartient à une autre entreprise.",
    },
    server: {
      title: "Un problème est survenu",
      description: "La modification n'a pas été enregistrée. Réessayez.",
    },
    unknown: {
      title: "Erreur inattendue",
      description: "Un incident inattendu s'est produit. Réessayez.",
    },
    unsavedChanges: {
      title: "Modifications non enregistrées",
      description: "Vous avez des modifications non enregistrées.",
    },
    conflict: {
      title: "Impossible pour l'instant",
      description:
        "L'enregistrement a changé ou n'est pas dans le bon état. Rechargez et réessayez.",
    },
    noLines: "Ajoutez au moins un article.",
    vendorInvalid:
      "Ce fournisseur n'appartient pas à l'entreprise ou est inactif.",
    productInvalid: "Un des produits n'appartient pas à l'entreprise.",
    approverOnly: "Seul un propriétaire ou un administrateur peut faire cela.",
    selfApproval:
      "Vous ne pouvez pas valider ni refuser votre propre demande. Demandez à un autre propriétaire ou administrateur.",
    notWaiting: "Cette demande n'attend plus de décision.",
    reasonRequired:
      "Indiquez un motif pour que le demandeur sache quoi changer.",
    requisitionClosed: "Cette demande est déjà clôturée.",
    notApproved: "Seules les demandes validées peuvent être commandées.",
    vendorRequired: "Choisissez un fournisseur pour le bon de commande.",
    priceMissing:
      "Aucun prix pour {{item}}. Ajoutez d'abord une estimation ou un prix fournisseur.",
    amountOutOfRange: "Le montant d'une ligne est trop élevé.",
    rfqClosed: "Cette demande de devis est clôturée.",
    lineInvalid:
      "Un prix renvoie à un article absent de cette demande de devis.",
    noPrices:
      "Saisissez au moins un prix, ou indiquez que le fournisseur a décliné.",
    quoteIncomplete:
      "Seul un fournisseur qui a chiffré tous les articles peut l'emporter.",
    rangeInvalid: "La date de début est postérieure à la date de fin.",
    weightsZero:
      "Dans chaque groupe, au moins une pondération doit être supérieure à 0.",
    thresholdOrder:
      "Le seuil « à risque » ne peut pas dépasser le seuil « à surveiller ».",
  },
};
