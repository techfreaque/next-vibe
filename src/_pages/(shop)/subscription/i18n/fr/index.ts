import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  plansPage: {
    other: "Autres moyens de paiement",
    benefits:
      "Recevez plus de crédits chaque mois, achetez des lots sans date d’expiration et utilisez l’API. Le même solde sert pour discuter, y compris avec des modèles non censurés, et pour utiliser les fonctions d’image, de vidéo et de voix disponibles.",
    renews: "Renouvellement le {{date}} pour {{price}}.",
    renewsOn: "Renouvellement le {{date}}.",
    ends: "Se termine le {{date}}. Plus rien ne sera débité.",
    chatBack: "Retour à votre discussion",
    chatUnsent: "Votre message est toujours là. Il ne reste qu’à l’envoyer.",
  },
  buyHeading: "Offres et packs de crédits",
  subscription: {
    title: "Crédits et abonnement",
    description: "Gérez vos crédits et votre abonnement mensuel",
    billingInterval: "Périodicité de facturation",
    currentPeriodStart: "Début de la période en cours",
    nextBillingDate: "Prochaine facturation",
    endsOn: "Fin de l'abonnement le",
    canceledOn: "Résilié le",
    endedOn: "Terminé le",
    cancellation: {
      title: "Résiliation programmée",
      description:
        "Votre abonnement prendra fin le {{date}}. Vous gardez l'accès jusque-là.",
    },
    canceled: {
      title: "Abonnement résilié",
    },
    manage: {
      stripe: {
        button: "Gérer l'abonnement",
      },
      nowpayments: {
        button: "Voir les détails de l'abonnement",
        info: "Votre abonnement est géré par e-mail. Consultez votre boîte de réception : NOWPayments vous y envoie les liens de paiement et les détails de l'abonnement.",
      },
      portal: {
        error: "Impossible d'ouvrir le portail de facturation. Réessayez.",
      },
    },
    overview: {
      howItWorks: {
        title: "Comment fonctionnent les crédits",
        description:
          "Un solde commun à tous les modèles. Commencez avec des crédits gratuits ou choisissez une offre payante.",
        expiring: {
          title: "Offres mensuelles",
          description:
            "Offres de {{minPrice}} à {{maxPrice}} par mois, jusqu'à {{maxCredits}} crédits. Les {{modelCount}} modèles inclus.",
        },
        permanent: {
          title: "Packs de crédits",
          description:
            "Seuls les comptes qui ont un abonnement actif peuvent acheter des recharges. Chaque recharge coûte {{packPrice}} et ajoute {{packCredits}} crédits sans date d’expiration.",
        },
        free: {
          title: "Crédits gratuits",
          description:
            "Sans compte, vous pouvez utiliser jusqu’à {{guest}} crédits gratuits par mois. Jusqu’à {{signedIn}} crédits gratuits par mois avec un compte vérifié, ou {{max}} avec le bonus de la newsletter. Les crédits gratuits ne donnent pas accès aux clés API ni à l’achat de packs.",
        },
      },
      plans: {
        title: "Offres d’abonnement",
        chooseLink: "Comparer et choisir une offre",
        perMonth: "{{price}} / mois",
        creditsPerMonth: "{{credits}} crédits / mois",
        perYear: "Facturation annuelle : {{price}} par an",
      },
      costs: {
        title: "Ce que ça coûte",
        features: {
          title: "Fonctionnalités",
          braveSearchLabel: "Recherche Brave (par recherche)",
          mojeekSearchLabel: "Recherche Mojeek (par recherche)",
          yepSearchLabel: "Recherche Yep (par recherche)",
          kagiSearchLabel: "Recherche Kagi (par recherche)",
          fetchUrlLabel: "Récupérer un site en texte (par récupération)",
        },
      },
    },
    tabs: {
      overview: "Aperçu",
      buy: "Acheter des crédits",
      history: "Historique",
      plans: "Offres",
    },
    purchaseSuccess: {
      planHeadline: "Votre offre est active",
      packHeadline: "Vos crédits sont arrivés",
      plan: "Offre",
      credits: "Crédits",
      creditsMonthly: "{{credits}} crédits par mois",
      creditsAdded: "Sur votre solde",
      creditsPending: "Arrivent dans quelques secondes",
      renewsOn: "Renouvellement le",
      activeUntil: "Active jusqu'au",
      balance: "Votre solde",
      reminder:
        "Nous vous prévenons par e-mail {{days}} jours avant chaque renouvellement.",
      startChatting: "Commencer à discuter",
      manage: "Gérer l'abonnement",
    },
    payment: {
      success: {
        title: "Paiement réussi",
        subscription:
          "Votre abonnement est activé ! Vos crédits seront disponibles dans quelques instants.",
        credits:
          "Votre achat de pack de crédits a réussi ! Vos crédits seront disponibles dans quelques instants.",
      },
    },
  },
  meta: {
    category: "Tarifs",
    imageAlt: "Tarifs {{appName}} : des crédits pour chaque modèle d'IA",
    keywords:
      "tarifs chat IA, tarifs IA non censurée, IA payée au message, crédits IA, {{appName}}",
    overview: {
      title: "Abonnement et tarifs IA sans censure | {{appName}}",
      heading: "Abonnement et tarifs IA sans censure",
      description:
        "Jusqu'à {{freeCredits}} crédits gratuits par mois, sans carte. Offres dès {{subPrice}} ({{subCredits}} à {{maxCredits}} crédits) pour {{modelCount}} modèles IA, classiques et sans censure.",
    },
    buyCredits: {
      title: "Offres et packs de crédits | {{appName}}",
      description:
        "Offres à partir de {{subPrice}} pour {{subCredits}} crédits par mois. L’achat de recharges nécessite un abonnement actif.",
    },
    prices: {
      title: "Tarifs des modèles d’IA | {{appName}}",
      description:
        "Le prix en crédits de chacun des {{modelCount}} modèles d’IA : chat, images, vidéo, musique et voix. {{subCredits}} crédits par mois dès {{subPrice}}.",
    },
    history: {
      title: "Historique des crédits | {{appName}}",
      description:
        "Chaque crédit, entrant et sortant : achats, crédits mensuels, gains de parrainage et coût de chaque discussion.",
    },
  },
};
