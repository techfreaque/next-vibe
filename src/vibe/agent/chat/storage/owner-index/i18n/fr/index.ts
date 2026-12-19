import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    maintenance: "Maintenance",
  },
  post: {
    title: "Remplir l'index des propriétaires de fichiers",
    titleShort: "Index des propriétaires",
    description:
      "Parcourt tous les fichiers stockés et note à quel compte ou invité appartient chacun. La suppression d'un compte retrouve alors ses fichiers sans parcourir tout le stockage. Un essai compte seulement les fichiers sans entrée.",
    container: {
      title: "Index des propriétaires",
      description: "Compter ou écrire les entrées manquantes",
    },
    fields: {
      dryRun: {
        label: "Essai",
        description:
          "Compter les fichiers sans propriétaire enregistré, sans rien écrire",
      },
    },
    response: {
      namespacesScanned: "Dossiers parcourus",
      filesScanned: "Fichiers parcourus",
      ownedFiles: "Fichiers avec propriétaire",
      missingRows: "Entrées manquantes",
      rowsWritten: "Entrées écrites",
      scanComplete: "Parcours terminé",
      executionTimeMs: "Durée d'exécution (ms)",
    },
    success: {
      title: "Index rempli",
      description: "Parcours de l'index des propriétaires terminé",
    },
  },
  errors: {
    failed: "Échec de l'index des propriétaires : {{error}}",
    server: {
      title: "Erreur d'index",
      description: "L'index des propriétaires n'a pas pu être rempli",
    },
  },
};
