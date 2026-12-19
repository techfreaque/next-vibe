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
    highDemandCap: "Limite de forte demande (ancienne)",
    tierLimit: "Limite quotidienne du palier atteinte",
    slotFull: "Créneau horaire plein",
    stagePrompt: "Créneau chargé : invitations actives",
    stageLimited: "Créneau chargé : limites quotidiennes actives",
    stageSlotFull: "Créneau épuisé",
    slotStepFull: "Palier de l'heure épuisé",
    slotReopenWait: "Attend sa minute de réouverture",
    newcomerOnly: "Réservé aux nouveaux",
    failClosed: "Bloqué, contrôle du plafond en échec",
    poolReserved: "Crédits réservés",
    threshold50: "50 % du plafond utilisés (ancien)",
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
    stage: { content: "Étape de l'heure" },
    slotHourUtc: { content: "Heure du créneau (UTC)" },
    slotBudget: { content: "Budget horaire" },
    slotCarryOver: { content: "Report" },
    slotAvailable: { content: "Disponible cette heure" },
    slotSpend: { content: "Dépensé cette heure" },
    slotPressurePercent: { content: "Charge du créneau" },
    nextSlotAt: { content: "Prochain créneau" },
    slotReleased: { content: "Libéré jusqu'ici" },
    slotReleaseStep: { content: "Palier de libération" },
    nextReleaseAt: { content: "Prochain palier" },
    stageSwitchedAt: { content: "Étape depuis" },
    stageThresholds: { content: "Seuils des étapes" },
    tierDailyLimits: { content: "Limites quotidiennes par palier" },
    funnel: { content: "Conversion par étape (7 derniers jours)" },
    stages: {
      normal: "Normale",
      prompt: "Chargé : invitations",
      limited: "Chargé : limites quotidiennes",
      slotFull: "Créneau plein",
      exhausted: "Journée épuisée",
    },
    slotTitle: "Créneau de {{from}} à {{to}}",
    slotUsed: "{{spend}} sur {{available}} ({{percent}} %)",
    slotSplit: "Budget {{budget}} + report {{carry}}",
    slotRelease:
      "Palier {{step}} sur {{steps}} : {{released}} libérés, prochain à {{time}}",
    stageHint:
      "Invitations à {{prompt}} %, limites quotidiennes à {{limited}} %, pause à {{full}} %",
    phaseSwitchedAt: "Étape depuis {{time}}",
    tierLimitsHint:
      "Limites quotidiennes aux heures chargées : invité {{guest}}, compte {{account}}, newsletter {{newsletter}}",
    funnelCols: {
      stage: "Étape",
      visitors: "Visiteurs",
      clicked: "Clics",
      dismissed: "Fermés",
      notify: "Demandes d'e-mail (envoyés)",
      signups: "Inscriptions",
      newsletter: "Newsletter",
      checkouts: "Paiements lancés",
    },
    funnelHint:
      "Visiteurs ayant vu une invitation ou une carte à cette étape. Une conversion compte si l'action a suivi la première invitation.",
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
  settings: {
    pacing: "Répartition du budget",
    alerts: "Alertes par e-mail",
    hourlyWeights: "Pondérations horaires (UTC)",
    promptPercent: "Afficher les invitations à (%)",
    limitedPercent: "Appliquer les limites de palier à (%)",
    slotFullPercent: "Suspendre l’accès gratuit à (%)",
    guestDailyLimit: "Invité (crédits/jour)",
    accountDailyLimit: "Compte (crédits/jour)",
    newsletterDailyLimit: "Newsletter (crédits/jour)",
    exhaustedPercent: "Quota épuisé s’il reste (%)",
    taperStartPercent: "Limiter dès que la dépense atteint (%)",
    taperRequestPercent: "Par requête sous limitation (% du restant)",
    taperMinCredits: "Plafond minimal par requête (crédits)",
    dailyThresholds: "Seuils d’alerte quotidienne (%)",
    hourlyAlertEnabled: "E-mail quand le quota horaire est épuisé",
    hourlyDigestHours: "Heures entre les récapitulatifs",
    pool: "Quota commun et limitation",
    weightsHint:
      "Les poids sont ramenés à 100 %. Chaque heure affiche sa part effective et ses crédits avant report.",
    weightsError: "Au moins une pondération doit être supérieure à zéro.",
    weightRange: "Saisissez 24 poids de 0 à 100.",
    stageError:
      "Le seuil d’invitation doit précéder celui des limites, qui doit être inférieur ou égal au seuil de suspension.",
    hourPreview: "{{percent}} % · {{credits}} crédits",
    dailyThresholdHint:
      "Séparez les pourcentages entiers par des virgules. Laissez vide pour désactiver les alertes quotidiennes.",
    dailyThresholdError: "Saisissez des pourcentages entiers de 1 à 100.",
    reset: "Rétablir les valeurs par défaut",
    resetHint: "Enregistrez pour appliquer les valeurs par défaut.",
    saved: "Paramètres du quota gratuit enregistrés",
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
    tierLimit:
      "Vous avez utilisé vos {{limit}} crédits gratuits du jour. Aux heures de pointe, l'usage gratuit est plafonné à {{limit}} crédits par jour. Réinitialisation à 00:00 UTC. Les forfaits payants fonctionnent tout de suite.",
    slotFull:
      "Les crédits gratuits de cette heure sont épuisés pour tout le monde. Votre solde n'y est pour rien : le compteur repart à l'heure pile. Les forfaits payants fonctionnent tout de suite.",
    slotStepFull:
      "Les crédits gratuits sont distribués par paliers au fil de l'heure, et le palier en cours est épuisé. Votre solde n'y est pour rien : le suivant s'ouvre dans quelques minutes. Les forfaits payants fonctionnent tout de suite.",
    reservedByRunningReply:
      "Vos crédits gratuits couvrent encore une réponse en cours. Attendez qu'elle se termine, puis renvoyez.",
    heldByRunningReply:
      "Des requêtes en cours réservent encore vos crédits. Attendez qu'elles se terminent, puis renvoyez.",
    capUnavailable:
      "Les crédits gratuits sont temporairement indisponibles. Réessayez plus tard.",
    getCapFailed: "Impossible de récupérer la configuration du plafond gratuit",
    updateCapFailed: "Impossible de mettre à jour le plafond gratuit",
    incrementFailed: "Impossible d'enregistrer la dépense gratuite",
  },
};
