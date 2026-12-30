import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Facturation",
  tags: {
    payment: "paiement",
    invoice: "facture",
    reminders: "relances",
    dunning: "recouvrement",
  },
  cron: {
    name: "Exécution des relances de paiement",
    description:
      "Évalue les factures ouvertes échues pour les entreprises activées et envoie les relances par palier.",
  },
  policy: {
    title: "Relances de paiement",
    titleShort: "Relances",
    description:
      "Quand les clients sont relancés pour une facture impayée, qui ne l'est pas et ce qui est déjà parti.",
    loadSuccess: "Relances chargées",
    saveTitle: "Modifier les relances",
    saveTitleShort: "Modifier",
    saveDescription:
      "Fixez les jours pour tous, créez une règle pour un client ou suspendez une seule facture.",
    saveSuccess: "Enregistré",
    companySection: "Pour tous les clients",
    scheduleSection: "Quand la relance part",
    customTextSection: "Votre propre texte dans l'e-mail (facultatif)",
    overridesSection: "Clients avec leur propre règle",
    holdsSection: "Factures suspendues",
    upcomingSection: "À envoyer aujourd'hui",
    deliveriesSection: "Déjà envoyées",
    editAction: "Modifier",
    addOverrideAction: "Ajouter un client",
    addHoldAction: "Suspendre une facture",
    placeDisputeHold: "Suspendre",
    releaseHold: "Relancer à nouveau",
    removeOverride: "Retirer",
    runRemindersAction: "Lire et envoyer",
    saveAction: "Enregistrer",
    back: "Retour",
    retry: "Réessayer",
    pickCompany: "Choisissez une société pour voir ses relances",
    enabledLabel: "Activées",
    disabledLabel: "Désactivées",
    excludedLabel: "Aucune relance",
    releasedLabel: "Suspension levée",
    notConfigured: "Aucun",
    daysBeforeDue: "{{days}} jours avant l'échéance",
    daysAfterDue: "{{days}} jours après l'échéance",
    noOverrides: "Tous les clients suivent la règle ci-dessus.",
    noHolds: "Aucune facture n'est suspendue.",
    noUpcoming: "Aucune relance à envoyer aujourd'hui.",
    noDeliveries: "Rien n'a encore été envoyé.",
    disabledBanner:
      "Aucune relance ne part toute seule. Vous pouvez en envoyer une depuis chaque facture.",
    stageOrderInvalid: "Chaque relance doit venir après la précédente.",
    customerEmailRequired: "Choisissez un client avec une adresse e-mail.",
    invoiceIdRequired: "Choisissez une facture.",
    invoiceNotInCompany: "Cette facture appartient à une autre société.",
    ownDays: "{{first}}, {{second}} et {{third}} jours après l'échéance",
    pausedLabel: "Suspendue",
    noUpcomingOff:
      "Activez les relances et les factures concernées s'affichent ici.",
  },
  run: {
    title: "Envoyer les relances",
    titleShort: "Envoyer les relances",
    description:
      "Lisez d'abord chaque message. Rien ne part avant votre envoi.",
    success: "Relances envoyées",
    previewRun: "Afficher les messages",
    applyRun: "Tout envoyer ({{count}})",
    openPolicy: "Réglages des relances",
    empty: "Aucune relance à envoyer ce jour-là",
    reviewAgain:
      "Certaines relances ont changé entre-temps et ne sont pas parties. Affichez à nouveau les messages et relisez-les.",
    single: {
      title: "Relance de paiement",
      hint: "Relisez le message, puis envoyez-le. Rien ne part avant.",
      subject: "Objet",
      send: "Envoyer la relance",
      sent: "Relance envoyée",
      sentHint: "Elle est partie à {{email}}.",
      failed: "La relance n'est pas partie",
      changed:
        "La facture ou le client a changé depuis votre lecture. Relisez le message avant de l'envoyer.",
      showAgain: "Revoir le message",
      allSent: "La dernière relance est déjà partie",
      nothing:
        "Cette facture a déjà fait l'objet de trois relances. Appelez le client ou convenez d'une nouvelle date.",
      notNeeded: "Aucune relance nécessaire",
      noEmail:
        "Ce client n'a pas d'adresse e-mail. Ajoutez-la à sa fiche, puis revenez ici.",
      disputed: "Cette facture est contestée. Réglez d'abord ce point.",
      excluded:
        "Ce client ou cette facture ne reçoit pas de relance. Vous pouvez le changer dans les réglages des relances.",
      paid: "Cette facture est déjà payée.",
      cancelled: "Cette facture a été annulée.",
    },
    emptyHint:
      "Soit aucune facture n'a assez de retard, soit les relances automatiques sont désactivées. Les jours se trouvent dans les réglages.",
  },
  stages: {
    pre_due: "Rappel avant l'échéance",
    stage_1: "1re relance",
    stage_2: "2e relance",
    stage_3: "3e relance",
  },
  deliveryStatus: {
    pending: "En attente",
    sent: "Envoyé",
    failed: "Échec",
    stopped: "Non envoyée",
    preview: "Pas encore envoyée",
    skipped: "Ignoré",
  },
  stopReasons: {
    paid: "Déjà payée",
    disputed: "Contestée par le client",
    excluded: "Ne reçoit pas de relance",
    cancelled: "Annulée",
    no_recipient: "Pas d'adresse e-mail",
  },
  arrangement: {
    action: "Noter une promesse de paiement",
    note: "Quand le client a-t-il promis de payer ?",
    example: "Par exemple, vendredi prochain",
    save: "Enregistrer la promesse",
    saved: "Promesse de paiement enregistrée",
    remaining:
      "La facture reste impayée. Les relances restent en pause jusqu’à ce que vous les réactiviez.",
    pause:
      "Les relances pour cette facture restent en pause jusqu’à ce que vous les réactiviez.",
    invoice: "Voir la facture",
    overdue: "Factures en retard",
  },
  holdReasons: {
    disputed: "Le client conteste la facture",
    excluded: "Cette facture ne doit pas être relancée",
    arrangement: "Un paiement ultérieur est convenu",
  },
  actions: {
    save_policy: "Relances pour tous les clients",
    upsert_customer_override: "Règle pour un client",
    delete_customer_override: "Retirer la règle d'un client",
    set_hold: "Suspendre les relances d'une facture",
    release_hold: "Relancer à nouveau une facture",
  },
  fields: {
    companyId: "Entreprise",
    action: "Que voulez-vous faire ?",
    enabled: "Envoyer les relances automatiquement",
    excluded: "N'envoyer aucune relance",
    preDueDays: "Rappel, jours avant l'échéance (vide : aucun)",
    stage1Days: "1re relance, jours après l'échéance",
    stage2Days: "2e relance, jours après l'échéance",
    stage3Days: "3e relance, jours après l'échéance",
    customStage1Text: "Texte ajouté à la 1re relance",
    customStage2Text: "Texte ajouté à la 2e relance",
    customStage3Text: "Texte ajouté à la 3e relance",
    customerEmail: "Client",
    invoiceId: "Facture",
    invoiceNumber: "Numéro de facture",
    holdReason: "Motif",
    holdNote: "Note pour vous",
    asOfDate: "À envoyer le",
    dryRun: "Afficher seulement, ne rien envoyer",
    stage: "Relance",
    status: "Statut",
    stopReason: "Pourquoi non envoyée",
    openAmount: "Reste à payer",
    dueDate: "Date d'échéance",
    daysOverdue: "Jours de retard",
    attemptCount: "Tentatives",
    sentAt: "Envoyé le",
    scheduledForDate: "Date",
    recipientEmail: "À",
    processedCount: "Factures vérifiées",
    sentCount: "Envoyés",
    previewCount: "Prêtes à partir",
    stoppedCount: "Non envoyées",
    failedCount: "Échecs",
    skippedCount: "Ignorés",
    items: "Résultats",
    saved: "Enregistré",
    canManage: "Peut gérer",
    policy: "Pour tous les clients",
    customerOverrides: "Clients avec leur propre règle",
    holds: "Factures suspendues",
    recentDeliveries: "Déjà envoyées",
    upcomingPreview: "À envoyer aujourd'hui",
  },
  email: {
    templateName: "Relance de paiement de facture",
    templateDescription:
      "Avis de relance avec solde restant, référence bancaire et lien vers la facture.",
    templateCategory: "Facturation",
    preview: {
      companyName: {
        label: "Entreprise émettrice",
        description: "Nom de l'entreprise envoyant la relance",
      },
      invoiceNumber: {
        label: "Numéro de facture",
        description: "Référence de la facture",
      },
      stage: {
        label: "Palier de relance",
        description: "pre_due, stage_1, stage_2 ou stage_3",
      },
      openAmountFormatted: {
        label: "Solde restant",
        description: "Montant restant formaté avec devise",
      },
      dueDate: {
        label: "Date d'échéance",
        description: "Date d'échéance initiale",
      },
    },
    subject: {
      pre_due:
        "Échéance prochaine de la facture {{invoiceNumber}} ({{companyName}})",
      stage_1:
        "Rappel de paiement pour la facture {{invoiceNumber}} ({{companyName}})",
      stage_2:
        "Deuxième rappel de paiement pour la facture {{invoiceNumber}} ({{companyName}})",
      stage_3:
        "Dernier rappel de paiement pour la facture {{invoiceNumber}} ({{companyName}})",
    },
    headline: {
      pre_due: "Échéance de facture à venir",
      stage_1: "Rappel de paiement",
      stage_2: "Deuxième rappel de paiement",
      stage_3: "Dernier rappel de paiement",
    },
    previewText:
      "Facture {{invoiceNumber}}: solde restant {{amount}}, échéance {{dueDate}}.",
    greeting: "Bonjour {{customerName}},",
    greetingFallback: "Bonjour,",
    intro: {
      pre_due:
        "Ceci est un rappel courtois que la facture {{invoiceNumber}} de {{companyName}} arrive à échéance le {{dueDate}}. Le solde restant est de {{amount}}.",
      stage_1:
        "Selon nos dossiers, la facture {{invoiceNumber}} de {{companyName}} était due le {{dueDate}} et présente un solde restant de {{amount}}.",
      stage_2:
        "Nous revenons vers vous concernant la facture {{invoiceNumber}} de {{companyName}}, échue le {{dueDate}}, dont le solde restant est de {{amount}}.",
      stage_3:
        "La facture {{invoiceNumber}} de {{companyName}}, échue le {{dueDate}}, présente toujours un solde ouvert de {{amount}}. Merci de procéder au règlement ou de nous contacter en cas de question.",
    },
    detailsHeading: "Détails de la facture et du paiement",
    invoiceLabel: "Numéro de facture : {{invoiceNumber}}",
    dueDateLabel: "Date d'échéance : {{dueDate}}",
    openAmountLabel: "Solde restant : {{amount}}",
    referenceLabel: "Référence de paiement : {{reference}}",
    variableSymbolLabel: "Symbole variable : {{variableSymbol}}",
    accountHolderLabel: "Titulaire du compte : {{accountHolder}}",
    ibanLabel: "IBAN : {{iban}}",
    bicLabel: "BIC / SWIFT : {{bic}}",
    viewInvoiceCta: "Consulter la facture et les options de paiement",
    viewInvoiceLinkLine: "Consulter la facture en ligne : {{paymentUrl}}",
    alreadyPaidNote:
      "Si vous avez déjà effectué le paiement, veuillez ne pas tenir compte de ce message.",
    signoff: "Cordialement,\n{{companyName}}",
  },
  errors: {
    validation: {
      title: "Vérifiez votre saisie",
      description:
        "Vérifiez les dates, les délais entre paliers et les champs requis.",
    },
    network: {
      title: "Erreur réseau",
      description: "Vérifiez votre connexion et réessayez.",
    },
    unauthorized: {
      title: "Connexion requise",
      description:
        "Connectez-vous pour gérer les relances de paiement des factures.",
    },
    forbidden: {
      title: "Accès refusé",
      description: "Votre rôle dans l'entreprise ne permet pas cette action.",
    },
    notFound: {
      title: "Enregistrement introuvable",
      description: "L'entreprise ou la facture demandée est introuvable.",
    },
    server: {
      title: "Échec de l'opération",
      description: "Une erreur inattendue est survenue. Veuillez réessayer.",
    },
    unknown: {
      title: "Erreur inattendue",
      description: "Une erreur inattendue est survenue. Veuillez réessayer.",
    },
    unsavedChanges: {
      title: "Modifications non enregistrées",
      description: "Vos modifications sont toujours dans ce formulaire.",
    },
    conflict: {
      title: "Action bloquée",
      description: "L'état de la relance a empêché cette mise à jour.",
    },
  },
  actionHints: {
    save_policy: "Vaut pour tous les clients sans règle propre.",
    upsert_customer_override:
      "N'envoyez aucune relance à ce client, ou à d'autres dates.",
    delete_customer_override:
      "La règle pour tous les clients s'applique alors à nouveau.",
    set_hold:
      "Aucune relance ne part pour cette facture tant que la suspension dure.",
    release_hold: "Cette facture est de nouveau relancée dès maintenant.",
  },
};
