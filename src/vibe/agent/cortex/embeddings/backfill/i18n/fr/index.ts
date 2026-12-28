import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    action: {
      status: "Voir",
      count: "Compter",
      fill: "Ajouter",
      stop: "Arrêter",
    },
  },
  post: {
    title: "Compléter la recherche",
    titleShort: "Compléter",
    description:
      "Trouve les conversations, fichiers, recherches et skills que la recherche Cortex ne connaît pas encore, indique le coût et les ajoute.",
    status: { loading: "En cours...", done: "Terminé" },
    tags: { cortex: "Cortex" },
    widget: {
      hint: "Comptez d'abord. Environ 100 entrées par minute sont ajoutées en arrière-plan ; l'avancement s'affiche ici. Un ajout arrêté reprend là où il en était.",
    },
    fields: {
      action: {
        label: "Action",
        description:
          "Voir le dernier passage, compter ce qui manque, l'ajouter ou l'arrêter.",
      },
      maxCostUsd: {
        label: "Plafond de coût en USD",
        description:
          "Le passage s'arrête avant de dépenser plus. Ce qu'il a déjà dépensé compte.",
      },
      force: {
        label: "Tout recalculer",
        description:
          "Efface d'abord tous les vecteurs de recherche, puis les recalcule. Seulement après un changement de modèle d'embedding.",
      },
    },
    submitButton: { label: "Lancer", loadingText: "En cours..." },
    state: {
      none: "Aucun passage pour l'instant",
      running: "En cours",
      done: "Terminé",
      stopped: "Arrêté. Relancez pour continuer.",
      costLimit: "Arrêté au plafond de coût. Relevez-le pour continuer.",
    },
    response: {
      state: "Terminé",
      filled: "Ajouté à la recherche",
      counted: "Compté, rien n'a changé",
      accounts: "Comptes lus",
      accountsTotal: "Comptes lus",
      chats: "Conversations",
      uploads: "Fichiers envoyés",
      searches: "Recherches web",
      gens: "Médias générés",
      skills: "Skills",
      tasks: "Tâches",
      vectors: "Entrées sans vecteur",
      copiedText: "Entrées avec texte copié",
      failed: "Échecs",
      costUsd: "Dépensé",
      estimatedUsd: "Coût estimé",
      limitUsd: "Plafond",
    },
    errors: {
      validation: {
        title: "Saisie invalide",
        description: "Requête invalide",
      },
      network: {
        title: "Hors ligne",
        description: "Serveur injoignable",
      },
      unauthorized: {
        title: "Non connecté",
        description: "Connectez-vous d'abord",
      },
      forbidden: {
        title: "Réservé aux admins",
        description: "Accès administrateur requis",
      },
      notFound: {
        title: "Introuvable",
        description: "Ressource introuvable",
      },
      server: {
        title: "Erreur serveur",
        description: "Le service d'embedding a échoué",
      },
      unknown: {
        title: "Erreur",
        description: "Une erreur s'est produite",
      },
      unsavedChanges: {
        title: "Modifications non enregistrées",
        description: "Enregistrez ou annulez d'abord",
      },
      conflict: {
        title: "Déjà en cours",
        description: "Un remplissage est déjà en cours",
      },
    },
    success: { title: "Terminé", description: "Terminé" },
  },
};
