import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Contacts",
  tags: {
    contacts: "contacts",
    partner: "partenaire",
    customer: "client",
    vendor: "fournisseur",
  },
  enums: {
    partnerSalutation: {
      ms: "Madame",
      mr: "Monsieur",
      none: "Sans civilité",
    },
    partnerKind: {
      company: "Société",
      person: "Personne",
    },
    partnerAddressType: {
      contact: "Contact",
      invoice: "Adresse de facturation",
      delivery: "Adresse de livraison",
      other: "Autre adresse",
    },
    partnerRoleFilter: {
      all: "Tous les contacts",
      customer: "Clients",
      vendor: "Fournisseurs",
      user: "Autres contacts",
    },
    partnerSubscription: {
      active: "Abonné",
      canceled: "Résilié",
      none: "Sans abonnement",
    },
    partnerStatusFilter: {
      active: "Actifs",
      archived: "Archivés",
      all: "Tous",
    },
  },
  fields: {
    invoiceName: {
      label: "Destinataire",
      description:
        "Sur la facture, sous le nom du contact : un service ou une personne, par exemple.",
      placeholder: "Bernard SARL, comptabilité",
    },
    lastName: {
      label: "Nom",
      description: "Nom de famille de la personne.",
      placeholder: "Bernard",
    },
    firstName: {
      label: "Prénom",
      description: "Prénom de la personne.",
      placeholder: "Anne",
    },
    salutation: {
      label: "Civilité",
      description: "Ainsi les lettres et e-mails s’adressent à cette personne.",
    },
    invoiceAddress: {
      description: "Rue de l’adresse de facturation",
    },
    invoiceEmail: {
      description:
        "Les factures partent à cette adresse. Vide utilise l’e-mail du contact.",
      label: "E-mail pour les factures",
    },
    ids: { label: "Contacts" },
    customFilters: { label: "Filtres des champs personnalisés" },
    companyId: {
      label: "Société",
      description: "La société dont le carnet d'adresses contient ce contact.",
    },
    openSection: {
      label: "S'ouvre sur",
      description: "La partie du formulaire ouverte en premier.",
    },
    partnerId: {
      label: "Contact",
      description: "Le contact à ouvrir.",
    },
    parentId: {
      label: "Rattaché à",
      description:
        "À renseigner pour un interlocuteur d'une société ou une adresse supplémentaire d'un contact.",
      placeholder: "Aucune entreprise, contact à part",
    },
    kind: {
      label: "Type",
      description: "Une société ou une personne.",
    },
    addressType: {
      label: "Type d'adresse",
      description:
        "Pour les interlocuteurs et adresses d'une société : qui ils sont, ou où partent factures et marchandises.",
    },
    name: {
      required: "Saisis le nom du contact.",
      label: "Nom",
      description:
        "Raison sociale de la société ou nom complet de la personne.",
      placeholder: "Comptoir du Nord SARL",
    },
    code: {
      label: "Référence",
      description:
        "Votre numéro de client ou de fournisseur. Unique au sein de la société.",
      placeholder: "C-1001",
    },
    jobTitle: {
      label: "Fonction",
      description: "Poste de la personne, par exemple responsable des achats.",
      placeholder: "Responsable des achats",
    },
    email: {
      label: "E-mail",
      description: "Adresse à laquelle partent factures et devis.",
      placeholder: "facturation@example.com",
    },
    phone: {
      label: "Téléphone",
      description: "Numéro de téléphone principal.",
      placeholder: "+33 1 23 45 67 89",
    },
    website: {
      label: "Site web",
      description: "Site internet de la société.",
      placeholder: "https://example.com",
    },
    vatNumber: {
      label: "N° de TVA intracommunautaire",
      description:
        "Saisis le numéro de TVA de l’UE tel qu’il figure sur les documents du contact.",
      placeholder: "FR40123456824",
    },
    taxId: {
      label: "Numéro fiscal",
      description: "Numéro fiscal national, s'il diffère du numéro de TVA.",
      placeholder: "1234567890123",
    },
    registrationNumber: {
      label: "SIREN / RCS",
      description: "Numéro d'immatriculation au registre du commerce.",
      placeholder: "RCS Paris 123 456 789",
    },
    eInvoiceReference: {
      label: "Référence sur les factures électroniques",
      description:
        "Ce que ce client veut voir sur ses factures électroniques. Les administrations allemandes donnent un Leitweg-ID, les entreprises souvent un numéro de commande.",
      placeholder: "04011000-12345-03",
    },
    addressLine1: {
      label: "Adresse",
      description: "Numéro et nom de la voie.",
      placeholder: "12 rue de la Paix",
    },
    addressLine2: {
      label: "Complément d'adresse",
      description: "Bâtiment, étage ou c/o.",
      placeholder: "3e étage",
    },
    city: {
      label: "Ville",
      description: "Ville ou commune.",
      placeholder: "Paris",
    },
    region: {
      label: "Région",
      description: "Région, département ou province.",
      placeholder: "Île-de-France",
    },
    postalCode: {
      label: "Code postal",
      description: "Code postal.",
      placeholder: "75002",
    },
    country: {
      label: "Pays",
      description: "Choisis le pays où se trouve l’adresse.",
      placeholder: "Choisir un pays",
    },
    language: {
      label: "Langue des documents",
      description: "Langue des devis et factures envoyés à ce contact.",
      placeholder: "Choisir une langue",
    },
    isCustomer: {
      label: "Client",
      description: "Vous vendez à ce contact.",
    },
    isVendor: {
      label: "Fournisseur",
      description: "Vous achetez auprès de ce contact.",
    },
    defaultCurrency: {
      label: "Devise",
      description: "Devise par défaut des documents de ce contact.",
      placeholder: "EUR",
    },
    customerPaymentTermsDays: {
      label: "Délai de paiement client (jours)",
      description:
        "Nombre de jours avant l'échéance d'une facture. Sert à calculer l'échéance si vous la laissez vide.",
      placeholder: "14",
    },
    vendorPaymentTermsDays: {
      label: "Délai de paiement fournisseur (jours)",
      description:
        "Nombre de jours dont vous disposez pour régler ses factures.",
      placeholder: "30",
    },
    pricelistId: {
      label: "Liste de prix",
      description:
        "Prix client pour les nouvelles lignes de devis, commande et facture. Vide = liste par défaut de l'entreprise.",
      placeholder: "Liste par défaut",
    },
    customerPaymentTermsId: {
      label: "Conditions de paiement client",
      description:
        "Échéances et escompte sur les factures de ce client. Remplacent le délai en jours.",
      placeholder: "Délai en jours",
    },
    vendorPaymentTermsId: {
      label: "Conditions de paiement fournisseur",
      description:
        "Fixent l'échéance des nouvelles factures de ce fournisseur. Remplacent le délai en jours.",
      placeholder: "Délai en jours",
    },
    iban: {
      label: "IBAN",
      description:
        "Compte bancaire pour les paiements et remboursements. Vérifié à l'enregistrement.",
      placeholder: "FR76 3000 6000 0112 3456 7890 189",
    },
    bic: {
      label: "BIC",
      description: "Code d'identification de la banque.",
      placeholder: "AGRIFRPPXXX",
    },
    tags: {
      label: "Étiquettes",
      description:
        "Libellés libres pour regrouper vos contacts, par exemple grossiste.",
      placeholder: "grossiste",
    },
    notes: {
      label: "Notes internes",
      description: "Visibles uniquement par votre équipe.",
      placeholder: "Livraison uniquement le matin.",
    },
    isActive: {
      label: "Actif",
      description:
        "Un contact archivé garde son historique mais n'est plus proposé dans les listes de sélection.",
    },
    restore: {
      label: "Restaurer",
      description: "Réactiver un contact archivé au lieu de l'archiver.",
    },
    search: {
      label: "Recherche",
      description: "Nom, référence, e-mail ou numéro de TVA.",
      placeholder: "Rechercher",
    },
    subscription: {
      label: "Abonnement",
      description: "Abonnement actuel du compte utilisateur.",
    },
    role: {
      label: "Clients ou fournisseurs",
      description: "Afficher les clients, les fournisseurs ou les deux.",
    },
    status: {
      label: "Statut",
      description: "Contacts actifs, archivés ou tous.",
    },
    topLevelOnly: {
      label: "Sociétés et personnes uniquement",
      description:
        "Masquer les adresses et interlocuteurs rattachés à une société.",
    },
    page: {
      label: "Page",
      description: "Numéro de page.",
    },
    pageSize: {
      label: "Par page",
      description: "Nombre de contacts par page.",
    },
  },
  response: {
    custom: "Champs personnalisés",
    customFields: "Définitions des champs personnalisés",
    results: "Résultat par contact",
    updated: "Modifiés",
    failed: "Non modifiés",
    subscription: "Abonnement",
    source: "Fiche",
    partnerId: "Fiche contact",
    userId: "Compte utilisateur",
    id: "ID du contact",
    displayName: "Contact",
    parentName: "Société",
    partner: "Contact",
    children: "Interlocuteurs et adresses",
    total: "Contacts",
    dealCount: "Opportunités",
    quoteCount: "Devis",
    invoiceCount: "Factures",
    billCount: "Factures fournisseurs",
    vendorId: "Fiche fournisseur",
    createdAt: "Créé le",
    updatedAt: "Modifié le",
    canEdit: "Modifiable",
    selectedCompanyId: "Société",
    currentPage: "Page",
    pageSizeApplied: "Par page",
    pageCount: "Pages",
    roleCounts: "Contacts par rôle",
  },
  errors: {
    bulkNotContact:
      "Compte de la plateforme sans fiche contact : modifiez-le dans Utilisateurs.",
    bulkNoChange: "Choisissez un champ à modifier.",
    validation: {
      title: "Vérifiez les coordonnées",
      description: "Certains champs sont vides ou mal renseignés.",
    },
    network: {
      title: "Connexion perdue",
      description: "La requête n'a pas atteint le serveur. Réessayez.",
    },
    unauthorized: {
      title: "Connexion requise",
      description: "Connectez-vous pour gérer vos contacts.",
    },
    forbidden: {
      title: "Accès refusé à cette société",
      description:
        "Vous n'êtes pas membre de cette société ou votre rôle est en lecture seule.",
    },
    notFound: {
      title: "Contact introuvable",
      description: "Il n'existe pas ou appartient à une autre société.",
    },
    server: {
      title: "Échec de l'enregistrement des contacts",
      description: "Erreur du serveur. Réessayez dans un instant.",
    },
    unknown: {
      title: "Une erreur est survenue",
      description: "La requête a échoué pour une raison inconnue.",
    },
    unsavedChanges: {
      title: "Modifications non enregistrées",
      description: "Enregistrez ou annulez d'abord vos modifications.",
    },
    conflict: {
      title: "Référence déjà utilisée",
      description:
        "Un autre contact de cette société porte déjà cette référence.",
    },
    invalidVat:
      "Le numéro de TVA {{value}} ne respecte pas le format de son pays.",
    invalidLeitweg:
      "Le Leitweg-ID {{value}} contient une faute de frappe : les chiffres de contrôle ne correspondent pas. Recopiez-le depuis la commande du client.",
    invalidIban:
      "L'IBAN {{value}} est invalide (clé de contrôle erronée). Vérifiez la saisie.",
    invalidEmail: "{{value}} n'est pas une adresse e-mail valide.",
    invalidParent:
      "Choisis un contact de la même société qui n'est pas lui-même rattaché à un autre contact.",
    personParent:
      "Un particulier peut avoir plusieurs adresses, mais pas d'interlocuteurs. Choisis adresse de facturation, de livraison ou autre adresse.",
    duplicateCode:
      "La référence {{code}} est déjà attribuée à un autre contact de cette société.",
    partnerCompany:
      "Ce contact n'appartient pas à la même société que le document.",
    partnerNotCustomer: "Ce contact n'est pas enregistré comme client.",
    invalidTermsReference:
      "Cette liste de prix ou ces conditions de paiement n'existent pas dans cette entreprise.",
  },
  create: {
    title: "Nouveau contact",
    titleShort: "Nouveau contact",
    description:
      "Ajoutez un client, un fournisseur, un interlocuteur ou une adresse au carnet d'adresses de votre société.",
    success: {
      title: "Contact enregistré",
      description:
        "Vous pouvez désormais le sélectionner dans vos devis, factures et commandes.",
    },
  },
  list: {
    customers: "Clients",
    findCustomer: "Trouve un client par nom, e-mail ou téléphone.",
    title: "Contacts",
    titleShort: "Contacts",
    description:
      "Tous les clients et fournisseurs de votre société dans un seul carnet d'adresses. Recherche par nom, référence, e-mail ou numéro de TVA.",
    success: {
      title: "Contacts chargés",
      description: "Le carnet d'adresses est à jour.",
    },
  },
  get: {
    title: "Contact",
    titleShort: "Contact",
    description: "Un contact avec ses interlocuteurs, adresses et documents.",
    success: {
      title: "Contact chargé",
      description: "Voici les informations enregistrées.",
    },
  },
  update: {
    title: "Modifier le contact",
    titleShort: "Modifier",
    description:
      "Nom, adresses, identifiants fiscaux, coordonnées bancaires et conditions de paiement.",
    success: {
      title: "Contact mis à jour",
      description:
        "Les nouveaux documents reprennent ces informations. Les documents déjà émis restent inchangés.",
    },
  },
  bulkUpdate: {
    title: "Modifier les contacts sélectionnés",
    titleShort: "Modifier des contacts",
    description:
      "Définissez un champ sur plusieurs contacts à la fois : client ou fournisseur, devise, délai de paiement, liste de prix, pays ou langue.",
    success: {
      title: "Contacts mis à jour",
      description: "Chaque contact sélectionné indique s'il a changé.",
    },
  },
  archive: {
    title: "Archiver le contact",
    titleShort: "Archiver",
    description:
      "Retire le contact des listes de sélection. Ses devis et factures restent intacts.",
    success: {
      title: "Contact archivé",
      description:
        "Il n'apparaît plus dans les listes de sélection. Vous pouvez le restaurer à tout moment.",
    },
    restored: {
      title: "Contact restauré",
      description: "Il apparaît de nouveau dans les listes de sélection.",
    },
  },
  widget: {
    noPayable: "Aucune facture à payer",
    historyCreated: "Contact créé",
    historyChanged: "Dernière modification du contact",
    payable: "Vous devez",
    newForContact: "Nouvelle personne ou adresse",
    addDeliveryAddress: "Ajouter une adresse de livraison",
    changeInvoiceAddress: "Modifier l’adresse de facturation",
    invoiceAddressHint:
      "Figure sur les factures à la place de l’adresse principale. Laissez vide pour garder l’adresse principale.",
    invoiceAddress: "Adresse de facturation différente",
    pickSupplier: "Choisir ou ajouter un fournisseur",
    pickChange: "Modifier",
    pickNone: "Aucun client",
    pickNewCustomer: "Ajouter un client",
    pickNewSupplier: "Ajouter un fournisseur",
    pickNewNamed: "Ajouter « {{name}} » aux contacts",
    pickSearch: "Nom, e-mail ou n° de TVA",
    pickCustomer: "Choisir ou ajouter un client",
    openBalance: "Ce que le client te doit",
    noOpenBalance: "Aucune facture impayée",
    toBill: "Montant qu’il te reste à facturer",
    noToBill: "Rien à facturer",
    unpaidInvoices: "Vous doit",
    notYetInvoiced: "Reste à facturer",
    openOrder: "Ouvrir la commande",
    noOrders: "Pas encore de commandes",
    noInvoices: "Pas encore de factures",
    orders: "Commandes",
    relationship: "Vue d’ensemble",
    supplierRelationship:
      "Retrouvez les factures de ce fournisseur dans Documents.",
    noRelationship: "Rien vendu à ce contact pour le moment",
    reviewInvoice: "Voir la facture en retard",
    documentMail: "E-mails envoyés",
    noDocumentMail: "Rien envoyé pour le moment",
    writeMail: "Écrire un e-mail",
    mailSent: "Envoyé",
    mailFailed: "Échec de l’envoi",
    tickets: "Demandes d’assistance",
    back: "Retour",
    cancel: "Annuler",
    save: "Enregistrer",
    nextFirstSale:
      "Le contact est créé. Tu peux maintenant préparer son devis.",
    nextFirstQuote: "Ce contact n’a encore ni devis ni facture.",
    nextDeal: "L’opportunité « {{title}} » est en cours.",
    openDeal: "Ouvrir l’opportunité",
    newInvoice: "Nouvelle facture",
    newQuote: "Nouveau devis",
    newOrder: "Nouvelle commande",
    newBill: "Nouvelle facture fournisseur",
    import: "Importer",
    newContact: "Nouveau contact",
    addPerson: "Ajouter un interlocuteur ou une adresse",
    addAddress: "Ajouter une adresse de facturation",
    edit: "Modifier",
    archive: "Archiver",
    restore: "Restaurer",
    openContact: "Ouvrir le contact",
    allContacts: "Tous les contacts",
    loading: "Chargement des contacts",
    loadingOne: "Chargement du contact",
    loadFailed: "Impossible de charger le contact",
    retry: "Réessayer",
    empty: "Aucun contact pour l'instant",
    emptyHint:
      "Ajoutez votre premier client ou fournisseur. Vos devis et factures le reprendront d'ici.",
    noMatch: "Aucun contact ne correspond à ces filtres",
    clearFilters: "Effacer les filtres",
    select: "Ouvrir",
    sectionIdentity: "Identité",
    sectionContact: "Coordonnées",
    mainAddress: "Adresse principale",
    mainAddressHint:
      "Cette adresse figure sur les factures du client, sauf si vous renseignez une adresse de facturation distincte.",
    sectionAddress: "Adresse",
    sectionTax: "Fiscalité et immatriculation",
    sectionTerms: "Conditions et banque",
    sectionMore: "Autres informations",
    sectionNotes: "Notes",
    customerBadge: "Client",
    vendorBadge: "Fournisseur",
    userBadge: "Utilisateur",
    archivedBadge: "Archivé",
    activeBadge: "Actif",
    colName: "Nom",
    colReach: "E-mail et téléphone",
    colPlace: "Ville",
    colRole: "Rôle",
    address: "Adresse",
    terms: "Conditions de paiement",
    netDays: "{{days}} jours net",
    dueOnReceipt: "Payable à réception",
    noChildren: "Aucun interlocuteur ni adresse supplémentaire.",
    childrenTitle: "Interlocuteurs et adresses",
    documentsTitle: "Documents",
    quotes: "Devis",
    invoices: "Factures",
    bills: "Factures fournisseurs",
    supplierSettings: "Réglages d'achat",
    archiveTitle: "Archiver {{name}} ?",
    archiveMessage:
      "Il disparaît des listes de sélection. Les devis et factures existants le conservent.",
    archiveFailed: "Impossible d'archiver le contact",
    alreadyArchived: "Ce contact est déjà archivé",
    restoreHint: "Restaurez-le pour le reprendre dans vos prochains documents.",
    count: "{{shown}} sur {{total}}",
    pageOf: "Page {{page}} sur {{pages}}",
    previous: "Précédent",
    next: "Suivant",
    vatLabel: "TVA",
    allOrders: "Toutes les commandes",
    allInvoices: "Toutes les factures",
    allBills: "Toutes les factures fournisseur",
    noBills: "Pas encore de facture de ce fournisseur",
  },
};
