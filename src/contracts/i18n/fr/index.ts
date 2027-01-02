import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    profitabilityContracts: "Bénéfice par contrat",
    profitabilityMargin: "Marge sur contrats",
    profitabilityCost: "Coût des contrats",
    profitabilityRevenue: "Revenus des contrats",
    priceCheckDifferences: "Factures qui s'écartent du contrat",
    priceCheckAudit: "État des prix contractuels",
  },
  figures: {
    title: "Données des contrats",
    monthlyOutgoingCosts: "Coûts fournisseurs mensuels",
    monthlyScope:
      "Les totaux portent sur toute ton entreprise. La recherche et les filtres ne les modifient pas.",
    description:
      "Engagements mensuels envers les fournisseurs dans la devise du contrat. Les contrats actifs et les brouillons sont séparés. Les contrats terminés sont exclus.",
    active: "Contrats actifs",
    draft: "Brouillons de contrats",
    activeMissing: "Contrats actifs sans montant",
    draftMissing: "Brouillons sans montant",
    range: "Période",
  },
  enums: {
    kind: {
      customer: "Contrat client",
      vendor: "Contrat fournisseur",
    },
    status: {
      draft: "Brouillon",
      active: "En vigueur",
      expired: "Expiré",
      terminated: "Résilié",
    },
    action: {
      activate: "Signer et activer",
      renew: "Renouveler",
      terminate: "Résilier",
    },
    milestoneStatus: {
      open: "Ouvert",
      done: "Terminé",
      invoiced: "Facturé",
      cancelled: "Annulé",
    },
    milestoneAction: {
      complete: "Marquer comme terminé",
      invoice: "Créer la facture",
      cancel: "Annuler",
      reopen: "Rouvrir",
    },
    documentType: {
      invoice: "Facture",
      bill: "Facture fournisseur",
    },
    documentState: {
      draft: "Brouillon",
      open: "Ouverte",
      paid: "Payée",
      disputed: "Contestée",
      cancelled: "Annulée",
    },
    expiry: {
      openEnded: "Durée indéterminée",
      running: "En cours",
      actNow: "À décider maintenant",
      noticePassed: "Date limite de préavis dépassée",
      ended: "Terminé",
    },
    deviation: {
      above: "Au-dessus du prix contractuel",
      below: "En dessous du prix contractuel",
      notInContract: "Absent du contrat",
    },
  },
  tags: {
    contracts: "contrats",
  },
  revisions: {
    created: "Brouillon de contrat créé",
    activated: "Signé et activé",
    termsChanged: "Conditions ou prix modifiés",
    renewed: "Renouvelé",
    autoRenewed: "Renouvelé par tacite reconduction",
    expired: "Expiré",
    terminated: "Résilié",
  },
  fields: {
    monthlyAmount: "Montant par mois",
    search: "Rechercher des contrats",
    companyId: "Entreprise",
    kind: "Type",
    status: "Statut",
    needsAction: "Seulement les contrats qui demandent une décision",
    needsActionHint:
      "Date limite de préavis dans la période de rappel ou déjà dépassée.",
    contracts: "Contrats",
    contractNumber: "Numéro",
    title: "Intitulé",
    titlePlaceholder: "ex. Hébergement et support 2027",
    partner: "Client ou fournisseur",
    partnerHint: "Le contact avec qui ce contrat est conclu.",
    project: "Projet",
    projectHint:
      "Facultatif. Ses heures, coûts et factures sont rattachés à ce contrat.",
    startDate: "Date de début",
    endDate: "Date de fin",
    endDateHint: "Laissez vide pour un contrat à durée indéterminée.",
    openEnded: "Durée indéterminée",
    datePlaceholder: "YYYY-MM-DD",
    noticeDays: "Préavis (jours)",
    noticeDaysHint:
      "Nombre de jours avant l'échéance où la résiliation doit au plus tard être notifiée.",
    noticeDeadline: "Date limite de préavis",
    reminderDays: "Me prévenir (jours avant la date limite)",
    reminderDaysHint:
      "Les propriétaires et administrateurs reçoivent une notification ce nombre de jours avant la date limite de préavis.",
    autoRenew: "Tacite reconduction",
    autoRenewHint:
      "Sans résiliation dans les délais, le contrat repart pour une nouvelle période.",
    renewalMonths: "Durée de reconduction (mois)",
    currency: "Devise",
    currencyHint: "Vide = devise de l'entreprise.",
    totalValue: "Montant du contrat",
    totalValueHint: "Montant total convenu sur toute la durée, s'il y en a un.",
    tolerance: "Tolérance de prix (%)",
    toleranceHint:
      "Les prix facturés qui restent dans cette marge autour du prix convenu ne sont pas signalés.",
    terms: "Conditions",
    termsHint:
      "Clauses clés : périmètre, niveaux de service, conditions de paiement.",
    prices: "Prix convenus",
    item: "Article",
    unit: "Unité",
    unitPrice: "Prix unitaire",
    product: "Produit",
    milestones: "Jalons",
    milestoneTitle: "Jalon",
    dueDate: "Échéance",
    amount: "Montant",
    amountHint: "Montant HT facturé une fois le jalon atteint.",
    documents: "Factures clients et fournisseurs",
    revisions: "Historique",
    expiry: "Échéance",
    version: "Version",
    owner: "Responsable",
    action: "Action",
    newEndDate: "Nouvelle date de fin",
    newEndDateHint:
      "Vide = date de fin actuelle plus la durée de reconduction.",
    effectiveDate: "Prend fin le",
    effectiveDateHint: "Sans date, le contrat prend fin aujourd'hui.",
    note: "Note",
    noteHint: "Motif. Obligatoire en cas de résiliation.",
    taxRate: "Taux de TVA (%)",
    taxRateHint: "Vide = taux normal de votre pays.",
    invoice: "Facture",
    bill: "Facture fournisseur",
    from: "Du",
    to: "Au",
  },
  list: {
    title: "Contrats",
    titleShort: "Contrats",
    description:
      "Tous vos contrats clients et fournisseurs avec leur date de fin, leur date limite de préavis et leur montant.",
    success: "Contrats chargés",
    new: "Nouveau contrat",
    open: "Ouvrir",
    empty: "Aucun contrat pour l'instant",
    emptyMessage:
      "Ajoutez votre premier contrat pour être prévenu avant la date limite de préavis.",
    active: "Contrats en vigueur",
    actNow: "À trancher",
    noticeBy: "Préavis au plus tard le {{date}}",
    openEnded: "Durée indéterminée",
    customers: "Avec les clients",
    suppliers: "Avec les fournisseurs",
  },
  create: {
    moreDetails: "Autres informations du contrat",
    draftSaved: "Contrat enregistré comme brouillon",
    openContract: "Ouvrir le contrat",
    noDeadline:
      "Sans date de fin, aucune date limite de résiliation ne peut être calculée.",
    savedAmount: "Montant par mois : {{amount}}.",
    savedDeadline: "Envoie le préavis au plus tard le {{date}}.",
    title: "Nouveau contrat",
    titleShort: "Nouveau contrat",
    description:
      "Indiquez avec qui, pour combien de temps et ce qui a été convenu. Le contrat reste un brouillon jusqu'à sa signature par un propriétaire ou un administrateur.",
    success: "Brouillon de contrat créé",
    submit: "Enregistrer le brouillon",
    next: "Ouvrez-le pour le signer et l'activer.",
    who: "Avec qui et pour quoi",
    term: "Durée et préavis",
    money: "Montant et conditions",
    addPrice: "Ajouter un prix",
    addMilestone: "Ajouter un jalon",
    remove: "Retirer",
  },
  detail: {
    title: "Contrat",
    titleShort: "Contrat",
    description:
      "Conditions, prix convenus, jalons, factures rattachées et ce que le contrat a rapporté.",
    success: "Contrat chargé",
    signed: "Signé",
    renewsEvery: "Tous les {{months}} mois",
    noRenewal: "Non",
    autoRenewWarning:
      "Sans résiliation d'ici là, il est reconduit pour une nouvelle période.",
    endWarning: "Décidez avant l'échéance si vous le renouvelez.",
    noPricesHint:
      "Ajoutez des prix via Modifier les conditions pour que les factures soient contrôlées.",
    noMilestonesHint:
      "Ajoutez des livrables ou des échéances de paiement pour les suivre.",
    noDocumentsHint:
      "Rattachez les factures clients et fournisseurs de ce contrat pour voir sa marge.",
    overdue: "en retard",
    linkBill: "Rattacher une facture fournisseur",
    total: "Total",
    customer: "Client",
    supplier: "Fournisseur",
    result: "Résultat",
  },
  status: {
    monthly: "{{amount}} par mois",
    cancelUntil: "Résiliable jusqu'au {{deadline}}, prend fin le {{date}}.",
    endsOn: "Prend fin le {{date}}.",
    title: "Signer, renouveler ou résilier",
    terminated: "« {{title}} » est résilié et prend fin le {{date}}.",
    renewed: "« {{title}} » court désormais jusqu’au {{date}}.",
    activated: "« {{title}} » est signé et en vigueur.",
    titleShort: "Statut du contrat",
    description:
      "La signature active le contrat. Le renouvellement repousse la date de fin. La résiliation y met fin, avec un motif.",
    success: "Contrat mis à jour",
    submit: "Appliquer",
  },
  terms: {
    title: "Modifier les conditions",
    titleShort: "Modifier les conditions",
    description:
      "Modifiez les dates, le préavis, le montant ou les prix. Pour un contrat signé, une nouvelle version est créée et l'ancienne reste dans l'historique.",
    success: "Conditions enregistrées",
    submit: "Enregistrer les conditions",
    pricesHint:
      "Cette liste remplace tous les prix convenus. Supprimez une ligne pour retirer ce prix.",
    noteHint: "Ce qui a changé et pourquoi, ex. révision selon l'indice.",
  },
  milestoneAdd: {
    title: "Ajouter un jalon",
    titleShort: "Ajouter un jalon",
    description:
      "Un livrable ou une échéance de paiement, avec un montant si besoin.",
    success: "Jalon ajouté",
    submit: "Ajouter le jalon",
  },
  milestone: {
    title: "Mettre à jour le jalon",
    titleShort: "Jalon",
    description:
      "Marquez-le comme terminé, facturez-le, annulez-le ou rouvrez-le. La facturation crée un brouillon de facture pour le client.",
    actionHint:
      "Créer la facture fonctionne sur les contrats clients avec un montant. Sur un contrat fournisseur, rattachez plutôt la facture du fournisseur.",
    success: "Jalon mis à jour",
    submit: "Appliquer",
    invoiceNumber: "Brouillon de facture",
    invoiceNext: "Vérifiez-le dans Facturation, puis envoyez-le.",
  },
  documents: {
    title: "Rattacher une facture",
    titleShort: "Rattacher une facture",
    description:
      "Les pièces rattachées comptent dans le chiffre d'affaires et les coûts du contrat et sont contrôlées par rapport à ses prix.",
    success: "Rattachements mis à jour",
    submit: "Enregistrer",
    invoiceHint: "Une facture adressée au client de ce contrat.",
    billHint:
      "Une facture fournisseur. Sur un contrat client, elle compte comme coût direct.",
    milestoneHint: "Facultatif : le jalon que cette pièce facture.",
    unlink: "Retirer ce rattachement",
    linkedCount: "Pièces rattachées",
  },
  profitability: {
    title: "Rentabilité des contrats",
    titleShort: "Rentabilité",
    description:
      "Chiffre d'affaires, coûts et marge par contrat dans la devise de l'entreprise. Le chiffre d'affaires reprend les factures ouvertes et payées moins les avoirs ; les coûts sont les factures fournisseurs rattachées plus les heures saisies sur le projet lié.",
    success: "Rentabilité calculée",
    revenue: "Chiffre d'affaires",
    cost: "Coûts",
    billCost: "Factures fournisseurs",
    labourCost: "Heures",
    margin: "Marge",
    marginRate: "Marge %",
    remaining: "Reste à facturer",
    emptyMessage: "Aucun contrat ne correspond au filtre.",
    incomplete: "Certains chiffres manquent",
    incompleteDetail:
      "{{documents}} pièces en devise étrangère n'ont pas de taux comptabilisé et {{hours}} heures n'ont pas de taux de coût. Elles ne sont pas prises en compte.",
  },
  priceCheck: {
    title: "Contrôle des prix contractuels",
    titleShort: "Contrôle des prix",
    description:
      "Lignes de factures dont le prix s'écarte du contrat. Le contrôle porte sur les pièces rattachées et sur les autres pièces du partenaire pendant la durée du contrat.",
    success: "Prix contrôlés",
    overpaid: "Fournisseurs facturés au-dessus du contrat",
    underbilled: "Clients facturés en dessous du contrat",
    differences: "Écarts de prix",
    empty: "Aucun écart de prix",
    emptyMessage: "Chaque ligne contrôlée correspond au prix convenu.",
    auditHint:
      "Le contrôle de la Comptabilité les liste aussi, pour que chacun soit examiné puis clôturé avec une note.",
    document: "Pièce",
    date: "Date",
    deviation: "Écart",
    agreed: "Convenu",
    billed: "Facturé",
    ratio: "Écart en %",
    impact: "Incidence",
    notLinked: "non rattachée",
  },
  expiry: {
    title: "Échéances des contrats",
    titleShort: "Échéances",
    description:
      "Prévient les responsables avant les dates limites de préavis, reconduit les contrats en tacite reconduction et clôture ceux arrivés à terme. S'exécute chaque matin.",
    taskDescription:
      "Chaque jour : rappels avant les dates limites de préavis, reconduction ou expiration des contrats.",
    success: "Contrôle des échéances terminé",
    submit: "Lancer maintenant",
    companyHint: "Vide = toutes les entreprises.",
    asOf: "À la date du",
    asOfHint: "Vide = aujourd'hui.",
    dryRun: "Simulation",
    dryRunHint: "Montre ce qui se passerait, sans rien modifier.",
    checked: "Contrats contrôlés",
    reminded: "Rappels",
    renewed: "Reconduits",
    expired: "Expirés",
    notifications: "Notifications envoyées",
    steps: "Résultat",
    nothing: "Rien à traiter",
    nothingHint:
      "Aucun contrat n'a atteint une date de rappel, de reconduction ou de fin.",
    outcome: {
      remind: "Rappel envoyé",
      renew: "Reconduit",
      expire: "Expiré",
    },
  },
  errors: {
    validation: {
      title: "Vérifiez votre saisie",
      description: "Certaines valeurs manquent ou ne sont pas valides.",
    },
    network: {
      title: "Erreur réseau",
      description: "Impossible de joindre le serveur. Réessayez.",
    },
    unauthorized: {
      title: "Connexion requise",
      description: "Connectez-vous pour travailler sur les contrats.",
    },
    forbidden: {
      title: "Accès refusé",
      description: "Votre rôle dans cette entreprise ne le permet pas.",
    },
    notFound: {
      title: "Introuvable",
      description:
        "Ce contrat n'existe pas ou appartient à une autre entreprise.",
    },
    server: {
      title: "Erreur serveur",
      description: "Un problème est survenu de notre côté. Réessayez.",
    },
    unknown: {
      title: "Erreur inattendue",
      description: "Un incident inattendu s'est produit. Réessayez.",
    },
    unsavedChanges: {
      title: "Modifications non enregistrées",
      description: "Enregistrez ou abandonnez d'abord vos modifications.",
    },
    conflict: {
      title: "Impossible pour le moment",
      description:
        "Le contrat a été modifié entre-temps. Rechargez la page et réessayez.",
    },
    endBeforeStart: "La date de fin précède la date de début.",
    renewalNeedsEnd:
      "La tacite reconduction exige une date de fin et une durée de reconduction en mois.",
    partnerNotFound: "Ce contact n'appartient pas à l'entreprise.",
    projectNotFound: "Ce projet n'appartient pas à l'entreprise.",
    signRole:
      "Seuls les propriétaires et administrateurs peuvent signer, renouveler, résilier ou modifier des conditions signées.",
    onlyDraftActivates: "Seul un brouillon peut être signé.",
    endPassed: "La date de fin est dépassée. Modifiez d'abord les conditions.",
    onlyRunningRenews:
      "Seuls les contrats en vigueur ou expirés peuvent être renouvelés.",
    openEndedRenew:
      "Un contrat à durée indéterminée n'a pas besoin d'être renouvelé.",
    newEndTooEarly:
      "La nouvelle date de fin doit être postérieure à l'actuelle et ne pas être passée.",
    alreadyEnded: "Ce contrat a pris fin.",
    reasonRequired: "Indiquez pourquoi le contrat prend fin.",
    vendorMilestoneBill:
      "Les jalons fournisseurs sont facturés par le fournisseur. Rattachez plutôt sa facture.",
    invoiceNeedsActive: "Signez le contrat avant de facturer des jalons.",
    milestoneNeedsAmount:
      "Indiquez un montant pour le jalon avant de le facturer.",
    currencyNotInvoiceable:
      "Impossible de créer des factures dans cette devise.",
    milestoneNotOpen: "Ce jalon est déjà facturé ou annulé.",
    milestoneInvoiced:
      "Ce jalon est facturé. Retirez d'abord le rattachement à la facture.",
    pickOneDocument:
      "Choisissez soit une facture client, soit une facture fournisseur.",
    invoiceOnVendorContract:
      "Les factures clients relèvent des contrats clients. Rattachez ici une facture fournisseur.",
    documentNotFound: "Cette pièce n'appartient pas à l'entreprise.",
    otherPartner: "Cette pièce concerne un autre client ou fournisseur.",
    linkedElsewhere: "Cette pièce est déjà rattachée à un autre contrat.",
  },
};
