import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Nettoyer les entrées de recherche",
    titleShort: "Nettoyer",
    description:
      "Compte ou supprime les entrées de recherche Cortex dont le chat, le fichier, le skill ou la tâche n'existe plus.",
    status: { loading: "En cours...", done: "Terminé" },
    tags: { cortex: "Cortex" },
    fields: {
      dryRun: {
        label: "Compter seulement",
        description:
          "Montre ce qui serait supprimé sans rien changer. Désactivez pour supprimer.",
      },
    },
    submitButton: { label: "Démarrer", loadingText: "En cours..." },
    response: {
      done: "Supprimées",
      counted: "Comptées, rien n'a été supprimé",
      chats: "Chats supprimés",
      uploads: "Fichiers supprimés",
      results: "Messages de recherche et de génération supprimés",
      skills: "Skills supprimés",
      tasks: "Tâches supprimées",
      renamed: "Passées au nom actuel du chat",
      earlierNames: "Doublons sous un ancien nom",
      unsure: "Conservées : incertaines ou encore utiles",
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
        description: "Un nettoyage est déjà en cours",
      },
    },
    success: {
      title: "Terminé",
      description:
        "Compte ou supprime les entrées de recherche Cortex dont le chat, le fichier, le skill ou la tâche n'existe plus.",
    },
  },
};
