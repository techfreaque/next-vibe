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
    metaTitle: "État du système",
    metaDescription:
      "État actuel du site, de la base de données et du chat IA, disponibilité sur 90 jours et chaque incident avec son suivi.",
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
