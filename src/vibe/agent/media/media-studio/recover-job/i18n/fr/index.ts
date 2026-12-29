import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Récupérer une tâche média",
  action: "Récupérer",
  description:
    "Récupère une vidéo, un morceau ou un son que le fournisseur a terminé après notre abandon. Le fichier rejoint gratuitement l'historique Studio de l'utilisateur.",
  tags: {
    studio: "Media Studio",
  },
  fields: {
    generationId: {
      label: "ID de la génération Studio",
      description: "ID de la génération Studio échouée ou bloquée.",
    },
    recovered: { label: "Récupéré" },
    url: { label: "Fichier enregistré" },
    bytes: { label: "Taille" },
    attempts: { label: "Réponses du fournisseur" },
  },
  states: {
    ready: "terminé, récupéré",
    running: "toujours en cours",
    failed: "échec chez le fournisseur",
    noRetriever: "aucune API de récupération branchée",
  },
  result: {
    yes: "Oui",
    no: "Non",
    noRoutes: "Ce modèle n'a aucun fournisseur au catalogue.",
  },
  success: {
    title: "Fournisseur interrogé",
    description:
      "La réponse du fournisseur pour cette tâche figure ci-dessous.",
  },
  errors: {
    unauthorized: {
      title: "Connexion requise",
      description: "Connecte-toi avec un compte administrateur.",
    },
    forbidden: {
      title: "Réservé aux admins",
      description: "Seuls les admins peuvent récupérer des tâches média.",
    },
    server: {
      title: "Échec de la récupération",
      description: "La cause figure dans les logs du serveur.",
    },
    unknown: {
      title: "Échec de la récupération",
      description: "La cause figure dans les logs du serveur.",
    },
    validation: {
      title: "ID invalide",
      description: "Saisis l'UUID d'une génération Studio.",
    },
    notFound: {
      title: "Génération introuvable",
      description: "Aucune génération Studio ne porte cet ID.",
    },
    conflict: {
      title: "Déjà terminée",
      description: "Cette génération a déjà son fichier.",
    },
    network: {
      title: "Erreur réseau",
      description: "La requête n'a pas atteint le serveur. Réessaie.",
    },
    unsaved: {
      title: "Modifications non enregistrées",
      description: "Envoie ou abandonne d'abord le formulaire.",
    },
    alreadyCompleted: {
      description: "Cette génération est déjà terminée.",
    },
    noProviderJob: {
      description:
        "Cette génération n'a pas d'ID de tâche chez le fournisseur : impossible de l'interroger.",
    },
    unsupportedKind: {
      description:
        "Seules les générations vidéo, musique et son peuvent être récupérées.",
    },
  },
};
