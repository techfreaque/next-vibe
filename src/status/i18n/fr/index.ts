import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    status: "État du système",
  },
  enums: {
    component: {
      platform: "Site et API",
      database: "Base de données",
      aiChat: "Chat IA",
    },
    state: {
      operational: "Opérationnel",
      degraded: "Perturbé",
      down: "Panne",
      maintenance: "Maintenance",
      noData: "Pas de données",
    },
    impact: {
      minor: "Mineur",
      major: "Majeur",
      maintenance: "Maintenance",
    },
    incidentState: {
      scheduled: "Planifié",
      investigating: "Analyse en cours",
      identified: "Cause trouvée",
      monitoring: "Sous surveillance",
      resolved: "Résolu",
    },
  },
  get: {
    title: "État du système",
    titleShort: "État",
    description:
      "Tout fonctionne ? État actuel du site, de la base de données et du chat IA, disponibilité sur 90 jours et chaque incident avec son suivi.",
    success: "État chargé",
  },
  page: {
    metaTitle: "État des IA : ChatGPT, Claude, Gemini ou Grok en panne ?",
    metaDescription:
      "Ce qu'OpenAI, Anthropic, Google et xAI disent de leurs IA en ce moment, mis à jour chaque minute. Et l'état de {{appName}} avec sa disponibilité sur 90 jours.",
    aiMetaTitle: "{{name}} en panne ? L'état en ce moment",
    aiMetaDescription:
      "Ce que {{maker}} dit de {{name}} en ce moment, chaque panne des {{days}} derniers jours, comment savoir si le problème vient de chez vous et un modèle qui répond en attendant.",
    aiHeading: "{{name}} est-il en panne ?",
    keywords: "état ia",
    aiKeywords: "{{name}} en panne, {{name}} ne marche pas, état {{name}}",
    otherAis: "Vous cherchez une autre IA ?",
  },
  ai: {
    title: "Votre IA est-elle en panne ?",
    titleShort: "État des IA",
    description:
      "Ce que les éditeurs de ChatGPT, Claude, Gemini, Grok, DeepSeek et Perplexity disent de leurs propres services en ce moment, les derniers jours et un modèle qui répond ici en attendant.",
    service: "IA",
    serviceHint: "L'IA à afficher. Laissez vide pour toutes les voir.",
    names: {
      chatgpt: "ChatGPT",
      claude: "Claude",
      gemini: "Gemini",
      grok: "Grok",
      deepseek: "DeepSeek",
      perplexity: "Perplexity",
    },
    state: {
      ok: "Aucun problème signalé",
      problem: "Problème signalé",
      outage: "Panne signalée",
      unknown: "Illisible pour l'instant",
      noData: "Pas de données",
    },
    verdict: {
      ok: "{{maker}} dit que non.",
      problem: "Oui, en partie.",
      outage: "Oui.",
      unknown: "Nous ne savons pas.",
    },
    answer: {
      ok: "La page d'état officielle n'affiche aucun problème avec {{name}}.",
      problem: "{{maker}} signale un problème avec {{name}}.",
      outage: "{{maker}} signale une panne de {{name}}.",
      unknown:
        "La page d'état de {{maker}} est illisible pour l'instant. Les derniers jours manquent donc aussi.",
    },
    since: "Depuis {{time}}",
    readAt: "Source : page d'état de {{maker}}, {{time}}",
    openSource: "Ouvrir la page d'état officielle",
    lastProblem: "Dernier problème signalé : {{time}}",
    lag: "Toujours en panne chez vous ? Les pages officielles ont parfois du retard.",
    steps: "Essayez ces quatre étapes",
    affected: "Concerné : {{parts}}",
    answeredHour:
      "Des modèles de {{maker}} ont répondu ici dans la dernière heure.",
    answeredDay:
      "Des modèles de {{maker}} ont répondu ici dans les dernières 24 heures.",
    answeredNote: "Cela ne dit rien de l'application {{name}}.",
    alternative: {
      title: "Continuez en attendant",
      titleIdle: "Besoin d'une réponse maintenant ?",
      sameMaker:
        "{{model}} sur {{app}} est aussi un modèle de {{maker}}. Il a répondu depuis le début du problème.",
      other:
        "{{model}} sur {{app}} lit le texte et les images et écrit du code.",
      answeredHour: "Le modèle a répondu dans la dernière heure.",
      free: "Essai gratuit, sans compte.",
      button: "Interroger {{model}}",
    },
    daysTitle: "Les {{days}} derniers jours",
    daysSummary: "Jours avec un problème signalé : {{count}} sur {{days}}",
    pickDay: "Choisissez un jour pour voir ce qui a été signalé.",
    incidentsTitle: "Ce que {{maker}} a signalé",
    noIncidents: "Rien ces {{days}} derniers jours.",
    ongoing: "Toujours en cours",
    took: "Clos {{duration}} après le signalement",
    solved: "Résolu",
    tips: {
      title: "Le problème vient-il de chez vous ?",
      privateWindow:
        "Ouvrez {{name}} dans une fenêtre privée. Si ça marche, déconnectez-vous puis reconnectez-vous, ou supprimez les cookies du site.",
      network:
        "Passez du Wi-Fi aux données mobiles et coupez votre VPN. Si ça marche, le problème vient de votre réseau.",
      device:
        "Essayez l'application à la place du site, ou l'inverse. Souvent, un seul des deux est touché.",
      newChat:
        "Commencez une nouvelle discussion. Une discussion très longue peut échouer alors qu'une nouvelle fonctionne.",
    },
    source: {
      title: "D'où viennent ces informations",
      body: "Notre serveur lit le flux d'état public de {{maker}} une fois par minute au maximum. L'état ci-dessus est ce que dit {{maker}}, pas ce que nous supposons.",
      gemini:
        "Google signale les pannes de Gemini sur le tableau de bord de Workspace. Une panne de l'application Gemini grand public peut ne pas y figurer.",
    },
    listTitle: "D'autres IA sont-elles en panne ?",
    listIntro:
      "Ce que chaque éditeur dit de son propre service. Les barres montrent les {{days}} derniers jours.",
  },
  fields: {
    overall: "Global",
    checkedAt: "Dernière vérification",
    components: "Composants",
    incidents: "Incidents",
  },
  probe: {
    title: "Lancer la vérification",
    titleShort: "Vérification d'état",
    description:
      "Vérifie une fois le site, la base de données et le chat IA et enregistre le résultat pour la page d'état. Tourne seule toutes les 5 minutes.",
    dryRun: "Essai à blanc",
    dryRunHint: "Vérifier sans rien enregistrer.",
    checks: "Vérifications",
    aiTurns: "Réponses IA (30 min)",
    aiFailures: "Réponses IA en échec (30 min)",
    pruned: "Anciennes vérifications supprimées",
    saved: "Enregistré",
    submit: "Vérifier maintenant",
    success: "Vérification terminée",
    taskDescription:
      "Toutes les 5 minutes : vérifie le site, la base de données et le chat IA pour la page d'état.",
  },
  incidentCreate: {
    title: "Signaler un incident",
    titleShort: "Nouvel incident",
    description:
      "Prévenez les utilisateurs d'une panne, d'un ralentissement ou d'une maintenance prévue. L'incident apparaît tout de suite sur la page d'état, votre message en premier.",
    submit: "Publier l'incident",
    success: "Incident publié",
  },
  incidentUpdate: {
    title: "Mettre à jour un incident",
    titleShort: "Point d'étape",
    description:
      "Ajoute une étape au suivi. « Résolu » clôt l'incident ; tout autre état le rouvre.",
    submit: "Publier le point",
    success: "Point publié",
  },
  incident: {
    id: "Incident",
    title: "Titre",
    titleHint: "Ce que remarquent les utilisateurs, en quelques mots.",
    impact: "Impact",
    impactHint:
      "Mineur : plus lent ou en partie hors service. Majeur : inutilisable. Maintenance : travaux prévus.",
    components: "Concerne",
    componentsHint: "Les parties du service touchées.",
    componentsKeepHint: "Laisser vide pour garder la liste actuelle.",
    state: "État",
    stateHint: "Où en est l'intervention.",
    message: "Message",
    messageHint:
      "Ce qui s'est passé et ce que les utilisateurs peuvent faire. Public.",
    startsAt: "Début",
    startsAtHint:
      "Vide signifie maintenant. Une maintenance future est enregistrée comme planifiée.",
  },
  widget: {
    loading: "Chargement de l'état…",
    latency: "{{ms}} ms",
    yes: "Oui",
    no: "Non",
    overall: {
      operational: "Tous les systèmes fonctionnent",
      degraded: "Certains services sont lents ou en partie hors service",
      down: "Panne en cours",
      maintenance: "Maintenance en cours",
    },
    checkedAt: "Dernière vérification {{time}}",
    noProbeYet: "Aucune vérification automatique pour l'instant.",
    openIncidents: "Incidents en cours",
    components: "Composants",
    postIncident: "Signaler un incident",
    addUpdate: "Ajouter un point",
    uptime: "{{percent}} % de disponibilité",
    noUptime: "Pas encore de données de disponibilité",
    historyLabel: "État par jour sur les {{days}} derniers jours",
    daysAgo: "il y a {{days}} jours",
    today: "Aujourd'hui",
    pastIncidents: "Incidents passés (30 jours)",
    noIncidents: "Aucun incident ces 30 derniers jours.",
    since: "depuis {{from}}",
    lasted: "du {{from}} au {{to}}",
  },
  errors: {
    validation: {
      title: "Vérifiez votre saisie",
      description: "Des champs manquent ou sont invalides.",
    },
    network: {
      title: "Problème de connexion",
      description: "La requête n'a pas atteint le serveur. Réessayez.",
    },
    unauthorized: {
      title: "Connexion requise",
      description: "Connectez-vous pour modifier la page d'état.",
    },
    forbidden: {
      title: "Non autorisé",
      description:
        "Seuls les admins peuvent publier des incidents ou lancer la vérification.",
    },
    notFound: {
      title: "Incident introuvable",
      description: "Cet incident n'existe pas.",
    },
    server: {
      title: "État indisponible",
      description: "Impossible de charger ou d'enregistrer l'état. Réessayez.",
    },
    unknown: {
      title: "Une erreur est survenue",
      description: "Erreur inattendue. Réessayez.",
    },
    unsavedChanges: {
      title: "Modifications non enregistrées",
      description: "Enregistrez ou annulez d'abord vos modifications.",
    },
    conflict: {
      title: "Modifié entre-temps",
      description:
        "Quelqu'un d'autre a modifié cet incident. Rechargez et réessayez.",
    },
  },
};
