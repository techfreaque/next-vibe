import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  import: {
    process: {
      tag: "Traitement des imports",
      post: {
        title: "Traiter les tâches d'import",
        titleShort: "Traiter l'import",
        description: "Traiter les tâches d'import CSV en attente",
        container: {
          title: "Configuration du traitement des imports",
          description: "Configurer les paramètres du traitement des imports",
        },
        fields: {
          maxJobsPerRun: {
            label: "Tâches max. par exécution",
            description: "Nombre maximal de tâches à traiter par exécution",
          },
          maxRetriesPerJob: {
            label: "Tentatives max. par tâche",
            description: "Nombre maximal de nouvelles tentatives par tâche",
          },
          dryRun: {
            label: "Simulation",
            description: "Exécuter sans rien modifier",
          },
          selfTaskId: {
            label: "ID de la tâche elle-même",
            description:
              "ID interne de la tâche, pour son nettoyage après traitement",
          },
        },
        response: {
          jobsProcessed: "Tâches traitées",
          totalRowsProcessed: "Total des lignes traitées",
          successfulImports: "Imports réussis",
          failedImports: "Imports échoués",
        },
        errors: {
          unauthorized: {
            title: "Non autorisé",
            description: "Authentification requise",
          },
          forbidden: {
            title: "Accès refusé",
            description: "Accès refusé",
          },
          server: {
            title: "Erreur serveur",
            description:
              "Une erreur s'est produite pendant le traitement des imports",
          },
          unknown: {
            title: "Erreur inconnue",
            description: "Une erreur inconnue s'est produite",
          },
          validation: {
            title: "Erreur de validation",
            description: "Paramètres de requête invalides",
          },
        },
        success: {
          title: "Traitement des imports terminé",
          description: "Tâches d'import traitées",
        },
      },
    },
  },
};
