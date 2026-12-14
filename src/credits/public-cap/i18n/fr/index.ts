import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    publicCap: "plafond-public",
    admin: "admin",
  },
  get: {
    perDayUnit: "crédits/jour",
    lead: "Visiteur",
    ip: "Adresse IP",
    globalCap: "Plafond quotidien atteint",
    leadCap: "Limite visiteur atteinte",
    ipCap: "Limite IP atteinte",
    singleRequest: "Requête trop coûteuse",
    taper: "Plafond du soir : modèle plus léger proposé",
    highDemandCap: "Limite de forte demande ({{limit}} crédits/visiteur)",
    newcomerOnly: "Réservé aux nouveaux",
    failClosed: "Bloqué, contrôle du plafond en échec",
    poolReserved: "Crédits réservés",
    threshold50: "{{percent}} % du plafond utilisés",
    threshold80: "80 % du plafond utilisés",
    threshold100: "Plafond épuisé",
    other: "Autre",
    changeCap: "Modifier le plafond",
    limits: "Limites",
    capHint: "Partagé par tous les visiteurs sans offre payante",
    usedOfCap: "{{used}} sur {{cap}} utilisés",
    exceededHint:
      "Les visiteurs gratuits sont bloqués jusqu'à la remise à zéro.",
    resetAt: "Dernière remise à zéro {{time}}",
    title: "Voir le plafond public gratuit",
    titleShort: "Plafond gratuit",
    description:
      "Voir la dépense globale de crédits gratuits du jour et son plafond",
    container: {
      title: "Plafond quotidien public gratuit",
      description: "Limite de dépense quotidienne globale pour les non-payants",
    },
    spendToday: {
      content: "Dépensé aujourd'hui",
    },
    capAmount: {
      content: "Plafond quotidien",
    },
    remainingToday: {
      content: "Restant aujourd'hui",
    },
    percentUsed: {
      content: "Utilisé",
    },
    lastResetAt: {
      content: "Dernière réinitialisation",
    },
    capExceeded: {
      content: "Plafond dépassé",
    },
    perLeadCap: { content: "Plafond par lead" },
    perIpCap: { content: "Plafond par IP" },
    phase: { content: "Phase actuelle" },
    highDemandStartShare: { content: "Seuil de forte demande" },
    highDemandDailyLimit: { content: "Limite de forte demande" },
    highDemandSwitchedAt: { content: "Basculé à" },
    phaseExhausted: "Épuisé",
    phaseExhaustedHint:
      "L'usage gratuit reprend à la réinitialisation de 00:00 UTC",
    phaseNormal: "Normale",
    phaseLimited: "Limité à {{limit}} par visiteur",
    phaseSwitchedAt: "Basculé le {{time}}",
    phaseLimitedActive: "Actif dès {{percent}} % du plafond quotidien",
    phaseNormalHint:
      "Passe à {{limit}} par visiteur à {{percent}} % ({{threshold}} crédits)",
    limitedNowHint: "Limité à {{limit}} crédits/jour actuellement",
    topSpenders: { content: "Plus gros consommateurs gratuits du jour" },
    recentEvents: { content: "Événements récents du plafond" },
    noData: "Rien pour l'instant aujourd'hui.",
    success: {
      title: "Statut du plafond récupéré",
      description: "Statut du plafond public gratuit récupéré",
    },
    errors: {
      validation: {
        title: "Erreur de validation",
        description: "Paramètres de requête invalides",
      },
      network: {
        title: "Erreur réseau",
        description: "La connexion réseau a échoué",
      },
      unauthorized: {
        title: "Non autorisé",
        description: "Authentification requise",
      },
      forbidden: {
        title: "Interdit",
        description: "Accès administrateur requis",
      },
      notFound: {
        title: "Introuvable",
        description: "Configuration du plafond introuvable",
      },
      server: {
        title: "Erreur serveur",
        description: "Impossible de récupérer le statut du plafond",
      },
      unknown: {
        title: "Erreur inconnue",
        description: "Une erreur inattendue est survenue",
      },
      unsavedChanges: {
        title: "Modifications non enregistrées",
        description: "Vous avez des modifications non enregistrées",
      },
      conflict: {
        title: "Conflit",
        description: "Un conflit de ressources est survenu",
      },
    },
  },
  post: {
    perDayUnit: "crédits par jour",
    back: "Retour",
    decrease: "Réduire de 100",
    increase: "Augmenter de 100",
    title: "Modifier le plafond public gratuit",
    titleShort: "Modifier le plafond",
    description:
      "Modifier le plafond quotidien global de dépense de crédits pour les non-payants",
    capAmount: {
      label: "Plafond quotidien (crédits)",
      description:
        "Crédits maximum que l'ensemble des non-payants peut dépenser par jour",
      placeholder: "ex. 500",
    },
    perLeadCap: {
      label: "Plafond quotidien par lead (crédits)",
      description:
        "Crédits gratuits maximum qu'un invité/lead peut consommer par jour",
      placeholder: "ex. 20",
    },
    perIpCap: {
      label: "Plafond quotidien par IP (crédits)",
      description: "Crédits gratuits maximum qu'une IP peut consommer par jour",
      placeholder: "ex. 40",
    },
    message: {
      content: "Résultat",
    },
    success: {
      title: "Plafond mis à jour",
      description: "Plafond quotidien mis à jour",
    },
    errors: {
      validation: {
        title: "Erreur de validation",
        description:
          "Choisis des plafonds compris entre 0 et 10 milliards de crédits, bornes exclues.",
      },
      network: {
        title: "Erreur réseau",
        description: "La connexion réseau a échoué",
      },
      unauthorized: {
        title: "Non autorisé",
        description: "Authentification requise",
      },
      forbidden: {
        title: "Interdit",
        description: "Accès administrateur requis",
      },
      notFound: {
        title: "Introuvable",
        description: "Configuration du plafond introuvable",
      },
      server: {
        title: "Erreur serveur",
        description: "Impossible de mettre à jour le plafond",
      },
      unknown: {
        title: "Erreur inconnue",
        description: "Une erreur inattendue est survenue",
      },
      unsavedChanges: {
        title: "Modifications non enregistrées",
        description: "Vous avez des modifications non enregistrées",
      },
      conflict: {
        title: "Conflit",
        description: "Un conflit de ressources est survenu",
      },
    },
  },
  repository: {
    capAmountOverflow:
      "L’un des plafonds est trop élevé. Saisis un montant inférieur.",
    capUpdated: "Plafond quotidien fixé à {{capAmount}} crédits",
    poolExhausted:
      "Avec le trafic actuel, le quota gratuit du jour est épuisé pour toute la plateforme. Votre propre solde n'y est pour rien. Réinitialisation à 00:00 UTC. Les forfaits payants ne sont pas touchés.",
    capExceeded:
      "Avec le trafic actuel, le quota gratuit du jour est presque épuisé pour toute la plateforme, et cette demande demande plus que ce qui reste. Votre propre solde n'y est pour rien. Un modèle plus léger peut encore passer. Réinitialisation à 00:00 UTC. Les forfaits payants ne sont pas touchés.",
    leadCapExceeded:
      "Limite gratuite du jour atteinte sur cet appareil ou ce réseau. Vos crédits gratuits restent sur votre compte et fonctionneront de nouveau demain. Les crédits payants marchent tout de suite.",
    highDemandLimit:
      "Vous avez utilisé vos {{limit}} crédits gratuits du jour. En raison du trafic élevé, l'usage gratuit est plafonné à {{limit}} crédits par visiteur. Réinitialisation à 00:00 UTC. Les forfaits payants fonctionnent tout de suite.",
    reservedByRunningReply:
      "Vos crédits gratuits couvrent encore une réponse en cours. Attendez qu'elle se termine, puis renvoyez.",
    heldByRunningReply:
      "Une autre réponse utilise encore vos crédits. Attendez qu'elle se termine, puis renvoyez.",
    capUnavailable:
      "Les crédits gratuits sont temporairement indisponibles. Réessayez plus tard.",
    getCapFailed: "Impossible de récupérer la configuration du plafond gratuit",
    updateCapFailed: "Impossible de mettre à jour le plafond gratuit",
    incrementFailed: "Impossible d'enregistrer la dépense gratuite",
  },
};
