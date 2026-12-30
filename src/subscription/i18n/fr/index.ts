import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  churnMail: {
    canceled: "résilié",
    scheduled: "se termine en fin de période",
    protectiveIntro:
      "La protection contre la fraude à la carte a mis fin à cet abonnement. Excluez-le des résiliations et évitez tout e-mail de satisfaction ou de reconquête.",
    disputedIntro:
      "L’émetteur de la carte a signalé ou contesté le paiement. Le montant a été remboursé et l’abonnement a pris fin. Évitez les e-mails de satisfaction ou de reconquête. Cette alerte remplace toute alerte précédente qui ne mentionnait pas le motif.",
    plan: "Formule",
    provider: "Prestataire",
    status: "Statut",
    accessEnds: "Fin de l’accès",
    subscribed: "Abonnement souscrit le",
    gross: "Montant brut payé",
    refunded: "Montant remboursé",
    net: "Revenu net",
    trigger: "Déclencheur",
    reason: "Motif",
    feedback: "Avis",
    comment: "Commentaire",
    source: "Canal de signalement",
    case: "Identifiant du dossier",
    refund: "Remboursement après contestation",
    user: "Identifiant du compte",
    subscription: "Identifiant de l’abonnement",
    unknown: "aucun motif indiqué",
    days: "{{count}} jours",
    active: "jusqu’à la fin de l’accès",
    protective: "remboursement préventif lié à la fraude à la carte",
    actorAdmin: "par l’administration",
    actorCard: "automatique à cause d’une carte bloquée",
    actorRule:
      "automatique selon la règle de risque liée à un pack de crédits sur un nouvel abonnement inutilisé",
  },
  // Import checkout translations
  checkout: {
    // Main checkout titles and descriptions
    title: "Créer un paiement d'abonnement",
    description: "Créer une session de paiement Stripe pour un abonnement",
    category: "Abonnement",

    // Tags
    tags: {
      subscription: "abonnement",
      checkout: "paiement",
      stripe: "stripe",
    },

    // Form configuration
    form: {
      title: "Configuration du paiement",
      description: "Configurer les paramètres de la session de paiement",
      fields: {
        planId: {
          label: "Formule d'abonnement",
          description: "Choisissez la formule d'abonnement",
          placeholder: "Choisir une formule",
        },
        billingInterval: {
          label: "Périodicité de facturation",
          description: "Choisissez la fréquence de facturation",
          placeholder: "Choisir la périodicité",
        },
        provider: {
          label: "Prestataire de paiement",
          description: "Choisissez comment payer",
          placeholder: "Choisir un prestataire de paiement",
        },
        metadata: {
          label: "Métadonnées",
          description:
            "Métadonnées supplémentaires pour la session de paiement",
          placeholder: "Saisissez les métadonnées en JSON",
        },
      },
    },

    // Response fields
    response: {
      success: "Session de paiement créée",
      sessionId: "ID de session Stripe",
      checkoutUrl: "URL de paiement",
      message: "Message de statut",
    },

    // Error types
    errors: {
      validation: {
        title: "Erreur de validation",
        description: "Paramètres de requête invalides",
      },
      network: {
        title: "Erreur réseau",
        description: "Erreur de connexion réseau",
      },
      unauthorized: {
        title: "Non autorisé",
        description: "Authentification requise",
      },
      forbidden: {
        title: "Interdit",
        description: "Accès interdit",
      },
      notFound: {
        title: "Introuvable",
        description: "Ressource introuvable",
      },
      serverError: {
        title: "Erreur serveur",
        description: "Une erreur interne du serveur est survenue",
      },
      unknown: {
        title: "Erreur inconnue",
        description: "Une erreur inconnue est survenue",
      },
      unsavedChanges: {
        title: "Modifications non enregistrées",
        description: "Vous avez des modifications non enregistrées",
      },
      conflict: {
        title: "Conflit",
        description: "Un conflit de données est survenu",
      },
    },

    // Success types
    success: {
      title: "Succès",
      description: "Session de paiement créée",
    },

    // POST endpoint specific translations
    post: {
      title: "Créer une session de paiement",
      description: "Créer une nouvelle session de paiement d'abonnement",
      form: {
        title: "Configuration de la session de paiement",
        description: "Configurer les paramètres de la session de paiement",
      },
      response: {
        title: "Réponse du paiement",
        description: "Données de réponse de la session de paiement",
      },
      errors: {
        alreadySubscribed: {
          title: "Déjà abonné",
          description: "Vous avez déjà un abonnement actif",
        },
        validation: {
          title: "Erreur de validation",
          description: "Paramètres de paiement invalides",
          reason: {
            enterpriseCustomPricing:
              "La formule ENTERPRISE nécessite un tarif sur mesure",
          },
        },
        network: {
          title: "Erreur réseau",
          description: "Erreur de connexion réseau",
        },
        unauthorized: {
          title: "Non autorisé",
          description: "Authentification requise",
        },
        forbidden: {
          title: "Interdit",
          description: "Accès interdit",
        },
        notFound: {
          title: "Introuvable",
          description: "Session de paiement introuvable",
        },
        server: {
          title: "Erreur serveur",
          description: "Une erreur interne du serveur est survenue",
        },
        unknown: {
          title: "Erreur inconnue",
          description: "Une erreur inconnue est survenue",
        },
        unsavedChanges: {
          title: "Modifications non enregistrées",
          description: "Vous avez des modifications non enregistrées",
        },
        conflict: {
          title: "Conflit",
          description: "Un conflit de données est survenu",
        },
      },
      success: {
        title: "Succès",
        description: "Session de paiement créée",
      },
    },

    // General error message
    error: "Une erreur est survenue pendant le paiement",

    // Subscription plan labels
    plans: {
      starter: {
        title: "Starter",
      },
    },

    // Billing interval labels
    billing: {
      monthly: "Mensuel",
      yearly: "Annuel",
    },
  },

  // Main subscription domain
  category: "Facturation",

  // Tags
  tags: {
    subscription: "abonnement",
    billing: "facturation",
    get: "consulter",
    create: "créer",
    update: "modifier",
    cancel: "résilier",
  },

  // Subscription plans
  plans: {
    starter: {
      title: "Formule Starter",
    },
    professional: {
      title: "Formule Professional",
    },
    premium: {
      title: "Formule Premium",
    },
    enterprise: {
      title: "Formule Enterprise",
    },
  },

  // Billing intervals
  billing: {
    monthly: "Mensuel",
    yearly: "Annuel",
  },

  // GET endpoint
  get: {
    title: "Voir l'abonnement",
    titleShort: "Mon abonnement",
    description: "Récupérer les détails de l'abonnement actuel",
    form: {
      title: "Détails de l'abonnement",
      description: "Consultez les informations de votre abonnement actuel",
    },
  },

  // POST endpoint
  post: {
    title: "Créer un abonnement",
    titleShort: "Créer une session",
    description: "Créer un nouvel abonnement",
    form: {
      title: "Création d'abonnement",
      description: "Créer un nouvel abonnement avec la formule choisie",
    },
    errors: {
      validation: {
        title: "Saisie invalide",
        description: "Vérifiez les détails de votre abonnement et réessayez",
      },
      network: {
        title: "Erreur de connexion",
        description: "Connexion impossible. Vérifiez votre connexion Internet",
      },
      unauthorized: {
        title: "Connexion requise",
        description: "Connectez-vous pour créer un abonnement",
      },
      forbidden: {
        title: "Accès refusé",
        description: "Vous n'avez pas l'autorisation de créer un abonnement",
      },
      notFound: {
        title: "Formule introuvable",
        description: "La formule d'abonnement choisie est introuvable",
      },
      server: {
        title: "Un problème est survenu",
        description: "Nous n'avons pas pu créer votre abonnement. Réessayez",
      },
      unknown: {
        title: "Erreur inattendue",
        description: "Un problème inattendu est survenu. Réessayez",
      },
      unsavedChanges: {
        title: "Modifications non enregistrées",
        description: "Certaines modifications n'ont pas été enregistrées",
      },
      conflict: {
        title: "Abonnement existant",
        description: "Vous avez déjà un abonnement actif",
      },
    },
    success: {
      title: "Abonnement créé",
      description: "Votre abonnement est activé",
    },
  },

  // PUT endpoint
  put: {
    title: "Modifier l'abonnement",
    titleShort: "Modifier l'abo",
    description: "Modifier un abonnement existant",
    form: {
      title: "Modification de l'abonnement",
      description: "Modifiez votre formule ou votre périodicité de facturation",
    },
    errors: {
      validation: {
        title: "Modification invalide",
        description: "Vérifiez vos modifications et réessayez",
      },
      network: {
        title: "Erreur de connexion",
        description: "Impossible d'enregistrer vos modifications. Réessayez",
      },
      unauthorized: {
        title: "Connexion requise",
        description: "Connectez-vous pour modifier votre abonnement",
      },
      forbidden: {
        title: "Accès refusé",
        description:
          "Vous n'avez pas l'autorisation de modifier cet abonnement",
      },
      notFound: {
        title: "Abonnement introuvable",
        description: "Nous n'avons pas trouvé l'abonnement à modifier",
      },
      server: {
        title: "Échec de la modification",
        description:
          "Nous n'avons pas pu enregistrer vos modifications. Réessayez",
      },
      unknown: {
        title: "Erreur inattendue",
        description: "Un problème inattendu est survenu. Réessayez",
      },
      unsavedChanges: {
        title: "Modifications non enregistrées",
        description: "Certaines modifications n'ont pas été enregistrées",
      },
      conflict: {
        title: "Conflit de modification",
        description:
          "Votre abonnement a changé. Actualisez la page et réessayez",
      },
    },
    submit: {
      label: "Modifier l'abonnement",
      loading: "Modification en cours...",
    },
    success: {
      title: "Abonnement modifié",
      description: "Votre abonnement a été mis à jour",
    },
  },

  // DELETE endpoint
  delete: {
    title: "Résilier l'abonnement",
    titleShort: "Résilier l'abo",
    description: "Résilier votre abonnement",
    warning:
      "Si vous résiliez, votre accès prendra fin à la fin de la période de facturation.",
    form: {
      title: "Résiliation de l'abonnement",
      description: "Résiliez votre abonnement, avec options facultatives",
    },
    errors: {
      validation: {
        title: "Requête invalide",
        description: "Vérifiez les détails de la résiliation et réessayez",
      },
      network: {
        title: "Erreur de connexion",
        description: "Impossible de traiter la résiliation. Réessayez",
      },
      unauthorized: {
        title: "Connexion requise",
        description: "Connectez-vous pour résilier votre abonnement",
      },
      forbidden: {
        title: "Accès refusé",
        description:
          "Vous n'avez pas l'autorisation de résilier cet abonnement",
      },
      notFound: {
        title: "Abonnement introuvable",
        description: "Nous n'avons pas trouvé l'abonnement à résilier",
      },
      server: {
        title: "Échec de la résiliation",
        description: "Nous n'avons pas pu résilier votre abonnement. Réessayez",
      },
      unknown: {
        title: "Erreur inattendue",
        description: "Un problème inattendu est survenu. Réessayez",
      },
      unsavedChanges: {
        title: "Modifications non enregistrées",
        description: "Certaines modifications n'ont pas été enregistrées",
      },
      conflict: {
        title: "Conflit de résiliation",
        description:
          "Le statut de votre abonnement a changé. Actualisez la page et réessayez",
      },
    },
    submit: {
      label: "Résilier l'abonnement",
      loading: "Résiliation en cours...",
    },
    success: {
      title: "Abonnement résilié",
      description: "Votre abonnement a été résilié",
    },
  },

  // Form fields
  form: {
    fields: {
      planId: {
        label: "Formule d'abonnement",
        description: "Choisissez votre formule d'abonnement",
        placeholder: "Choisir une formule",
      },
      billingInterval: {
        label: "Périodicité de facturation",
        description: "Choisissez la fréquence de facturation",
        placeholder: "Choisir la périodicité",
      },
      payOnce: {
        label: "Payer une fois pour 30 jours",
        description:
          "UPI, en Inde uniquement. Un paiement couvre 30 jours d'une formule mensuelle et ne se renouvelle jamais.",
      },
      prefillPaymentEmail: {
        label: "Pré-remplir mon e-mail sur la page de paiement",
        description:
          "Uniquement pour la crypto et la carte via NOWPayments. Nous transmettons votre e-mail confirmé à ChangeNOW, qui gère cette page de paiement, pour vous éviter de le saisir. Désactivé, le champ reste vide.",
      },
      provider: {
        label: "Prestataire de paiement",
        description: "Choisissez votre prestataire de paiement",
      },
      catalogProductId: {
        label: "Produit du catalogue",
        description: "Lier un produit du catalogue à cet abonnement",
      },
      cancelAtPeriodEnd: {
        label: "Résilier en fin de période",
        description: "Résilier l'abonnement à la fin de la période en cours",
      },
      reason: {
        label: "Pourquoi résiliez-vous ?",
        description: "Facultatif. Choisissez le motif le plus proche.",
        placeholder: "Choisir un motif",
      },
      comment: {
        label: "Que devrions-nous corriger ?",
        description: "Facultatif. Votre message arrive directement à l'équipe.",
        placeholder: "Qu'est-ce qui vous aurait fait rester ?",
      },
    },
  },

  // Response fields
  response: {
    checkoutUrl: "URL de paiement",
    sessionId: "ID de session",
    hasSubscription: "A un abonnement",
    id: "ID d'abonnement",
    userId: "ID utilisateur",
    status: "Statut de l'abonnement",
    planId: "ID de formule",
    billingInterval: "Périodicité de facturation",
    currentPeriodStart: "Début de la période en cours",
    currentPeriodEnd: "Fin de la période en cours",
    renewalCharge: "Prochain prélèvement",
    accountCurrency: "Devise du compte",
    cancelAtPeriodEnd: "Résiliation en fin de période",
    cancelAt: "Résiliation le",
    canceledAt: "Résilié le",
    endedAt: "Terminé le",
    gracePeriodEndsAt: "Fin du délai de grâce",
    retryPaymentUrl: "Lien pour relancer le paiement",
    cardCountry: "Pays de la carte",
    recentCardAuthFailure: "Échec récent d'authentification de la carte",
    oneTime: "Payé en une fois",
    canPayAgain: "Peut être payé à nouveau",
    canKeep: "Résiliation annulable",
    upiAvailable: "UPI disponible",
    checkoutProviders: "Moyens de paiement disponibles",
    nowPaymentsAcceptsCards: "Le paiement crypto accepte les cartes",
    cardPaymentsBlocked: "Paiements par carte bloqués",
    cryptoMinUsd: "Minimum crypto (USD)",
    unpaidCheckout: "Paiement non terminé",
    trialStart: "Début de l'essai",
    trialEnd: "Fin de l'essai",
    success: "Opération réussie",
    message: "Message de statut",
    subscriptionId: "ID d'abonnement",
    stripeCustomerId: "ID client Stripe",
    updatedFields: "Champs modifiés",
    endsAt: "Se termine le",
    createdAt: "Créé le",
    updatedAt: "Modifié le",
    provider: "Prestataire de paiement",
    providerSubscriptionId: "ID d'abonnement chez le prestataire",
  },

  // Error types
  errors: {
    tierChange: {
      pastDue:
        "Votre dernier renouvellement est encore en attente. Renouvelez d'abord votre formule, puis changez-en.",
      notActive:
        "Votre formule n'est pas active. Démarrez une nouvelle formule.",
      oneTime:
        "Cette formule a été payée en une fois. Choisissez la nouvelle quand elle se termine.",
      cryptoNotSupported:
        "Une formule payée en crypto ne change pas en cours de période. Choisissez la nouvelle quand celle-ci se termine.",
      paymentRequired:
        "Votre banque demande une confirmation pour la mise à niveau. Ouvrez la facture pour la terminer : {{url}}",
      failed: "Le changement de formule a échoué : {{error}}",
      upgraded:
        "Passage à {{plan}}. {{credits}} crédits en plus pour cette période.",
      changed: "Formule changée : {{plan}}.",
      downgraded:
        "Passage à {{plan}} au prochain renouvellement. Vous gardez vos crédits actuels jusque-là.",
      unchanged: "Vous avez déjà cette formule.",
      yearlyAtRenewal:
        "Une formule annuelle change au renouvellement, ainsi aucun mois payé n'est perdu. Choisissez la nouvelle à la fin de l'année, ou écrivez au support pour changer plus tôt.",
      cardUnavailable:
        "Le paiement par carte est indisponible pour le moment. Réessayez plus tard, ou écrivez au support et nous changeons votre formule.",
      checkoutOpened: "Ouverture du paiement de votre nouvelle formule...",
    },
    validation: {
      title: "Erreur de validation",
      description: "Paramètres d'abonnement invalides",
    },
    network: {
      title: "Erreur réseau",
      description: "Erreur de connexion réseau",
    },
    unauthorized: {
      title: "Non autorisé",
      description: "Authentification requise",
    },
    forbidden: {
      title: "Interdit",
      description: "Accès interdit",
    },
    notFound: {
      title: "Introuvable",
      description: "Abonnement introuvable",
    },
    not_found: "Abonnement introuvable",
    not_found_description: "L'abonnement demandé est introuvable",
    server: {
      title: "Erreur serveur",
      description: "Une erreur interne du serveur est survenue",
    },
    serverError: {
      title: "Erreur serveur",
      description: "Une erreur interne du serveur est survenue",
    },
    unknown: {
      title: "Erreur inconnue",
      description: "Une erreur inconnue est survenue",
    },
    unsavedChanges: {
      title: "Modifications non enregistrées",
      description: "Vous avez des modifications non enregistrées",
    },
    use_checkout_flow:
      "Passez par le parcours de paiement pour souscrire un abonnement",
    use_checkout_flow_description:
      "La création directe d'abonnement n'est pas autorisée. Passez par le parcours de paiement.",
    conflict: {
      title: "Conflit",
      description: "Un conflit de données est survenu",
    },
    sync_failed:
      "Impossible de synchroniser l'abonnement avec la base de données",
    database_error: "Erreur de base de données : {{error}}",
    create_crashed: "La création de l'abonnement a échoué",
    cancel_failed: "Impossible de résilier l'abonnement : {{error}}",
    user_not_found: "Utilisateur introuvable",
    stripe_customer_creation_failed: "Impossible de créer le client Stripe",
    not_implemented_on_native:
      "{{method}} n'est pas disponible sur la plateforme native. Utilisez la version web pour cette opération.",
    no_provider_id: "Aucun ID de prestataire de paiement trouvé",
  },

  sync: {
    failed: "Impossible de synchroniser l'abonnement : {{error}}",
    stripe_error: "Erreur de synchronisation Stripe : {{error}}",
    success: "Abonnement synchronisé",
  },

  // Cancel operation
  cancel: {
    success: "Abonnement résilié",
  },

  // Success types
  success: {
    title: "Succès",
    description: "Opération terminée",
  },

  // Status translations
  status: {
    incomplete: "Incomplet",
    incomplete_expired: "Incomplet expiré",
    trialing: "En essai",
    active: "Actif",
    pastDue: "Paiement en retard",
    canceled: "Résilié",
    unpaid: "Impayé",
    paused: "En pause",
  },

  // Email translations
  payOnce: {
    picked: "{{plan}} : {{credits}} crédits pour {{days}} jours",
    credits: "{{credits}} crédits pour {{days}} jours",
    note: "Avec UPI, vous payez une fois pour {{days}} jours, sans renouvellement automatique. Par carte, la formule se renouvelle chaque mois.",
    status:
      "Payé en une fois, actif jusqu'au {{date}}. Pas de renouvellement automatique.",
    payAgain: "Payer les {{days}} prochains jours",
    payAgainHint:
      "Les {{days}} nouveaux jours commencent le {{date}} : vous n'en perdez aucun.",
    nothingToCancel:
      "Cette formule a été payée en une fois et s'arrête d'elle-même. Il n'y a rien à résilier.",
  },
  email: {
    success: {
      headline: "C'est parti. Sans censure, sans sermons.",
      subject: "Votre abonnement {{appName}} est actif",
      previewText:
        "{{privateName}}, c'est activé. {{subscriptionCredits}} crédits/mois, {{modelCount}} modèles de chat, zéro restriction.",
      activeBadge: "Actif",
      greeting: "Bonjour {{privateName}},",
      intro:
        "Votre abonnement {{appName}} est actif. Les {{modelCount}} modèles de chat sont à votre disposition dès maintenant.",
      models: {
        title: "{{modelCount}} modèles de chat en trois catégories",
        sample: "Une sélection des modèles disponibles :",
        mainstream: "Grand public",
        mainstreamHint: "Modèles d'IA de fournisseurs connus.",
        open: "Open source",
        openHint: "Modèles d'IA dont les poids sont publics.",
        uncensored: "Non censurés",
        uncensoredHint: "Modèles d'IA avec moins de restrictions de contenu.",
      },
      included: {
        title: "Votre abonnement comprend :",
        credits:
          "{{subscriptionCredits}} crédits par mois (renouvelés automatiquement)",
        creditsOnce:
          "{{subscriptionCredits}} crédits, disponibles tout de suite",
        ends: "Payé en une fois, actif jusqu'au {{date}}, sans renouvellement automatique",
        nolimits:
          "Pas de limite quotidienne : utilisez vos crédits quand vous voulez",
        uncensored:
          "Accès à des modèles d'IA non censurés pour les questions controversées, les débats critiques et les sujets tabous",
        cancel: "Résiliable à tout moment dans les paramètres de votre compte",
      },
      cta: "Commencer à discuter",
      packs: {
        title: "Crédits supplémentaires, disponibles à tout moment",
        description:
          "Si vous avez besoin de crédits supplémentaires, vous pouvez acheter {{packCredits}} crédits pour {{packPrice}} à tout moment. Ils s'ajoutent à votre solde mensuel et n'expirent pas.",
      },
      manageOnce: "Retrouvez votre formule à tout moment dans",
      manage: "Gérez ou résiliez votre abonnement à tout moment dans",
      manageLink: "les paramètres de votre compte",
      signoff: "Bonnes discussions,\nL'équipe {{appName}}",
    },
  },

  // Email template metadata (for preview registry)
  emailTemplates: {
    success: {
      name: "E-mail de confirmation d'abonnement",
      description:
        "E-mail de confirmation envoyé quand un utilisateur active un abonnement",
      category: "abonnement",
      preview: {
        privateName: {
          label: "Nom de l'utilisateur",
          description: "Le nom affiché de l'utilisateur",
        },
        userId: {
          label: "ID utilisateur",
          description: "L'identifiant unique de l'utilisateur",
        },
        leadId: {
          label: "ID du lead",
          description: "L'identifiant du lead associé",
        },
        planName: {
          label: "Nom de la formule",
          description: "Le nom de la formule d'abonnement",
        },
      },
    },
  },

  // Widget-specific keys (cancel confirmation dialog, etc.)
  widget: {
    renewal: {
      label: "Renouvellement automatique",
      turnOff: "Désactiver le renouvellement automatique",
      title: "Désactiver le renouvellement automatique ?",
      description:
        "Vous gardez l’accès jusqu’à la fin de la période de facturation en cours. Votre abonnement ne sera pas renouvelé.",
      keep: "Garder le renouvellement automatique",
    },
    back: "Retour",
    confirm: {
      title: "Résilier votre abonnement ?",
      description:
        "Votre accès prendra fin à la fin de la période de facturation. Impossible d'annuler.",
      cancel: "Garder l'abonnement",
      proceed: "Oui, résilier",
    },
  },

  // Widget display keys
  title: "Votre abonnement",
  description: "Gérez votre abonnement et votre facturation",
  notAvailable: "N/D",
  canceledOn: "Résilié le",
  endedOn: "Terminé le",
  billingInterval: "Périodicité de facturation",
  currentPeriodStart: "Début de la période en cours",
  endsOn: "Se termine le",
  nextBillingDate: "Prochaine facturation",
  cancellation: {
    title: "Résiliation programmée",
    description:
      "Votre abonnement sera résilié le {{date}}. Vous gardez l'accès jusque-là.",
    keep: {
      button: "Garder {{plan}}",
      note:
        "Si vous le gardez, rien à payer aujourd’hui. Il se renouvellera le {{date}}.",
      notePrice:
        "Si vous le gardez, rien à payer aujourd’hui, puis {{price}} le {{date}}.",
      failed:
        "Cela n’a pas marché. {{plan}} se termine toujours à la date indiquée. Réessayez.",
    },
  },
  canceled: {
    title: "Abonnement terminé",
    description:
      "Votre abonnement est terminé. Renouvelez-le pour retrouver toutes les fonctionnalités.",
  },
  pastDue: {
    renewalPaused: "Votre abonnement par carte n’a pas été renouvelé",
    title: "Votre dernier paiement n'est pas passé",
    description:
      "Votre forfait reste actif jusqu’au {{date}}. D’ici là, vous pouvez acheter un pack de crédits.",
    reason:
      "Souvent, la banque bloque le paiement en attendant votre accord (3D Secure ou code OTP).",
    indiaMandate:
      "Votre carte est indienne : les banques indiennes n'autorisent les prélèvements récurrents par carte qu'avec un e-mandat validé, et au-delà de 15 000 ₹ chaque prélèvement demande votre code OTP. Surveillez le SMS ou la notification de votre banque avant chaque renouvellement.",
    retry: "Valider ou relancer le paiement",
    buyPack: "Recharger avec un pack de crédits",
    payCrypto: "Payer en crypto",
  },
  checkoutTip: {
    title: "Votre carte demande un code ?",
    body: "Validez le code OTP ou la vérification 3D Secure dans l'application de votre banque ou par SMS, et gardez l'onglet de paiement ouvert jusqu'à la confirmation.",
    india:
      "Cartes indiennes : les paiements internationaux en ligne sont souvent désactivés par défaut. Activez-les dans l'application de votre banque (gestion de la carte), puis réessayez.",
    other: "Toujours bloqué ? Essayez une autre carte ou payez en crypto.",
  },
  planUnknown: {
    title: "Votre abonnement ne se charge pas pour le moment",
    body: "Votre abonnement n'a pas changé. Les achats reprennent dès qu'il est chargé.",
    retry: "Réessayer",
  },
  noSubscription: {
    title: "Aucun abonnement actif",
    description:
      "Un abonnement ajoute des crédits chaque mois pour tous les modèles. Vos crédits actuels restent jusqu'à leur expiration.",
    cta: "Voir les formules",
  },
  manage: {
    nowpayments: {
      info: "Contactez le support pour gérer votre abonnement NowPayments.",
      button: "Gérer l'abonnement",
    },
    stripe: {
      button: "Gérer l'abonnement",
    },
    whop: {
      button: "Moyen de paiement et factures",
    },
    portal: {
      error: "Impossible d'ouvrir l'espace client. Réessayez.",
    },
  },

  // Enum translations
  enums: {
    plan: {
      subscription: "Starter",
      plus: "Plus",
      pro: "Pro",
      ultra: "Ultra",
    },
    status: {
      incomplete: "Incomplet",
      incompleteExpired: "Incomplet expiré",
      trialing: "En essai",
      active: "Actif",
      pastDue: "Paiement en retard",
      canceled: "Résilié",
      unpaid: "Impayé",
      paused: "En pause",
      canceling: "Résiliation en cours",
    },
    billing: {
      monthly: "Mensuel",
      yearly: "Annuel",
    },
    cancellation: {
      tooExpensive: "Trop cher",
      missingFeatures: "Fonctionnalités manquantes",
      switchingService: "Passage à un autre service",
      unused: "Pas assez utilisé",
      customerService: "Service client",
      tooComplex: "Trop compliqué",
      lowQuality: "Qualité insuffisante",
      technicalIssues: "Problèmes techniques",
      badExperience: "Mauvaise expérience",
      other: "Autre",
    },
    cancellationTrigger: {
      customerRequest: "Demande du client",
      paymentFailed: "Paiement échoué",
      paymentDisputed: "Paiement contesté",
      retentionPolicy: "Résiliation automatique",
      issuerAlertRefund:
        "Remboursé après une alerte de litige de la banque émettrice",
      protectiveRefund: "Remboursement préventif (protection contre la fraude)",
    },
    cancellationSource: {
      provider: "Prestataire de paiement",
      inApp: "Dans l'app",
      admin: "Admin",
      system: "Système",
    },
    paymentProvider: {
      nowpayments: "NowPayments",
      stripe: "Stripe",
      whop: "Whop",
    },
  },

  // Buy / pricing page translations
  quickCheckout: {
    pack: {
      title: "{{credits}} crédits",
      note: "Recharge unique. N'expirent jamais.",
      aria: "Acheter {{credits}} crédits pour {{price}}, paiement unique",
    },
    plan: {
      title: "{{credits}} crédits / mois",
      note: "{{plan}}. Sans engagement.",
      perMonth: "/mois",
      aria: "Démarrer {{plan}} : {{credits}} crédits chaque mois pour {{price}}",
    },
    upgrade: {
      title: "Passer à {{plan}}",
      note: "{{credits}} crédits / mois",
      aria: "Passer à {{plan}} : {{credits}} crédits chaque mois pour {{price}}",
      confirm:
        "Vous payez maintenant la différence pour le reste de la période. Les crédits en plus arrivent tout de suite.",
      confirmButton: "Confirmer",
      confirmCheckout:
        "Le paiement par carte s'ouvre pour la nouvelle formule. Elle démarre aujourd'hui avec tous ses crédits, et vous gardez ceux que vous avez.",
      cancel: "Annuler",
      working: "Changement en cours...",
    },
    opening: "Ouverture du paiement...",
    secure: "Carte ou crypto.",
    secureCard: "Paiement par carte, réglé en quelques secondes.",
    allPlans: "Toutes les formules et la crypto",
    moreOptions: "Crypto et autres options",
    error: "Le paiement ne s'est pas ouvert. Réessayez.",
  },
  tiers: {
    timing: {
      cancelBeforeInterval:
        "Pour changer la fréquence de paiement, annule d’abord le changement prévu depuis ton offre actuelle.",
      nextAfterCheckout:
        "Si tu paies aujourd’hui, le prochain renouvellement est prévu le {{date}} pour {{price}}. Les conditions définitives s’afficheront au moment de payer.",
      replacesSchedule:
        "Le passage au paiement annule le changement déjà prévu.",
      checking: "Vérification du prix au renouvellement…",
      laterUpgrade: "Passer à l’offre supérieure le {{date}}",
      heading: "Quand souhaitez-vous changer d’abonnement ?",
      downgradeHeading:
        "Votre nouvelle formule prendra effet à la fin de la période de facturation en cours.",
      now: "Passer à l’offre supérieure",
      nowBody:
        "Vous payez {{price}} aujourd’hui. La nouvelle période de facturation commence aujourd’hui avec {{credits}} crédits. Les jours restants de l’offre actuelle sont perdus. Vos crédits actuels gardent leur date d’expiration.",
      later: "Changer le {{date}}",
      laterBody:
        "Vous ne payez rien aujourd’hui. Le {{date}}, vous paierez {{price}} et recevrez {{credits}} crédits. D’ici là, vous gardez votre offre et vos crédits actuels.",
      planned: "Passage à {{plan}} le {{date}} · {{price}}",
      nowInstead: "Passer à l’offre supérieure maintenant",
      cancel: "Annuler le changement",
      canceled: "Votre changement programmé a été annulé.",
      unavailable:
        "Le changement au renouvellement est actuellement indisponible.",
      notPossible:
        "Cette offre ne peut pas changer toute seule. Résiliez-la : vous la gardez jusqu’au dernier jour payé. Ensuite, choisissez la nouvelle ici. D’ici là, vous ne payez rien.",
      cancelFailed:
        "Cela n’a pas marché. Le changement est toujours prévu. Réessayez dans un instant.",
      keepCurrent: "Garder mon offre actuelle",
    },
    examples: {
      heading: "Ce que {{credits}} crédits par mois vous offrent",
      subheading: "Messages par mois avec quelques modèles populaires.",
      perMessage: "env. {{credits}} crédits par message",
      messages: "env. {{amount}} messages",
      note: "Mesuré sur les vraies conversations de nos abonnés. Les longues conversations coûtent plus, les questions courtes moins.",
    },
    faq: {
      heading: "Questions avant de payer",
      credit: {
        question: "Combien vaut un crédit ?",
        answer:
          "Un crédit vaut {{unitPrice}}. Les modèles légers coûtent moins d’un crédit par message, les modèles de pointe davantage. Les exemples ci-dessus utilisent les vrais prix des modèles.",
      },
      unused: {
        question: "Que deviennent les crédits non utilisés ?",
        answer:
          "Les crédits de la formule couvrent votre mois de facturation et se rechargent au renouvellement. Les packs de crédits n’expirent jamais.",
      },
      cancel: {
        question: "Puis-je résilier ?",
        answer:
          "Oui, à tout moment, ici même. Vous gardez votre formule et ses crédits jusqu’à la fin de la période payée.",
      },
      free: {
        question: "Qu’est-ce qui reste gratuit ?",
        answer:
          "Sans compte, vous pouvez utiliser jusqu’à {{freeCreditsGuest}} crédits gratuits par mois. Jusqu’à {{freeCreditsSignedIn}} crédits gratuits par mois avec un compte vérifié, ou {{freeCreditsMax}} avec le bonus de la newsletter.",
      },
      api: {
        question: "Une formule débloque-t-elle l’API ?",
        answer:
          "Oui. Toute formule ou tout pack de crédits débloque les clés API pour les clients compatibles OpenAI et Anthropic. Les crédits gratuits, non.",
      },
      pay: {
        question: "Comment payer ?",
        answer: "Par carte via Whop, ou en crypto via NOWPayments.",
      },
      more: "Plus de réponses dans le centre d’aide",
    },
    heading: "Choisissez votre formule",
    subheading:
      "Des crédits neufs chaque mois pour les {{modelCount}} modèles. Sans engagement.",
    changeHeading: "Changer de formule",
    changeSubheading: "Vous êtes sur {{plan}} : {{credits}} crédits par mois.",
    recommended: "Recommandé",
    current: "Votre formule",
    perMonth: "/ mois",
    perYear: "/ an",
    creditsPerMonth: "crédits / mois",
    picked: "{{plan}} : {{credits}} crédits chaque mois",
    pickedNote:
      "Les {{modelCount}} modèles. Crédits renouvelés chaque mois. Sans engagement.",
    cta: {
      start: "Choisir {{plan}}",
      upgrade: "Passer à {{plan}}",
      downgrade: "Passer à {{plan}} au renouvellement",
      intervalYearly: "Passer à {{plan}} en annuel",
      intervalMonthly: "Passer à {{plan}} en mensuel",
      current: "Votre formule actuelle",
    },
    signInHint: "Créez un compte gratuit pour démarrer une formule.",
    cryptoHint:
      "Payer en crypto ? Plus, Pro et Ultra au mois ou à l'année, Starter à l'année.",
    confirm: {
      upgradeTitle: "Passer à {{plan}} ?",
      upgradeBody:
        "Vous payez maintenant la différence pour le reste de la période, et les crédits en plus arrivent tout de suite. Dès le prochain renouvellement : {{price}} par mois pour {{credits}} crédits.",
      upgradeButton: "Payer et changer",
      downgradeAt: "Changer le {{date}}",
      downgradeAtBody:
        "Vous conservez votre offre et vos crédits actuels jusqu’au {{date}}. Aucun prélèvement aujourd’hui. À partir de cette date, vous payez {{price}} {{period}} et recevez {{credits}} crédits par mois au lieu de {{previousCredits}}. Vous gardez accès aux mêmes fonctionnalités.",
      downgradeTitle: "Passer à {{plan}} ?",
      downgradeBody:
        "Prend effet à votre prochain renouvellement, le {{date}}. D'ici là, vous gardez votre formule et vos crédits. Ensuite : {{price}} par mois pour {{credits}} crédits.",
      downgradeButton: "Changer au renouvellement",
      intervalTitle: "Changer de facturation ?",
      intervalBody:
        "Votre période de facturation repart aujourd'hui et Stripe règle la différence au prorata. Nouvelle formule : {{plan}}, {{price}}{{period}}, {{credits}} crédits par mois.",
      intervalButton: "Changer la facturation",
      checkoutNowBody:
        "Vous payez {{price}} {{period}} par carte. L’offre {{plan}} commence aujourd’hui et comprend {{credits}} crédits par mois. Vos crédits actuels gardent leur date d’expiration et votre ancien abonnement cesse de se renouveler.",
      checkoutLaterBody:
        "Vous payez aujourd’hui {{price}} {{period}} par carte. L’offre {{plan}} commence le {{date}}, à la fin de votre période déjà payée. Vous conservez votre offre et vos crédits actuels jusque-là.",
      checkoutButton: "Continuer vers le paiement",
      cancel: "Pas maintenant",
      working: "Changement en cours...",
    },
    packsLocked: {
      title: "Packs de crédits : {{price}} les {{credits}} crédits",
      body: "Les packs rechargent une formule active. Démarrez une formule, puis ajoutez des packs quand vous êtes à court. Ils n'expirent jamais.",
    },
    topUp: {
      heading: "Recharger",
      subheading:
        "À court avant le renouvellement ? Les packs s'ajoutent à votre formule et n'expirent jamais.",
    },
  },
  buy: {
    provider: {
      stripe: "Carte, PayPal et portefeuilles",
      stripeDescription: "Carte, PayPal, Apple Pay, Google Pay via Stripe",
      nowpayments: "Crypto (NowPayments)",
      nowpaymentsDescription: "Payez en Bitcoin, Ethereum et plus encore",
      cryptoAmountTooLow:
        "Ce montant est sous le minimum crypto. Choisissez la facturation annuelle ou un plan plus grand.",
    },
    login: "Se connecter",
    signup: "S'inscrire gratuitement",
  },

  // Page metadata
  meta: {
    subscription: {
      title: "Abonnement",
      description: "Gérez votre abonnement et votre facturation",
    },
    buyCredits: {
      title: "Acheter des crédits",
      description: "Achetez des crédits supplémentaires pour votre compte",
    },
    history: {
      title: "Historique de facturation",
      description: "Consultez l'historique de vos factures et transactions",
    },
    overview: {
      title: "Vue d'ensemble de l'abonnement",
      description: "Consultez le statut et les détails de votre abonnement",
    },
  },
};
