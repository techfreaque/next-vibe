import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    maintenance: "Maintenance",
  },
  post: {
    title: "Purge du stockage",
    titleShort: "Purge du stockage",
    description:
      "Supprime les fichiers stockés des comptes supprimés et des visiteurs invités expirés. Traite la file de purge et ne fait rien quand elle est vide.",
    container: {
      title: "Purge du stockage",
      description: "Prévisualiser ou exécuter la file de purge",
    },
    fields: {
      dryRun: {
        label: "Simulation",
        description: "Compter les fichiers concernés sans les supprimer",
      },
    },
    response: {
      pendingJobs: "Tâches en attente",
      completedJobs: "Tâches terminées",
      namespacesScanned: "Espaces parcourus",
      filesMatched: "Fichiers concernés",
      bytesMatched: "Octets concernés",
      filesDeleted: "Fichiers supprimés",
      bytesDeleted: "Octets supprimés",
      failed: "Échecs",
      scanComplete: "Analyse complète",
      executionTimeMs: "Durée d'exécution (ms)",
    },
    success: {
      title: "Purge terminée",
      description: "Purge du stockage terminée",
    },
  },
  errors: {
    failed: "Échec de la purge du stockage : {{error}}",
    server: {
      title: "Erreur de purge",
      description: "Échec de la purge du stockage",
    },
  },
  task: {
    name: "Purge du stockage",
    description:
      "Suppression toutes les 15 minutes des fichiers stockés des comptes supprimés et des invités expirés",
  },
};
