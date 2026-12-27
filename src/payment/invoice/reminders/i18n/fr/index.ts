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
    title: "Politique de relance de paiement",
    titleShort: "Politique de relance",
    description:
      "Configurez les délais de relance automatique, les exclusions clients, les blocages de litige et consultez l'historique d'envoi.",
    loadSuccess: "Politique de relance chargée",
    saveTitle: "Mettre à jour la politique de relance",
    saveTitleShort: "Mettre à jour",
    saveDescription:
      "Enregistrez le calendrier de relance, les règles par client ou les suspensions de facture.",
    saveSuccess: "Politique de relance mise à jour",
    companySection: "Politique par défaut de l'entreprise",
    scheduleSection: "Calendrier des paliers",
    customTextSection: "Messages optionnels par palier",
    overridesSection: "Exceptions et exclusions clients",
    holdsSection: "Suspensions et litiges sur factures",
    upcomingSection: "Aperçu des relances à venir",
    deliveriesSection: "Envois récents de relances",
    editAction: "Modifier la politique",
    addOverrideAction: "Ajouter une exception client",
    addHoldAction: "Placer une suspension",
    placeDisputeHold: "Blocage litige",
    releaseHold: "Lever la suspension",
    removeOverride: "Supprimer l'exception",
    runRemindersAction: "Lancer les relances",
    saveAction: "Enregistrer",
    back: "Retour",
    retry: "Réessayer",
    pickCompany:
      "Sélectionnez une entreprise pour gérer les politiques de relance",
    enabledLabel: "Relances automatiques activées",
    disabledLabel: "Relances automatiques désactivées",
    excludedLabel: "Exclu",
    activeLabel: "Active",
    releasedLabel: "Levée",
    notConfigured: "Non configuré",
    daysBeforeDue: "{{days}} jours avant échéance",
    daysAfterDue: "{{days}} jours de retard",
    noOverrides: "Aucune exception ni exclusion client configurée.",
    noHolds: "Aucune suspension de facture enregistrée.",
    noUpcoming: "Aucune facture n'est éligible à une relance pour le moment.",
    noDeliveries: "Aucun envoi de relance enregistré pour l'instant.",
    disabledBanner:
      "Les relances automatiques sont désactivées pour cette entreprise. Activez-les dans la politique lorsque vous êtes prêt.",
    stageOrderInvalid:
      "Les délais des paliers doivent être strictement croissants (Palier 1 < Palier 2 < Palier 3).",
    customerEmailRequired:
      "Une adresse e-mail client valide est requise pour une exception.",
    invoiceIdRequired:
      "Sélectionnez une facture de cette entreprise pour mettre à jour sa suspension.",
    invoiceNotInCompany:
      "La facture est introuvable dans l'entreprise sélectionnée.",
  },
  run: {
    title: "Exécuter les relances de paiement",
    titleShort: "Relancer",
    description:
      "Prévisualisez ou envoyez les relances de paiement pour les factures échues ouvertes.",
    success: "Exécution des relances terminée",
    previewRun: "Prévisualiser les messages",
    applyRun: "Envoyer les relances vérifiées",
    openPolicy: "Politique de relance",
    empty: "Aucune facture n'a nécessité d'action de relance à cette date.",
    companyDisabled:
      "Les relances automatiques sont actuellement désactivées pour cette entreprise.",
    reviewAgain:
      "Certaines relances ont changé ou ne peuvent plus être envoyées. Vérifiez les messages à jour avant tout nouvel envoi.",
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
        "Ce client ou cette facture est exclu des relances. Vous pouvez le modifier dans les règles de relance.",
      paid: "Cette facture est déjà payée.",
      cancelled: "Cette facture a été annulée.",
    },
  },
  stages: {
    pre_due: "Rappel avant échéance",
    stage_1: "1re relance",
    stage_2: "2e relance",
    stage_3: "3e relance",
  },
  deliveryStatus: {
    pending: "En attente",
    sent: "Envoyé",
    failed: "Échec",
    stopped: "Arrêté",
    preview: "Aperçu",
    skipped: "Ignoré",
  },
  stopReasons: {
    paid: "Payée / soldée",
    disputed: "En litige",
    excluded: "Exclue",
    cancelled: "Annulée",
    no_recipient: "Adresse e-mail manquante",
  },
  holdReasons: {
    disputed: "Facture contestée",
    excluded: "Exclue des relances",
    arrangement: "Accord de paiement",
  },
  actions: {
    save_policy: "Politique d'entreprise",
    upsert_customer_override: "Exception / exclusion client",
    delete_customer_override: "Supprimer l'exception client",
    set_hold: "Placer une suspension",
    release_hold: "Lever la suspension",
  },
  fields: {
    companyId: "Entreprise",
    action: "Opération",
    enabled: "Activer les relances automatiques",
    excluded: "Exclure des relances automatiques",
    preDueDays: "Rappel avant échéance (jours avant)",
    stage1Days: "1re relance (jours de retard)",
    stage2Days: "2e relance (jours de retard)",
    stage3Days: "3e relance (jours de retard)",
    customStage1Text: "Note personnalisée 1re relance",
    customStage2Text: "Note personnalisée 2e relance",
    customStage3Text: "Note personnalisée 3e relance",
    customerEmail: "E-mail du client",
    invoiceId: "Facture",
    invoiceNumber: "Numéro de facture",
    holdReason: "Motif de suspension",
    holdNote: "Note de suspension",
    asOfDate: "Date de référence (AAAA-MM-JJ)",
    dryRun: "Simulation uniquement",
    stage: "Palier",
    status: "Statut",
    stopReason: "Motif d'arrêt",
    openAmount: "Solde restant",
    dueDate: "Date d'échéance",
    daysOverdue: "Jours de retard",
    attemptCount: "Tentatives",
    sentAt: "Envoyé le",
    scheduledForDate: "Date prévue",
    recipientEmail: "Destinataire",
    processedCount: "Évaluées",
    sentCount: "Envoyés",
    previewCount: "Simulés",
    stoppedCount: "Arrêtés",
    failedCount: "Échecs",
    skippedCount: "Ignorés",
    items: "Résultats",
    saved: "Enregistré",
    canManage: "Peut gérer",
    policy: "Politique par défaut",
    customerOverrides: "Exceptions clients",
    holds: "Suspensions de factures",
    recentDeliveries: "Envois récents",
    upcomingPreview: "Aperçu à venir",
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
};
