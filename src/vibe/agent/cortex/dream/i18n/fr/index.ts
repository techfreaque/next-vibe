import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  get: {
    title: "Ce qu'a fait le dernier passage de mémoire",
    titleShort: "Dernier passage de mémoire",
    description:
      "Ce que l'IA a lu et modifié dans tes souvenirs la dernière fois. Tout peut être annulé.",
    tags: { cortex: "Cortex" },
    status: { loading: "Chargement...", done: "Chargé" },
    response: { last: { content: "Dernière exécution" } },
    none: "Aucun passage de mémoire n'a encore rien lu.",
    errors: {
      validation: {
        title: "Erreur de validation",
        description: "Impossible de charger le dernier passage de mémoire.",
      },
      network: {
        title: "Erreur réseau",
        description: "Impossible de charger le dernier passage de mémoire.",
      },
      unauthorized: {
        title: "Non autorisé",
        description: "Impossible de charger le dernier passage de mémoire.",
      },
      forbidden: {
        title: "Interdit",
        description: "Impossible de charger le dernier passage de mémoire.",
      },
      notFound: {
        title: "Introuvable",
        description: "Impossible de charger le dernier passage de mémoire.",
      },
      server: {
        title: "Erreur serveur",
        description: "Impossible de charger le dernier passage de mémoire.",
      },
      unknown: {
        title: "Erreur inconnue",
        description: "Impossible de charger le dernier passage de mémoire.",
      },
      unsavedChanges: {
        title: "Modifications non enregistrées",
        description: "Impossible de charger le dernier passage de mémoire.",
      },
      conflict: {
        title: "Conflit",
        description: "Impossible de charger le dernier passage de mémoire.",
      },
    },
    success: {
      title: "Chargé",
      description:
        "Ce que l'IA a lu et modifié dans tes souvenirs la dernière fois. Tout peut être annulé.",
    },
  },
  post: {
    title: "Ranger les souvenirs",
    titleShort: "Passage de mémoire",
    description:
      "Lit ce qu'il y a de nouveau dans les chats et les fichiers de la personne et met ses souvenirs à jour. Tourne comme sa tâche planifiée.",
    favoriteId: "Favori avec le modèle",
    subFolderId: "Dossier pour les chats du passage",
    text: "Ce qu'il a raconté",
    creditCost: "Crédits dépensés",
    memoryRun: "Ce qu'il a lu et modifié",
    failed: "Le passage de mémoire n'est pas allé au bout.",
    taskOnly:
      "Un passage de mémoire ne démarre que par sa tâche : à l'heure prévue, ou quand tu lances la tâche toi-même.",
    done: "Passage de mémoire terminé",
  },
};
