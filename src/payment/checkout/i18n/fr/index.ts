import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  guardianConsent:
    "Si vous avez moins de 18 ans, il vous faut l’accord de votre représentant légal pour acheter ou souscrire un abonnement.",
  // Main checkout titles and descriptions
  title: "Créer un paiement d'abonnement",
  titleShort: "Paiement",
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
        description: "Sélectionnez la formule d'abonnement",
        placeholder: "Choisir une formule",
      },
      billingInterval: {
        label: "Périodicité de facturation",
        description: "Sélectionnez la fréquence de facturation",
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
        label: "Moyen de paiement",
        description: "Choisissez comment vous voulez payer",
        placeholder: "Sélectionner un moyen de paiement",
      },
      metadata: {
        label: "Métadonnées",
        description: "Métadonnées supplémentaires pour la session de paiement",
        placeholder: "Saisir les métadonnées en JSON",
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
      description: "Données de la session de paiement",
    },
    errors: {
      planUnknown:
        "Nous n'avons pas pu lire votre abonnement actuel, aucun paiement n'a donc été ouvert. Rien n'a été débité. Réessayez dans un instant.",
      alreadySubscribed: {
        detail: "Vous avez déjà un abonnement actif (utilisateur {{userId}})",
        title: "Déjà abonné",
        description: "Vous avez déjà un abonnement actif",
      },
      validation: {
        title: "Erreur de validation",
        description: "Paramètres de paiement invalides",
        reason: {
          yearlyNotAvailable:
            "La facturation annuelle existe uniquement pour la formule {{plan}}. Choisissez le mensuel.",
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
        detail: "Aucun compte trouvé pour l'utilisateur {{userId}}",
        title: "Introuvable",
        description: "Session de paiement introuvable",
      },
      server: {
        detail: "Impossible de lancer le paiement : {{error}}",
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
  errorDetail: "Échec du paiement : {{error}}",

  // Subscription plan labels
  plans: {
    starter: {
      title: "Starter",
    },
    plus: {
      title: "Plus",
    },
    pro: {
      title: "Pro",
    },
    ultra: {
      title: "Ultra",
    },
  },

  enums: {
    paymentProvider: {
      stripe: "Stripe",
      nowpayments: "NowPayments",
      whop: "Whop",
    },
  },

  // Billing interval labels
  billing: {
    monthly: "Mensuel",
    yearly: "Annuel",
  },
  partialCrypto: {
    shortfall: "Il manque {{shortfall}} {{currency}}.",
    proportional: "{{credits}} crédits sur {{fullCredits}} ont été ajoutés.",
    scheduled:
      "{{credits}} crédits sur {{fullCredits}} seront ajoutés au début de la période payée.",
    active:
      "Votre abonnement a été activé pour sa période de facturation habituelle. Le prochain renouvellement sera au plein tarif.",
    remainderHelp: "Contacter l’assistance pour payer le solde",
    credited: "{{credits}} crédits ont été ajoutés à votre solde.",
    title: "Paiement en cryptomonnaie incomplet",
    checkTitle: "Vérifiez votre paiement en cryptomonnaie",
    reference: "Référence NOWPayments {{paymentId}}.",
    amounts: "{{received}} sur {{expected}} {{currency}} reçus.",
    body: "Ces paiements n’ont pas encore ajouté de crédits. Contactez l’assistance avant d’envoyer d’autres fonds.",
    checkBody:
      "La mise à jour du paiement peut prendre un moment. Actualisez cette page pour vérifier son statut ou contactez l’assistance avant d’envoyer d’autres fonds.",
    support: "Contacter l’assistance",
    sendExact:
      "Pour un paiement en cryptomonnaie, assurez-vous que NOWPayments reçoit l’intégralité du montant indiqué. Si votre portefeuille ou plateforme déduit des frais de retrait, ajoutez-les au montant envoyé.",
  },
  availability: {
    purchaseDeclined:
      "Le paiement par carte est indisponible pour cet achat. Contactez l’assistance depuis votre compte pour obtenir de l’aide.",
    purchaseDeclinedCrypto:
      "Le paiement par carte est indisponible pour cet achat. Si le paiement en cryptomonnaie est proposé, vous pouvez le choisir. Vous pouvez aussi contacter l’assistance depuis votre compte.",
    purchaseDeclinedForNow:
      "Le paiement par carte est impossible pour le moment. Rien n’a été débité. Réessayez par carte dans {{minutes}} minutes.",
    upiLabel: "UPI",
    upiDescription:
      "Un seul paiement pour {{days}} jours. Pas de renouvellement automatique. Vous payez en roupies, au taux de change de Whop.",
    upiUnavailable:
      "UPI ne fonctionne qu'en Inde et pour les formules mensuelles. Choisissez un autre moyen de paiement.",
    cardRenewsDescription:
      "Visa, Mastercard et plus. Renouvelé chaque mois jusqu'à résiliation.",
    whopCardLabel: "Carte bancaire",
    whopCardDescription:
      "Visa, Mastercard et plus. Paiement sécurisé via Whop.",
    cardPaused:
      "Le paiement par carte est suspendu pour le moment. La crypto fonctionne tout de suite.",
    cardPausedError:
      "Le paiement par carte est suspendu pour le moment. Choisissez la crypto pour finaliser l'achat.",
    cardBlocked:
      "Les paiements par carte sont désactivés sur ce compte pour protéger contre la fraude aux cartes volées. Vous pouvez toujours payer en crypto.",
    cardBlockedNoCrypto:
      "Les paiements par carte sont désactivés sur ce compte pour protéger contre la fraude aux cartes volées.",
    cardBlockedAppeal: "Contester cette décision",
    prefillEmail:
      "Pré-remplir mon e-mail sur la page de paiement (transmis à ChangeNOW)",
    continueToPayment: "Passer au paiement",
    nowpaymentsCardLabel: "Carte ou crypto (NOWPayments)",
    nowpaymentsCardDescription:
      "Visa, Mastercard, Apple Pay, Google Pay ou Bitcoin, Ethereum et plus encore",
    cryptoAmountBelowMinimum:
      "Ce montant est sous le minimum crypto. Ajoutez un pack ou choisissez un plan plus grand.",
    providerFailedError:
      "Le paiement par carte ne répond pas pour le moment. Réessayez dans une minute ou payez en crypto.",
    cryptoFailedError:
      "Le paiement en crypto ne répond pas pour le moment. Réessayez dans une minute.",
  },
  processing: {
    bankAlreadyPending:
      "Un prélèvement bancaire est déjà en cours pour cet achat. Attendez la fin du paiement avant de réessayer.",
    failed:
      "Le paiement n’a pas abouti. Vous pouvez choisir un autre moyen de paiement.",
    title: "Paiement en cours",
    bank: "Un prélèvement prend généralement 2 à 5 jours ouvrés. Certaines banques prennent plus de temps.",
    delayed:
      "Votre prestataire traite encore le paiement. Cela peut prendre plusieurs jours ouvrés.",
    plan: "Votre abonnement s’active automatiquement dès que le paiement est confirmé.",
    credits:
      "Vos crédits sont ajoutés automatiquement dès que le paiement est confirmé.",
    switchCard: "Payer par carte maintenant",
    switchHelp:
      "Si les deux paiements aboutissent, nous vous rembourserons l’un des deux.",
    switchError:
      "Impossible d’ouvrir le paiement par carte. Réessayez ou attendez la confirmation de votre paiement.",
  },
  retry: {
    pendingItem: "{{item}} : pas encore payé",
    failedItem: "{{item}} : le paiement n’est pas passé",
    failedTitle: "Votre paiement n'est pas passé",
    pendingTitle: "Votre paiement n'est pas terminé",
    nothingCharged: "Rien n'a été débité.",
    confirmingTitle: "Paiement en cours de confirmation",
    confirmingBody: "Cela ne prend que quelques secondes.",
    confirmingSlow:
      "La confirmation prend un peu plus de temps. Vous recevrez un e-mail dès qu'elle aboutit.",
    idCheck: "Demander une vérification d'identité",
    pendingBody: "Reprenez là où vous vous êtes arrêté ou payez autrement.",
    reason: {
      funds:
        "Votre banque indique que la carte n'est pas suffisamment approvisionnée.",
      bankDeclined: "Votre banque a refusé le paiement.",
      notAllowed:
        "Votre carte bloque ce type d'achat. Les paiements en ligne ou à l'étranger sont souvent désactivés dans l'appli bancaire.",
      security:
        "Votre banque l'a bloqué par sécurité. Validez-le dans votre appli bancaire ou utilisez une autre carte.",
      cardDetails:
        "Les données de la carte n'ont pas été acceptées. Vérifiez le numéro, la date d'expiration et le CVC.",
      other: "Le paiement a été refusé.",
      verificationFailed:
        "La vérification auprès de votre banque n’a pas abouti.",
      verificationExpired:
        "Le délai de vérification auprès de votre banque a expiré.",
      reviewVoided: "Notre contrôle de sécurité a bloqué ce paiement.",
    },
    resumeCheckout: "Retour au paiement",
    resumeCheckoutHint:
      "Votre sélection est conservée. Les moyens de paiement disponibles s’affichent à l’étape du paiement.",
    retryCard: "Réessayer par carte",
    retryCardHint: "Une autre carte fonctionne sur la même page.",
    payCrypto: "Payer en crypto",
    payCryptoHint:
      "Bitcoin, USDT, Ethereum et plus de 100 cryptos. Sans banque au milieu.",
    packMethods:
      "La carte échoue encore ? La même page de paiement accepte aussi Apple Pay, Google Pay et, dans certains pays, le prélèvement SEPA.",
    planMethods:
      "Les plans se renouvellent à chaque période, ils demandent donc une carte ou la crypto.",
    seePlans: "Voir les plans",
    seePacks: "Acheter des crédits",
    dismiss: "Plus tard",
    opening: "Ouverture du paiement",
  },
};
