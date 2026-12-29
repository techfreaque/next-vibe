import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    maintenance: "Maintenance",
  },
  post: {
    title: "Nettoyeur d'orphelins Studio",
    titleShort: "Orphelins Studio",
    description:
      "Clôt les vidéos, morceaux et sons Studio restés « en cours » après la chute du processus serveur. Interroge d'abord le fournisseur : une tâche terminée est livrée gratuitement, une tâche morte finit en échec. Ne facture jamais.",
    container: {
      title: "Nettoyeur d'orphelins Studio",
      description: "Voir ou clore les exécutions Studio bloquées",
    },
    fields: {
      thresholdMinutes: {
        label: "Seuil (min)",
        description:
          "Seulement les lignes plus anciennes ; jamais sous la plus longue interrogation en direct",
      },
      providerRunningCapMinutes: {
        label: "Limite de vérification audio (min)",
        description:
          "Continue à vérifier la musique et les effets sonores jusqu'à cet âge si le fournisseur indique qu'ils sont toujours en cours.",
      },
      batchSize: {
        label: "Lignes max.",
        description: "Nombre maximal de lignes closes par passage",
      },
      dryRun: {
        label: "Simulation",
        description: "Lister les lignes bloquées sans rien modifier",
      },
    },
    response: {
      candidates: "Lignes bloquées",
      recovered: "Récupérées gratuitement",
      waiting: "En attente de confirmation du fournisseur",
      failed: "Marquées en échec",
      generationIds: "ID de génération",
      executionTimeMs: "Durée d'exécution (ms)",
    },
    success: {
      title: "Passage terminé",
      description: "Exécutions Studio bloquées closes",
    },
  },
  errors: {
    server: {
      title: "Erreur du passage",
      description: "Le passage de nettoyage Studio a échoué",
    },
  },
  task: {
    name: "Nettoyeur d'orphelins Studio",
    description:
      "Chaque minute : termine les médias des chats dont le processus s’est arrêté et clôt les exécutions Studio bloquées",
  },
};
